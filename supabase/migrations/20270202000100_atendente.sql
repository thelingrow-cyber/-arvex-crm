-- Atendente (Agente SDR nas Conversas da Sede) — plano: docs/stories/sistema-arvex/plan/atendente-sdr.md
-- Porta enxuta das filas do atendente da Viziom (SAASOPTICO/tools/sql/redesenho/005_inbox_outbox.sql) para o banco da ARVEX:
--   atend_conexoes / atend_conversas / atend_mensagens  = o que na Viziom era SAAS_Conexões / SAAS_Conversas_Agentes / SAAS_Mensagens
--   caixa_entrada  evento bruto da Evolution, idempotente, serializado por conversa (chave_ordem)
--   fila_atendimento  1 linha por conversa; versão sobe a cada mensagem do lead (rajada) e quando a equipe fala (cancela a IA)
--   caixa_saida    1 linha por balão a enviar, em ordem por destino; "incerta" = não se sabe se saiu → reconciliar, nunca reenviar às cegas
--   eventos_atendimento  telemetria do trabalhador (recebida, decidida, respondida, enviada, pausada...)
-- Cada mensagem gravada em atend_mensagens é copiada para agente_sdr_historico (formato da Carol/CRM, wa_id único),
-- que é onde a Sede lê a conversa (aba Conversas e Ao vivo). Nada aqui é do navegador: só service_role.

-- ---------------------------------------------------------------- conexão, conversa, mensagem
create table if not exists public.atend_conexoes (
  id bigint generated always as identity primary key,
  conta_id uuid not null references public.contas(id) on delete cascade,
  provedor text not null default 'evolution' check (provedor in ('evolution', 'simulador')),
  instancia text not null unique check (length(instancia) between 1 and 120),
  ativa boolean not null default true,
  -- a IA responde só com isto ligado (nasce desligada, como toda rotina); sem isto o trabalhador só registra
  ia_ativa boolean not null default false,
  -- telefones liberados no modo teste (vazio = todos, quando ia_ativa); a "trava" da Viziom
  trava_telefones text[] not null default '{}',
  aviso_destino text,               -- número da equipe para avisos (abrir_atendimento / avisar_humano)
  criado_em timestamptz not null default now()
);
comment on table public.atend_conexoes is 'Instância do WhatsApp atendida pelo Agente SDR. ia_ativa nasce false; trava_telefones = modo teste.';

create table if not exists public.atend_conversas (
  id bigint generated always as identity primary key,
  conta_id uuid not null references public.contas(id) on delete cascade,
  conexao_id bigint not null references public.atend_conexoes(id) on delete cascade,
  telefone text not null check (telefone ~ '^[0-9]{8,20}$'),
  nome text,
  lead_id uuid references public.leads(id) on delete set null,
  categoria text,                   -- classificação do remetente (cliente, equipe, fornecedor…) vinda das regras
  ultima_msg_cliente_em timestamptz,
  ultima_msg_equipe_em timestamptz,
  ultima_msg_ia_em timestamptz,
  primeira_msg_cliente_em timestamptz,
  origem text,
  resumo jsonb,                     -- resumo do histórico longo (5.1 da Viziom)
  criado_em timestamptz not null default now(),
  unique (conexao_id, telefone)
);
create index if not exists atend_conversas_lead_idx on public.atend_conversas (lead_id);

create table if not exists public.atend_mensagens (
  id bigint generated always as identity primary key,
  conversa_id bigint not null references public.atend_conversas(id) on delete cascade,
  conexao_id bigint not null references public.atend_conexoes(id) on delete cascade,
  from_me boolean not null,
  autor text not null check (autor in ('lead', 'agente', 'equipe')),
  por text,                         -- quem da equipe (nome) quando autor = equipe
  tipo text not null default 'texto' check (tipo in ('texto', 'audio', 'imagem', 'video', 'documento', 'figurinha', 'outro')),
  texto text,
  midia jsonb,
  provedor_mensagem_id text,
  criado_em timestamptz not null default now()
);
create unique index if not exists atend_mensagens_provedor_uq on public.atend_mensagens (conexao_id, provedor_mensagem_id) where provedor_mensagem_id is not null;
create index if not exists atend_mensagens_conversa_idx on public.atend_mensagens (conversa_id, id);

