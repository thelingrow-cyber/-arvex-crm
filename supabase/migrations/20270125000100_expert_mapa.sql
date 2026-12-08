-- SA-8 · 6.4 — mapa grafia do expert → conta, usado pela migração da Cindy (SA-9) [CRIT-30, DEC-2, DEC-10].
-- Levantamento real em plan/expert-grafias.md. Grafia vazia ou fora do mapa devolve null: a migração herda a conta do
-- lead ligado e, sem lead, manda para o relatório de pendências. Nunca uma conta por suposição.

create table public.expert_mapa (
  grafia     text primary key,                 -- já normalizada (ver normalizar_expert)
  conta_id   uuid not null references public.contas(id) on delete restrict,
  nota       text
);
alter table public.expert_mapa enable row level security;
create policy expert_mapa_diretor on public.expert_mapa for select to authenticated using (public.sou_diretor_arvex());
revoke all on public.expert_mapa from anon;
revoke insert, update, delete on public.expert_mapa from authenticated;
grant select on public.expert_mapa to authenticated;

-- minúsculas, sem acento, sem pontuação, espaços únicos ("Dr. Alex " → "dr alex")
create function public.normalizar_expert(p text) returns text
language sql immutable set search_path = '' as $$
  select nullif(btrim(regexp_replace(regexp_replace(lower(translate(coalesce(p, ''),
    'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ', 'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn')),
    '[^a-z0-9 ]', ' ', 'g'), '\s+', ' ', 'g')), '')
$$;

create function public.conta_por_expert(p text) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.conta_id from public.expert_mapa m where m.grafia = public.normalizar_expert(p)
$$;
revoke execute on function public.conta_por_expert(text) from public, anon, authenticated;

insert into public.expert_mapa (grafia, conta_id, nota)
select v.grafia, c.id, v.nota from (values
  ('cindy batista', 'cindy', 'grafia principal (leads, vendas, CS, calls, agente)'),
  ('cindy', 'cindy', 'vendas e clientes_cs'),
  ('dr alex', 'arvex', 'histórico (decisão 07/12); não aparece nos dados de 08/12'),
  ('outro', 'arvex', 'histórico (decisão 07/12)')
) as v (grafia, conta, nota)
join public.contas c on c.slug = v.conta;