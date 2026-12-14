-- SA-9b: antes de ligar o Agente SDR. UMA regra no banco diz se a IA pode responder a conversa; o trabalhador obedece e a Sede mostra.
--   · por padrão só lead novo: conversa que a equipe nunca tocou, sem histórico anterior, ainda em Novo/Conversando/Agendado
--   · "Devolver para a IA" libera aquele lead, mesmo antigo, até a equipe falar de novo
--   · modo teste (trava_telefones): só os números da lista; os outros seguem sendo registrados, sem resposta
--   · lead casado por DDD + 8 dígitos (com e sem 55, com e sem o nono dígito): não nasce lead repetido

-- mesma conta da Sede (apps/sede/src/comercial/regras.ts, chaveTel)
create or replace function public.atend_chave_tel(p text) returns text language sql immutable set search_path = '' as $$
  select case when length(s) = 11 and substr(s, 3, 1) = '9' then substr(s, 1, 2) || substr(s, 4) else s end
  from (select case when length(d) >= 12 and d like '55%' then substr(d, 3) else d end s
        from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') d) a) b
$$;

alter table public.atend_conexoes add column if not exists responder_a text not null default 'novos';
alter table public.atend_conexoes drop constraint if exists atend_conexoes_responder_a_check;
alter table public.atend_conexoes add constraint atend_conexoes_responder_a_check check (responder_a in ('novos', 'todos'));
alter table public.atend_conversas add column if not exists contato_antigo boolean not null default false;
alter table public.atend_mensagens add column if not exists importada boolean not null default false;
alter table public.leads add column if not exists ia_devolvida_em timestamptz;

-- a hora da devolução é a do banco (o relógio de quem clicou pode estar errado); vale também para o CRM antigo
create or replace function public.leads_ia_devolvida() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.agente_pausado is true then new.ia_devolvida_em := null;
  elsif old.agente_pausado is true or new.ia_devolvida_em is distinct from old.ia_devolvida_em then new.ia_devolvida_em := now();
  end if;
  return new;
end $$;
drop trigger if exists trg_leads_ia_devolvida on public.leads;
create trigger trg_leads_ia_devolvida before update of agente_pausado, ia_devolvida_em on public.leads
  for each row execute function public.leads_ia_devolvida();

-- 'pode' ou o motivo de a IA não responder
create or replace function public.atend_ia_estado(p_conversa_id bigint) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when not x.ativa or not x.ia_ativa or not exists (select 1 from public.agente_sdr a where a.ativo) then 'ia_desligada'
      when cardinality(x.trava_telefones) > 0
       and not exists (select 1 from unnest(x.trava_telefones) t where public.atend_chave_tel(t) = public.atend_chave_tel(c.telefone)) then 'fora_da_trava'
      when l.agente_pausado is true then 'conversa_pausada'
      when l.ia_devolvida_em >= coalesce(c.ultima_msg_equipe_em, '-infinity') then 'pode'
      when cardinality(x.trava_telefones) > 0 or x.responder_a = 'todos'
        then case when c.ultima_msg_equipe_em > now() - interval '2 hours' then 'equipe_falou' else 'pode' end
      when c.ultima_msg_equipe_em is not null then 'equipe_falou'
      when c.contato_antigo then 'contato_antigo'
      when l.status is not null and l.status not in ('novo', 'contato', 'call') then 'etapa_da_equipe'
      else 'pode' end
    from public.atend_conversas c
    join public.atend_conexoes x on x.id = c.conexao_id
    left join public.leads l on l.id = c.lead_id
    where c.id = p_conversa_id), 'sem_conversa')
$$;

