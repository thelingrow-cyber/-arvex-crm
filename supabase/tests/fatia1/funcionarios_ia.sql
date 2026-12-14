-- SA-3 · 3.1 — funcionários, rotinas e ligações (emenda-04)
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
select is((select count(*)::int from public.funcionarios_ia f join public.contas c on c.id = f.conta_id where c.slug = 'arvex' and f.tipo = 'bot'), 18, 'cadastro: 18 bots na ARVEX (8 + 5 do Comercial e Financeiro + 5 do fechamento)');
select is((select string_agg(c.slug || ':' || f.slug, ',' order by c.slug) from public.funcionarios_ia f join public.contas c on c.id = f.conta_id where f.centro), 'arvex:gerente,viziom:visao', 'cadastro: um no centro por empresa (Gerente na ARVEX, VISÃO na Viziom)');
select is((select count(*)::int from public.funcionarios_ia f join public.contas c on c.id = f.conta_id where c.slug = 'arvex' and f.tipo = 'especialista'), 51, 'cadastro: 51 especialistas na ARVEX (49 + Imagem e Mestre de Skills)');
select is((select c.slug from public.funcionarios_ia f join public.contas c on c.id = f.cliente_id where f.slug = 'disparo'), 'cindy', 'o Disparo trabalha para a Cindy');
select is((select string_agg(f.slug, ',' order by f.slug) from public.rotinas r join public.funcionarios_ia f on f.id = r.funcionario_id where r.ligada), 'clone-grupos,karen,maestro,rui', 'rotinas ligadas: só o que roda de verdade hoje');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select count(*)::int from public.funcionarios_ia), 70, 'Vitor vê os 69 da ARVEX e a Karen dos outros projetos (não vê os instalados da Cindy)');
update public.rotinas set ligada = true where funcionario_id = (select id from public.funcionarios_ia where slug = 'gerente');
select lives_ok('insert into public.rotinas (funcionario_id, conta_id, descricao, ligada) select id, conta_id, ''teste'', true from public.funcionarios_ia where slug = ''radar''', 'diretor cria rotina');
reset role;
select is((select ligada_por from public.rotinas r join public.funcionarios_ia f on f.id = r.funcionario_id where f.slug = 'gerente'), '00000000-0000-0000-0000-00000000000a'::uuid, 'ligar a rotina carimba quem ligou');
select is((select ligada from public.rotinas where descricao = 'teste'), false, 'rotina nova pela tela nasce desligada');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select count(*)::int from public.funcionarios_ia), 0, 'a equipe da Cindy não vê os funcionários da ARVEX');
reset role;
insert into public.funcionarios_ia (conta_id, slug, nome, tipo) select id, 'teste-cindy', 'Teste', 'bot' from public.contas where slug = 'cindy';
select throws_ok('insert into public.ligacoes (de_id, para_id, tipo) select a.id, b.id, ''passagem'' from public.funcionarios_ia a, public.funcionarios_ia b where a.slug = ''revisor'' and b.slug = ''teste-cindy''', '23514', null, 'ligação entre contas diferentes é recusada');
select throws_ok('insert into public.funcionarios_ia (conta_id, slug, nome, tipo, centro) select id, ''outro-centro'', ''X'', ''bot'', true from public.contas where slug = ''arvex''', '23505', null, 'só um funcionário no centro por conta');
select throws_ok('insert into public.funcionarios_ia (conta_id, slug, nome, tipo, sala_id) select c.id, ''sala-errada'', ''X'', ''bot'', s.id from public.contas c, public.salas s join public.contas ca on ca.id = s.conta_id and ca.slug = ''arvex'' where c.slug = ''cindy'' and s.slug = ''marketing''', '23503', null, 'funcionário não entra em sala de outra conta');
select * from finish();
rollback;
