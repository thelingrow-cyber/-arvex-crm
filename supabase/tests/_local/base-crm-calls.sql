-- BASE DE TESTE: a tabela de calls como está na produção (inspeção de 14/12/2026). Nunca aplicar em produção.
create table public.meetings (
  id uuid primary key default gen_random_uuid(), lead_id uuid references public.leads(id) on delete set null, closer_id uuid, closer_nome text, cliente_nome text, produto text, data_reuniao date,
  transcript text, resultado text default 'aberto', ticket numeric, status text default 'pending', nota_geral numeric, scores jsonb, insights jsonb, erro_msg text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), analyzed_at timestamptz, chat jsonb, client_key text unique, notas text, desfecho_em date, motivo_perda text, desfecho_origem text
);
alter table public.meetings enable row level security;
create policy meetings_select on public.meetings for select using (closer_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy meetings_insert on public.meetings for insert with check (closer_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy meetings_update on public.meetings for update using (closer_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
grant select, insert, update, delete on public.meetings to authenticated;
