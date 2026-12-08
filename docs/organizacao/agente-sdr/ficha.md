# Agente SDR — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: existe hoje** · instalado no cliente. Gerado por `supabase/seed/gera-funcionarios-fechamento.cjs`: edite lá.

**Etiqueta:** Responde lead no WhatsApp · **Conta:** cindy

## O que faz
Responderia os leads no WhatsApp na hora e marcaria a call. Hoje está parado: nunca respondeu ninguém em produção.

## No dia a dia, entrega
- (parado) resposta imediata ao lead
- (parado) call marcada na agenda

## Pedidos que você pode fazer
- (nenhum ainda)

## O que ele nunca faz sozinho
- Fechar preço ou condição.
- Falar com lead que pediu para parar.

## Rotina
**responder lead**, quando o lead escreve · desligada

## Canal · memória · IA
- **Canal:** WhatsApp (sdr-webhook)
- **Memória:** conversa do lead (agente_sdr_historico)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor
- **De onde vem:** supabase/functions/sdr-webhook

## Status
Parado: agente_sdr.ativo = false; nunca respondeu (verificado em 15/09).