-- cópia para o histórico que a Sede (e o CRM) leem: session_id = telefone, message = formato LangChain, wa_id único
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
drop trigger if exists atend_mensagens_historico on public.atend_mensagens;
create trigger atend_mensagens_historico after insert on public.atend_mensagens
  for each row execute function public.atend_copiar_para_historico();

-- ---------------------------------------------------------------- caixa de entrada
create table if not exists public.caixa_entrada (
  id bigint generated always as identity primary key,
  recebido_em timestamptz not null default now(),
  provedor text not null check (provedor in ('evolution', 'simulador')),
  conexao_id bigint references public.atend_conexoes(id) on delete cascade,
  chave_evento text not null check (length(chave_evento) between 1 and 300),
  tipo_evento text not null check (length(tipo_evento) between 1 and 80),
  chave_ordem text not null check (length(chave_ordem) between 1 and 300),
  payload jsonb not null,
  estado text not null default 'pendente' check (estado in ('pendente', 'processando', 'processado', 'ignorado', 'morto')),
  tentativas integer not null default 0,
  proximo_em timestamptz not null default now(),
  reservado_por text,
  reservado_ate timestamptz,
  processado_em timestamptz,
  ultimo_erro text,
  resultado jsonb
);
create unique index if not exists caixa_entrada_evento_uq on public.caixa_entrada (provedor, (coalesce(conexao_id, 0::bigint)), chave_evento);
create index if not exists caixa_entrada_fila_idx on public.caixa_entrada (proximo_em, id) where estado in ('pendente', 'processando');
create index if not exists caixa_entrada_ordem_idx on public.caixa_entrada (chave_ordem, id) where estado in ('pendente', 'processando');

create or replace function public.caixa_entrada_registrar(p_provedor text, p_conexao_id bigint, p_chave_evento text, p_tipo_evento text, p_chave_ordem text, p_payload jsonb)
returns table (evento_id bigint, novo boolean) language plpgsql set search_path = '' as $$
declare v_id bigint;
begin
  insert into public.caixa_entrada as ce (provedor, conexao_id, chave_evento, tipo_evento, chave_ordem, payload)
  values (p_provedor, p_conexao_id, p_chave_evento, p_tipo_evento, p_chave_ordem, p_payload)
  on conflict (provedor, (coalesce(conexao_id, 0::bigint)), chave_evento) do nothing
  returning ce.id into v_id;
  if v_id is not null then return query select v_id, true; return; end if;
  select ce.id into v_id from public.caixa_entrada ce
   where ce.provedor = p_provedor and coalesce(ce.conexao_id, 0::bigint) = coalesce(p_conexao_id, 0::bigint) and ce.chave_evento = p_chave_evento;
  return query select v_id, false;
end $$;

create or replace function public.caixa_entrada_reservar(p_worker text, p_limite integer default 20, p_prazo interval default interval '2 minutes')
returns setof public.caixa_entrada language sql set search_path = '' as $$
  with candidatos as (
    select e.id from public.caixa_entrada e
     where e.estado in ('pendente', 'processando') and e.proximo_em <= now()
       and (e.estado = 'pendente' or e.reservado_ate < now())
       and not exists (select 1 from public.caixa_entrada a where a.chave_ordem = e.chave_ordem and a.id < e.id and a.estado in ('pendente', 'processando'))
     order by e.proximo_em, e.id limit greatest(p_limite, 1) for update skip locked)
  update public.caixa_entrada e
     set estado = 'processando', reservado_por = p_worker, reservado_ate = now() + p_prazo, tentativas = e.tentativas + 1
    from candidatos c where e.id = c.id
  returning e.*;
$$;

