# Story — Painel do Sistema de Conteúdo (radar vira o software da marca pessoal)

**Status:** Done · **Aberta:** 07/12/2026 · **Origem:** pedido do Vitor (06–07/12) · **Plano:** `docs/conteudo/maquina/SISTEMA-DE-ROTEIROS.md` (Plano v2)

**Encadeamento:** Branding (Identity Keeper + Brand Director + Positioning Strategist) → Uma (UX) → @dev (Dex) → @qa (Quinn) → @devops (Gage, deploy)

## Pedido do Vitor

"Esse radar com todas as abas, tudo muito mais organizado para mim — será o sistema de conteúdo. Todo esse sistema dentro desse painel." Dentro dele também a marca pessoal, a linguagem e o público, "tudo baseado no que a gente tem de estudo, até com a Tay Dantas… todo esse universo de marca, muito bem explicado". Hospedagem: conta Vercel da ARVEX (a mesma do CRM), nunca a da Viziom. Créditos limitados: nada de gasto em massa.

## Acceptance criteria

- [x] AC1 — **Marca (fonte única):** `docs/conteudo/marca/MARCA.md` consolida o que está VIGENTE (quem sou e o que defendo, como enxergo o mundo, meu público, minha linguagem, meus espelhos/players com o que não copiar, meus quadros), cada seção citando o arquivo de origem. Nada inventado (Art. IV). `docs/conteudo/marca/CONFLITOS.md` lista o que diverge entre documentos, para o Vitor decidir.
- [x] AC2 — **Série:** `docs/conteudo/series/ideias-idiotas/` com a proposta do Vitor (texto dele) e o banco de ideias, ep. 01 Immersion Pod.
- [x] AC3 — **Painel com 9 abas:** Marca · Hoje · Virais · Notícias · Roteiros · Ideias idiotas · Moldes · Placar · Minhas. A aba Marca renderiza `MARCA.md` (o painel lê os mesmos arquivos que os agentes).
- [x] AC4 — **Placar:** script grátis (Zernio, `ZERNIO_API_KEY` do ambiente) gera os números dos posts; ranking por compartilhamentos e salvamentos por mil views e tempo assistido, por quadro e por molde. Etiquetas em arquivo editável.
- [x] AC5 — **Roteiros e Moldes:** lidos de `docs/conteudo/maquina/02-Rascunhos`, `03-Publicados` e do catálogo de moldes, sem cópia manual.
- [x] AC6 — **Senha:** o painel inteiro (inclusive os JSON) fica atrás de senha; a senha vive só em variável de ambiente da Vercel, nunca no repo nem no chat.
- [x] AC7 — **Build único:** um comando gera o site a partir das fontes; o `radar.py --publicar` continua funcionando.
- [x] AC8 — Deploy em radar-vs (conta Vercel da ARVEX) e conferência no navegador.

Fora desta story (fase 2): coleta diária dos players com download (depende do app da Meta), ficha "por que funcionou" automática, aba Hoje alimentada pelos roteiros da manhã. Radar diário e roteiro da manhã continuam desligados.

## File List

- `docs/conteudo/marca/MARCA.md` (novo, Branding) — manual vivo da marca, fonte única
- `docs/conteudo/marca/CONFLITOS.md` (novo, Branding) — 12 decisões pendentes para o Vitor
- `docs/conteudo/series/ideias-idiotas/README.md` e `banco.md` (novos, Branding)
- `docs/conteudo/maquina/SISTEMA-DE-ROTEIROS.md` (alterado, Orion) — Plano v2 + fontes de notícia

- `tools/radar/painel.py` (novo) — build único das abas do painel → `site/painel.json` + `site/roteiros.json`
- `tools/radar/placar.py` (novo) — placar dos reels via Zernio → `08-Placar/placar.json`; semeia `etiquetas.json`
- `tools/radar/radar.py` (alterado) — `gerar_site()` chama `painel.build()` (falha do painel não derruba o radar)
- `tools/radar/site/index.html` (reescrito) — SPA com as 9 abas + renderizador Markdown próprio
- `tools/radar/site/middleware.js` (novo) — Basic Auth contra `PAINEL_SENHA` (fail closed)
- `tools/radar/site/package.json` (novo) — `"type": "module"` exigido pela Vercel para middleware sem framework; sem dependências
- `tools/radar/site/.gitignore` (alterado) — ignora `painel.json` e `roteiros.json` (gerados)
- `docs/conteudo/maquina/08-Placar/placar.json` (gerado) e `docs/conteudo/maquina/08-Placar/etiquetas.json` (semente editável)

## Dev Notes

