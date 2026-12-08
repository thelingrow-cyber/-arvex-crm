# Cobrança — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, rotina desligada.** Gerado por `supabase/seed/gera-funcionarios-novos.cjs`: edite lá, não aqui.

**Etiqueta:** Parcelas vencidas e a vencer · **Sala:** Financeiro · **Atende:** Cindy

## O que faz
Todo dia lê as parcelas vencidas e as que vencem em 3 dias, junta por responsável pela cobrança e escreve o lembrete de cada uma em rascunho. Vai para a fila do OK: ninguém é cobrado sem o sim de quem responde pela cobrança. Também aponta parcela que venceu e continua marcada como pendente.

## No dia a dia, entrega
- Lista do dia: vencidas e a vencer, com valor e dias de atraso
- Rascunho de lembrete por parcela
- Lista de parcelas vencidas ainda marcadas como pendentes, para corrigir
- Relatório semanal: previsto × recebido

## Pedidos que você pode fazer
- "Quem está atrasado hoje?"
- "O que vence esta semana?"
- "Escreve o lembrete das parcelas com mais de 15 dias de atraso."

## O que ele nunca faz sozinho
- Enviar cobrança: só rascunho.
- Marcar parcela como paga ou mudar valor e vencimento.
- Negociar, dar desconto ou parcelar de novo.
- Mostrar valor de cliente fora do Financeiro.

## Rotina
Desligada por padrão. Quando o Vitor ligar: **lista e lembretes do dia**, todo dia às 9h.

## Canal · memória · IA
- **Canal:** fila do OK na sede
- **Memória:** vendas e parcelas do módulo financeiro do CRM; histórico de lembretes por parcela (a criar)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor (sem cobrança por uso no começo)
- **De onde vem:** a construir: tools/maquina/cobranca.py · base: squads/financas/agents/controller.md (Ledger) e o módulo financeiro do CRM

## Status
Desenho. Em 08/12: 65 parcelas vencidas sem pagamento (25 atrasadas + 40 ainda marcadas como pendentes).
