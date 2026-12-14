-- Memória do coach: cada pessoa lê e corrige só a sua; a direção lê, mas não escreve; quem não entrou não vê nada.
begin;
select plan(8);
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000c1'), ('00000000-0000-0000-0000-0000000000c2'), ('00000000-0000-0000-0000-0000000000c3') on conflict do nothing;
insert into public.profiles (id, display_name, role) values ('00000000-0000-0000-0000-0000000000c1', 'Vende 1', 'sdr'), ('00000000-0000-0000-0000-0000000000c2', 'Vende 2', 'sdr'), ('00000000-0000-0000-0000-0000000000c3', 'Direção', 'admin')
  on conflict (id) do update set role = excluded.role;
insert into public.coach_memoria (closer_id, texto) values ('00000000-0000-0000-0000-0000000000c1', 'Vai bem: escuta'), ('00000000-0000-0000-0000-0000000000c2', 'Ainda trava: preço');
select throws_ok($$ insert into public.coach_memoria values ('00000000-0000-0000-0000-0000000000c3', repeat('x', 4001)) $$, '23514', null, 'a ficha tem limite de tamanho');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', true); set local role authenticated;
select is((select string_agg(texto, '|') from public.coach_memoria), 'Vai bem: escuta', 'quem vende lê só a própria ficha');
update public.coach_memoria set texto = 'corrigida';
select is((select texto from public.coach_memoria), 'corrigida', 'e corrige a própria');
select throws_ok($$ insert into public.coach_memoria values ('00000000-0000-0000-0000-0000000000c3', 'x') $$, '42501', null, 'não cria a ficha de outra pessoa');
reset role; select is((select texto from public.coach_memoria where closer_id = '00000000-0000-0000-0000-0000000000c2'), 'Ainda trava: preço', 'a correção não tocou na ficha da outra');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c3', true); set local role authenticated;
select is((select count(*)::int from public.coach_memoria), 2, 'a direção lê todas');
update public.coach_memoria set texto = 'mexi';
reset role; select is((select count(*)::int from public.coach_memoria where texto = 'mexi'), 0, 'mas não reescreve a de ninguém');
set local role anon; select throws_ok('select * from public.coach_memoria', '42501', null, 'sem login não lê');
reset role; select * from finish();
rollback;
