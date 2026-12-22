# Codex — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · especialista (chamado quando precisa). Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Engenharia e arte · **Cargo:** Engenharia e arte por handoff · **Empresa:** Viziom · **Sala:** Produto e tecnologia · **Coordenador:** Vitor

## O que faz
Executa em paralelo, a partir de um handoff: telas, testes, manutenção e a arte do carrossel do dia. Trabalha só na branch ou pasta da missão; o Claude revisa e integra (um faz, outro fornecedor revisa).

## No dia a dia, entrega
- Branch codex/<missão> com a entrega
- Resumo "O que foi feito" no fim do handoff
- Arte do carrossel do dia no padrão posts_v2.py

## Pedidos que você pode fazer
- "Faz o lote de telas desse handoff."
- "Gera o carrossel de hoje no padrão."

## O que ele nunca faz sozinho
- Usar credencial de produção, WhatsApp, Instagram, Supabase ou N8N.
- Mexer em arquivo de outra missão em andamento.
- Integrar na branch principal.
- Mudar o padrão visual do carrossel.

## Gatilho e rotina
Sem rotina: é chamado quando precisa.

## Canal · memória · IA
- **Canal:** handoff (SAASOPTICO/docs/operacao/handoffs)
- **Memória:** o repositório e o handoff da missão
- **Modelo e custo:** Codex (OpenAI, conta B); a preencher (SAASOPTICO/docs/operacao/custos.md)
- **De onde vem:** contrato agentes.md §1–2 · SAASOPTICO/docs/operacao/onboarding/CODEX.md

## Ligações
- recebe de **Páginas e site**
- recebe de **Produto**
- entrega para **Carrossel**
- recebe parecer de **Produto**

## Especialistas que consulta
- (nenhum)

## Como sabemos que foi bem
% de entregas aprovadas sem retrabalho (≥ 70%) · prazo cumprido (≥ 80%).

## Para começar a trabalhar todo dia, falta
- ON2: configurar a conta B com as instruções de entrada.

## O que ainda não foi testado
- Não roda sozinho: trabalha só por handoff.

## Status
Já entregou a partir de handoffs, inclusive o padrão do carrossel (posts v2).
