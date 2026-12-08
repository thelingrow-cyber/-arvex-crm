-- SA-1 · 2.2b — salas como cadastro, não como código (emenda-03)
-- Criar, renomear ou arquivar uma sala é editar o cadastro; o histórico aponta para o id, não para o nome.
-- Sala nunca é apagada, só arquivada. Cada conta tem as próprias salas.

create table public.salas (
  id            uuid primary key default gen_random_uuid(),
  conta_id      uuid not null references public.contas(id) on delete restrict,
  slug          text not null check (slug ~ '^[a-z0-9-]+$'),
  nome          text not null,
  cor           text,
  coordenador   uuid references auth.users(id) on delete set null,   -- dono humano; a SA-2 preenche
  humano        text,                                                -- "o que continua 100% humano"
  ordem         int not null default 0,
  arquivada_em  timestamptz,
  criada_em     timestamptz not null default now(),
  unique (conta_id, slug)
);
create index salas_conta_idx on public.salas (conta_id);

-- Mapa trilha → sala. trilha nula = a frente inteira vai para a sala.
create table public.salas_trilhas (
  id       uuid primary key default gen_random_uuid(),
  frente   text not null references public.projetos_frentes(key) on update cascade on delete cascade,
  trilha   text,
  sala_id  uuid not null references public.salas(id) on delete restrict
);
create unique index salas_trilhas_unico on public.salas_trilhas (frente, coalesce(trilha, ''));
create index salas_trilhas_sala_idx on public.salas_trilhas (sala_id);

alter table public.salas         enable row level security;
alter table public.salas_trilhas enable row level security;

create policy salas_ver on public.salas for select to authenticated
  using (conta_id in (select public.minhas_contas()));
create policy salas_diretor on public.salas for all to authenticated
  using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));

create policy salas_trilhas_ver on public.salas_trilhas for select to authenticated
  using (exists (select 1 from public.salas s where s.id = sala_id and s.conta_id in (select public.minhas_contas())));
create policy salas_trilhas_diretor on public.salas_trilhas for all to authenticated
  using (exists (select 1 from public.salas s where s.id = sala_id and public.sou_diretor(s.conta_id)))
  with check (exists (select 1 from public.salas s where s.id = sala_id and public.sou_diretor(s.conta_id)));

grant select, insert, update, delete on public.salas, public.salas_trilhas to authenticated;

-- As 6 salas da ARVEX (MAPA.md, seção 2) e o mapa inicial (spec §3.2-A; DEC-3).
insert into public.salas (conta_id, slug, nome, cor, ordem, humano)
select c.id, v.slug, v.nome, v.cor, v.ordem, v.humano
from public.contas c,
  (values
    ('oferta',      'Oferta',      '#A99BE0', 1, 'Decidir porta de entrada, preço e garantia.'),
    ('comercial',   'Comercial',   '#79A8E0', 2, 'Conduzir a call, negociar fora da faixa combinada e prometer o que não estiver na ficha da oferta.'),
    ('marketing',   'Marketing',   '#D9A3C4', 3, 'Gravar; aprovar roteiro, texto de disparo e post.'),
    ('entrega',     'Entrega',     '#9CC97F', 4, 'Combinar escopo e contrapartida com o cliente.'),
    ('financeiro',  'Financeiro',  '#C9C27F', 5, 'Pagar e cobrar.'),
    ('organizacao', 'Organização', '#8FB5B5', 6, 'Abrir e fechar a semana; cargos dos sócios.')
  ) as v (slug, nome, cor, ordem, humano)
where c.slug = 'arvex'
on conflict (conta_id, slug) do nothing;

insert into public.salas_trilhas (frente, trilha, sala_id)
select v.frente, v.trilha, s.id
from (values
    ('OF', 'Oferta',             'oferta'),
    ('OF', 'Comercial',          'comercial'),
    ('OF', 'Marketing',          'marketing'),
    ('OF', 'Social media',       'marketing'),
    ('OF', 'Entrega e clientes', 'entrega'),
    ('OF', 'Organização',        'organizacao'),
    ('MP', null,                 'marketing')
  ) as v (frente, trilha, sala)
join public.salas s on s.slug = v.sala
join public.contas c on c.id = s.conta_id and c.slug = 'arvex'
where exists (select 1 from public.projetos_frentes f where f.key = v.frente);
