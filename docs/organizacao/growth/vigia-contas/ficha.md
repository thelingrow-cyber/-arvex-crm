# Vigia das contas — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Sem IA, todo dia · **Cargo:** Confere todo dia se alguma conta precisa de atenção · **Empresa:** Arvex Growth · **Sala:** Tráfego · **Coordenador:** Vitor

## O que faz
Todo dia às 9h confere cada conta sem gastar IA: conta caiu ou foi restrita, anúncio reprovado, verba do mês acabando, e o corte do 3º dia (anúncio com 3 dias e menos de 100 pessoas, ou sem nenhuma conversa). Se está tudo normal, fica em silêncio. Se algo pede decisão, chama o Gestor.

## No dia a dia, entrega
- Silêncio quando está tudo normal
- Alerta por ótica: o que aconteceu e desde quando
- Lista do corte do 3º dia para o Gestor propor

## Pedidos que você pode fazer
- "Alguma conta caiu?"
- "Tem anúncio reprovado?"
- "Quanto da verba do mês já foi?"

## O que ele nunca faz sozinho
- Pausar, ligar ou mudar nada.
- Falar com o dono da ótica.

## Gatilho e rotina
- **vigiar as contas**: todo dia às 9h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** aviso para o Gestor (e WhatsApp "Você" se a conta cair)
- **Memória:** último estado de cada conta (na máquina)
- **Modelo e custo:** sem IA (código), na máquina do Vitor; sem custo de IA
- **De onde vem:** proposta de 16/12 (separar a vigilância diária sem IA) · regras D20/X4/X8 do agente.md

## Ligações
- entrega para **Gestor de tráfego**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
A construir (tools/gestor-trafego/vigia.py), usando o meta_ads.py que já existe.