**Decisões de UX (Uma, 07/12):**
- 9 abas na ordem pedida, barra fixa com rolagem horizontal no celular, setas ← → no teclado. **Marca abre sempre por padrão**; `#aba` na URL abre direto (ex.: `radar-vs.vercel.app/#placar`). Filtros e tema ficam lembrados no aparelho.
- **Marca:** leitura em coluna de ~72 caracteres, índice lateral fixo (h2/h3) no desktop e seletor "Ir para a seção" no celular. "Decisões pendentes" (CONFLITOS.md) é um bloco recolhível no topo com a contagem, e o primeiro item do índice.
- **A antiga aba Banco virou o modo "Banco · 90 dias" dentro de Virais**: são referências de player, não texto do Vitor. Roteiros fica só com o que é dele.
- **Notícias** tem dois modos: Players (radar) e Pautas da manhã (`docs/conteudo/pautas/`, as 3 mais recentes do `noticias.py`).
- **Roteiros:** lista filtrável (situação, quadro, busca no título e no texto). O texto abre num painel lateral (tela cheia no celular, Esc fecha) com abas por arquivo (roteiro, legenda, NOTAS, pauta). Os textos (`roteiros.json`) só carregam quando a aba abre.
- **Hoje:** aviso da fase 2 no topo, contadores (só roteiro / editado e não postado / postado) e as pastas dos últimos 14 dias agrupadas por dia, com as 4 etapas inferidas dos arquivos.
- **Placar:** números primeiro (mediana da conta), depois a decisão (Repetir / Cortar, com a regra escrita na tela), depois os grupos por quadro e por molde (medianas) e o ranking ordenável. Repetir = grupo com 2+ reels e compart./mil ≥ 1,5× a mediana; Cortar = ≤ metade. O ranking esconde por padrão reels com menos de 500 views (taxa por mil de amostra pequena engana).
- **Moldes:** cartões dos moldes da casa (Anton, Olivia, Miranda, Kam, casa + qualquer molde novo das etiquetas) com o número do placar; depois o catálogo dos players.
- Estados vazios dizem o que falta e o comando que resolve ("Em montagem" quando MARCA/CONFLITOS/série ainda não existem). Mesmo sistema visual do radar (tokens `:root`, claro/escuro + botão de tema).

**Como rodar:**
- `python tools/radar/placar.py` — atualiza o placar (Zernio, grátis; chave do ambiente ou da variável de usuário do Windows, nunca impressa). `--dias 60` muda a janela (padrão 120).
- Etiquetas: editar `docs/conteudo/maquina/08-Placar/etiquetas.json` (código do reel → `titulo`, `quadro`, `molde`, `lente`, `pasta`). O placar só preenche campo que está `"?"`; o que o Vitor escreve não é sobrescrito.
- `python tools/radar/painel.py` — gera `painel.json` e `roteiros.json`. `--publicar` gera e publica com o `publicar()` do radar.
- `python tools/radar/radar.py --publicar` continua funcionando e já gera o painel completo antes de publicar.
- Local: `python -m http.server` dentro de `tools/radar/site` (o middleware só roda na Vercel).

**Senha (AC6) — falta o @devops:** `middleware.js` roda em toda requisição (sem matcher), confere Basic Auth contra `PAINEL_SENHA` (usuário qualquer; sugestão "vitor") e responde 503 se a variável não existir. Antes do próximo deploy: `vercel env add PAINEL_SENHA production` no projeto radar-vs com a senha do Vitor; sem isso o site fica fechado (503). Depois do deploy, conferir que `/`, `/data.json`, `/painel.json` e `/roteiros.json` pedem senha. Testado localmente: sem variável → 503; sem senha/errada/cabeçalho inválido → 401; certa (inclusive com acento) → segue.

**Limitações conhecidas:** quadro e molde estão "?" na maioria dos 115 reels: a semente achou título para 65 e pasta para 25; o resto o Vitor etiqueta. Etapas do Hoje são inferidas pelos arquivos da pasta (mídia fica fora do git, então só valem rodando nesta máquina). O `.estado.json` da máquina está com `itens` vazio hoje; quando tiver, a pasta citada ganha a marca "na máquina".

## QA Results

**Quinn, 07/12/2026 — CONCERNS (aprovado com observações).** Middleware revisado: roda em toda rota, Basic Auth com comparação em tempo constante, fail closed (503) sem `PAINEL_SENHA`. Varredura dos JSON gerados: sem chaves nem conteúdo confidencial (ocorrências de "token"/"senha" são texto de notícias). MARCA/CONFLITOS/série sem termos confidenciais. Observações: (1) middleware nunca rodou na Vercel — conferir no deploy (AC8); (2) quadro/molde "?" na maioria dos reels até o Vitor etiquetar; (3) MARCA.md com 451 linhas, acima do alvo.

## Change Log
- 07/12/2026 — story aberta por Orion a partir do Plano v2.
- 07/12/2026 — Uma (UX) + Dex (@dev): AC3, AC4, AC5 e AC7 implementados; AC6 com middleware pronto, aguardando `PAINEL_SENHA` na Vercel e deploy (@devops, AC8).
- 07/12/2026 — Branding: AC1 e AC2 entregues. Quinn (QA): CONCERNS, liberado para deploy.
- 07/12/2026 — Gage (@devops): `PAINEL_SENHA` gerada e cadastrada na Vercel (radar-vs, conta compromissiondigital), cópia local em `~/.arvex-secrets/painel_senha.txt`, fora do repo. Deploy feito; conferido: `/`, `/data.json`, `/painel.json`, `/roteiros.json`, `/robots.txt` → 401 sem senha e com senha errada; 200 com a senha. Story Done.
