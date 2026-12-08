-- SA-1 · AC-7 — exclusão lógica: o board antigo apaga, o banco só carimba
begin;
select plan(6);
-- pessoas de teste (ids fictícios): V e G diretores de ARVEX e outros projetos; E equipe da Cindy (sem projetos);
-- O só com o escopo antigo {CD}; N sem nada
insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'), ('00000000-0000-0000-0000-00000000000c'),
  ('00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000e') on conflict do nothing;
insert into public.profiles (id, role, projetos, projetos_escopo) values
  ('00000000-0000-0000-0000-00000000000a', 'admin', true, null),
  ('00000000-0000-0000-0000-00000000000b', 'admin', true, '{CD,VZ}'),
  ('00000000-0000-0000-0000-00000000000c', 'cs', false, null),
  ('00000000-0000-0000-0000-00000000000d', 'admin', true, '{CD}'),
  ('00000000-0000-0000-0000-00000000000e', 'sdr', false, null)
on conflict (id) do update set role = excluded.role, projetos = excluded.projetos, projetos_escopo = excluded.projetos_escopo;
insert into public.membros (conta_id, user_id, papel)
select c.id, u.id::uuid, 'diretor' from public.contas c,
  (values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b')) as u (id)
where c.slug in ('arvex', 'outros-projetos');
insert into public.projetos_tarefas (frente, codigo, titulo, trilha) values ('OF', 'TESTE-9', 't', 'Oferta'), ('OF', 'TESTE-10', 't', 'Oferta');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select lives_ok('delete from public.projetos_tarefas where codigo = ''TESTE-9''', 'AC-7 o delete do board responde sem erro');
select is((select count(*)::int from public.projetos_tarefas where codigo = 'TESTE-9'), 0, 'AC-7 a tarefa some da leitura');
select is((select count(*)::int from public.projetos_tarefas where codigo = 'TESTE-10'), 1, 'AC-7 as outras tarefas continuam');
reset role;
select is((select count(*)::int from public.projetos_tarefas where codigo like 'TESTE-9~%' and excluido_em is not null), 1, 'AC-7 a linha continua no banco, com excluido_em e o código liberado');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select lives_ok('insert into public.projetos_tarefas (frente, codigo, titulo, trilha) values (''OF'', ''TESTE-9'', ''nova'', ''Oferta'')', 'AC-7 o board consegue criar uma tarefa nova com o código da excluída');
select is((select titulo from public.projetos_tarefas where codigo = 'TESTE-9'), 'nova', 'AC-7 a tarefa nova aparece');
reset role;
select * from finish();
rollback;
