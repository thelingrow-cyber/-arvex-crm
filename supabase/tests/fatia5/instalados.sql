-- SA-15 · 10.1 — funcionários instalados no cliente e o resumo no cartão [AC-14, CON-5]
begin;
select plan(7);
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000c') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug = 'arvex' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
select lives_ok('insert into public.funcionarios_ia (conta_id, slug, nome, cargo, tipo, status, modelo) select id, ''atendente-whats'', ''Atendente do WhatsApp'', ''Responde leads'', ''instalado'', ''existente'', ''modelo-secreto'' from public.contas where slug = ''cindy''', 'funcionário instalado mora na conta do cliente');
select throws_ok('insert into public.funcionarios_ia (conta_id, slug, nome, tipo) select id, ''instalado-errado'', ''X'', ''instalado'' from public.contas where slug = ''arvex''', '23514', null, 'instalado não mora na conta da ARVEX');
insert into public.eventos_trabalho (conta_id, funcionario_id, tipo) select conta_id, id, 'terminou' from public.funcionarios_ia where slug = 'atendente-whats';
create temp table _c as select id from public.contas where slug = 'cindy';
grant select on _c to authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select string_agg(r.nome || ':' || r.origem, ',' order by r.nome) from public.resumo_instalados() r where r.conta_id = (select id from _c)),
          'Agente SDR:instalado,Atendente do WhatsApp:instalado,Clone dos grupos:atende,Cobrança:atende,Disparo:atende,Follow-up:atende', 'cartão da Cindy: o instalado e os funcionários da ARVEX que atendem ela');
select is((select eventos_7d || '/' || ultimo_tipo from public.resumo_instalados() where nome = 'Atendente do WhatsApp'), '1/terminou', 'resumo traz atividade dos últimos 7 dias');
select ok((select not (proargnames && array['modelo', 'custo', 'fonte', 'memoria', 'canal', 'faz']) from pg_proc where proname = 'resumo_instalados'), 'resumo não expõe construção (modelo, custo, fonte, memória, canal)');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select throws_ok('select * from public.resumo_instalados()', '42501', null, 'a equipe da Cindy não chama o resumo da sede');
select is((select count(*)::int from public.funcionarios_ia where slug = 'atendente-whats'), 1, 'a equipe da Cindy vê o funcionário instalado na conta dela');
reset role;
select * from finish();
rollback;