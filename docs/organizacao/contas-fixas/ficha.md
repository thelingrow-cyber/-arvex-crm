# Contas fixas — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, rotina desligada.** Gerado por `supabase/seed/gera-funcionarios-novos.cjs`: edite lá, não aqui.

**Etiqueta:** Assinaturas e contas a pagar · **Sala:** Financeiro

## O que faz
Lista as assinaturas e contas fixas da ARVEX, avisa 3 dias antes de vencer e propõe cortar o que ninguém usa (o caso que o Alan mostrou: 6 assinaturas esquecidas canceladas numa tarde).

## No dia a dia, entrega
- Lista de assinaturas e contas fixas com valor e vencimento
- Aviso 3 dias antes de cada vencimento
- Proposta mensal do que cortar

## Pedidos que você pode fazer
- "Quanto pagamos de assinatura por mês?"
- "O que vence esta semana?"
- "O que dá para cortar?"

## O que ele nunca faz sozinho
- Pagar, cancelar assinatura ou trocar cartão.
- Entrar em conta de banco ou de serviço.
- Guardar senha ou número de cartão.

## Rotina
Desligada por padrão. Quando o Vitor ligar: **aviso de vencimento**, todo dia às 8h.

## Canal · memória · IA
- **Canal:** fila do OK na sede
- **Memória:** lista de contas fixas (a criar)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor (sem cobrança por uso no começo)
- **De onde vem:** falta a fonte: extrato do cartão ou planilha de contas fixas

## Status
Desenho. Sem fonte de dados ainda; só começa quando houver extrato ou planilha.
