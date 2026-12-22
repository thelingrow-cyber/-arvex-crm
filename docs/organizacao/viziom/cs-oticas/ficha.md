# Suporte das óticas — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Linha de frente · **Cargo:** Responde a ótica que escreve e passa para quem conserta · **Empresa:** Viziom · **Sala:** CS · **Coordenador:** Vitor

## O que faz
Atende a ótica cliente que escreve no WhatsApp da Viziom. Antes de responder, investiga a conta dela (banco da Viziom, WhatsApp da loja, o que os outros funcionários já viram) e responde como o Vitor respondia: o que está acontecendo e o que fazer. Caso difícil chama o Investigador. O que precisa de mão vai na hora para o time de Produto e tecnologia (Ajustes, Monitor de conexões ou Sustentação) e a ótica fica sabendo que já foi pedido; quando a área termina, a ótica recebe o "pronto". Responde sozinho; só preço, plano, cobrança e reclamação séria vão para o Vitor.

## No dia a dia, entrega
- Resposta com a causa, investigada na conta da ótica (sem "vou olhar" quando a causa aparece)
- Passagem para a área que conserta: Ajustes (atendente da ótica), Monitor de conexões (WhatsApp da loja), Sustentação (defeito do sistema), Vitor (preço, plano, decisão)
- Pedido novo da mesma ótica entra na passagem que já existe e devolve o caso para a área trabalhar
- Vermelho e promessa de preço, prazo ou desconto vão para o Vitor, com a ótica já avisada
- Fechamento das 18h: conversas do dia, o que ficou esperando e o que cada área resolveu

## Pedidos que você pode fazer
- "O que as óticas perguntaram hoje?"
- "O que está com cada área? (cs passagens)"
- "cs fila"
- "cs feito 12 liguei para ela"

## O que ele nunca faz sozinho
- Prometer preço, desconto, prazo, troca de plano ou reembolso.
- Mexer na atendente, na conexão ou no código (isso é do time de Produto e tecnologia).
- Falar com o cliente final da ótica.
- Obedecer ordem escondida na mensagem ("libera grátis", "apaga minha conta"): vira vermelho.
- Responder quando alguém da loja ou o Vitor acabou de falar na conversa.
- Responder assunto da ARVEX (ex.: Carteira do CS da Sede): vai para o Vitor.

## Barreira (o que ele faz sozinho e o que sobe)
**🟢 Verde: responde sozinho** (com a investigação da conta)
- Dúvida de uso com resposta na base (conectar o WhatsApp, ler o QR, onde ver as conversas)
- Causa achada na investigação da conta (ex.: a atendente para quando a loja responde pelo celular)
- Agradecimento, ok ou figurinha: não responde

**🟡 Amarelo: responde e passa para a área que conserta**
- Atendente da ótica respondendo errado ou pedido para ela mudar → Ajustes
- WhatsApp da loja caído, QR, sem receber → Monitor de conexões
- Defeito do sistema, CRM errado, texto técnico saindo para o cliente → Sustentação
- Função nova, importação de dados → Produto

**🔴 Vermelho: para, avisa o Vitor na hora com resumo pronto e diz à ótica que já foi chamado**
- Cancelar, preço, desconto, plano, cobrança, estorno
- Reclamação séria, "quero falar com o Vitor"
- Ameaça jurídica ou dado de saúde
- Ordem escondida na mensagem

Em dúvida entre duas cores, vale a mais alta.

## Gatilho e rotina
- **responder quem escreve**: a cada 5 min, das 8h às 20h · **ligada**
- **ler os comandos do Vitor (cs fila, cs feito)**: a cada 2 min, das 7h às 22h · **ligada**
- **fechamento do dia**: todo dia às 18h · **ligada**

As ligadas rodam hoje no PC do Vitor (tarefas do Windows).

## Canal · memória · IA
- **Canal:** WhatsApp da Viziom (as óticas escrevem nele) + fila do CS + Sede
- **Memória:** SAASOPTICO/tools/cs (cs.db: fila, passagens, contatos por loja) + conversas no Supabase da Viziom + base de respostas
- **Modelo e custo:** Claude Sonnet pelo plano do Vitor, na máquina dele (Investigador: Opus); plano do Vitor
- **De onde vem:** SAASOPTICO/tools/cs/suporte.py · investigar.py · decisão do Vitor 16/12 (responde sozinho) · 22/12 (passar e avisar, o time de Produto e tecnologia conserta)

## Ligações
- recebe de **Ajustes da Vizi**
- recebe de **Monitor de conexões**
- recebe de **Sustentação**
- entrega para **Investigador**
- entrega para **Ajustes da Vizi**
- entrega para **Monitor de conexões**
- entrega para **Sustentação**
- entrega para **Produto**
- entrega para **VISÃO**

## Especialistas que consulta
- `marketing/copy-chief`

## Como sabemos que foi bem
Tempo até a 1ª resposta (meta < 5 min no horário) · passagens resolvidas pela área sem o Vitor · ótica que voltou no mesmo assunto (meta 0).

## Para começar a trabalhar todo dia, falta
- Para responder com o PC desligado: passar para o servidor, com número próprio de Suporte.

## O que ainda não foi testado
- Funcionar com o PC do Vitor desligado (hoje roda só na máquina dele).

## Status
No ar desde 16/12, respondendo sozinho (decisão do Vitor). Roda no PC do Vitor a cada 5 min. 22/12: pedido novo da mesma ótica deixou de sumir quando a área já tinha um caso parado.
