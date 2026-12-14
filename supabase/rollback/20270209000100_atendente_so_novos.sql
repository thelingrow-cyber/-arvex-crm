-- Volta da 20270209000100_atendente_so_novos.sql: funções como na 20270202000100; a IA precisa estar desligada antes.
begin;
update public.atend_conexoes set ia_ativa = false;
drop trigger if exists trg_leads_ia_devolvida on public.leads;
drop function if exists public.leads_ia_devolvida(), public.comercial_ia(), public.atend_ia_estado(bigint);
create or replace function public.atend_copiar_para_historico() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_tel text;
begin
  if new.texto is null or new.texto = '' then return new; end if;
  select c.telefone into v_tel from public.atend_conversas c where c.id = new.conversa_id;
  insert into public.agente_sdr_historico (session_id, message, wa_id)
  values (v_tel,
          jsonb_build_object('type', case when new.autor = 'lead' then 'human' else 'ai' end,
                             'content', new.texto,
                             'additional_kwargs', jsonb_strip_nulls(jsonb_build_object(
                               'ts', to_char(new.criado_em at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
                               'operator', case when new.autor = 'equipe' then coalesce(new.por, 'Equipe (WhatsApp)') end,
                               'wa_id', new.provedor_mensagem_id,
                               'fonte', 'atendente')),
                             'response_metadata', '{}'::jsonb),
          new.provedor_mensagem_id)
  on conflict do nothing;
  return new;
end $$;
create or replace function public.atend_ingerir(p_conexao_id bigint, p_telefone text, p_texto text, p_tipo text, p_from_me boolean,
  p_nome text default null, p_wa_id text default null, p_por text default null, p_midia jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_cx record; v_tel text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g'); v_conv record; v_lead record; v_msg bigint; v_criada boolean := true; v_slug text;
begin
  select * into v_cx from public.atend_conexoes where id = p_conexao_id;
  if not found then return jsonb_build_object('ok', false, 'error', 'conexao_inexistente'); end if;
  if v_tel !~ '^[0-9]{8,20}$' then return jsonb_build_object('ok', false, 'error', 'telefone_invalido'); end if;
  insert into public.atend_conversas as c (conta_id, conexao_id, telefone, nome)
  values (v_cx.conta_id, v_cx.id, v_tel, nullif(trim(p_nome), ''))
  on conflict (conexao_id, telefone) do update set nome = coalesce(c.nome, excluded.nome)
  returning * into v_conv;
  if v_conv.lead_id is null then
    select l.* into v_lead from public.leads l
     where regexp_replace(coalesce(l.tel, ''), '\D', '', 'g') in (v_tel, regexp_replace(v_tel, '^55', ''), '55' || regexp_replace(v_tel, '^55', ''))
     order by l.created_at desc limit 1;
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
drop function if exists public.atend_chave_tel(text);
alter table public.leads drop column if exists ia_devolvida_em;
delete from public.atend_mensagens where importada;
alter table public.atend_mensagens drop column if exists importada;
alter table public.atend_conversas drop column if exists contato_antigo;
alter table public.atend_conexoes drop column if exists responder_a;
commit;
