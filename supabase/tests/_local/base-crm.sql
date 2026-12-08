-- SÓ PARA TESTE LOCAL (PGlite): o que a produção já tem antes da fatia 0.
-- Espelha a inspeção só-leitura de produção de 08/12/2026 (colunas, políticas e trilhas de projetos_*)
-- e docs/crm/setup-projetos-v1.sql + setup-projetos-v2-escopo.sql. Nunca aplicar em produção.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'sdr',
  projetos boolean not null default false,
  projetos_escopo text[]
);

create table public.projetos_frentes (
  key text primary key, nome text not null, cor text not null default '#5B6CFF', subtitulo text, meta text,
  ordem int not null default 0, ativo boolean not null default true, criado_em timestamptz not null default now()
);
create table public.projetos_tarefas (
  id uuid primary key default gen_random_uuid(),
  frente text not null references public.projetos_frentes(key) on delete cascade,
  codigo text not null unique, titulo text not null, trilha text, trilha_nota text, ordem int not null default 0,
  executor text not null default 'eu', responsavel text, tamanho text not null default 'M', maquina text,
  bloqueado_por text, prazo date, status text not null default 'aberto', nota text, alerta boolean not null default false,
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now(), concluido_em timestamptz
);
create function public.projetos_touch() returns trigger language plpgsql as $$
begin
  new.atualizado_em := now();
  if new.status = 'feito' and coalesce(old.status, '') <> 'feito' then new.concluido_em := now();
  elsif new.status <> 'feito' then new.concluido_em := null; end if;
  return new;
end $$;
create trigger trg_projetos_touch before update on public.projetos_tarefas for each row execute function public.projetos_touch();

create function public.pode_frente(p_frente text) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.projetos and (p.projetos_escopo is null or p_frente = any(p.projetos_escopo))
                   from profiles p where p.id = auth.uid()), false)
$$;
alter table public.projetos_frentes enable row level security;
alter table public.projetos_tarefas enable row level security;
create policy projetos_frentes_acesso on public.projetos_frentes for all to authenticated using (pode_frente(key)) with check (pode_frente(key));
create policy projetos_tarefas_acesso on public.projetos_tarefas for all to authenticated using (pode_frente(frente)) with check (pode_frente(frente));
grant select, insert, update, delete on public.projetos_frentes, public.projetos_tarefas to authenticated;
grant select on public.profiles to authenticated;

insert into public.projetos_frentes (key, nome, ordem) values
  ('LG', 'Lingrow', 1), ('VZ', 'Viziom', 2), ('CD', 'Cindy', 3), ('MP', 'Marca pessoal', 4), ('OF', 'ARVEX', 5), ('PS', 'Pessoal', 6);
-- uma tarefa por trilha que existe em produção (08/12), com códigos fictícios
insert into public.projetos_tarefas (frente, codigo, titulo, trilha, atualizado_em) values
  ('OF', 'B-OF-1', 'base', 'Oferta', '2026-12-01'), ('OF', 'B-OF-2', 'base', 'Comercial', '2026-12-01'),
  ('OF', 'B-OF-3', 'base', 'Marketing', '2026-12-01'), ('OF', 'B-OF-4', 'base', 'Social media', '2026-12-01'),
  ('OF', 'B-OF-5', 'base', 'Entrega e clientes', '2026-12-01'), ('OF', 'B-OF-6', 'base', 'Organização', '2026-12-01'),
  ('MP', 'B-MP-1', 'base', 'Produção', '2026-12-01'), ('MP', 'B-MP-2', 'base', 'Newsletter', '2026-12-01'),
  ('CD', 'B-CD-1', 'base', 'Caixa', '2026-12-01'), ('LG', 'B-LG-1', 'base', 'Demanda', '2026-12-01'),
  ('VZ', 'B-VZ-1', 'base', 'Produto', '2026-12-01'), ('PS', 'B-PS-1', 'base', 'Viagem', '2026-12-01');
