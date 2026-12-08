-- SA-8 · 6.4 — grafias do expert → conta [CRIT-30]
begin;
select plan(8);
select is(public.normalizar_expert('  Cindy   Batista '), 'cindy batista', 'normaliza espaços e maiúsculas');
select is(public.normalizar_expert('Dr. Álex'), 'dr alex', 'tira pontuação e acento');
select is(public.normalizar_expert(''), null, 'texto vazio vira null');
select is((select slug from public.contas where id = public.conta_por_expert('Cindy Batista')), 'cindy', '"Cindy Batista" → Cindy');
select is((select slug from public.contas where id = public.conta_por_expert('cindy')), 'cindy', '"cindy" → Cindy');
select is((select slug from public.contas where id = public.conta_por_expert('Dr Alex')), 'arvex', '"Dr Alex" sem ponto → ARVEX (histórico)');
select is(public.conta_por_expert('Fulano Closer'), null, 'nome fora do mapa → null (herda do lead, nunca por suposição)');
select is(public.conta_por_expert(null), null, 'sem expert → null');
select * from finish();
rollback;