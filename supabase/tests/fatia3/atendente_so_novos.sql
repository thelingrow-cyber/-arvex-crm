-- SA-9b: quem a IA pode responder (só novos, devolvidos, teste), lead sem repetir por causa do 55/nono dígito, e o que a Sede lê.
begin;
select plan(23);
select is(public.atend_chave_tel('5585987039472'), '8587039472', 'chave: com 55 e nono dígito');
select is(public.atend_chave_tel('(85) 8703-9472'), '8587039472', 'chave: sem nada, é a mesma pessoa');
create temp table cx on commit drop as select id from public.atend_conexoes where instancia = 'arvex-agente-sdr';
create function pg_temp.chega(tel text, txt text, wa text, meu boolean default false) returns bigint language sql as
  $$ select (public.atend_ingerir((select id from cx), tel, txt, 'texto', meu, 'Teste', wa)->>'conversaId')::bigint $$;
update public.atend_conexoes set ia_ativa = false, trava_telefones = '{}' where id = (select id from cx);
insert into public.agente_sdr (nome, ativo) select 'Teste', true where not exists (select 1 from public.agente_sdr);
update public.agente_sdr set ativo = true;
-- novo de verdade
select pg_temp.chega('5521900000001', 'oi', 'SN-1');
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '5521900000001'), 'ia_desligada', 'IA desligada não responde ninguém');
update public.atend_conexoes set ia_ativa = true where id = (select id from cx);
select pg_temp.chega('5521900000001', 'oi de novo', 'SN-2');
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '5521900000001'), 'pode', 'lead novo: a IA responde');
-- antigo: já existia conversa
insert into public.agente_sdr_historico (session_id, message, wa_id) values
 ('552190000002', '{"type":"human","content":"mensagem velha","additional_kwargs":{"ts":1784917188000}}', 'SN-V1'),
 ('552190000002', '{"type":"ai","content":"resposta da equipe","additional_kwargs":{"ts":1784917288000,"operator":"Equipe (WhatsApp)"}}', 'SN-V2');
insert into public.leads (nome, tel, status, expert) values ('SN Antigo', '(21) 99000-0002', 'contato', 'Cindy');
select pg_temp.chega('552190000002', 'voltei', 'SN-3');
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '552190000002'), 'contato_antigo', 'lead antigo fica com a equipe');
select is((select count(*)::int from public.leads where public.atend_chave_tel(tel) = '2190000002'), 1, 'número sem o nono dígito casa com o lead: não nasce repetido');
select is((select string_agg(m.texto, '|' order by m.id) from public.atend_mensagens m join public.atend_conversas c on c.id = m.conversa_id where c.telefone = '552190000002'),
  'mensagem velha|resposta da equipe|voltei', 'a IA recebe a conversa anterior, em ordem');
select is((select count(*)::int from public.agente_sdr_historico where session_id = '552190000002'), 3, 'e o histórico da Sede não ganha cópia');
-- devolver libera o antigo; a equipe falar tira de novo
update public.leads set ia_devolvida_em = '2000-01-01' where nome = 'SN Antigo';
select ok((select ia_devolvida_em = now() from public.leads where nome = 'SN Antigo'), 'a hora da devolução é a do banco');
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '552190000002'), 'pode', 'devolvido para a IA: ela responde mesmo sendo antigo');
update public.atend_conversas set ultima_msg_equipe_em = now() + interval '1 minute' where telefone = '552190000002';
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '552190000002'), 'equipe_falou', 'a equipe falou depois: a IA sai');
update public.leads set agente_pausado = true where nome = 'SN Antigo';
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '552190000002'), 'conversa_pausada', 'assumido: a IA não responde');
-- etapa do closer e equipe que começou a conversa
update public.leads set status = 'quente' where tel = '5521900000001';
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '5521900000001'), 'etapa_da_equipe', 'lead com call feita é da equipe');
-- teste: só a lista, e a lista vale mesmo para contato antigo
update public.atend_conexoes set trava_telefones = '{552190000002}' where id = (select id from cx);
update public.leads set agente_pausado = false where nome = 'SN Antigo';
update public.atend_conversas set ultima_msg_equipe_em = null where telefone = '552190000002';
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '552190000002'), 'pode', 'teste: número da lista é respondido');
select pg_temp.chega('5521900000003', 'oi', 'SN-4');
select is((select public.atend_ia_estado(id) from public.atend_conversas where telefone = '5521900000003'), 'fora_da_trava', 'teste: fora da lista não recebe resposta');
select is((select count(*)::int from public.agente_sdr_historico where wa_id = 'SN-4'), 1, 'mas a mensagem dele aparece na Sede');
-- áudio e autoria na cópia
select public.atend_ingerir((select id from cx), '5521900000003', 'transcrição do áudio', 'audio', false, 'Teste', 'SN-5');
select is((select message->'additional_kwargs'->>'media' from public.agente_sdr_historico where wa_id = 'SN-5'), 'audio', 'áudio continua com o botão de ouvir');
select is((select jsonb_typeof(message->'additional_kwargs'->'ts') from public.agente_sdr_historico where wa_id = 'SN-5'), 'number', 'hora em número, como o resto');
select public.atend_ingerir((select id from cx), '5521900000003', '[AUDIO RECEBIDO]', 'audio', false, 'Teste', 'SN-7');
select is((select message->>'content' from public.agente_sdr_historico where wa_id = 'SN-7'), '🎤 áudio', 'áudio não transcrito aparece como hoje na lista');
insert into public.agente_sdr_historico (session_id, message, wa_id) values ('5521900000003', '{"type":"ai","content":"oi","additional_kwargs":{"operator":"Equipe (WhatsApp)"}}', 'SN-6');
insert into public.atend_mensagens (conversa_id, conexao_id, from_me, autor, texto, provedor_mensagem_id) select id, conexao_id, true, 'agente', 'oi', 'SN-6' from public.atend_conversas where telefone = '5521900000003';
select is((select message->'additional_kwargs'->>'operator' from public.agente_sdr_historico where wa_id = 'SN-6'), null, 'fala da IA não fica no nome da equipe');
-- a Sede
select is(public.comercial_ia()->>'ligada', 'false', 'sem login não diz nada');
select is(public.atend_ia_estado(-1), 'sem_conversa', 'conversa que não existe: não responde');
set local role anon;
select throws_ok('select public.comercial_ia()', '42501', null, 'anon não lê');
reset role;
select * from finish();
rollback;
