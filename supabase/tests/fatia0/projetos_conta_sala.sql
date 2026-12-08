-- SA-1 · AC-4, AC-5, AC-6 — conta e sala das tarefas
begin;
select plan(13);
select is((select count(*)::int from public.projetos_tarefas where conta_id is null), 0, 'todas as tarefas que já existiam ganharam conta');
select is((select count(*)::int from public.projetos_tarefas where codigo like 'B-%' and atualizado_em > '2026-12-02'), 0, 'o preenchimento não mexeu em atualizado_em');
select is((select string_agg(f.key || ':' || c.slug, ',' order by f.key) from public.projetos_frentes f join public.contas c on c.id = f.conta_id where f.key in ('CD','LG','MP','OF','PS','VZ')),
  'CD:cindy,LG:outros-projetos,MP:arvex,OF:arvex,PS:outros-projetos,VZ:outros-projetos', 'AC-5 conta de cada frente');
insert into public.projetos_tarefas (frente, codigo, titulo, trilha) values
  ('OF', 'TESTE-1', 't', 'Social media'), ('OF', 'TESTE-2', 't', 'Entrega e clientes'), ('OF', 'TESTE-3', 't', 'Trilha que não existe'),
  ('MP', 'TESTE-4', 't', 'Qualquer trilha'), ('CD', 'TESTE-5', 't', 'Caixa');
select is((select s.slug from public.projetos_tarefas t join public.salas s on s.id = t.sala_id where t.codigo = 'TESTE-1'), 'marketing', 'AC-5 Social media vai para Marketing');
select is((select s.slug from public.projetos_tarefas t join public.salas s on s.id = t.sala_id where t.codigo = 'TESTE-2'), 'entrega', 'AC-5 Entrega e clientes vai para Entrega');
select is((select s.slug from public.projetos_tarefas t join public.salas s on s.id = t.sala_id where t.codigo = 'TESTE-4'), 'marketing', 'AC-5 a frente MP inteira vai para Marketing');
select is((select sala_id from public.projetos_tarefas where codigo = 'TESTE-3'), null::uuid, 'AC-4 trilha fora do mapa fica sem sala');
select is((select c.slug from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where t.codigo = 'TESTE-5'), 'cindy', 'AC-4 a conta vem da frente');
update public.projetos_tarefas set trilha = 'Comercial' where codigo = 'TESTE-3';
select is((select s.slug from public.projetos_tarefas t join public.salas s on s.id = t.sala_id where t.codigo = 'TESTE-3'), 'comercial', 'AC-4 mudar a trilha muda a sala');
update public.projetos_tarefas set conta_id = (select id from public.contas where slug = 'cindy') where codigo = 'TESTE-1';
select is((select c.slug from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where t.codigo = 'TESTE-1'), 'arvex', 'AC-4 a tela não consegue escolher a conta');
select throws_ok('insert into public.projetos_frentes (key, nome) values (''ZZ'', ''Sem conta'')', '23502', null, 'AC-6 frente sem conta é recusada');
select throws_ok('insert into public.salas_trilhas (frente, trilha, sala_id) select ''LG'', ''x'', id from public.salas where slug = ''marketing''', '23514', null, 'sala de outra conta não entra no mapa da frente');
update public.salas set arquivada_em = now() where slug = 'entrega';
select is((select sala_id from public.projetos_tarefas where codigo = 'TESTE-2'), null::uuid, 'sala arquivada: a tarefa volta para sem sala');
select * from finish();
rollback;
