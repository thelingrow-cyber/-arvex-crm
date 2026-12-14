-- BASE DE TESTE (PGlite e ensaio), espelho só-leitura de 08/12/2026 das tabelas da pipeline e do financeiro do CRM.
-- NUNCA aplicar em produção. Colunas e tipos iguais aos da produção (information_schema).
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(), nome text not null, tel text, expert text, origem text, resp text, ticket numeric,
  status text default 'novo', socio text, obs text, data_call text, proximo_passo text, motivo_perda text,
  activities jsonb default '[]'::jsonb, created_at timestamptz default now(), closer text, posicao double precision,
  agente_pausado boolean not null default false, atendente text, owner_id uuid, reabordar_em date
);
create table if not exists public.status_history (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null, de text, para text not null,
  at timestamptz not null default now(), por text, origem text not null default 'trigger'
);
create or replace function public.log_status_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into status_history (lead_id, de, para, por, origem) values (new.id, old.status, new.status, coalesce(auth.email(), 'system'), 'trigger');
  return new;
end $$;
drop trigger if exists trg_leads_status_history on public.leads;
create trigger trg_leads_status_history after update of status on public.leads
  for each row when (old.status is distinct from new.status) execute function public.log_status_change();
create table if not exists public.calls_agendadas (lead_id uuid, nome text, tel text, resp text, closer text, expert text, call_em timestamptz);
create table if not exists public.agente_sdr_historico (id serial primary key, session_id varchar not null, message jsonb not null, wa_id text);
create table if not exists public.vendas (
  id uuid primary key default gen_random_uuid(), lead_id uuid, cliente text not null, valor_total numeric not null default 0, expert text,
  condicao_negociada text not null default '', responsavel_cobranca text, observacao text, created_at timestamptz default now(), updated_at timestamptz, criado_por uuid
);
create table if not exists public.parcelas (
  id uuid primary key default gen_random_uuid(), venda_id uuid not null references public.vendas(id) on delete cascade, numero int not null, total_parcelas int not null,
  valor numeric not null, vencimento date not null, status text not null default 'pendente', pago_em date, metodo text,
  created_at timestamptz default now(), updated_at timestamptz, criado_por uuid
);
alter table public.leads enable row level security;
alter table public.status_history enable row level security;
create unique index if not exists agente_sdr_historico_wa_id_uidx on public.agente_sdr_historico (wa_id) where wa_id is not null;
alter table public.agente_sdr_historico enable row level security;
alter table public.vendas enable row level security;
alter table public.parcelas enable row level security;-- ficha do Agente SDR, só o que as migrations usam (a tabela completa existe desde o CRM antigo)
create table if not exists public.agente_sdr (id uuid primary key default gen_random_uuid(), nome text not null, ativo boolean default false, modelo text, instrucoes text, created_at timestamptz default now());
alter table public.agente_sdr enable row level security;
