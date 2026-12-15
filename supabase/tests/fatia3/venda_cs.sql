-- Venda achada na conversa: a IA sugere, a equipe decide; venda registrada vai para o CS; a Sabrina entra só na Mentoria.
begin;
select plan(20);
-- crachá do Caixa
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
  select f.conta_id, f.id, encode(sha256(convert_to('tk-caixa-teste', 'UTF8')), 'hex') from public.funcionarios_ia f where f.slug = 'caixa' limit 1;
insert into public.leads (nome, tel, status, expert) values ('VC Conversa', '5521933330001', 'contato', 'Cindy Batista'), ('VC Antiga', '5521933330002', 'contato', null), ('VC Alex', '5521933330003', 'contato', 'Dr. Alex');
insert into public.agente_sdr_historico (session_id, message, wa_id) values
 ('5521933330001', jsonb_build_object('type', 'human', 'content', 'paguei o pix de 2597', 'additional_kwargs', jsonb_build_object('ts', (extract(epoch from now()) * 1000)::bigint)), 'VC-1'),
 ('5521933330002', jsonb_build_object('type', 'human', 'content', 'oi', 'additional_kwargs', jsonb_build_object('ts', (extract(epoch from now() - interval '20 days') * 1000)::bigint)), 'VC-2'),
 ('5521933330003', jsonb_build_object('type', 'human', 'content', 'paguei', 'additional_kwargs', jsonb_build_object('ts', (extract(epoch from now()) * 1000)::bigint)), 'VC-3');
select throws_ok($$ select public.vendas_para_ler('errado') $$, 'AX401', 'token inválido para ler vendas', 'sem crachá não lê conversa');
select is((select string_agg(x->>'nome', ',') from jsonb_array_elements(public.vendas_para_ler('tk-caixa-teste')) x where x->>'nome' like 'VC %'), 'VC Conversa', 'lê só quem falou nos últimos dias e é da Cindy');
select is((select x->'conversa'->0->>'texto' from jsonb_array_elements(public.vendas_para_ler('tk-caixa-teste')) x where x->>'nome' = 'VC Conversa'), 'paguei o pix de 2597', 'com a conversa');
select is(public.venda_sugerir('tk-caixa-teste', (select id from public.leads where nome = 'VC Conversa'), 2597, 'pix', 'mandou o comprovante', 0.5), 'fraca', 'dúvida não vira sugestão');
select is(public.venda_sugerir('tk-caixa-teste', (select id from public.leads where nome = 'VC Conversa'), 2597, 'pix', 'mandou o comprovante', 0.9), 'sugerida', 'venda clara vira sugestão');
select is(public.venda_sugerir('tk-caixa-teste', (select id from public.leads where nome = 'VC Conversa'), 2597, 'pix', 'de novo', 0.9), 'ja_tinha', 'não repete');
select is(public.venda_sugerir('tk-caixa-teste', (select id from public.leads where nome = 'VC Alex'), 100, 'pix', 'x', 0.9), 'ignorada', 'lead de outro expert, não');
select is((select count(*)::int from jsonb_array_elements(public.vendas_para_ler('tk-caixa-teste')) x where x->>'nome' = 'VC Conversa'), 0, 'com sugestão aberta, não lê de novo');
-- quem vê
insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000c0001', 'vc-sdr@teste.local'), ('00000000-0000-4000-8000-0000000c0002', 'vc-fora@teste.local') on conflict do nothing;
insert into public.profiles (id, role, display_name) values ('00000000-0000-4000-8000-0000000c0001', 'sdr', 'VC Sdr'), ('00000000-0000-4000-8000-0000000c0002', 'sdr', 'VC Fora') on conflict (id) do update set role = excluded.role, display_name = excluded.display_name;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-4000-8000-0000000c0001', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000c0002', true);
select is(jsonb_array_length(public.vendas_sugeridas()), 0, 'quem não é da Cindy não vê');
select throws_ok($$ select public.recusar_venda_sugerida((select id from public.venda_sugestoes limit 1)) $$, '42501', 'sem permissão', 'nem decide');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000c0001', true);
select is((select (x->>'valor')::numeric from jsonb_array_elements(public.vendas_sugeridas()) x where x->>'nome' = 'VC Conversa'), 2597::numeric, 'a equipe da Cindy vê a venda achada');
-- registrar a venda: sai da fila e vai para o CS
insert into public.vendas (lead_id, cliente, valor_total, expert) select id, nome, 2597, 'Cindy Batista' from public.leads where nome = 'VC Conversa';
select is((select estado || '/' || decidido_por from public.venda_sugestoes s join public.leads l on l.id = s.lead_id where l.nome = 'VC Conversa'), 'registrada/VC Sdr', 'registrada por quem registrou');
select is((select cs_stage from public.clientes_cs c join public.leads l on l.id = c.lead_id where l.nome = 'VC Conversa'), 'onboarding', 'e já está no CS, em Onboarding');
insert into public.vendas (lead_id, cliente, valor_total, expert) select id, nome, 10, 'Dr. Alex' from public.leads where nome = 'VC Alex';
select is((select count(*)::int from public.clientes_cs c join public.leads l on l.id = c.lead_id where l.nome = 'VC Alex'), 0, 'venda de outro expert não vai para o CS da Cindy');
select lives_ok($$ insert into public.vendas (cliente, valor_total) values ('Sem lead', 5) $$, 'venda sem lead entra normalmente');
-- recusar
insert into public.venda_sugestoes (lead_id, prova, confianca) select id, 'x', 0.8 from public.leads where nome = 'VC Antiga';
select public.recusar_venda_sugerida((select s.id from public.venda_sugestoes s join public.leads l on l.id = s.lead_id where l.nome = 'VC Antiga'));
select is((select estado from public.venda_sugestoes s join public.leads l on l.id = s.lead_id where l.nome = 'VC Antiga'), 'recusada', 'não foi venda: sai da fila');
-- a mesma pessoa com dois cadastros
insert into public.leads (nome, tel, status, expert) values ('VC Dupla A', '5521933330009', 'fechado', null), ('VC Dupla B', '(21) 3333-0009', 'contato', null);
insert into public.vendas (lead_id, cliente, valor_total) select id, nome, 1 from public.leads where nome = 'VC Dupla A';
insert into public.agente_sdr_historico (session_id, message, wa_id) values ('552133330009', jsonb_build_object('type', 'human', 'content', 'paguei', 'additional_kwargs', jsonb_build_object('ts', (extract(epoch from now()) * 1000)::bigint)), 'VC-9');
select is((select count(*)::int from jsonb_array_elements(public.vendas_para_ler('tk-caixa-teste')) x where x->>'nome' like 'VC Dupla%'), 0, 'quem já comprou noutro cadastro não é lido de novo');
select is(public.venda_sugerir('tk-caixa-teste', (select id from public.leads where nome = 'VC Dupla B'), 1, null, 'x', 0.9), 'ignorada', 'nem sugerido');
select ok(not has_table_privilege('authenticated', 'public.venda_sugestoes', 'select') and not has_function_privilege('anon', 'public.vendas_sugeridas()', 'execute'), 'tabela fechada; só pelas funções');
select ok(not has_function_privilege('authenticated', 'public.venda_para_cs()', 'execute'), 'gatilho não é chamável');
select * from finish();
rollback;
