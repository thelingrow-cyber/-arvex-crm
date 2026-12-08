# Caixa — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, rotina desligada.** Gerado por `supabase/seed/gera-funcionarios-novos.cjs`: edite lá, não aqui.

**Etiqueta:** Fechamento e conferência · **Sala:** Financeiro

## O que faz
Toda sexta fecha a semana do caixa: o que entrou (pela data real do pagamento), o que entra nos próximos 30 dias e o que não bate no cadastro. Dá parecer independente sobre o que a Cobrança reportou.

## No dia a dia, entrega
- Fechamento semanal: recebido e a receber em 30 dias
- Lista do que não bate, venda a venda (parcelas que não somam o valor da venda, pagamento sem data)
- Relatório mensal no formato do Controller

## Pedidos que você pode fazer
- "Quanto entrou este mês?"
- "O que entra nos próximos 30 dias?"
- "Quais vendas estão com o cadastro errado?"

## O que ele nunca faz sozinho
- Pagar, transferir ou cobrar.
- Alterar lançamento: só aponta o que corrigir.
- Apresentar projeção como se fosse recebido.

## Rotina
Desligada por padrão. Quando o Vitor ligar: **fechamento da semana**, sexta às 17h.

## Canal · memória · IA
- **Canal:** fila do OK na sede (relatório de sexta)
- **Memória:** fechamentos anteriores (um por semana)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor (sem cobrança por uso no começo)
- **De onde vem:** a construir: tools/maquina/caixa.py · base: squads/financas/agents/controller.md (Ledger) e cfo.md (Sterling)

## Status
Desenho. Em 08/12: 13 de 58 vendas com parcelas que não somam o valor da venda.
