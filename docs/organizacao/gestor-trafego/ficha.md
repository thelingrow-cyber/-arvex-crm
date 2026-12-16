# Gestor de tráfego — ficha do funcionário

> Molde: `docs/organizacao/_moldes/ficha.md`. Pedido do Vitor (08/12/2026): "tem que ter o gestor de tráfego também".
> Base: a persona do especialista `squads/marketing/agents/media-buyer.md` (Buck), que vira bot quando ganhar rotina, memória e canal.

**Etiqueta:** tráfego pago
**Sala:** Marketing · **Coordenador:** Vitor · **Tipo:** bot
**Status:** inteligência montada e testada no papel (16/12/2026), API da Meta não ligada · cérebro em `tools/gestor-trafego/`

## O que faz
Acompanha as campanhas de tráfego pago: lê os números, aponta o que está gastando sem retorno, propõe o que pausar, escalar ou testar e prepara a lista de criativos que faltam. Ele propõe e o diretor decide.

## No dia a dia, entrega
- **Leitura do dia:** gasto, resultado e custo por resultado de cada campanha ativa, em poucas linhas.
- **Alertas:** campanha gastando acima do combinado sem resultado; criativo cansado; conta com problema.
- **Propostas com o seu OK:** pausar, escalar ou testar, com o motivo e o número que sustenta.
- **Pedido de criativos:** quantos e de que tipo faltam para a semana.

## Pedidos que você pode fazer
- "Como estão as campanhas hoje?"
- "O que eu devo pausar?"
- "Quantos criativos faltam para esta semana?"

## O que ele nunca faz sozinho
- Gastar, subir orçamento, ligar ou pausar campanha.
- Publicar anúncio ou trocar criativo no ar.
- Inventar número: sem dado da conta de anúncios, escreve "sem dado".

## Rotina
a preencher (proposta: leitura do dia às 9h) · **nasce desligada**; quem liga é o diretor

## Canal
a preencher (proposta: WhatsApp "Você" e a fila do Gerente para as propostas)

## Memória
a preencher

## Ligações
- coordenação: Vitor (coordenador de Marketing)
- passagem de trabalho: pede criativos a Marketing (roteiro e edição) · manda as propostas para a fila do Gerente
- parecer independente: a preencher

## Modelo e custo
a preencher

## Como instalar / onde roda
a preencher (de onde vêm os números: a conta de anúncios a ligar)
