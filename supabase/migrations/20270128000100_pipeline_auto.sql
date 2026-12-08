-- Pipeline automática do CRM (08/12/2026, pedido do Vitor): cada lead na etapa que os fatos e a conversa mostram.
-- Mapa da pipeline v2 (docs/crm/pipeline-v2-followup-etapas.sql):
--   SDR novo → contato (Conversando) → call (Agendado) · CLOSER quente (Call feita) → fup1 → fup2 → fup3 · SAÍDAS fechado, volta_depois, perdido
--   fup = quantos follow-ups o closer já fez DEPOIS da call (contagem, não dias); "silêncio não é recusa": sumiu → volta_depois.
-- Duas partes:
--   1. FATOS (sem IA), pipeline_fatos(), de hora em hora pelo pg_cron: venda → fechado; call marcada no futuro → call;
--      volta_depois na data → contato; e aplica os "perdido" que o Vitor aprovou na fila do OK.
--   2. CONVERSA (com IA, pelo plano do Claude do Vitor): tools/maquina/pipeline.py lê a conversa (pipeline_para_ler) e decide
--      (pipeline_decidir), com o crachá do funcionário Follow-up. Conta e permissão saem do token.
-- Travas: não mexe em lead que uma pessoa moveu nas últimas 24 h; nunca sai de fechado/perdido; fechado só com venda;
--   perdido só com o OK do Vitor; call só com call registrada; quente e fups exigem próximo passo; dúvida → não mexe.
-- Toda mudança fica em status_history com por = 'pipeline-auto' e em pipeline_mudancas.

create table public.pipeline_leituras (
  lead_id     uuid primary key references public.leads(id) on delete cascade,
  lida_em     timestamptz not null default now(),
  ultima_msg  bigint,                 -- data (ms) da última mensagem do lead que a IA leu
  sugestao    text,
  porque      text,
  confianca   numeric
);

create table public.pipeline_mudancas (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads(id) on delete cascade,
  de          text,
  para        text not null,
  fonte       text not null check (fonte in ('fato', 'ia')),
  estado      text not null check (estado in ('aplicada', 'pendente_ok', 'recusada', 'avisada')),
  motivo      text,
  pedido_ok   uuid references public.fila_ok(id) on delete set null,
  criado_em   timestamptz not null default now()
);
create index pipeline_mudancas_lead_idx on public.pipeline_mudancas (lead_id, criado_em desc);

alter table public.pipeline_leituras enable row level security;
alter table public.pipeline_mudancas enable row level security;
revoke all on public.pipeline_leituras, public.pipeline_mudancas from anon, authenticated;   -- só pelas funções

-- etapas que existem no board
create function public.pipeline_etapa_valida(p text) returns boolean language sql immutable set search_path = '' as $$
  select p in ('novo', 'contato', 'call', 'quente', 'fup1', 'fup2', 'fup3', 'fechado', 'volta_depois', 'perdido')
$$;

-- uma pessoa mexeu no lead nas últimas 24 h? (a mão humana manda)
create function public.pipeline_mexido_por_pessoa(p_lead uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.status_history h
                  where h.lead_id = p_lead and h.at > now() - interval '24 hours'
                    and coalesce(h.por, 'system') not in ('system', 'pipeline-auto'))
$$;

