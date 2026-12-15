-- Venda achada na conversa → financeiro → CS (pedido do Vitor, 15/12/2026).
-- A IA lê a conversa e SUGERE a venda; a equipe confere num clique (depois, com acerto provado, passa a registrar sozinha).
-- Toda venda registrada leva a pessoa para o CS na hora. A Sabrina entra na Sede, só na sala Mentoria.

create table if not exists public.venda_sugestoes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  valor numeric check (valor is null or valor > 0),
  forma text check (forma is null or forma in ('pix', 'boleto', 'cartao')),
  prova text not null,
  confianca numeric not null default 0 check (confianca between 0 and 1),
  estado text not null default 'pendente' check (estado in ('pendente', 'registrada', 'recusada')),
  criado_em timestamptz not null default now(), decidido_em timestamptz, decidido_por text
);
create unique index if not exists venda_sugestoes_uma_pendente on public.venda_sugestoes (lead_id) where estado = 'pendente';
alter table public.venda_sugestoes enable row level security;
revoke all on public.venda_sugestoes from anon, authenticated;   -- só pelas funções abaixo

-- crachá: o Caixa (dono do assunto) ou o Follow-up, que já lê a pipeline
create or replace function public._venda_token(p_token text) returns uuid language sql stable security definer set search_path = '' as $$
  select f.id from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null
     and f.arquivado_em is null and f.slug in ('caixa', 'follow-up')
$$;

-- quem da equipe pode ver e decidir: diretor (admin) ou quem é da conta da Cindy
create or replace function public._venda_equipe() returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(trim(p.display_name), ''), 'equipe') from public.profiles p where p.id = auth.uid()
     and (p.role = 'admin' or exists (select 1 from public.membros m join public.contas c on c.id = m.conta_id where m.user_id = p.id and c.slug = 'cindy' and m.arquivado_em is null))
$$;

create or replace function public._lead_da_cindy(p_lead uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leads l where l.id = p_lead and (l.expert is null or trim(l.expert) = '' or l.expert ilike '%cindy%'))
$$;

-- a mesma pessoa às vezes tem dois cadastros: a venda vale pelo telefone, não pelo card
create or replace function public._ja_comprou(p_lead uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leads a join public.leads b on public.atend_chave_tel(b.tel) = public.atend_chave_tel(a.tel) or b.id = a.id
                   join public.vendas v on v.lead_id = b.id
                  where a.id = p_lead and (b.id = a.id or length(public.atend_chave_tel(a.tel)) >= 10))
$$;

-- o que a IA lê: conversas da Cindy com mensagem nos últimos dias, sem venda e sem sugestão desde a última mensagem
create or replace function public.vendas_para_ler(p_token text, p_dias int default 3, p_limite int default 20) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; v_desde bigint := (extract(epoch from now() - make_interval(days => least(greatest(p_dias, 1), 30))) * 1000)::bigint;
begin
  if public._venda_token(p_token) is null then raise exception 'token inválido para ler vendas' using errcode = 'AX401'; end if;
  -- a hora vem da própria conversa (agente_sdr_historico): o atendente novo não escreve em leads.activities
  with msgs as (
    select public.atend_chave_tel(h.session_id) k, h.id, h.message m,
           ((h.message->'additional_kwargs'->>'ts')::numeric * case when (h.message->'additional_kwargs'->>'ts')::numeric < 1e11 then 1000 else 1 end)::bigint ts
      from public.agente_sdr_historico h where coalesce(h.message->'additional_kwargs'->>'ts', '') ~ '^\d+(\.\d+)?$'),
  recentes as (select k, max(ts) ult from msgs group by k having max(ts) > v_desde),
  da_cindy as (select l.*, public.atend_chave_tel(l.tel) k from public.leads l where public._lead_da_cindy(l.id)),
  vendidos as (select distinct c.k from da_cindy c join public.vendas v on v.lead_id = c.id),
  sugeridos as (select c.k, s.estado, s.criado_em from da_cindy c join public.venda_sugestoes s on s.lead_id = c.id),
  um as (   -- um card por telefone: o mais novo
    select distinct on (c.k) c.id, c.nome, c.status, c.ticket, c.k, r.ult from da_cindy c join recentes r on r.k = c.k
     where length(c.k) >= 10 and c.k not in (select k from vendidos) order by c.k, c.created_at desc),
  alvo as (
    select * from um where status not in ('fechado', 'perdido')
       and not exists (select 1 from sugeridos s where s.k = um.k and (s.estado = 'pendente' or (extract(epoch from s.criado_em) * 1000) > um.ult))
     order by ult desc limit least(greatest(p_limite, 1), 50))
  select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nome', a.nome, 'etapa', a.status, 'ticket', a.ticket,
    'conversa', (select coalesce(jsonb_agg(jsonb_build_object('de', case when x.m->>'type' = 'human' then 'lead' else 'equipe' end,
                   'em', to_char(to_timestamp(x.ts / 1000.0) at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI'), 'texto', left(x.m->>'content', 400)) order by x.id), '[]'::jsonb)
                 from (select * from msgs where msgs.k = a.k order by msgs.id desc limit 30) x)) order by a.ult desc), '[]'::jsonb) into v
  from alvo a;
  return v;
end $$;

create or replace function public.venda_sugerir(p_token text, p_lead uuid, p_valor numeric, p_forma text, p_prova text, p_confianca numeric) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if public._venda_token(p_token) is null then raise exception 'token inválido para sugerir venda' using errcode = 'AX401'; end if;
  if coalesce(p_confianca, 0) < 0.6 or nullif(trim(p_prova), '') is null then return 'fraca'; end if;
  if not public._lead_da_cindy(p_lead) or public._ja_comprou(p_lead) then return 'ignorada'; end if;
  insert into public.venda_sugestoes (lead_id, valor, forma, prova, confianca)
  values (p_lead, case when p_valor > 0 then round(p_valor, 2) end, case when p_forma in ('pix', 'boleto', 'cartao') then p_forma end, left(trim(p_prova), 500), least(p_confianca, 1))
  on conflict (lead_id) where estado = 'pendente' do nothing;
  return case when found then 'sugerida' else 'ja_tinha' end;
end $$;

create or replace function public.vendas_sugeridas() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public._venda_equipe() is null then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'lead_id', s.lead_id, 'nome', l.nome, 'valor', s.valor, 'forma', s.forma, 'prova', s.prova, 'confianca', s.confianca, 'criado_em', s.criado_em) order by s.criado_em), '[]'::jsonb)
    from public.venda_sugestoes s join public.leads l on l.id = s.lead_id where s.estado = 'pendente' and not public._ja_comprou(s.lead_id));
