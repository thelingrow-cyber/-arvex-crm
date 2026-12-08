-- SA-5 · 4.1 — eventos de trabalho dos funcionários de IA e os tokens deles (fatia 1b).
-- Regras [CRIT-6, CRIT-20, CRIT-25, FR-16]:
--   • o token só existe em claro na hora de gerar; o banco guarda o hash SHA-256;
--   • quem registra evento é a função registrar_evento, chamada só pelo servidor (service_role, pela Edge Function);
--     funcionário e conta saem do token, nunca do corpo da chamada;
--   • token revogado ou de funcionário arquivado é recusado; no máximo 30 eventos por minuto por token;
--   • evento não é apagado: some da leitura (excluido_em) e fica para auditoria.
-- Sem pgcrypto: gen_random_uuid() e sha256() já vêm no Postgres.

create table public.funcionarios_ia_tokens (
  id              uuid primary key default gen_random_uuid(),
  conta_id        uuid not null references public.contas(id) on delete restrict,
  funcionario_id  uuid not null references public.funcionarios_ia(id) on delete cascade,
  hash            text not null unique check (hash ~ '^[0-9a-f]{64}$'),
  rotulo          text,                                  -- onde ele roda, ex.: "máquina do Vitor"
  criado_por      uuid references auth.users(id) on delete set null,
  criado_em       timestamptz not null default now(),
  revogado_em     timestamptz,
  ultimo_uso_em   timestamptz
);
create index funcionarios_ia_tokens_funcionario_idx on public.funcionarios_ia_tokens (funcionario_id);

create table public.eventos_trabalho (
  id              uuid primary key default gen_random_uuid(),
  conta_id        uuid not null references public.contas(id) on delete restrict,
  funcionario_id  uuid not null references public.funcionarios_ia(id) on delete cascade,
  token_id        uuid references public.funcionarios_ia_tokens(id) on delete set null,
  tipo            text not null check (tipo in ('comecou', 'terminou', 'esperando_ok', 'erro', 'nota')),
  tarefa_codigo   text,                                  -- tarefa da mesma conta, quando o evento é sobre uma
  resumo          text check (char_length(resumo) <= 280),
  criado_em       timestamptz not null default now(),
  excluido_em     timestamptz
);
create index eventos_trabalho_conta_idx on public.eventos_trabalho (conta_id, criado_em desc) where excluido_em is null;
create index eventos_trabalho_token_idx on public.eventos_trabalho (token_id, criado_em desc);

alter table public.funcionarios_ia_tokens enable row level security;
alter table public.eventos_trabalho       enable row level security;

-- tokens: só o diretor da conta vê (o hash de um token aleatório de 244 bits não revela o token)
create policy tokens_diretor_ver on public.funcionarios_ia_tokens for select to authenticated using (public.sou_diretor(conta_id));
-- eventos: quem é da conta vê; excluído some para todos
create policy eventos_ver on public.eventos_trabalho for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy eventos_sem_excluidos on public.eventos_trabalho as restrictive for select to authenticated using (excluido_em is null);

-- ninguém escreve direto nessas tabelas pela API: só pelas funções abaixo
revoke all on public.funcionarios_ia_tokens, public.eventos_trabalho from anon;                       -- sem login, nada
revoke insert, update, delete on public.funcionarios_ia_tokens, public.eventos_trabalho from authenticated;
grant select on public.funcionarios_ia_tokens, public.eventos_trabalho to authenticated;

-- gera um token para um funcionário; devolve o token em claro UMA vez (só o diretor da conta)
create function public.gerar_token_funcionario(p_funcionario uuid, p_rotulo text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare v_conta uuid; v_token text;
begin
  select f.conta_id into v_conta from public.funcionarios_ia f where f.id = p_funcionario and f.arquivado_em is null;
  if v_conta is null or not public.sou_diretor(v_conta) then
    raise exception 'só o diretor da conta gera token para este funcionário' using errcode = '42501';
  end if;
  v_token := 'arvx_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash, rotulo, criado_por)
  values (v_conta, p_funcionario, encode(sha256(convert_to(v_token, 'UTF8')), 'hex'), p_rotulo, (select auth.uid()));
  return v_token;
end $$;

-- revoga um token (só o diretor da conta); revogar de novo não faz nada
create function public.revogar_token_funcionario(p_token_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.funcionarios_ia_tokens t where t.id = p_token_id and public.sou_diretor(t.conta_id)) then
    raise exception 'só o diretor da conta revoga este token' using errcode = '42501';
  end if;
  update public.funcionarios_ia_tokens set revogado_em = now() where id = p_token_id and revogado_em is null;
end $$;

-- registra um evento a partir do token. Chamada só pelo servidor (Edge Function registrar-evento, service_role).
-- Erros: AX401 = token inválido, revogado ou de funcionário arquivado; AX429 = mais de 30 eventos no último minuto.
create function public.registrar_evento(p_token text, p_tipo text, p_resumo text default null, p_tarefa text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v public.funcionarios_ia_tokens%rowtype; v_id uuid; v_tarefa text;
begin
  select t.* into v from public.funcionarios_ia_tokens t
    join public.funcionarios_ia f on f.id = t.funcionario_id and f.arquivado_em is null
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null;
  if v.id is null then raise exception 'token inválido ou revogado' using errcode = 'AX401'; end if;
  if (select count(*) from public.eventos_trabalho e where e.token_id = v.id and e.criado_em > now() - interval '1 minute') >= 30 then
    raise exception 'limite de 30 eventos por minuto' using errcode = 'AX429';
  end if;
  -- tarefa citada só vale se for da mesma conta do token
  select pt.codigo into v_tarefa from public.projetos_tarefas pt where pt.codigo = p_tarefa and pt.conta_id = v.conta_id;
  insert into public.eventos_trabalho (conta_id, funcionario_id, token_id, tipo, tarefa_codigo, resumo)
  values (v.conta_id, v.funcionario_id, v.id, p_tipo, v_tarefa, left(p_resumo, 280))
  returning id into v_id;
  update public.funcionarios_ia_tokens set ultimo_uso_em = now() where id = v.id;
  return v_id;
end $$;

-- tira um evento da leitura (exclusão lógica), só o diretor da conta
create function public.excluir_evento(p_evento uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.eventos_trabalho e set excluido_em = now()
   where e.id = p_evento and e.excluido_em is null and public.sou_diretor(e.conta_id);
  if not found then raise exception 'evento não encontrado ou sem permissão' using errcode = '42501'; end if;
end $$;

revoke execute on function public.gerar_token_funcionario(uuid, text), public.revogar_token_funcionario(uuid),
  public.registrar_evento(text, text, text, text), public.excluir_evento(uuid) from public, anon, authenticated;
grant execute on function public.gerar_token_funcionario(uuid, text), public.revogar_token_funcionario(uuid), public.excluir_evento(uuid) to authenticated;
grant execute on function public.registrar_evento(text, text, text, text) to service_role;

-- sede ao vivo (SA-6 · 4.8): eventos entram no Realtime, filtrados pela RLS de quem assina
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.eventos_trabalho;
  end if;
end $$;