create or replace function public.caixa_entrada_concluir(p_id bigint, p_worker text, p_estado text, p_resultado jsonb default null, p_erro text default null, p_max_tentativas integer default 8)
returns boolean language plpgsql set search_path = '' as $$
declare v_linhas integer;
begin
  if p_estado not in ('processado', 'ignorado', 'erro') then raise exception 'estado inválido: %', p_estado using errcode = '22023'; end if;
  update public.caixa_entrada e
     set estado = case when p_estado <> 'erro' then p_estado when e.tentativas >= p_max_tentativas then 'morto' else 'pendente' end,
         proximo_em = case when p_estado = 'erro' then now() + least(interval '5 seconds' * power(2, e.tentativas), interval '30 minutes') else e.proximo_em end,
         processado_em = case when p_estado <> 'erro' then now() else null end,
         ultimo_erro = left(p_erro, 2000), resultado = coalesce(p_resultado, e.resultado), reservado_por = null, reservado_ate = null
   where e.id = p_id and e.reservado_por = p_worker and e.estado = 'processando';
  get diagnostics v_linhas = row_count;
  return v_linhas = 1;
end $$;

-- ---------------------------------------------------------------- fila de atendimento (rajada + cancelamento)
create table if not exists public.fila_atendimento (
  conversa_id bigint primary key references public.atend_conversas(id) on delete cascade,
  conta_id uuid not null references public.contas(id) on delete cascade,
  conexao_id bigint not null references public.atend_conexoes(id) on delete cascade,
  estado text not null default 'aguardando' check (estado in ('aguardando', 'processando', 'ocioso')),
  versao bigint not null default 1,
  executar_apos timestamptz not null default now(),
  ultima_mensagem_id bigint,
  motivo_ultimo text,
  tentativas integer not null default 0,
  reservado_por text,
  reservado_ate timestamptz,
  ultimo_erro text,
  atualizado_em timestamptz not null default now()
);
create index if not exists fila_atendimento_pronta_idx on public.fila_atendimento (executar_apos) where estado in ('aguardando', 'processando');

create or replace function public.fila_atendimento_agendar(p_conversa_id bigint, p_mensagem_id bigint, p_janela interval default interval '8 seconds')
returns bigint language plpgsql set search_path = '' as $$
declare v_versao bigint; v_conexao bigint; v_conta uuid;
begin
  select c.conexao_id, c.conta_id into v_conexao, v_conta from public.atend_conversas c where c.id = p_conversa_id;
  if v_conexao is null then raise exception 'conversa % inexistente', p_conversa_id using errcode = '23503'; end if;
  insert into public.fila_atendimento as f (conversa_id, conta_id, conexao_id, estado, versao, executar_apos, ultima_mensagem_id, motivo_ultimo)
  values (p_conversa_id, v_conta, v_conexao, 'aguardando', 1, now() + p_janela, p_mensagem_id, 'mensagem_cliente')
  on conflict (conversa_id) do update
     set versao = f.versao + 1,
         estado = case when f.estado = 'processando' and f.reservado_ate >= now() then 'processando' else 'aguardando' end,
         executar_apos = now() + p_janela, ultima_mensagem_id = p_mensagem_id, motivo_ultimo = 'mensagem_cliente', atualizado_em = now()
  returning f.versao into v_versao;
  return v_versao;
end $$;

create or replace function public.fila_atendimento_cancelar(p_conversa_id bigint, p_motivo text)
returns integer language plpgsql set search_path = '' as $$
declare v_canceladas integer;
begin
  update public.fila_atendimento
     set versao = versao + 1, estado = 'ocioso', motivo_ultimo = left(p_motivo, 200), reservado_por = null, reservado_ate = null, atualizado_em = now()
   where conversa_id = p_conversa_id;
  update public.caixa_saida set estado = 'cancelada', cancelada_motivo = left(p_motivo, 200)
   where conversa_id = p_conversa_id and origem = 'ia' and estado = 'pendente';
  get diagnostics v_canceladas = row_count;
  return v_canceladas;
end $$;

