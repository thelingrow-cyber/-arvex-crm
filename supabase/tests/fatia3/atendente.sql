-- Atendente (Agente SDR): filas da Viziom portadas — entrada idempotente e em ordem, rajada/cancelamento, saída em ordem,
-- cópia da conversa para agente_sdr_historico (onde a Sede lê) e nada disso aberto ao navegador.
begin;
select plan(19);
select is((select ia_ativa from public.atend_conexoes where instancia = 'arvex-agente-sdr'), false, 'a instância do Agente SDR nasce com a IA desligada');
select is((select c.slug from public.atend_conexoes x join public.contas c on c.id = x.conta_id where x.instancia = 'arvex-agente-sdr'), 'cindy', 'e fica na empresa Cindy');
-- entrada idempotente
select is((select novo from public.caixa_entrada_registrar('simulador', null, 'MSG-1', 'messages.upsert', 'sim:5511999', '{}')), true, 'evento novo entra');
select is((select novo from public.caixa_entrada_registrar('simulador', null, 'MSG-1', 'messages.upsert', 'sim:5511999', '{}')), false, 'o mesmo evento de novo não duplica');
select public.caixa_entrada_registrar('simulador', null, 'MSG-2', 'messages.upsert', 'sim:5511999', '{}');
select is((select array_agg(chave_evento) from public.caixa_entrada_reservar('w1', 10, interval '1 minute')), array['MSG-1'], 'em ordem: a 2ª da mesma conversa espera a 1ª');
select ok(public.caixa_entrada_concluir((select id from public.caixa_entrada where chave_evento = 'MSG-1'), 'w1', 'processado'), 'conclui a 1ª');
select is((select array_agg(chave_evento) from public.caixa_entrada_reservar('w2', 10, interval '1 minute')), array['MSG-2'], 'depois a 2ª sai');
-- conversa e cópia para o histórico da Sede
insert into public.atend_conversas (conta_id, conexao_id, telefone, nome)
select conta_id, id, '5511988887777', 'Lead Teste' from public.atend_conexoes where instancia = 'arvex-agente-sdr';
insert into public.atend_mensagens (conversa_id, conexao_id, from_me, autor, texto, provedor_mensagem_id)
select c.id, c.conexao_id, false, 'lead', 'oi, quero saber da mentoria', 'WA-1' from public.atend_conversas c where telefone = '5511988887777';
select is((select message->>'type' from public.agente_sdr_historico where wa_id = 'WA-1'), 'human', 'mensagem do lead aparece no histórico que a Sede lê');
select is((select session_id::text from public.agente_sdr_historico where wa_id = 'WA-1'), '5511988887777', 'com o telefone como sessão');
-- rajada e cancelamento
select public.fila_atendimento_agendar(c.id, 1, interval '0 seconds') from public.atend_conversas c where telefone = '5511988887777';
select is((select public.fila_atendimento_agendar(c.id, 2, interval '0 seconds') from public.atend_conversas c where telefone = '5511988887777'), 2::bigint, 'rajada: a versão sobe a cada mensagem do lead');
select public.fila_atendimento_reservar('w1');
select public.fila_atendimento_cancelar(c.id, 'equipe_falou') from public.atend_conversas c where telefone = '5511988887777';
select is((select public.caixa_saida_gravar_resposta(c.id, 'w1', 2, '5511988887777', '[{"conteudo":{"texto":"oi"}}]') from public.atend_conversas c where telefone = '5511988887777'), false, 'a equipe falou no meio: a resposta da IA é descartada');
-- saída em ordem
select public.fila_atendimento_agendar(c.id, 3, interval '0 seconds') from public.atend_conversas c where telefone = '5511988887777';
select public.fila_atendimento_reservar('w1');
select public.caixa_saida_gravar_resposta(c.id, 'w1', f.versao, '5511988887777', '[{"conteudo":{"texto":"parte 1"}},{"conteudo":{"texto":"parte 2"}}]')
  from public.atend_conversas c join public.fila_atendimento f on f.conversa_id = c.id where c.telefone = '5511988887777';
select is((select array_agg(ordem) from public.caixa_saida_reservar('w1')), array[0], 'só a 1ª parte sai; a 2ª espera');
-- ingestão: casa com o lead existente; lead novo nasce em Conversando; mensagem repetida não duplica; mover grava agente-sdr
insert into public.leads (nome, tel, status, expert) values ('Lead Antigo', '(11) 97777-6666', 'novo', 'Cindy');
select is((select (public.atend_ingerir(x.id, '5511977776666', 'oi de novo', 'texto', false, 'Antigo', 'WA-9')->>'leadId')::uuid from public.atend_conexoes x where instancia = 'arvex-agente-sdr'),
  (select id from public.leads where nome = 'Lead Antigo'), 'telefone com 55 casa com o lead salvo sem 55');
select is((select (public.atend_ingerir(x.id, '5511977776666', 'oi de novo', 'texto', false, 'Antigo', 'WA-9')->>'mensagemCriada')::boolean from public.atend_conexoes x where instancia = 'arvex-agente-sdr'),
  false, 'a mesma mensagem (wa_id) não duplica');
select public.atend_ingerir(x.id, '5521955554444', 'vi o anúncio', 'texto', false, 'Novata', 'WA-10') from public.atend_conexoes x where instancia = 'arvex-agente-sdr';
select is((select status || '/' || expert from public.leads where tel = '5521955554444'), 'contato/Cindy', 'quem escreve e não é lead nasce em Conversando, da Cindy');
select ok((select public.atend_mover_lead(c.id, 'novo', 'contato') from public.atend_conversas c where c.telefone = '5511977776666'), 'mover só se ainda está na etapa de antes');
select is((select por from public.status_history h join public.leads l on l.id = h.lead_id where l.nome = 'Lead Antigo' order by h.at desc limit 1), 'agente-sdr', 'o histórico grava que foi o Agente SDR');
-- fechado para o navegador
set local role anon;
select throws_ok('select count(*) from public.caixa_entrada', '42501', null, 'anon não lê a caixa de entrada');
select throws_ok('select public.caixa_entrada_registrar(''simulador'', null, ''X'', ''t'', ''o'', ''{}'')', '42501', null, 'anon não registra evento');
reset role;
select * from finish();
rollback;
