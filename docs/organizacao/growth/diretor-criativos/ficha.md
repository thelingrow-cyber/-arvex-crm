# Diretor de criativos — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** 5 a 10 por conjunto · **Cargo:** Pede, roteiriza e revisa os criativos de cada ótica · **Empresa:** Arvex Growth · **Sala:** Criativos · **Coordenador:** Vitor

## O que faz
Transforma o pedido de criativos do Gestor em briefing e roteiro para o dono da ótica gravar, manda para a edição e revisa antes de subir: sem logo de grife, sem música protegida e com regulamento quando há oferta. Mantém 5 a 10 criativos em pelo menos 3 formatos por conjunto.

## No dia a dia, entrega
- Pedido de criativos da semana para o dono, com roteiro
- Pedido de edição para a máquina de vídeo
- Revisão antes de subir (grife, música, regulamento)

## Pedidos que você pode fazer
- "Quantos criativos faltam para a ótica X?"
- "Faz o roteiro do próximo criativo da ótica X."

## O que ele nunca faz sozinho
- Aprovar criativo com logo de grife (D05), música protegida (D04) ou oferta sem regulamento (D03).
- Publicar sem o OK do Vitor.

## Gatilho e rotina
- **pedido de criativos da semana**: segunda às 10h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** WhatsApp da ótica + máquina de roteiro e edição
- **Memória:** criativos de cada ótica e o que funcionou
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** conhecimento/criativos.md · regras D03, D04, D05, D07 · roteiro pelo roteirista/copy-chief (regra agente-da-funcao)

## Ligações
- recebe de **Gestor de tráfego**
- recebe de **Radar da concorrência**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
A ligar quando o 1º cliente entrar. Usa a mesma máquina de roteiro e edição da ARVEX.
