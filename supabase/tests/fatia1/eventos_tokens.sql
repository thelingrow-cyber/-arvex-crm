-- SA-5 · 4.1 — eventos e tokens: o token decide conta e funcionário; revogado e de outra conta não passam [CRIT-6]
begin;
select plan(18);
insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'), ('00000000-0000-0000-0000-00000000000c'),
  ('00000000-0000-0000-0000-00000000000e') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel)
select c.id, u.id::uuid, 'diretor' from public.contas c, (values ('00000000-0000-0000-0000-00000000000a')) as u (id)
where c.slug in ('arvex', 'outros-projetos') on conflict do nothing;
-- C = equipe da Cindy (só a conta cindy)
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
insert into public.funcionarios_ia (conta_id, slug, nome, tipo) select id, 'bot-cindy', 'Bot da Cindy', 'bot' from public.contas where slug = 'cindy';
create temp table _t (nome text primary key, token text, id uuid);
grant select, insert, update on _t to authenticated, service_role;
-- ids e códigos lidos como administrador (a RLS esconde a Cindy do Vitor, de propósito)
insert into _t (nome, id) select 'bot-cindy', id from public.funcionarios_ia where slug = 'bot-cindy';
insert into _t (nome, token) select 'tarefa-arvex', min(t.codigo) from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where c.slug = 'arvex';

-- Vitor (diretor da ARVEX) gera o token do Maestro
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
insert into _t (nome, token) select 'maestro', public.gerar_token_funcionario(id, 'máquina do Vitor') from public.funcionarios_ia where slug = 'maestro';
select ok((select token like 'arvx\_%' and length(token) = 69 from _t where nome = 'maestro'), 'diretor gera token (arvx_ + 64 hex)');
select throws_ok('select public.gerar_token_funcionario((select id from _t where nome = ''bot-cindy''))', '42501', null, 'diretor da ARVEX não gera token de funcionário da Cindy');
select throws_ok('insert into public.eventos_trabalho (conta_id, funcionario_id, tipo) select conta_id, id, ''nota'' from public.funcionarios_ia where slug = ''maestro''', '42501', null, 'ninguém grava evento direto pela API');
select throws_ok('select public.registrar_evento((select token from _t where nome = ''maestro''), ''comecou'')', '42501', null, 'usuário logado não chama registrar_evento (só o servidor)');
reset role;
select is((select count(*)::int from public.funcionarios_ia_tokens t join _t on _t.nome = 'maestro' where t.hash = _t.token), 0, 'o token não fica em claro no banco');
select is((select t.hash from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id where f.slug = 'maestro'),
          (select encode(sha256(convert_to(token, 'UTF8')), 'hex') from _t where nome = 'maestro'), 'o banco guarda o SHA-256 do token');
-- token da Cindy (criado pelo administrador, como faria o @devops)
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_cindy_teste', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'bot-cindy';

-- o servidor registra
set local role service_role;
update _t set id = public.registrar_evento((select token from _t where nome = 'maestro'), 'comecou', 'roteiro da manhã', (select token from _t where nome = 'tarefa-arvex')) where nome = 'maestro';
select ok((select id is not null from _t where nome = 'maestro'), 'servidor registra evento com o token');
select lives_ok('select public.registrar_evento(''arvx_cindy_teste'', ''terminou'', null, (select token from _t where nome = ''tarefa-arvex''))', 'token da Cindy registra');
select throws_ok('select public.registrar_evento(''arvx_falso'', ''nota'')', 'AX401', null, 'token inválido é recusado');
select throws_ok('select public.registrar_evento(null, ''nota'')', 'AX401', null, 'sem token é recusado');
select throws_ok('select public.registrar_evento((select token from _t where nome = ''maestro''), ''hackeou'')', '23514', null, 'tipo fora da lista é recusado');
reset role;
select is((select c.slug || '/' || f.slug || '/' || coalesce(e.tarefa_codigo, '-') from public.eventos_trabalho e join public.contas c on c.id = e.conta_id join public.funcionarios_ia f on f.id = e.funcionario_id join _t on _t.id = e.id and _t.nome = 'maestro'),
          'arvex/maestro/' || (select token from _t where nome = 'tarefa-arvex'), 'conta e funcionário vêm do token; tarefa da mesma conta fica');
select is((select coalesce(e.tarefa_codigo, '-') || '/' || c.slug from public.eventos_trabalho e join public.contas c on c.id = e.conta_id where e.tipo = 'terminou'),
          '-/cindy', 'token da Cindy grava na Cindy; tarefa de outra conta é descartada');

-- leitura pela RLS
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select count(*)::int from public.eventos_trabalho), 1, 'Vitor vê só o evento da ARVEX');
select public.excluir_evento((select id from _t where nome = 'maestro'));
select is((select count(*)::int from public.eventos_trabalho), 0, 'evento excluído some da leitura');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select string_agg(tipo, ',') from public.eventos_trabalho), 'terminou', 'equipe da Cindy vê só o evento da Cindy');
select is((select count(*)::int from public.funcionarios_ia_tokens), 0, 'equipe (não diretor) não vê tokens');
reset role;

-- revogar e limite por minuto
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select public.revogar_token_funcionario(t.id) from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id where f.slug = 'maestro';
reset role;
set local role service_role;
select throws_ok('select public.registrar_evento((select token from _t where nome = ''maestro''), ''nota'')', 'AX401', null, 'token revogado é recusado');
reset role;
select * from finish();
rollback;