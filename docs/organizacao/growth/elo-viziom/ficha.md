# Elo Viziom — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Custo por venda · **Cargo:** Liga a conversa do anúncio à venda · **Empresa:** Arvex Growth · **Sala:** Tráfego · **Coordenador:** Vitor

## O que faz
Junta, para cada ótica, as conversas que chegaram por anúncio na Viziom (a Viziom grava o ID do anúncio) com as vendas, e devolve ao Gestor o custo por venda de cada anúncio, que é a métrica principal do método.

## No dia a dia, entrega
- Conversas e vendas por anúncio, por ótica
- Custo por venda de cada anúncio para a leitura de segunda

## Pedidos que você pode fazer
- "Quantas vendas o anúncio X trouxe?"
- "Qual o custo por venda da ótica X?"

## O que ele nunca faz sozinho
- Escrever no banco da Viziom.
- Levar dado de cliente final para fora da Viziom.

## Gatilho e rotina
- **juntar vendas por anúncio**: segunda às 8h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** banco da Viziom (só leitura)
- **Memória:** nenhuma (recalcula toda vez)
- **Modelo e custo:** sem IA (código), na máquina do Vitor; sem custo de IA
- **De onde vem:** SAASOPTICO viziom-core (origem='anuncio', origem_referral.source_id = ID do anúncio) · regra D95

## Ligações
- entrega para **Gestor de tráfego**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
A construir. A ótica precisa atender pela Viziom (etapa 7 do onboarding) e marcar a venda com a etiqueta "Pago" (D46).
