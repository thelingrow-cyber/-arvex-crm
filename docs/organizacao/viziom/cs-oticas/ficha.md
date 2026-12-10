# CS das óticas — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Sucesso do cliente Viziom · **Empresa:** Viziom · **Sala:** Suporte · **Coordenador:** Vitor

## O que faz
Cuida só das óticas que são clientes da Viziom. Todo fim de dia lê as conversas das óticas com a Viziom (grupo da turma e WhatsApp), transcreve os áudios, separa pedido novo, dúvida e reclamação e deixa um rascunho de resposta para o Vitor aprovar com um "manda". Aponta a ótica em risco (sem uso, reclamação aberta, vencimento perto) e o que as óticas pedem para o Produto.

## No dia a dia, entrega
- Varredura do dia: pedidos novos por ótica, com rascunho de resposta
- Óticas em risco de cancelar, com o motivo
- Pedidos de melhoria agrupados para o Produto
- Acompanhamento de adaptação depois de virar a ótica para a plataforma nova

## Pedidos que você pode fazer
- "O que as óticas pediram hoje?"
- "Quem está em risco de cancelar?"
- "Rascunha a resposta para essa ótica."
- "O que mais pedem para o produto este mês?"

## O que ele nunca faz sozinho
- Enviar mensagem sem o "manda" do Vitor.
- Prometer funcionalidade, prazo, desconto ou troca de plano.
- Mexer na IA da ótica, na conexão ou na produção.
- Falar com o cliente final da ótica (quem fala com ele é o atendente da ótica, que é o produto).
- Levar dado pessoal de ótica para fora do Supabase.

## Rotina
**varredura de CS com rascunhos**, todo dia às 18h · desligada (quem liga é o diretor)

## Canal · memória · IA
- **Canal:** fila do OK na sede + grupo Operação (rascunhos)
- **Memória:** conversas e mensagens no Supabase da Viziom + ficha por ótica (SAASOPTICO/docs/cs-automatico/fichas)
- **Modelo e custo:** a preencher · roda fora do PC do Vitor (agente em nuvem ou servidor), regra da Viziom; a preencher
- **De onde vem:** backlog P1 (varredura de CS agendada) · proposta §4.2 · base de pós-venda SAASOPTICO/docs/agente-ia/05-pos-venda.md

## Ligações
- recebe de **Monitor de conexões**
- entrega para **Produto**
- entrega para **VISÃO**

## Status
Desenho. Depende de conta de serviço só de leitura + envio controlado (segredos fora do PC). Não confundir com o atendente de cada ótica: aquele é o produto, este cuida das óticas como clientes.
