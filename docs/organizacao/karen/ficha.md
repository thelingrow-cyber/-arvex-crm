# Karen — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-fechamento.cjs`: edite lá.

**Etiqueta:** Assistente da vida pessoal · **Conta:** outros-projetos

## O que faz
Cuida da vida pessoal do Vitor: radar de passagens e hospedagem, com aviso no WhatsApp quando aparece preço bom.

## No dia a dia, entrega
- Aviso de passagem e hospedagem no preço
- Histórico de preços

## Pedidos que você pode fazer
- "Quanto está a passagem para os EUA?"

## O que ele nunca faz sozinho
- Comprar passagem ou reservar hospedagem.
- Usar cartão ou senha.

## Rotina
**radar de preços**, a cada 30 minutos · ligada (roda hoje)

## Canal · memória · IA
- **Canal:** WhatsApp (conversa "Você")
- **Memória:** docs/pessoal (fora do repositório público)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor
- **De onde vem:** squads/pessoal · tools/pessoal · tarefas Karen-radar e Karen-passagens

## Status
Conta pessoal, fora da ARVEX.
