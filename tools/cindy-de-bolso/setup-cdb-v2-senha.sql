-- Cindy de Bolso v2: login com e-mail + senha e sessões. Projeto Supabase arvex-crm.
-- Aditivo: só acrescenta coluna e tabela. RLS ligado e sem policy (só a Edge Function acessa).

alter table public.cdb_alunas add column if not exists senha_hash text; -- pbkdf2$iter$sal$hash (base64)

create table if not exists public.cdb_sessoes (
  token_hash text primary key,          -- sha256 (hex) do token; o token em si nunca é guardado
  email text not null references public.cdb_alunas(email) on delete cascade,
  criado_em timestamptz not null default now(),
  expira_em timestamptz not null
);
create index if not exists cdb_sessoes_email on public.cdb_sessoes(email);
alter table public.cdb_sessoes enable row level security;