create or replace function public.fila_atendimento_reservar(p_worker text, p_limite integer default 8, p_prazo interval default interval '3 minutes')
returns setof public.fila_atendimento language sql set search_path = '' as $$
  with candidatos as (
    select f.conversa_id from public.fila_atendimento f
     where f.executar_apos <= now() and (f.estado = 'aguardando' or (f.estado = 'processando' and f.reservado_ate < now()))
     order by f.executar_apos limit greatest(p_limite, 1) for update skip locked)
  update public.fila_atendimento f
     set estado = 'processando', reservado_por = p_worker, reservado_ate = now() + p_prazo, tentativas = f.tentativas + 1, atualizado_em = now()
    from candidatos c where f.conversa_id = c.conversa_id
  returning f.*;
$$;

create or replace function public.fila_atendimento_concluir(p_conversa_id bigint, p_worker text, p_versao_lida bigint, p_erro text default null)
returns text language plpgsql set search_path = '' as $$
declare v_estado text;
begin
  update public.fila_atendimento f
     set estado = case when f.versao = p_versao_lida and p_erro is null then 'ocioso'
                       when f.versao = p_versao_lida and f.tentativas >= 5 then 'ocioso' else 'aguardando' end,
         executar_apos = case when p_erro is not null and f.versao = p_versao_lida
                              then now() + least(interval '10 seconds' * power(2, f.tentativas), interval '10 minutes') else f.executar_apos end,
         tentativas = case when f.versao = p_versao_lida and p_erro is null then 0 else f.tentativas end,
         ultimo_erro = left(p_erro, 2000), reservado_por = null, reservado_ate = null, atualizado_em = now()
   where f.conversa_id = p_conversa_id and f.reservado_por = p_worker
  returning f.estado into v_estado;
  return coalesce(v_estado, 'reserva_perdida');
end $$;

-- ---------------------------------------------------------------- caixa de saída
create table if not exists public.caixa_saida (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  conta_id uuid not null references public.contas(id) on delete cascade,
  conexao_id bigint not null references public.atend_conexoes(id) on delete cascade,
  conversa_id bigint references public.atend_conversas(id) on delete cascade,
  destino text not null check (length(destino) between 5 and 120),
  chave_operacao text not null unique check (length(chave_operacao) between 1 and 300),
  origem text not null check (origem in ('ia', 'cadencia', 'operacao', 'humano', 'aviso')),
  tipo text not null check (tipo in ('texto', 'imagem', 'audio', 'documento', 'presenca')),
  conteudo jsonb not null,
  ordem integer not null default 0,
  digitando_ms integer not null default 0 check (digitando_ms between 0 and 30000),
  nao_antes_de timestamptz not null default now(),
  estado text not null default 'pendente' check (estado in ('pendente', 'enviando', 'enviada', 'falhou', 'incerta', 'cancelada')),
  tentativas integer not null default 0,
  reservado_por text,
  reservado_ate timestamptz,
  provedor_mensagem_id text,
  resposta_provedor jsonb,
  ultimo_erro text,
  enviada_em timestamptz,
  cancelada_motivo text,
  mensagem_id bigint references public.atend_mensagens(id) on delete set null
);
create index if not exists caixa_saida_fila_idx on public.caixa_saida (nao_antes_de, id) where estado in ('pendente', 'enviando');
create index if not exists caixa_saida_destino_idx on public.caixa_saida (conexao_id, destino, id) where estado in ('pendente', 'enviando', 'incerta');
create index if not exists caixa_saida_conversa_idx on public.caixa_saida (conversa_id, criado_em desc);

create or replace function public.caixa_saida_gravar_resposta(p_conversa_id bigint, p_worker text, p_versao_lida bigint, p_destino text, p_partes jsonb)
returns boolean language plpgsql set search_path = '' as $$
declare f record; p jsonb; i integer := 0;
begin
  select * into f from public.fila_atendimento where conversa_id = p_conversa_id for update;
  if not found or f.versao <> p_versao_lida or f.reservado_por is distinct from p_worker then return false; end if;
  for p in select value from jsonb_array_elements(p_partes) loop
    insert into public.caixa_saida (conta_id, conexao_id, conversa_id, destino, chave_operacao, origem, tipo, conteudo, ordem, digitando_ms)
    values (f.conta_id, f.conexao_id, p_conversa_id, p_destino, format('ia:%s:%s:%s', p_conversa_id, p_versao_lida, i), 'ia',
            coalesce(p->>'tipo', 'texto'), coalesce(p->'conteudo', '{}'::jsonb), i,
            least(greatest(coalesce((p->>'digitando_ms')::integer, 0), 0), 30000))
    on conflict (chave_operacao) do nothing;
    i := i + 1;
  end loop;
  return true;
