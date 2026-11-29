-- Cindy de Bolso v1: acesso, uso e conversas. Projeto Supabase arvex-crm.
-- Tabelas com RLS ligado e SEM policy: só a Edge Function (service role) lê e escreve.
-- Aditivo: não altera nenhuma tabela existente.

create table if not exists public.cdb_alunas (
  email text primary key,
  nome text,
  origem text default 'manual',          -- manual | kiwify | teste
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.cdb_uso (
  email text not null,
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date,
  msgs int not null default 0,
  tokens_in bigint not null default 0,
  tokens_out bigint not null default 0,
  primary key (email, dia)
);

create table if not exists public.cdb_conversas (
  id bigserial primary key,
  email text not null,
  funcao text,
  pergunta text,
  resposta text,
  tokens_in int,
  tokens_cache int,
  tokens_out int,
  criado_em timestamptz not null default now()
);

alter table public.cdb_alunas enable row level security;
alter table public.cdb_uso enable row level security;
alter table public.cdb_conversas enable row level security;

-- Conta 1 mensagem do dia e devolve o total (para o limite diário).
create or replace function public.cdb_contar(p_email text, p_in bigint, p_out bigint)
returns int language sql security definer set search_path = public as $$
  insert into cdb_uso(email, msgs, tokens_in, tokens_out) values (p_email, 1, p_in, p_out)
  on conflict (email, dia) do update set msgs = cdb_uso.msgs + 1,
    tokens_in = cdb_uso.tokens_in + excluded.tokens_in,
    tokens_out = cdb_uso.tokens_out + excluded.tokens_out
  returning msgs;
$$;
revoke all on function public.cdb_contar(text, bigint, bigint) from public, anon, authenticated;

-- Acesso de teste da equipe ARVEX.
insert into public.cdb_alunas(email, nome, origem)
values ('teste@maquinaoptica.app', 'Teste ARVEX', 'teste')
on conflict do nothing;
