-- Pipeline automática: fatos sem IA, leitura e decisão com o crachá do Follow-up, travas e OK do perdido
begin;
select plan(19);
insert into auth.users (id, last_sign_in_at) values ('00000000-0000-0000-0000-00000000000a', now()) on conflict (id) do update set last_sign_in_at = now();
insert into public.profiles (id, role, projetos, display_name) values ('00000000-0000-0000-0000-00000000000a', 'admin', true, 'Vitor') on conflict (id) do update set display_name = 'Vitor';
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug = 'arvex' on conflict do nothing;
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_followup_teste', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'follow-up';
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_maestro_teste', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'maestro';
create temp table _l (k text primary key, id uuid);
grant select, insert, update on _l to anon, authenticated;
with x as (insert into public.leads (nome, tel, status, reabordar_em, activities) values
  ('Lead Venda', '5511000000001', 'quente', null, '[]'),
  ('Lead Call', '5511000000002', 'contato', null, '[]'),
  ('Lead Futuro', '5511000000003', 'volta_depois', current_date - 1, '[]'),
  ('Lead Mexido', '5511000000004', 'contato', null, '[]'),
  ('Lead Conversa', '5511000000005', 'fup1', null, jsonb_build_array(jsonb_build_object('text', 'oi, ainda tenho interesse', 'date', (extract(epoch from now()) * 1000)::bigint, 'autor', 'lead'))),
  ('Lead Seis', '5511000000006', 'contato', null, '[]')
  returning id, nome)
insert into _l select split_part(nome, ' ', 2), id from x;
insert into public.vendas (lead_id, cliente, valor_total) select id, 'Lead Venda', 1000 from _l where k = 'Venda';
insert into public.vendas (lead_id, cliente, valor_total) select id, 'Lead Mexido', 1000 from _l where k = 'Mexido';
insert into public.calls_agendadas (lead_id, call_em) select id, now() + interval '2 days' from _l where k = 'Call';
insert into public.status_history (lead_id, de, para, por) select id, 'novo', 'contato', 'pessoa@exemplo.com' from _l where k = 'Mexido';
insert into public.agente_sdr_historico (session_id, message) values
  ('5511000000005', '{"type": "ai", "content": "Oi! Passando para saber se ficou alguma dúvida da call"}'),
  ('5511000000005', '{"type": "human", "content": "oi, ainda tenho interesse"}');

-- 1. fatos (sem IA)
select is((select string_agg(nome || ':' || para, ',' order by nome) from public.pipeline_fatos(false)), 'Lead Call:call,Lead Futuro:contato,Lead Venda:fechado', 'fatos: venda → fechado, call marcada → call, data chegou → contato; pula quem uma pessoa mexeu');
select is((select status from public.leads where id = (select id from _l where k = 'Venda')), 'quente', 'sem aplicar, nada muda');
select is((select count(*)::int from public.pipeline_fatos(true)), 3, 'aplica os 3 fatos');
select is((select status || '/' || (select por from public.status_history h where h.lead_id = l.id order by at desc limit 1) from public.leads l where id = (select id from _l where k = 'Venda')), 'fechado/pipeline-auto', 'histórico mostra quem moveu: pipeline-auto');
select is((select reabordar_em from public.leads where id = (select id from _l where k = 'Futuro')), null, 'voltou para Conversando e a data de reabordar foi limpa');

-- 2. conversa (com o crachá do Follow-up)
set local role anon;
select throws_ok('select public.pipeline_para_ler(''arvx_falso'')', 'AX401', null, 'sem crachá válido, não lê leads');
select throws_ok('select public.pipeline_para_ler(''arvx_maestro_teste'')', 'AX401', null, 'crachá de outro funcionário (Maestro) não lê a pipeline');
select ok((select (x->'conversa'->1->>'de') = 'lead' and jsonb_array_length(x->'msgs_do_lead') = 1
             from jsonb_array_elements(public.pipeline_para_ler('arvx_followup_teste')) x where x->>'nome' = 'Lead Conversa'), 'Follow-up lê a conversa (equipe e lead, em ordem) e as mensagens do lead com data');
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Conversa'), 'fup2', 'mandar o case da ótica', null, 'segundo follow-up depois da call', 0.9, false), 'moveria: fup1 → fup2', 'prévia: diz o que faria sem mexer');
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Conversa'), 'fup2', 'mandar o case da ótica', null, 'segundo follow-up depois da call', 0.9, true), 'movido: fup1 → fup2', 'aplica: move e escreve o próximo passo');
select ok(not exists (select 1 from jsonb_array_elements(public.pipeline_para_ler('arvx_followup_teste')) x where x->>'nome' = 'Lead Conversa'), 'lido e sem mensagem nova: sai da fila de leitura');
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Seis'), 'quente', '', null, 'fez a call', 0.9, true), 'pulado: falta o próximo passo', 'Call feita exige próximo passo');
reset role;
update public.leads set proximo_passo = 'escrito pela Thalita' where id = (select id from _l where k = 'Seis');
set local role anon;
select public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Seis'), 'contato', 'sugestão da IA', null, 'segue conversando', 0.9, true);
reset role;
select is((select proximo_passo from public.leads where id = (select id from _l where k = 'Seis')), 'escrito pela Thalita', 'mantendo a etapa, a IA nunca troca o próximo passo que uma pessoa escreveu');
set local role anon;
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Seis'), 'volta_depois', null, null, 'pediu para janeiro', 0.9, true), 'pulado: falta a data de abordar de novo', 'Abordar no futuro exige a data');
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Seis'), 'fup1', 'x', null, 'talvez', 0.5, true), 'pulado: dúvida (confiança 0.5)', 'na dúvida, não mexe');
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Mexido'), 'perdido', null, null, 'x', 0.9, true), 'pulado: uma pessoa mexeu nas últimas 24 h', 'a mão humana manda');
select is(public.pipeline_decidir('arvx_followup_teste', (select id from _l where k = 'Seis'), 'perdido', null, null, 'disse que comprou de outro', 0.95, true), 'pedido OK para perder', 'perdido vai para a fila do OK, não move sozinho');
reset role;
-- o Vitor aprova; a próxima rodada de fatos aplica
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select public.decidir_ok(array(select id from public.fila_ok where titulo = 'Perder Lead Seis?'), 'aprovado');
reset role;
select set_config('request.jwt.claim.sub', '', true);
select public.pipeline_fatos(true);
select is((select status || '/' || motivo_perda from public.leads where id = (select id from _l where k = 'Seis')), 'perdido/disse que comprou de outro', 'aprovado na fila do OK: vira perdido com o motivo');
set local role anon;
select throws_ok('select public.pipeline_fatos(true)', '42501', null, 'ninguém de fora roda os fatos (só o pg_cron/servidor)');
reset role;
select * from finish();
rollback;