end $$;

create or replace function public.caixa_saida_reservar(p_worker text, p_limite integer default 20, p_prazo interval default interval '1 minute')
returns setof public.caixa_saida language sql set search_path = '' as $$
  with candidatos as (
    select s.id from public.caixa_saida s
     where s.estado = 'pendente' and s.nao_antes_de <= now()
       and not exists (select 1 from public.caixa_saida a where a.conexao_id = s.conexao_id and a.destino = s.destino
                          and a.estado in ('pendente', 'enviando', 'incerta') and (a.criado_em, a.ordem, a.id) < (s.criado_em, s.ordem, s.id))
     order by s.nao_antes_de, s.id limit greatest(p_limite, 1) for update skip locked)
  update public.caixa_saida s
     set estado = 'enviando', reservado_por = p_worker, reservado_ate = now() + p_prazo, tentativas = s.tentativas + 1
    from candidatos c where s.id = c.id
  returning s.*;
$$;

create or replace function public.caixa_saida_concluir(p_id bigint, p_worker text, p_estado text, p_provedor_mensagem_id text default null,
  p_resposta jsonb default null, p_erro text default null, p_mensagem_id bigint default null, p_max_tentativas integer default 5)
returns boolean language plpgsql set search_path = '' as $$
declare v_linhas integer;
begin
  if p_estado not in ('enviada', 'falhou', 'incerta', 'reagendar') then raise exception 'estado inválido: %', p_estado using errcode = '22023'; end if;
  update public.caixa_saida s
     set estado = case when p_estado <> 'reagendar' then p_estado when s.tentativas >= p_max_tentativas then 'falhou' else 'pendente' end,
         nao_antes_de = case when p_estado = 'reagendar' then now() + least(interval '5 seconds' * power(2, s.tentativas), interval '15 minutes') else s.nao_antes_de end,
         provedor_mensagem_id = coalesce(p_provedor_mensagem_id, s.provedor_mensagem_id), resposta_provedor = coalesce(p_resposta, s.resposta_provedor),
         ultimo_erro = left(p_erro, 2000), enviada_em = case when p_estado = 'enviada' then now() else s.enviada_em end,
         mensagem_id = coalesce(p_mensagem_id, s.mensagem_id), reservado_por = null, reservado_ate = null
   where s.id = p_id and s.reservado_por = p_worker and s.estado = 'enviando';
  get diagnostics v_linhas = row_count;
  return v_linhas = 1;
end $$;

create or replace function public.caixa_saida_marcar_incertas() returns integer language plpgsql set search_path = '' as $$
declare n integer;
begin
  update public.caixa_saida set estado = 'incerta', ultimo_erro = coalesce(ultimo_erro, 'reserva vencida durante o envio'), reservado_por = null, reservado_ate = null
   where estado = 'enviando' and reservado_ate < now();
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.caixa_saida_reconciliar(p_id bigint, p_resultado text, p_provedor_mensagem_id text default null, p_motivo text default null)
returns boolean language plpgsql set search_path = '' as $$
declare n integer;
begin
  if p_resultado not in ('enviada', 'reenviar', 'cancelada') then raise exception 'resultado inválido: %', p_resultado using errcode = '22023'; end if;
  update public.caixa_saida
     set estado = case p_resultado when 'reenviar' then 'pendente' else p_resultado end,
         provedor_mensagem_id = coalesce(p_provedor_mensagem_id, provedor_mensagem_id),
         enviada_em = case when p_resultado = 'enviada' then coalesce(enviada_em, now()) else enviada_em end,
         cancelada_motivo = case when p_resultado = 'cancelada' then left(p_motivo, 200) else cancelada_motivo end,
         ultimo_erro = coalesce(left(p_motivo, 2000), ultimo_erro)
   where id = p_id and estado = 'incerta';
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- ---------------------------------------------------------------- telemetria
create table if not exists public.eventos_atendimento (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  conexao_id bigint references public.atend_conexoes(id) on delete cascade,
  conversa_id bigint references public.atend_conversas(id) on delete cascade,
  chave text,
  etapa text not null check (etapa in ('recebida', 'ignorada', 'decidida', 'respondida', 'enviada', 'falhou', 'pausada', 'transferida', 'alarme')),
  motivo text,
  detalhe jsonb
);
create unique index if not exists eventos_atendimento_chave_uq on public.eventos_atendimento (chave) where chave is not null;
create index if not exists eventos_atendimento_conversa_idx on public.eventos_atendimento (conversa_id, criado_em desc);

