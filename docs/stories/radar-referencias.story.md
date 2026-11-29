# Story: Radar de referências (virais EUA + BR, notícia quente, site)

**Status:** InProgress (fase 1 entregue 19/11; falta AC9) · **Executor:** @dev (com Pauteiro e Bia na curadoria) · **Aberta:** 19/11/2026

## Pedido do Vitor

Acompanhar todos os dias os perfis americanos e brasileiros, entender o que ficou viral ou é tendência,
seguir a linha editorial (um mais identidade, outro mais IA…), puxar os produtores de notícia, avisar
quando houver notícia quente para apresentar à nossa maneira, mapear as referências que ele mandar e
mostrar tudo num site para ele (Vercel, link privado).

## Acceptance criteria

- [x] AC1 — Coleta diária dos perfis de `05-Concorrentes/concorrentes.json`, cada um com `pais`, `papel` (referencia | noticia) e `linha`.
- [x] AC2 — Score de viral relativo à mediana do próprio perfil (🔥 ≥ 3×, subindo ≥ 1,5× com até 3 dias) e velocidade entre coletas.
- [x] AC3 — Classificação de cada candidato: linha editorial, assunto, tipo de gancho, por que funcionou, ângulo para o Vitor (em português).
- [x] AC4 — Frescor: americano "inédito no BR" × "já chegou"; notícia "quente" × "batida" (4+ perfis BR com o mesmo assunto).
- [x] AC5 — Alerta de notícia quente no WhatsApp (máx. 2 por dia, sem repetir).
- [x] AC6 — Link de Instagram mandado pelo Vitor no WhatsApp entra na fila, é estudado e aparece no site com prioridade.
- [x] AC7 — Site estático no Vercel (link privado, noindex) atualizado sozinho todo dia.
- [x] AC8 — Tarefa agendada diária no Windows + limpeza do cache de mídia (disco).
- [ ] AC9 — (fase 2) Gerador: referência escolhida vira roteiro na voz do Vitor no roteiro da manhã.

## File List

- `docs/conteudo/maquina/05-Concorrentes/concorrentes.json`
- `tools/maquina/coletar.py`
- `tools/radar/radar.py`
- `tools/radar/site/index.html`
- `tools/maquina/maestro.py`
- `tools/maquina/ig_oficial.py` · `tools/maquina/meta_sessao.py`
- `docs/conteudo/maquina/07-Radar/` (dados gerados)
- `tools/radar/diario.cmd` · `tools/radar/site/{robots.txt,.vercelignore,.gitignore}` · `.gitignore`

## Dev Notes (19/11/2026)

- Site: https://radar-vs.vercel.app (projeto Vercel `radar-vs`, conta da ARVEX (a mesma do arvex-crm), noindex + robots). `radar.py --publicar` faz o deploy.
- Tarefa do Windows `ARVEX Radar - diario` às 05:00 (acorda o PC): `coletar.py` → `radar.py --publicar --avisar`. Log em `07-Radar/radar.log`.
- Classificação via `claude -p --model sonnet` em lotes de 12 (assinatura, sem API key). Cache em `07-Radar/classificados.json`.
- Mediana do perfil ignora reels com < 3% do teto (trial reels inflavam o score para 280×).
- 1ª coleta: 26 perfis, 258 reels no banco, 11 virais, 58 notícias. Teste de referência manual: @kamjam84 mapeado (estrutura em 6 blocos).
- Validação: `py_compile` ok; fluxo ponta a ponta rodado; alerta de WhatsApp NÃO testado ao vivo (dispara na rotina de 05:00, máx. 2/dia).

## Dev Notes (24–28/11/2026)

- Rotina das 05:00 caía desde 19/11: o `diario.cmd` redirecionava para o mesmo `radar.log` que o `radar.py` abre (lock do Windows). Agora vai para `07-Radar/diario.out`.
- Apify grátis esgotado em 21/11 (US$ 5/mês ≈ 3–4 coletas completas). Nova fonte principal: API oficial do Instagram (`tools/maquina/ig_oficial.py`, Business Discovery, grátis, sem views → `metrica: curtidas` no score). Chave via `tools/maquina/meta_sessao.py` (fora do repo). Apify fica de reserva. Aguardando o Vitor criar o app na Meta.
- Site movido para a Vercel da ARVEX: https://radar-vs.vercel.app.

## Change Log

- 28/11/2026 — @dev: coleta pela API oficial do Instagram (Apify como reserva), métrica por perfil, correção do log da rotina.

- 19/11/2026 — @dev: fase 1 (AC1–AC8) implementada e publicada.
