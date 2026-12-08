-- SA-1 · 2.1 — contas e membros (fatia 0 do Sistema ARVEX)
-- Modelo de contas da Viziom (emenda-02), melhorado: uma pessoa pode ser membro de várias contas;
-- conta bloqueada e membro arquivado saem de minhas_contas(); nada é apagado.
-- A conta sempre vem do login (auth.uid() → membros), nunca de um valor enviado pela tela.

create table public.contas (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9-]+$'),
  nome       text not null,
  tipo       text not null check (tipo in ('arvex', 'cliente', 'pessoal')),
  status     text not null default 'ativa' check (status in ('ativa', 'bloqueada')),
  criada_em  timestamptz not null default now()
);
comment on table public.contas is 'Sistema ARVEX: cada empresa/projeto isolado (ARVEX, clientes, outros projetos). SA-1.';

create table public.membros (
  conta_id          uuid not null references public.contas(id) on delete restrict,
  user_id           uuid not null references auth.users(id) on delete cascade,
  papel             text not null check (papel in ('diretor', 'equipe', 'cliente')),
  salas_permitidas  uuid[],                         -- null = todas as salas da conta
  arquivado_em      timestamptz,                    -- desligar = arquivar, nunca apagar
  criado_em         timestamptz not null default now(),
  primary key (conta_id, user_id)
);
create index membros_user_idx  on public.membros (user_id);
create index membros_conta_idx on public.membros (conta_id);

-- Função de pertencimento: security definer, stable, search_path vazio, (select auth.uid()).
create function public.minhas_contas() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select m.conta_id
  from public.membros m
  join public.contas c on c.id = m.conta_id
  where m.user_id = (select auth.uid())
    and m.arquivado_em is null
    and c.status = 'ativa'
$$;

-- Papel de diretor checado em membros da conta, não em profiles (spec §3.2-A).
create function public.sou_diretor(p_conta uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.membros m
    join public.contas c on c.id = m.conta_id
    where m.conta_id = p_conta
      and m.user_id = (select auth.uid())
      and m.papel = 'diretor'
      and m.arquivado_em is null
      and c.status = 'ativa'
  )
$$;

revoke all on function public.minhas_contas() from public, anon;
revoke all on function public.sou_diretor(uuid) from public, anon;
grant execute on function public.minhas_contas() to authenticated;
grant execute on function public.sou_diretor(uuid) to authenticated;

alter table public.contas  enable row level security;
alter table public.membros enable row level security;

-- Leitura: só as contas das quais a pessoa é membro ativo.
create policy contas_ver on public.contas for select to authenticated
  using (id in (select public.minhas_contas()));
create policy membros_ver on public.membros for select to authenticated
  using (conta_id in (select public.minhas_contas()));
-- Escrita em contas e membros: nenhuma regra para usuários até a SA-13 (chaves dos diretores).
-- Até lá, só migrations e o script de aplicação da SA-2.

grant select on public.contas, public.membros to authenticated;