-- ---------------------------------------------------------------- ingestão: conversa, lead e mensagem num passo só
-- O telefone casa com o lead como o CRM faz (dígitos, com ou sem 55). Lead que escreve e não existe nasce em
-- "Conversando" na empresa da instância (expert Cindy quando a instância é da Cindy), como a ponte F1 fazia.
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

-- mover o card do lead da conversa só se ele ainda estiver em p_de (sem corrida com a equipe); o histórico grava "agente-sdr"
create or replace function public.atend_mover_lead(p_conversa_id bigint, p_de text, p_para text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_lead uuid; n integer;
begin
  select lead_id into v_lead from public.atend_conversas where id = p_conversa_id;
  if v_lead is null then return false; end if;
  perform set_config('request.jwt.claim.email', 'agente-sdr', true);
  update public.leads set status = p_para where id = v_lead and status is not distinct from p_de and status <> p_para;
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- ---------------------------------------------------------------- privilégios: só o trabalhador (service_role)
alter table public.atend_conexoes enable row level security;
alter table public.atend_conversas enable row level security;
alter table public.atend_mensagens enable row level security;
alter table public.caixa_entrada enable row level security;
alter table public.fila_atendimento enable row level security;
alter table public.caixa_saida enable row level security;
alter table public.eventos_atendimento enable row level security;
revoke all on public.atend_conexoes, public.atend_conversas, public.atend_mensagens, public.caixa_entrada, public.fila_atendimento, public.caixa_saida, public.eventos_atendimento from anon, authenticated;
grant all on public.atend_conexoes, public.atend_conversas, public.atend_mensagens, public.caixa_entrada, public.fila_atendimento, public.caixa_saida, public.eventos_atendimento to service_role;

do $$
declare s text;
begin
  foreach s in array array[
    'public.atend_copiar_para_historico()',
    'public.atend_ingerir(bigint, text, text, text, boolean, text, text, text, jsonb)',
    'public.atend_mover_lead(bigint, text, text)',
    'public.caixa_entrada_registrar(text, bigint, text, text, text, jsonb)',
    'public.caixa_entrada_reservar(text, integer, interval)',
    'public.caixa_entrada_concluir(bigint, text, text, jsonb, text, integer)',
    'public.fila_atendimento_agendar(bigint, bigint, interval)',
    'public.fila_atendimento_cancelar(bigint, text)',
    'public.fila_atendimento_reservar(text, integer, interval)',
    'public.fila_atendimento_concluir(bigint, text, bigint, text)',
    'public.caixa_saida_gravar_resposta(bigint, text, bigint, text, jsonb)',
    'public.caixa_saida_reservar(text, integer, interval)',
    'public.caixa_saida_concluir(bigint, text, text, text, jsonb, text, bigint, integer)',
    'public.caixa_saida_marcar_incertas()',
    'public.caixa_saida_reconciliar(bigint, text, text, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon, authenticated', s);
    if s <> 'public.atend_copiar_para_historico()' then execute format('grant execute on function %s to service_role', s); end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- a instância do Agente SDR (número da SDR), na empresa Cindy, IA desligada
insert into public.atend_conexoes (conta_id, instancia, ia_ativa)
select c.id, 'arvex-agente-sdr', false from public.contas c where c.slug = 'cindy'
on conflict (instancia) do nothing;
