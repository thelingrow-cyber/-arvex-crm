# Radar da concorrência — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Copiar o gancho · **Cargo:** Vê o que as óticas da cidade estão anunciando · **Empresa:** Arvex Growth · **Sala:** Criativos · **Coordenador:** Vitor

## O que faz
Toda quinta olha na Biblioteca de Anúncios da Meta o que as óticas da mesma cidade de cada cliente estão anunciando (oferta, gancho, formato, há quanto tempo está no ar) e leva as melhores ideias ao Diretor de criativos: copiar o gancho, melhorar o resto.

## No dia a dia, entrega
- Anúncios dos concorrentes de cada ótica, com há quanto tempo estão no ar
- 3 ideias por semana para o Diretor de criativos

## Pedidos que você pode fazer
- "O que os concorrentes da ótica X estão anunciando?"
- "Algum concorrente mudou a oferta?"

## O que ele nunca faz sozinho
- Copiar criativo inteiro, logo ou foto de outra ótica.
- Falar mal de concorrente em anúncio.

## Gatilho e rotina
- **radar da concorrência**: quinta às 10h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** Biblioteca de Anúncios da Meta → Diretor de criativos
- **Memória:** concorrentes de cada ótica
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** regra da casa: referência pelo gancho (feedback_copiar_so_gringo / modelar_nao_transpor) · Oráculo da ARVEX (espionagem)

## Ligações
- entrega para **Diretor de criativos**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Desenho. A Biblioteca de Anúncios é consultada pelo site; a API dela não traz anúncio comum no Brasil.
