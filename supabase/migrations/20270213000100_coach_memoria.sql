-- Memória do coach: o que ele já sabe de cada pessoa que vende. Entra na análise da próxima call e na conversa.
-- Quem escreve é o coach (Edge Functions analyze-meeting e coach-chat); a própria pessoa lê e corrige; a direção lê.
create table public.coach_memoria (
  closer_id uuid primary key references public.profiles(id) on delete cascade,
  texto text not null default '' check (char_length(texto) <= 4000),
  atualizado_em timestamptz not null default now()
);
alter table public.coach_memoria enable row level security;
revoke all on public.coach_memoria from public, anon, authenticated;
grant select, insert, update on public.coach_memoria to authenticated;
grant all on public.coach_memoria to service_role;
create policy coach_memoria_ler on public.coach_memoria for select to authenticated
  using (closer_id = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy coach_memoria_criar on public.coach_memoria for insert to authenticated with check (closer_id = (select auth.uid()));
create policy coach_memoria_corrigir on public.coach_memoria for update to authenticated using (closer_id = (select auth.uid())) with check (closer_id = (select auth.uid()));
