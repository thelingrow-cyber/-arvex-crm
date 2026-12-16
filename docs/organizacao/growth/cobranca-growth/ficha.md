# Cobrança da Growth — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Lembrete por modelo fixo · **Cargo:** Lembra a mensalidade de cada ótica · **Empresa:** Arvex Growth · **Sala:** Financeiro · **Coordenador:** Vitor

## O que faz
Lembra o dono da ótica da mensalidade da Growth perto do vencimento, por modelo fixo, e avisa o Vitor de quem atrasou. Não cobra nem dá baixa.

## No dia a dia, entrega
- Lembrete antes do vencimento
- Lista de atrasados para o Vitor

## Pedidos que você pode fazer
- "Quem vence esta semana?"
- "Quem está atrasado?"

## O que ele nunca faz sozinho
- Dar desconto ou prazo.
- Dar baixa no financeiro.
- Pausar a campanha de quem atrasou (é decisão do Vitor).

## Gatilho e rotina
- **lembrete da mensalidade**: todo dia às 10h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** WhatsApp da ótica
- **Memória:** vencimentos por ótica
- **Modelo e custo:** sem IA (código), na máquina do Vitor; sem custo de IA
- **De onde vem:** molde de tools/maquina/cobranca.py (Cobrança da ARVEX)

## Ligações
- recebe de **Recepcionista**
- entrega para **Gerente da Growth**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Desenho. Desligada no piloto (30 dias grátis). Depende da oferta e do contrato (valor e vencimento).