-- move o lead (interna): status_history registra por = 'pipeline-auto'
create function public._pipeline_mover(p_lead uuid, p_para text, p_fonte text, p_motivo text,
                                       p_proximo text default null, p_reabordar date default null, p_motivo_perda text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_de text;
begin
  select l.status into v_de from public.leads l where l.id = p_lead;
  perform set_config('request.jwt.claim.email', 'pipeline-auto', true);
  update public.leads l set
    status = p_para,
    proximo_passo = coalesce(nullif(p_proximo, ''), l.proximo_passo),
    reabordar_em = case when p_para = 'volta_depois' then coalesce(p_reabordar, l.reabordar_em) when p_para = 'contato' and v_de = 'volta_depois' then null else l.reabordar_em end,
    motivo_perda = case when p_para = 'perdido' then coalesce(p_motivo_perda, l.motivo_perda) else l.motivo_perda end
  where l.id = p_lead;
  insert into public.pipeline_mudancas (lead_id, de, para, fonte, estado, motivo) values (p_lead, v_de, p_para, p_fonte, 'aplicada', p_motivo);
end $$;

-- quem decide na fila do OK da ARVEX (primeiro nome; dois logins iguais → o mais recente)
create function public._pipeline_pessoa(p_nome text) returns uuid language sql stable security definer set search_path = '' as $$
  select m.user_id from public.membros m join public.contas c on c.id = m.conta_id and c.slug = 'arvex'
    join public.profiles p on p.id = m.user_id left join auth.users u on u.id = m.user_id
   where m.arquivado_em is null and lower(split_part(coalesce(p.display_name, ''), ' ', 1)) = lower(p_nome)
   order by u.last_sign_in_at desc nulls last limit 1
$$;

-- confere o crachá: só o funcionário Follow-up (ou quem estiver nesta lista) lê e move a pipeline
create function public._pipeline_token(p_token text) returns uuid language sql stable security definer set search_path = '' as $$
  select f.id from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null
     and f.arquivado_em is null and f.slug in ('follow-up')
$$;

-- última mensagem do lead (ms), pelo registro de atividades
create function public.pipeline_ultima_msg(p_lead uuid) returns bigint language sql stable security definer set search_path = '' as $$
  select max((a->>'date')::bigint) from public.leads l, jsonb_array_elements(coalesce(l.activities, '[]'::jsonb)) a
   where l.id = p_lead and a->>'autor' = 'lead' and (a->>'date') ~ '^\d+$'
$$;

-- 1. FATOS (sem IA)
create function public.pipeline_fatos(p_aplicar boolean default false)
returns table (lead_id uuid, nome text, de text, para text, motivo text)
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in
    select * from (
      select l.id, l.nome, l.status as de,
        case when l.status <> 'fechado' and exists (select 1 from public.vendas v where v.lead_id = l.id) then 'fechado'
             when l.status in ('novo', 'contato', 'volta_depois') and exists (select 1 from public.calls_agendadas a where a.lead_id = l.id and a.call_em > now()) then 'call'
             when l.status = 'volta_depois' and l.reabordar_em <= current_date then 'contato' end as para,
        case when l.status <> 'fechado' and exists (select 1 from public.vendas v where v.lead_id = l.id) then 'venda registrada no financeiro'
             when l.status in ('novo', 'contato', 'volta_depois') and exists (select 1 from public.calls_agendadas a where a.lead_id = l.id and a.call_em > now()) then 'call marcada'
             else 'chegou a data de abordar de novo' end as motivo
      from public.leads l
    ) x
    where x.para is not null and not public.pipeline_mexido_por_pessoa(x.id)
  loop
    lead_id := r.id; nome := r.nome; de := r.de; para := r.para; motivo := r.motivo;
    if p_aplicar then perform public._pipeline_mover(r.id, r.para, 'fato', r.motivo); end if;
    return next;
  end loop;
  -- perdidos aprovados pelo Vitor na fila do OK
  for r in
    select m.id, m.lead_id, l.nome, l.status as de, m.motivo, q.status as decisao from public.pipeline_mudancas m
      join public.fila_ok q on q.id = m.pedido_ok join public.leads l on l.id = m.lead_id
     where m.estado = 'pendente_ok' and q.status in ('aprovado', 'recusado')
  loop
    if r.decisao = 'aprovado' and r.de not in ('fechado', 'perdido') then
      lead_id := r.lead_id; nome := r.nome; de := r.de; para := 'perdido'; motivo := 'aprovado na fila do OK: ' || coalesce(r.motivo, '');
      if p_aplicar then
        perform public._pipeline_mover(r.lead_id, 'perdido', 'ia', motivo, null, null, r.motivo);
        update public.pipeline_mudancas set estado = 'aplicada' where id = r.id;
      end if;
      return next;
    elsif p_aplicar then
      update public.pipeline_mudancas set estado = 'recusada' where id = r.id;
    end if;
  end loop;
end $$;

-- 2a. CONVERSA: o que a IA precisa ler (leads com mensagem nova desde a última leitura, ou não lidos há 7 dias)
create function public.pipeline_para_ler(p_token text, p_limite int default 20) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_f uuid; v jsonb;
begin
  v_f := public._pipeline_token(p_token);
  if v_f is null then raise exception 'token inválido ou sem permissão na pipeline' using errcode = 'AX401'; end if;
  select coalesce(jsonb_agg(x order by x->>'ultima_msg' desc nulls last), '[]'::jsonb) into v from (
    select jsonb_build_object(
      'id', l.id, 'nome', l.nome, 'etapa', l.status, 'proximo_passo', l.proximo_passo, 'data_call', l.data_call,
      'reabordar_em', l.reabordar_em, 'motivo_perda', l.motivo_perda, 'closer', l.closer,
      'tem_venda', exists (select 1 from public.vendas vv where vv.lead_id = l.id),
      'call_em', (select max(a.call_em) from public.calls_agendadas a where a.lead_id = l.id),
      'na_etapa_desde', (select max(h.at) from public.status_history h where h.lead_id = l.id and h.para = l.status),
      'ultima_msg', public.pipeline_ultima_msg(l.id),
      'msgs_do_lead', (select coalesce(jsonb_agg(jsonb_build_object('em', to_timestamp((a->>'date')::bigint / 1000), 'texto', left(a->>'text', 400)) order by (a->>'date')::bigint), '[]'::jsonb)
                         from (select a from jsonb_array_elements(coalesce(l.activities, '[]'::jsonb)) a
                                where a->>'autor' = 'lead' and (a->>'date') ~ '^\d+$' order by (a->>'date')::bigint desc limit 8) s),
      'conversa', (select coalesce(jsonb_agg(jsonb_build_object('de', case when h.message->>'type' = 'human' then 'lead' else 'equipe' end,
                                                                 'texto', left(h.message->>'content', 400)) order by h.id), '[]'::jsonb)
                     from (select hh.* from public.agente_sdr_historico hh
                            where regexp_replace(hh.session_id, '\D', '', 'g') = regexp_replace(coalesce(l.tel, '-'), '\D', '', 'g')
                            order by hh.id desc limit 25) h)
    ) x
    from public.leads l
    left join public.pipeline_leituras pl on pl.lead_id = l.id
    where l.status in ('novo', 'contato', 'call', 'quente', 'fup1', 'fup2', 'fup3', 'volta_depois')
      and not public.pipeline_mexido_por_pessoa(l.id)
      and (pl.lead_id is null or coalesce(public.pipeline_ultima_msg(l.id), 0) > coalesce(pl.ultima_msg, 0) or pl.lida_em < now() - interval '7 days')
    order by public.pipeline_ultima_msg(l.id) desc nulls last
    limit greatest(1, least(p_limite, 50))
  ) q (x);
  return v;
end $$;

-- 2b. CONVERSA: a IA decide; a função confere as travas e aplica (ou só diz o que faria, se p_aplicar = false)
create function public.pipeline_decidir(p_token text, p_lead uuid, p_para text, p_proximo text, p_reabordar date,
                                        p_motivo text, p_confianca numeric, p_aplicar boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare v_f uuid; v_de text; v_nome text; v_pedido uuid; v_vitor uuid; v_conta uuid;
begin
  v_f := public._pipeline_token(p_token);
  if v_f is null then raise exception 'token inválido ou sem permissão na pipeline' using errcode = 'AX401'; end if;
  if not public.pipeline_etapa_valida(p_para) then raise exception 'etapa inválida: %', p_para using errcode = '23514'; end if;
  select l.status, l.nome into v_de, v_nome from public.leads l where l.id = p_lead;
  if v_de is null then return 'lead não existe'; end if;
  if p_aplicar then
    insert into public.pipeline_leituras (lead_id, lida_em, ultima_msg, sugestao, porque, confianca)
    values (p_lead, now(), public.pipeline_ultima_msg(p_lead), p_para, left(p_motivo, 500), p_confianca)
    on conflict (lead_id) do update set lida_em = now(), ultima_msg = excluded.ultima_msg, sugestao = excluded.sugestao, porque = excluded.porque, confianca = excluded.confianca;
  end if;
  if v_de in ('fechado', 'perdido') then return 'mantido: lead já está em ' || v_de; end if;
  if public.pipeline_mexido_por_pessoa(p_lead) then return 'pulado: uma pessoa mexeu nas últimas 24 h'; end if;
  if coalesce(p_confianca, 0) < 0.7 then return 'pulado: dúvida (confiança ' || coalesce(p_confianca, 0) || ')'; end if;
  if p_para = v_de then
    if p_aplicar and nullif(p_proximo, '') is not null then
      update public.leads l set proximo_passo = p_proximo where l.id = p_lead and l.proximo_passo is distinct from p_proximo;
    end if;
    return 'mantido em ' || v_de;
  end if;
  v_conta := (select c.id from public.contas c where c.slug = 'arvex');
  v_vitor := public._pipeline_pessoa('vitor');
  if p_para in ('fechado', 'perdido') or (p_para = 'call' and not exists (select 1 from public.calls_agendadas a where a.lead_id = p_lead and a.call_em > now())) then
    if not p_aplicar then
      return case p_para when 'fechado' then 'pediria OK: parece fechado, mas falta registrar a venda'
                         when 'perdido' then 'pediria OK para perder: ' || coalesce(p_motivo, '')
                         else 'avisaria: topou a call, falta marcar no CRM' end;
    end if;
    if v_vitor is not null then
      insert into public.fila_ok (conta_id, para, funcionario_id, tipo, titulo, detalhe)
      values (v_conta, v_vitor, v_f, 'so_voce',
              left(case p_para when 'fechado' then 'Registrar a venda de ' || v_nome when 'perdido' then 'Perder ' || v_nome || '?' else 'Marcar a call de ' || v_nome end, 200),
              left(coalesce(p_motivo, ''), 1000))
      returning id into v_pedido;
    end if;
    insert into public.pipeline_mudancas (lead_id, de, para, fonte, estado, motivo, pedido_ok)
    values (p_lead, v_de, p_para, 'ia', case when p_para = 'perdido' then 'pendente_ok' else 'avisada' end, left(p_motivo, 500), v_pedido);
    return case p_para when 'perdido' then 'pedido OK para perder' else 'avisado na fila do OK' end;
  end if;
  if p_para in ('quente', 'fup1', 'fup2', 'fup3') and nullif(p_proximo, '') is null then return 'pulado: falta o próximo passo'; end if;
  if p_para = 'volta_depois' and p_reabordar is null then return 'pulado: falta a data de abordar de novo'; end if;
  if p_aplicar then perform public._pipeline_mover(p_lead, p_para, 'ia', left(p_motivo, 500), p_proximo, p_reabordar); end if;
  return case when p_aplicar then 'movido' else 'moveria' end || ': ' || v_de || ' → ' || p_para;
end $$;

revoke execute on function public.pipeline_mexido_por_pessoa(uuid), public._pipeline_mover(uuid, text, text, text, text, date, text),
  public._pipeline_pessoa(text), public._pipeline_token(text), public.pipeline_ultima_msg(uuid), public.pipeline_fatos(boolean),
  public.pipeline_para_ler(text, int), public.pipeline_decidir(text, uuid, text, text, date, text, numeric, boolean)
  from public, anon, authenticated;
grant execute on function public.pipeline_fatos(boolean) to service_role;
-- as duas da conversa são chamadas pelo script local com a chave publicável: o crachá (token) é a permissão
grant execute on function public.pipeline_para_ler(text, int), public.pipeline_decidir(text, uuid, text, text, date, text, numeric, boolean) to anon, authenticated, service_role;

-- fatos de hora em hora (onde houver pg_cron)
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('pipeline-fatos', '15 * * * *', 'select public.pipeline_fatos(true)');
  end if;
end $$;
