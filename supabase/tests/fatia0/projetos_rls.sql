-- SA-1 · AC-8 — regras por conta SOMADAS às antigas (pode_frente)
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
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true); set local role authenticated;
select is((select string_agg(key, ',' order by key) from public.projetos_frentes), 'CD,LG,MP,OF,PS,VZ', 'AC-8 Gabriel vê OF, MP, LG, VZ, PS e o CD pelo escopo antigo');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', true); set local role authenticated;
select is((select string_agg(key, ',' order by key) from public.projetos_frentes), 'CD', 'AC-8 quem só tem o escopo antigo continua vendo igual');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select count(*)::int from public.projetos_frentes), 0, 'AC-8 a equipe da Cindy, sem Projetos, continua sem ver nada');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select lives_ok('insert into public.projetos_tarefas (frente, codigo, titulo) values (''OF'', ''TESTE-20'', ''t'')', 'diretor cria tarefa na conta dele');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', true); set local role authenticated;
select throws_ok('insert into public.projetos_tarefas (frente, codigo, titulo) values (''OF'', ''TESTE-21'', ''t'')', '42501', null, 'quem não é membro nem tem Projetos não cria tarefa');
select is((select count(*)::int from public.projetos_tarefas), 0, 'quem não é membro nem tem Projetos não lê tarefa');
reset role;
select * from finish();
rollback;
