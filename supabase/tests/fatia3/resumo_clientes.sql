-- SA-12 · 8.1 — sala Clientes: resumo por conta de cliente, só para diretores da ARVEX [AC-12, CON-5]
begin;
select plan(8);
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-0000000000e1') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug = 'arvex' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
-- E1 = equipe da ARVEX (não diretor)
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-0000000000e1', 'equipe' from public.contas where slug = 'arvex' on conflict do nothing;
-- uma tarefa travada e uma em andamento na Cindy (frente CD)
insert into public.projetos_tarefas (frente, codigo, titulo, status, executor) values ('CD', 'CD-T1', 'Base da campanha', 'fazendo', 'vitor'), ('CD', 'CD-T2', 'Disparo da campanha', 'aberto', 'eu');
update public.projetos_tarefas set bloqueado_por = 'CD-T1' where codigo = 'CD-T2';

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select string_agg(slug, ',') from public.resumo_clientes()), 'cindy', 'diretor da ARVEX vê um cartão por conta de cliente (só cliente, não a ARVEX nem os projetos pessoais)');
select ok((select fazendo >= 1 and travadas >= 1 from public.resumo_clientes() where slug = 'cindy'), 'cartão traz em andamento e travas');
select ok((select travas @> '[{"codigo": "CD-T2", "espera": "CD-T1"}]'::jsonb from public.resumo_clientes() where slug = 'cindy'), 'trava diz quem espera quem');
select ok((select 'Vitor' = any(quem) and 'IA' = any(quem) from public.resumo_clientes() where slug = 'cindy'), 'quem da ARVEX está nisso');
select is((select count(*)::int from public.contas where slug = 'cindy'), 0, 'mesmo vendo o resumo, o diretor não vira membro da conta Cindy');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select throws_ok('select * from public.resumo_clientes()', '42501', null, 'a equipe da Cindy não vê a sala Clientes');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true); set local role authenticated;
select throws_ok('select * from public.resumo_clientes()', '42501', null, 'equipe da ARVEX sem papel de diretor não vê');
reset role;
set local role anon;
select throws_ok('select * from public.resumo_clientes()', '42501', null, 'sem login, não chama');
reset role;
select * from finish();
rollback;