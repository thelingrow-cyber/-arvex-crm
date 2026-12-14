-- Memória da empresa: seções fixas, quem lê, quem edita, versão e anotação pelo crachá
begin;
select plan(16);
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-0000000000e1') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug = 'arvex' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-0000000000e1', 'equipe' from public.contas where slug = 'arvex' on conflict do nothing;
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_maestro_mem', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'maestro';

select is((select count(*)::int from public.memoria m join public.contas c on c.id = m.conta_id where c.slug = 'arvex'), 7, 'a ARVEX tem as 7 seções');
insert into public.contas (slug, nome, tipo) values ('teste-mem', 'Teste Memória', 'cliente');
select is((select count(*)::int from public.memoria m join public.contas c on c.id = m.conta_id where c.slug = 'teste-mem'), 7, 'empresa nova nasce com as 7 seções vazias');

-- diretor da ARVEX edita; versão sobe e a anterior vai para o histórico
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
update public.memoria set conteudo = 'Agência de co-produção.' where secao = 'quem-somos' and conta_id = (select id from public.contas where slug = 'arvex');
update public.memoria set conteudo = 'Agência de co-produção de infoprodutos.' where secao = 'quem-somos' and conta_id = (select id from public.contas where slug = 'arvex');
select is((select versao from public.memoria where secao = 'quem-somos' and conta_id = (select id from public.contas where slug = 'arvex')), 3, 'cada edição sobe a versão');
select is((select count(*)::int from public.memoria_versoes where secao = 'quem-somos'), 2, 'as versões anteriores ficam no histórico');
reset role;

-- equipe lê, mas não edita
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true); set local role authenticated;
select is((select conteudo from public.memoria where secao = 'quem-somos' and conta_id = (select id from public.contas where slug = 'arvex')), 'Agência de co-produção de infoprodutos.', 'equipe da ARVEX lê a memória');
update public.memoria set conteudo = 'mexido' where secao = 'quem-somos';
reset role;
select is((select conteudo from public.memoria where secao = 'quem-somos' and conta_id = (select id from public.contas where slug = 'arvex')), 'Agência de co-produção de infoprodutos.', 'equipe sem papel de diretor não edita');

-- equipe da Cindy não vê a memória da ARVEX
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select count(*)::int from public.memoria where conta_id = (select id from public.contas where slug = 'arvex')), 0, 'a Cindy não vê a memória da ARVEX');
select throws_ok('delete from public.memoria', '42501', null, 'seção não se apaga pela tela');
reset role;

-- funcionário pelo crachá
set local role anon;
select throws_ok('select count(*) from public.memoria', '42501', null, 'anon não lê a tabela direto');
select throws_ok('select public.memoria_ler(''arvx_maestro_mem'')', '42501', null, 'nem com o crachá: só a Edge Function (service_role) chama');
reset role; set local role service_role;
select throws_ok('select public.memoria_ler(''arvx_falso'')', 'AX401', null, 'sem crachá não lê');
select is(public.memoria_ler('arvx_maestro_mem') -> 'quem-somos' ->> 'texto', 'Agência de co-produção de infoprodutos.', 'o maestro lê a memória da própria empresa');
select throws_ok('select public.memoria_ler(''arvx_maestro_mem'', ''cindy'')', 'AX403', null, 'não lê a memória de empresa para quem não trabalha');
select throws_ok('select public.memoria_anotar(''arvx_maestro_mem'', ''oferta'', ''trocar a oferta toda'')', 'AX403', null, 'funcionário não reescreve oferta');
select ok(public.memoria_anotar('arvx_maestro_mem', 'aprendizados', 'Vídeo com dupla de fotos teve mais compartilhamento.') >= 2, 'anota um aprendizado');
reset role;
select ok((select conteudo like '- __/__/____ · maestro: Vídeo com dupla%' and atualizado_por = 'funcionario:maestro'
             from public.memoria where secao = 'aprendizados' and conta_id = (select id from public.contas where slug = 'arvex')), 'a anotação sai datada e assinada pelo funcionário');
select * from finish();
rollback;
