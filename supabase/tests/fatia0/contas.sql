-- SA-1 · AC-1, AC-2, AC-3, AC-10 — contas, membros e salas
begin;
select plan(13);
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
select is((select count(*)::int from public.contas where slug in ('arvex', 'cindy', 'outros-projetos') and status = 'ativa'), 3, 'AC-1 as 3 contas existem e estão ativas');
select is((select tipo from public.contas where slug = 'cindy'), 'cliente', 'AC-1 Cindy é conta de cliente');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select count(*)::int from public.contas), 2, 'AC-2 Vitor vê ARVEX e outros projetos');
select is((select count(*)::int from public.salas), 6, 'AC-2 Vitor vê as 6 salas da ARVEX');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select count(*)::int from public.contas), 0, 'AC-2 a equipe da Cindy não vê conta nenhuma');
select is((select count(*)::int from public.membros), 0, 'AC-2 a equipe da Cindy não vê membros');
select is((select count(*)::int from public.salas), 0, 'AC-2 a equipe da Cindy não vê salas');
reset role;
update public.membros set arquivado_em = now() where user_id = '00000000-0000-0000-0000-00000000000b' and conta_id = (select id from public.contas where slug = 'arvex');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true); set local role authenticated;
select is((select count(*)::int from public.contas), 1, 'AC-3 membro arquivado perde a conta');
reset role;
update public.contas set status = 'bloqueada' where slug = 'outros-projetos';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select count(*)::int from public.contas), 1, 'AC-3 conta bloqueada sai de minhas_contas()');
select lives_ok('update public.salas set cor = ''#123456'' where slug = ''oferta''', 'AC-10 diretor edita sala');
reset role;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000e', 'equipe' from public.contas where slug = 'arvex';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', true); set local role authenticated;
select throws_ok('insert into public.salas (conta_id, slug, nome) select id, ''nova'', ''Nova'' from public.contas where slug = ''arvex''', '42501', null, 'AC-10 membro que não é diretor não cria sala');
update public.salas set nome = 'Mexido' where slug = 'oferta';
reset role;
select is((select nome from public.salas where slug = 'oferta'), 'Oferta', 'AC-10 membro que não é diretor não edita sala');
select is((select cor from public.salas where slug = 'oferta'), '#123456', 'AC-10 a edição do diretor ficou gravada');
select * from finish();
rollback;
