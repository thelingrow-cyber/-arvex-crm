-- SA-7 · 5.1 — semana (abrir/fechar) e fila do OK (por pessoa, em lote) [FR-5, FR-6, AC-5, AC-6]
begin;
select plan(18);
-- V = Vitor; B e F = os dois logins "Gabriel" (F entrou por último); C = equipe da Cindy
insert into auth.users (id, last_sign_in_at) values
  ('00000000-0000-0000-0000-00000000000a', now()), ('00000000-0000-0000-0000-00000000000b', now() - interval '40 days'),
  ('00000000-0000-0000-0000-00000000000f', now() - interval '1 day'), ('00000000-0000-0000-0000-00000000000c', now())
on conflict (id) do update set last_sign_in_at = excluded.last_sign_in_at;
insert into public.profiles (id, role, projetos, display_name) values
  ('00000000-0000-0000-0000-00000000000a', 'admin', true, 'Vitor'), ('00000000-0000-0000-0000-00000000000b', 'admin', true, 'Gabriel'),
  ('00000000-0000-0000-0000-00000000000f', 'admin', true, 'Gabriel Souza'), ('00000000-0000-0000-0000-00000000000c', 'cs', false, 'Equipe')
on conflict (id) do update set display_name = excluded.display_name;
insert into public.membros (conta_id, user_id, papel) select c.id, u.id::uuid, 'diretor' from public.contas c,
  (values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'), ('00000000-0000-0000-0000-00000000000f')) as u (id)
where c.slug = 'arvex' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_gerente_teste', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'gerente';
create temp table _x (k text primary key, id uuid);
grant select, insert, update on _x to authenticated, service_role;
insert into _x select 'tarefa1', min(t.id::text)::uuid from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where c.slug = 'arvex';
insert into _x select 'tarefa2', max(t.id::text)::uuid from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where c.slug = 'arvex';
insert into _x select 'tarefa-cindy', min(t.id::text)::uuid from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where c.slug = 'cindy';

-- semana
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
with s as (insert into public.semanas (conta_id, inicio, aberta_por) select id, date '2026-12-07', '00000000-0000-0000-0000-00000000000a' from public.contas where slug = 'arvex' returning id)
insert into _x select 'semana', id from s;
select throws_ok('insert into public.semanas (conta_id, inicio) select id, date ''2026-12-08'' from public.contas where slug = ''arvex''', '23514', null, 'semana só começa na segunda');
select lives_ok('insert into public.semana_itens (semana_id, tarefa_id, dono, humano) select (select id from _x where k = ''semana''), id, ''00000000-0000-0000-0000-00000000000a'', true from _x where k in (''tarefa1'', ''tarefa2'')', 'diretor escolhe itens da semana');
reset role;
select throws_ok('insert into public.semana_itens (semana_id, tarefa_id) select (select id from _x where k = ''semana''), id from _x where k = ''tarefa-cindy''', '23514', null, 'tarefa de outra conta não entra na semana');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select ok((select public.fechar_semana((select id from _x where k = 'semana'))) is not null, 'diretor fecha a semana');
reset role;
select is((select status || '/' || (select count(*) from public.semana_itens i where i.semana_id = s.id and i.status_fim is not null) from public.semanas s where s.id = (select id from _x where k = 'semana')), 'fechada/2', 'fechar tira a foto do status dos itens');
select throws_ok('insert into public.semana_itens (semana_id, tarefa_id) select (select id from _x where k = ''semana''), t.id from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where c.slug = ''arvex'' and t.id not in (select id from _x) limit 1', '23514', null, 'semana fechada não recebe item');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select count(*)::int from public.semanas), 0, 'equipe da Cindy não vê a semana da ARVEX');
reset role;

-- fila do OK
set local role service_role;
insert into _x select 'ok-v1', public.registrar_item_ok('arvx_gerente_teste', 'vitor', 'Aprovar roteiro');
insert into _x select 'ok-v2', public.registrar_item_ok('arvx_gerente_teste', 'Vitor', 'Escolher capa', null, null, 'ia_resolve');
insert into _x select 'ok-g1', public.registrar_item_ok('arvx_gerente_teste', 'gabriel', 'Proposta do cliente');
insert into _x select 'ok-g2', public.registrar_item_ok('arvx_gerente_teste', 'gabriel', 'Desconto fora da faixa');
select throws_ok('select public.registrar_item_ok(''arvx_gerente_teste'', ''ninguem'', ''x'')', 'AX404', null, 'pedido para quem não é da conta é recusado');
select throws_ok('select public.registrar_item_ok(''arvx_falso'', ''vitor'', ''x'')', 'AX401', null, 'pedido com token inválido é recusado');
select is(public.registrar_item_ok('arvx_gerente_teste', 'vitor', 'Aprovar roteiro'), (select id from _x where k = 'ok-v1'), 'pedido repetido não duplica: devolve o item que já espera');
reset role;
select is((select para from public.fila_ok where id = (select id from _x where k = 'ok-g1')), '00000000-0000-0000-0000-00000000000f'::uuid, 'dois logins "Gabriel": vai para o de login mais recente');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000f', true); set local role authenticated;
select is((select string_agg(titulo, ',' order by titulo) from public.fila_ok), 'Desconto fora da faixa,Proposta do cliente', 'Gabriel vê só os dele, mesmo sendo diretor (AC-6)');
select is(public.decidir_ok(array(select id from _x where k in ('ok-g1', 'ok-g2', 'ok-v1')), 'aprovado'), 2, 'aprova em lote só os dele (o do Vitor fica)');
select throws_ok('select public.decidir_ok(array[gen_random_uuid()], ''talvez'')', '23514', null, 'decisão fora da lista é recusada');
select throws_ok('insert into public.fila_ok (conta_id, para, titulo) select id, ''00000000-0000-0000-0000-00000000000f'', ''x'' from public.contas where slug = ''arvex''', '42501', null, 'ninguém grava na fila direto pela API');
select throws_ok('select public.registrar_item_ok(''arvx_gerente_teste'', ''vitor'', ''x'')', '42501', null, 'usuário logado não chama registrar_item_ok');
reset role;
select is((select status from public.fila_ok where id = (select id from _x where k = 'ok-v1')), 'esperando', 'o item do Vitor segue esperando');
set local role anon;
select throws_ok('select count(*) from public.fila_ok', '42501', null, 'sem login, nem chega a ler a fila');
reset role;
select * from finish();
rollback;