-- o que a Sede mostra: a IA está ligada? em teste? de quais telefones (chave) ela cuida agora?
create or replace function public.comercial_ia() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare x record; v_chaves jsonb; v_teste jsonb;
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin', 'sdr')) then
    return jsonb_build_object('ligada', false, 'teste', false, 'chaves', '[]'::jsonb, 'chaves_teste', '[]'::jsonb);
  end if;
  select * into x from public.atend_conexoes where instancia = 'arvex-agente-sdr';
  if not found or not x.ativa or not x.ia_ativa or not exists (select 1 from public.agente_sdr a where a.ativo) then
    return jsonb_build_object('ligada', false, 'teste', false, 'chaves', '[]'::jsonb, 'chaves_teste', '[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(public.atend_chave_tel(t)), '[]'::jsonb) into v_teste from unnest(x.trava_telefones) t;
  select coalesce(jsonb_agg(distinct k), '[]'::jsonb) into v_chaves from (
    select public.atend_chave_tel(c.telefone) k from public.atend_conversas c where c.conexao_id = x.id and public.atend_ia_estado(c.id) = 'pode'
    union all   -- devolvido que ainda não escreveu desde que o atendente novo entrou
    select public.atend_chave_tel(l.tel) from public.leads l
     where l.ia_devolvida_em is not null and l.agente_pausado is not true and coalesce(l.tel, '') <> ''
       and not exists (select 1 from public.atend_conversas c where c.lead_id = l.id)
       and (cardinality(x.trava_telefones) = 0 or v_teste ? public.atend_chave_tel(l.tel))
  ) s;
  return jsonb_build_object('ligada', true, 'teste', cardinality(x.trava_telefones) > 0, 'chaves', v_chaves, 'chaves_teste', v_teste);
end $$;

-- cópia para o histórico: hora em ms e tipo de mídia como a ponte do WhatsApp já grava (sem isso o áudio perde o botão de ouvir)
create or replace function public.atend_copiar_para_historico() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_tel text; v_msg jsonb;
begin
  if new.importada or new.texto is null or new.texto = '' then return new; end if;
  select c.telefone into v_tel from public.atend_conversas c where c.id = new.conversa_id;
  v_msg := jsonb_build_object('type', case when new.autor = 'lead' then 'human' else 'ai' end,
    'content', replace(replace(replace(replace(replace(new.texto, '[AUDIO RECEBIDO]', '🎤 áudio'), '[FOTO RECEBIDA NO WHATSAPP]', '📷 imagem'),
                 '[VIDEO RECEBIDO]', '🎬 vídeo'), '[DOCUMENTO RECEBIDO]', '📎 documento'), '[FIGURINHA RECEBIDA]', 'figurinha'),
    'additional_kwargs', jsonb_strip_nulls(jsonb_build_object(
      'ts', (extract(epoch from new.criado_em) * 1000)::bigint,
      'operator', case when new.autor = 'equipe' then coalesce(new.por, 'Equipe (WhatsApp)') end,
      'media', case new.tipo when 'audio' then 'audio' when 'imagem' then 'image' when 'video' then 'video' when 'documento' then 'document' end,
      'wa_id', new.provedor_mensagem_id,
      'fonte', 'atendente')),
    'response_metadata', '{}'::jsonb);
  if new.autor = 'agente' and new.provedor_mensagem_id is not null then
    -- a ponte pode ter copiado antes, como se fosse a equipe: quem falou foi a IA
    insert into public.agente_sdr_historico (session_id, message, wa_id) values (v_tel, v_msg, new.provedor_mensagem_id)
    on conflict (wa_id) where wa_id is not null do update set message = excluded.message;
  else
    insert into public.agente_sdr_historico (session_id, message, wa_id) values (v_tel, v_msg, new.provedor_mensagem_id)
    on conflict do nothing;
  end if;
  return new;
end $$;

-- ingestão: igual à anterior, com lead casado pela chave, "contato antigo" e o histórico recente trazido para a IA não começar do zero
create or replace function public.atend_ingerir(p_conexao_id bigint, p_telefone text, p_texto text, p_tipo text, p_from_me boolean,
  p_nome text default null, p_wa_id text default null, p_por text default null, p_midia jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_cx record; v_tel text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g'); v_chave text; v_conv record; v_lead record;
  v_msg bigint; v_criada boolean := true; v_slug text; v_nova boolean := false;
begin
  select * into v_cx from public.atend_conexoes where id = p_conexao_id;
  if not found then return jsonb_build_object('ok', false, 'error', 'conexao_inexistente'); end if;
  if v_tel !~ '^[0-9]{8,20}$' then return jsonb_build_object('ok', false, 'error', 'telefone_invalido'); end if;
  v_chave := public.atend_chave_tel(v_tel);
  select c.* into v_conv from public.atend_conversas c where c.conexao_id = v_cx.id and c.telefone = v_tel;
  if not found then
    insert into public.atend_conversas as c (conta_id, conexao_id, telefone, nome)
    values (v_cx.conta_id, v_cx.id, v_tel, nullif(trim(p_nome), ''))
    on conflict (conexao_id, telefone) do update set nome = coalesce(c.nome, excluded.nome)
    returning * into v_conv;
    v_nova := true;
  elsif v_conv.nome is null and nullif(trim(p_nome), '') is not null then
    update public.atend_conversas set nome = trim(p_nome) where id = v_conv.id;
  end if;
  if v_nova then
    -- as últimas 30 falas que já existiam (menos a que está chegando), em ordem; não voltam para o histórico
    insert into public.atend_mensagens (conversa_id, conexao_id, from_me, autor, por, tipo, texto, provedor_mensagem_id, criado_em, importada)
    select v_conv.id, v_cx.id, q.ai, case when not q.ai then 'lead' when q.oper is null then 'agente' else 'equipe' end, q.oper,
           case q.media when 'audio' then 'audio' when 'image' then 'imagem' when 'video' then 'video' when 'document' then 'documento' else 'texto' end,
           q.texto, q.wa_id, q.em, true
      from (select h.id, h.wa_id, h.message->>'type' = 'ai' ai, h.message->'additional_kwargs'->>'operator' oper, h.message->'additional_kwargs'->>'media' media,
                   h.message->>'content' texto,
                   case when h.message->'additional_kwargs'->>'ts' ~ '^[0-9]{12,14}$' then to_timestamp((h.message->'additional_kwargs'->>'ts')::numeric / 1000) else now() end em
              from public.agente_sdr_historico h
             where public.atend_chave_tel(h.session_id) = v_chave and h.message->>'type' in ('ai', 'human') and coalesce(h.message->>'content', '') <> ''
               and h.wa_id is distinct from nullif(p_wa_id, '')
             order by h.id desc limit 30) q
     order by q.id
    on conflict (conexao_id, provedor_mensagem_id) where provedor_mensagem_id is not null do nothing;
    update public.atend_conversas c set contato_antigo = exists (
      select 1 from public.atend_mensagens m where m.conversa_id = c.id and m.importada and (m.from_me or m.criado_em < now() - interval '1 hour'))
     where c.id = v_conv.id;
  end if;
  if v_conv.lead_id is null then
    select l.* into v_lead from public.leads l where v_chave <> '' and public.atend_chave_tel(l.tel) = v_chave order by l.created_at desc limit 1;
    if not found and not p_from_me then
      select slug into v_slug from public.contas where id = v_cx.conta_id;
      insert into public.leads (nome, tel, status, origem, expert)
      values (coalesce(nullif(trim(p_nome), ''), v_tel), v_tel, 'contato', 'whatsapp-agente-sdr', case when v_slug = 'cindy' then 'Cindy' end)
      returning * into v_lead;
    end if;
    if v_lead.id is not null then update public.atend_conversas set lead_id = v_lead.id where id = v_conv.id; end if;
  else
    select l.* into v_lead from public.leads l where l.id = v_conv.lead_id;
  end if;
  insert into public.atend_mensagens (conversa_id, conexao_id, from_me, autor, por, tipo, texto, midia, provedor_mensagem_id)
  values (v_conv.id, v_cx.id, p_from_me, case when p_from_me then 'equipe' else 'lead' end,
          case when p_from_me then coalesce(p_por, 'Equipe (WhatsApp)') end,
          case when p_tipo in ('texto', 'audio', 'imagem', 'video', 'documento', 'figurinha') then p_tipo else 'outro' end,
          p_texto, p_midia, nullif(p_wa_id, ''))
  on conflict (conexao_id, provedor_mensagem_id) where provedor_mensagem_id is not null do nothing
  returning id into v_msg;
  if v_msg is null then
    v_criada := false;
    select id into v_msg from public.atend_mensagens where conexao_id = v_cx.id and provedor_mensagem_id = p_wa_id;
  end if;
  return jsonb_build_object('ok', true, 'contaId', v_cx.conta_id, 'conversaId', v_conv.id, 'mensagemId', v_msg, 'mensagemCriada', v_criada,
    'leadId', v_lead.id, 'parouPorPausado', coalesce(v_lead.agente_pausado, false), 'segueFluxoIA', not p_from_me and v_cx.ativa and v_cx.ia_ativa);
end $$;

-- privilégios: o trabalhador usa a regra; a Sede (pessoa logada) só lê o resumo
revoke execute on function public.atend_ia_estado(bigint), public.leads_ia_devolvida(), public.comercial_ia() from public, anon, authenticated;
grant execute on function public.atend_ia_estado(bigint) to service_role;
grant execute on function public.comercial_ia() to authenticated, service_role;