end $$;

create or replace function public.recusar_venda_sugerida(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v_quem text := public._venda_equipe();
begin
  if v_quem is null then raise exception 'sem permissão' using errcode = '42501'; end if;
  update public.venda_sugestoes set estado = 'recusada', decidido_em = now(), decidido_por = v_quem where id = p_id and estado = 'pendente';
end $$;

-- venda registrada (por quem for): a sugestão sai da fila e a pessoa vai para o CS. Nunca impede a venda de entrar.
create or replace function public.venda_para_cs() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.venda_sugestoes s set estado = 'registrada', decidido_em = now(), decidido_por = coalesce(public._venda_equipe(), 'sistema')
   where s.estado = 'pendente' and new.lead_id is not null and public._ja_comprou(s.lead_id) and exists (select 1 from public.leads a, public.leads b where a.id = s.lead_id and b.id = new.lead_id and (a.id = b.id or public.atend_chave_tel(a.tel) = public.atend_chave_tel(b.tel)));
  if new.lead_id is not null and public._lead_da_cindy(new.lead_id) and to_regclass('public.clientes_cs') is not null then
    begin perform public.mover_lead_para_cs(new.lead_id);
    exception when others then raise warning 'venda % não foi para o CS: %', new.id, sqlerrm; end;
  end if;
  return null;
end $$;
drop trigger if exists vendas_para_cs on public.vendas;
create trigger vendas_para_cs after insert on public.vendas for each row execute function public.venda_para_cs();

revoke all on function public._venda_token(text), public._venda_equipe(), public._lead_da_cindy(uuid), public._ja_comprou(uuid), public.venda_para_cs() from public, anon, authenticated;
revoke all on function public.vendas_para_ler(text, int, int), public.venda_sugerir(text, uuid, numeric, text, text, numeric) from public, anon, authenticated;
grant execute on function public.vendas_para_ler(text, int, int), public.venda_sugerir(text, uuid, numeric, text, text, numeric) to anon, authenticated, service_role;   -- o token decide
revoke all on function public.vendas_sugeridas(), public.recusar_venda_sugerida(uuid) from public, anon;
grant execute on function public.vendas_sugeridas(), public.recusar_venda_sugerida(uuid) to authenticated;

-- quem comprou na Máquina Óptica (desde 25/11) e não chegou ao CS entra agora; vendas mais antigas ficam como estão
do $$ declare r record; begin
  if to_regclass('public.clientes_cs') is null then return; end if;
  for r in select v.lead_id from public.vendas v where v.created_at >= '2026-11-25' and v.lead_id is not null and public._lead_da_cindy(v.lead_id)
            and not exists (select 1 from public.clientes_cs c where c.lead_id = v.lead_id) loop
    perform public.mover_lead_para_cs(r.lead_id);
  end loop;
end $$;

-- a Sabrina (CS) entra na conta da Cindy, só na sala Mentoria (sem e-mail aqui: o repositório é público)
do $$
declare v_user uuid; v_n int; v_conta uuid; v_sala uuid;
begin
  select count(*), (array_agg(id))[1] into v_n, v_user from public.profiles where display_name = 'Sabrina' and role = 'cs';
  select id into v_conta from public.contas where slug = 'cindy';
  select id into v_sala from public.salas where conta_id = v_conta and slug = 'mentoria' and arquivada_em is null;
  if v_n > 1 then raise exception 'mais de um perfil Sabrina/cs: escolher à mão'; end if;
  if v_n = 1 and v_conta is not null and v_sala is not null then
    insert into public.membros (conta_id, user_id, papel, salas_permitidas) values (v_conta, v_user, 'equipe', array[v_sala])
    on conflict (conta_id, user_id) do update set arquivado_em = null, salas_permitidas = excluded.salas_permitidas;
  end if;
end $$;
