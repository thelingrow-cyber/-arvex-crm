-- SA-3 · 3.1 — funcionários de IA, rotinas e ligações no modelo do Alan (emenda-04)
-- Funcionário = rotina + memória + canal. Bot tem rotina; especialista (agente do AIOX) é chamado numa sessão.
-- Toda rotina NOVA nasce desligada; só diretor liga, e o banco carimba quem ligou e quando.
-- Desligar funcionário = arquivar; nada do que ele produziu é apagado.

alter table public.salas add constraint salas_id_conta_unico unique (id, conta_id);

create table public.funcionarios_ia (
  id              uuid primary key default gen_random_uuid(),
  conta_id        uuid not null references public.contas(id) on delete restrict,
  slug            text not null check (slug ~ '^[a-z0-9-]+$'),
  nome            text not null,
  cargo           text,
  etiqueta        text,
  tipo            text not null check (tipo in ('bot', 'especialista')),
  centro          boolean not null default false,          -- o gerente geral, no centro da Órbita
  sala_id         uuid,
  faz             text,
  entrega         text[],
  pedidos         text[],
  nunca_sozinho   text[],
  canal           text,
  memoria         text,
  modelo          text,
  custo           text,
  fonte           text,                                      -- ficha ou script de onde ele vem
  status          text not null default 'desenho' check (status in ('existente', 'desenho')),
  status_nota     text,
  cliente_id      uuid references public.contas(id) on delete set null,  -- conta de cliente para quem ele trabalha
  arquivado_em    timestamptz,
  criado_em       timestamptz not null default now(),
  unique (conta_id, slug),
  foreign key (sala_id, conta_id) references public.salas (id, conta_id) on delete restrict
);
create index funcionarios_ia_conta_idx on public.funcionarios_ia (conta_id);
create index funcionarios_ia_sala_idx  on public.funcionarios_ia (sala_id);
create unique index funcionarios_ia_um_centro on public.funcionarios_ia (conta_id) where centro and arquivado_em is null;

create table public.rotinas (
  id              uuid primary key default gen_random_uuid(),
  conta_id        uuid not null references public.contas(id) on delete restrict,
  funcionario_id  uuid not null references public.funcionarios_ia(id) on delete cascade,
  descricao       text not null,
  quando          text,                 -- ex.: "todo dia às 8h"
  ligada          boolean not null default false,
  ligada_por      uuid references auth.users(id) on delete set null,
  ligada_em       timestamptz,
  criada_em       timestamptz not null default now()
);
create index rotinas_conta_idx on public.rotinas (conta_id);
create index rotinas_funcionario_idx on public.rotinas (funcionario_id);

create table public.ligacoes (
  id        uuid primary key default gen_random_uuid(),
  conta_id  uuid not null references public.contas(id) on delete restrict,
  de_id     uuid not null references public.funcionarios_ia(id) on delete cascade,
  para_id   uuid not null references public.funcionarios_ia(id) on delete cascade,
  tipo      text not null check (tipo in ('coordenacao', 'passagem', 'parecer')),
  nota      text,
  check (de_id <> para_id),
  unique (de_id, para_id, tipo)
);
create index ligacoes_conta_idx on public.ligacoes (conta_id);

-- rotina: conta igual à do funcionário; INSERT nasce desligada; ligar/desligar carimba quem e quando
create function public.rotina_confere() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select f.conta_id into new.conta_id from public.funcionarios_ia f where f.id = new.funcionario_id;
  if tg_op = 'INSERT' then
    if new.ligada and (select auth.uid()) is not null then new.ligada := false; end if;  -- pela tela, sempre nasce desligada
  elsif new.ligada is distinct from old.ligada then
    new.ligada_por := (select auth.uid()); new.ligada_em := now();
  end if;
  return new;
end $$;
create trigger trg_rotina_confere before insert or update on public.rotinas
  for each row execute function public.rotina_confere();

-- ligação: as duas pontas e a ligação na mesma conta
create function public.ligacao_confere() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select f.conta_id into new.conta_id from public.funcionarios_ia f where f.id = new.de_id;
  if (select f.conta_id from public.funcionarios_ia f where f.id = new.para_id) is distinct from new.conta_id then
    raise exception 'ligação entre contas diferentes' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger trg_ligacao_confere before insert or update on public.ligacoes
  for each row execute function public.ligacao_confere();

alter table public.funcionarios_ia enable row level security;
alter table public.rotinas         enable row level security;
alter table public.ligacoes        enable row level security;

create policy funcionarios_ia_ver on public.funcionarios_ia for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy funcionarios_ia_diretor on public.funcionarios_ia for all to authenticated using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));
create policy rotinas_ver on public.rotinas for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy rotinas_diretor on public.rotinas for all to authenticated using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));
create policy ligacoes_ver on public.ligacoes for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy ligacoes_diretor on public.ligacoes for all to authenticated using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));

grant select, insert, update, delete on public.funcionarios_ia, public.rotinas, public.ligacoes to authenticated;
