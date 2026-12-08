-- Funcionários novos do Comercial e do Financeiro (08/12/2026, pedido do Vitor). GERADO por supabase/seed/gera-funcionarios-novos.cjs.
-- Todos em DESENHO, rotina DESLIGADA, IA pelo plano do Claude do Vitor. Nada sai sem o "sim" (fila do OK).

insert into public.funcionarios_ia (conta_id, slug, nome, cargo, tipo, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota, cliente_id)
select c.id, v.slug, v.nome, v.cargo, 'bot', s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, 'Claude pelo plano do Vitor (claude -p, Sonnet)', 'dentro do plano do Claude do Vitor (sem cobrança por uso no começo)', v.fonte, 'desenho', v.nota, cl.id
from public.contas c
join (values
  ('follow-up', 'Follow-up', 'Reativa lead parado', 'comercial', 'Toda manhã lê os leads que pararam de responder (sem mensagem há alguns dias e fora de Fechado e Perdido) e escreve a mensagem de retomada de cada um, em rascunho. Os rascunhos vão para a fila do OK; ninguém recebe mensagem sem o sim do Vitor ou do Gabriel.', array['Lista do dia: quem parou de responder e há quantos dias', 'Rascunho de mensagem de retomada por lead, no tom da casa', 'Relatório semanal: quantos voltaram a responder'], array['Quem esfriou esta semana?', 'Escreve a retomada dos leads que sumiram depois da call.', 'Me mostra só os que pediram preço e pararam.'], array['Enviar mensagem a lead: só rascunho, o envio vem depois do OK.', 'Dar desconto, prazo ou condição fora da tabela da oferta.', 'Inventar histórico da conversa: sem dado, escreve "sem dado".'], 'fila do OK na sede; WhatsApp só depois do OK', 'histórico do lead no CRM (leads e conversas do agente SDR)', 'a construir: tools/maquina/followup.py · base: squads/comercial (playbook de SDR)', 'Depende da lista de leads parados no CRM; começa pelos leads da Cindy.', 'cindy'),
  ('coach-call', 'Coach de call', 'Análise de cada call', 'comercial', 'Depois de cada call gravada, roda a análise do cérebro de vendas e manda ao closer e ao Gabriel um resumo curto: onde a venda foi ganha ou perdida e um ponto para treinar.', array['Análise da call em até 1 hora depois de gravada', 'Um ponto para treinar por call', 'Relatório semanal por closer'], array['Por que essa venda não fechou?', 'Qual objeção mais derrubou vendas este mês?', 'Monta um roleplay da objeção de preço.'], array['Avaliar closer para bônus ou desligamento: isso é do Gabriel.', 'Mandar a análise para fora do time comercial.', 'Citar trecho que não está na transcrição.'], 'WhatsApp do closer e do Gabriel, depois do OK do formato', 'calls analisadas e base de conhecimento de vendas (sales_knowledge)', 'a análise existe (Edge Function analyze-meeting, cérebro rodou em 10 calls); falta a rotina · base: squads/comercial/agents/closer-coach.md (Wolf)', 'A análise já existe; falta virar rotina com canal.', null),
  ('cobranca', 'Cobrança', 'Parcelas vencidas e a vencer', 'financeiro', 'Todo dia lê as parcelas vencidas e as que vencem em 3 dias, junta por responsável pela cobrança e escreve o lembrete de cada uma em rascunho. Vai para a fila do OK: ninguém é cobrado sem o sim de quem responde pela cobrança. Também aponta parcela que venceu e continua marcada como pendente.', array['Lista do dia: vencidas e a vencer, com valor e dias de atraso', 'Rascunho de lembrete por parcela', 'Lista de parcelas vencidas ainda marcadas como pendentes, para corrigir', 'Relatório semanal: previsto × recebido'], array['Quem está atrasado hoje?', 'O que vence esta semana?', 'Escreve o lembrete das parcelas com mais de 15 dias de atraso.'], array['Enviar cobrança: só rascunho.', 'Marcar parcela como paga ou mudar valor e vencimento.', 'Negociar, dar desconto ou parcelar de novo.', 'Mostrar valor de cliente fora do Financeiro.'], 'fila do OK na sede', 'vendas e parcelas do módulo financeiro do CRM; histórico de lembretes por parcela (a criar)', 'a construir: tools/maquina/cobranca.py · base: squads/financas/agents/controller.md (Ledger) e o módulo financeiro do CRM', 'Em 08/12: 65 parcelas vencidas sem pagamento (25 atrasadas + 40 ainda marcadas como pendentes).', 'cindy'),
  ('caixa', 'Caixa', 'Fechamento e conferência', 'financeiro', 'Toda sexta fecha a semana do caixa: o que entrou (pela data real do pagamento), o que entra nos próximos 30 dias e o que não bate no cadastro. Dá parecer independente sobre o que a Cobrança reportou.', array['Fechamento semanal: recebido e a receber em 30 dias', 'Lista do que não bate, venda a venda (parcelas que não somam o valor da venda, pagamento sem data)', 'Relatório mensal no formato do Controller'], array['Quanto entrou este mês?', 'O que entra nos próximos 30 dias?', 'Quais vendas estão com o cadastro errado?'], array['Pagar, transferir ou cobrar.', 'Alterar lançamento: só aponta o que corrigir.', 'Apresentar projeção como se fosse recebido.'], 'fila do OK na sede (relatório de sexta)', 'fechamentos anteriores (um por semana)', 'a construir: tools/maquina/caixa.py · base: squads/financas/agents/controller.md (Ledger) e cfo.md (Sterling)', 'Em 08/12: 13 de 58 vendas com parcelas que não somam o valor da venda.', null),
  ('contas-fixas', 'Contas fixas', 'Assinaturas e contas a pagar', 'financeiro', 'Lista as assinaturas e contas fixas da ARVEX, avisa 3 dias antes de vencer e propõe cortar o que ninguém usa (o caso que o Alan mostrou: 6 assinaturas esquecidas canceladas numa tarde).', array['Lista de assinaturas e contas fixas com valor e vencimento', 'Aviso 3 dias antes de cada vencimento', 'Proposta mensal do que cortar'], array['Quanto pagamos de assinatura por mês?', 'O que vence esta semana?', 'O que dá para cortar?'], array['Pagar, cancelar assinatura ou trocar cartão.', 'Entrar em conta de banco ou de serviço.', 'Guardar senha ou número de cartão.'], 'fila do OK na sede', 'lista de contas fixas (a criar)', 'falta a fonte: extrato do cartão ou planilha de contas fixas', 'Sem fonte de dados ainda; só começa quando houver extrato ou planilha.', null)
) as v (slug, nome, cargo, sala, faz, entrega, pedidos, nunca, canal, memoria, fonte, nota, cliente) on true
join public.salas s on s.conta_id = c.id and s.slug = v.sala
left join public.contas cl on cl.slug = v.cliente
where c.slug = 'arvex'
  and not exists (select 1 from public.funcionarios_ia f where f.conta_id = c.id and f.slug = v.slug);

-- rotinas: todas desligadas (regra do molde)
insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, false
from (values
  ('follow-up', 'rascunhos de retomada', 'todo dia às 9h'),
  ('coach-call', 'análise depois de cada call', 'quando chega call nova'),
  ('cobranca', 'lista e lembretes do dia', 'todo dia às 9h'),
  ('caixa', 'fechamento da semana', 'sexta às 17h'),
  ('contas-fixas', 'aviso de vencimento', 'todo dia às 8h')
) as v (slug, descricao, quando)
join public.funcionarios_ia f on f.slug = v.slug and f.conta_id = (select id from public.contas where slug = 'arvex')
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id);

-- ligações
insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
  ('follow-up', 'gerente', 'passagem'),
  ('cobranca', 'gerente', 'passagem'),
  ('caixa', 'cobranca', 'parecer'),
  ('contas-fixas', 'gerente', 'passagem')
) as v (de, para, tipo)
join public.funcionarios_ia a on a.slug = v.de and a.conta_id = (select id from public.contas where slug = 'arvex')
join public.funcionarios_ia b on b.slug = v.para and b.conta_id = a.conta_id
on conflict do nothing;
