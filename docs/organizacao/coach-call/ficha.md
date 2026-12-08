# Coach de call — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, rotina desligada.** Gerado por `supabase/seed/gera-funcionarios-novos.cjs`: edite lá, não aqui.

**Etiqueta:** Análise de cada call · **Sala:** Comercial

## O que faz
Depois de cada call gravada, roda a análise do cérebro de vendas e manda ao closer e ao Gabriel um resumo curto: onde a venda foi ganha ou perdida e um ponto para treinar.

## No dia a dia, entrega
- Análise da call em até 1 hora depois de gravada
- Um ponto para treinar por call
- Relatório semanal por closer

## Pedidos que você pode fazer
- "Por que essa venda não fechou?"
- "Qual objeção mais derrubou vendas este mês?"
- "Monta um roleplay da objeção de preço."

## O que ele nunca faz sozinho
- Avaliar closer para bônus ou desligamento: isso é do Gabriel.
- Mandar a análise para fora do time comercial.
- Citar trecho que não está na transcrição.

## Rotina
Desligada por padrão. Quando o Vitor ligar: **análise depois de cada call**, quando chega call nova.

## Canal · memória · IA
- **Canal:** WhatsApp do closer e do Gabriel, depois do OK do formato
- **Memória:** calls analisadas e base de conhecimento de vendas (sales_knowledge)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor (sem cobrança por uso no começo)
- **De onde vem:** a análise existe (Edge Function analyze-meeting, cérebro rodou em 10 calls); falta a rotina · base: squads/comercial/agents/closer-coach.md (Wolf)

## Status
Desenho. A análise já existe; falta virar rotina com canal.
