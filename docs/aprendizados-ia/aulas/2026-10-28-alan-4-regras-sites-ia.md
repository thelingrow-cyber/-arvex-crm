# 4 regras para criar sites incríveis com IA — Alan Nicolas

> Fonte: vídeo "4 regras para criar sites incríveis com IA" (YouTube, 28/10/2026, 24 min) — https://www.youtube.com/watch?v=My1II9VO3LY · só a transcrição automática (sem frames, ver o fim da seção 1)
> Tipo: aula de método + demonstração (auditoria com skill) + publi da Hostinger
> Destilado em: 2026-11-19 · @analyst (Alex)

---

## 1. Resumo

### A tese
Pedir "faz essa landing page para mim" devolve **AI slop**: o site com cara de IA, sempre igual (cantos arredondados, roxo; o Claude puxa para o laranja e para as mesmas fontes; o Codex/Astra para o quadrado e o verde) [2:02]. A primeira resposta da IA **é a média** [4:02]. O que muda o resultado não é um prompt mágico, é **o jeito de pedir**: referência boa + pedir para ir mais longe + liberdade no começo, e só no fim uma auditoria técnica, porque o site lindo no computador **quebra no celular**, e quase 6 em cada 10 visitas vêm do celular [11:10].

> "A IA não é adivinha, não sabe o que está na sua cabeça." [4:02]

### As 4 regras

**Regra 1 — Suba a régua: não aceite a primeira entrega** [3:02–6:06]
- Caso Universo Rabisco (página da série de jogos dele, feita com Opus 5). Sequência literal de prompts:
  1. `faça uma landing page incrível para a série de jogos Rabisco` (só isso).
  2. Logo em seguida, ainda rodando: `quero algo que ganharia prêmio de site do ano, que represente o que a gente está criando aqui, de forma interativa`.
  3. Depois de ~1h–1h30 rodando: `seja ainda mais criativo e ousado` + **um documento descrevendo o universo** (todos os detalhes do mundo/história).
- Resultado: a página virou uma história em atos, toda interativa (dá para rabiscar nela), porque ele pediu interatividade e o modelo **estudou os jogos antes** [6:06].
- Os modelos têm alta capacidade de abstração: só pedir "vá mais longe / seja mais inventivo / mais conciso / mais audacioso" já muda o patamar [5:04].
- Referência de qualidade nomeada ("site AAA", "ganharia prêmio de site do ano") tira a IA do padrão dela [4:02].

**Regra 2 — Tenha um swipe file e entregue a referência, não adjetivos** [6:06–8:08]
- Swipe file = o seu banco de referências. Antes de pedir um site, ele **filtra por tipo de site, escolhe o que impressionou e mostra para a IA**.
- O dele tem **mais de 400 referências, cada uma com vídeo rodando** (site demo, página de venda etc.), algumas com prompt pronto para copiar; inclui 3 sites dele. Ficaria aberto por alguns dias e depois só para alunos da comunidade [1:01, 22:20].
- Muitas referências são de antes da IA — o critério é "muito bem feito", não "feito com IA".
- O que funciona não é copiar o prompt do swipe: é **entregar o site (ou o vídeo) para a IA**. Várias referências = algo único, "pegar o melhor de cada um", não só trocar nome e cores.
- "Uma referência que você admira vale muito mais do que um parágrafo cheio de adjetivos (lindo, maravilhoso, audacioso)" [8:08].
- **Diga o que NÃO quer copiar:** texto, marcas, imagens [8:08].

**Regra 3 — Referência em vídeo basta; depois personalize** [8:08–11:10]
- Os dois sites mostrados começaram **com os vídeos do swipe**, não com a URL:
  - Site da moto do Batman (Wayne): recriado 100% a partir de um vídeo de um designer que ele admira (Dylan).
  - **Sobrado Morango** (cafeteria): estrutura veio de outro conceito do Dylan (um site de cafeteria). Marca, prédio, textos e arte refeitos do zero. O prédio foi desenhado **em código, sem modelo 3D, comparando com o vídeo**.
- De primeira já ficou bonito; depois ele **gamificou**: XP, moedas por compra trocáveis por pedidos, missões, "coleta no canteiro", a personagem Dona Cida que tira dúvidas — e continua sendo e-commerce (cardápio, doces girando, agenda, pedido) [9:08].
- Fechamento dele [22:20]: "coloque algo de você, o seu gosto, o seu jeito; navegue nele; não aceite o que a IA entrega".

**Regra 4 — Audite antes de publicar (mobile primeiro)** [10:09–19:17]
- Erro comum: criar no computador (Claude Code, Codex, Gemini, Grok) e esquecer o celular. O Google ranqueia pela versão mobile: tempo de carregamento, acessibilidade, suporte a touch [11:10].
- Checagem rápida: botão direito → **Inspecionar** → modo responsivo/dispositivo. No Sobrado: menu quebrando e **scroll lateral** [12:11].
- Ferramenta: skill open source **Impeccable** (na fala soa "impactable"). Buscar "Impeccable" no Google; instalar pelo comando `npx impeccable install` copiado do site e colado no terminal; ele detecta os agentes instalados, pergunta o escopo (projeto) e instala a skill em todos [12:11–13:13].
- Comandos usados:
  - `impeccable <caminho-do-projeto>` (o dele: `apps/sobrado-morango`).
  - `impeccable audit` — primeiro comando sempre: audita mobile, indexação Google, acessibilidade, touch, performance, tema [13:13].
  - `impeccable init` — cria um `product.md` com as informações do produto; vale para projeto sério [16:15].
  - `impeccable polish` — polimento [16:15].
  - `impeccable fix all` — comando que **não existe na skill**; ele inventa e o Claude entende como "corrige P1, P2 e P3 de uma vez" [17:17].
- Resultado do audit no Sobrado [15:15]: notas de 0 a 5 por eixo — acessibilidade 2, performance 2, responsivo 3, tema 2, integridade 3 → **12/20**. Achados: prédio redesenhado em tela cheia em 3 passadas + sombra mesmo parado; tokens existem mas **112 linhas com cor literal**; 5 de 6 alertas do detector justificáveis no contexto. Relatório separa **P1 (corrigir antes de publicar)** e P2/P3 (melhorias), e oferece publicar o relatório como página.
- Depois do "fix all" [19:17]: **18 achados, 18 corrigidos**; acessibilidade, performance, responsivo, tema e integridade fechados.
- A skill também **remove a cara de IA** (os vícios de cor, fonte e ícone de cada modelo) [18:17].

### Regras práticas
- **Nunca começar pela skill.** Ele parou de usar skill para criar landing: começar com ela "deixa quadrado". Deixa a IA livre na criação e passa a Impeccable **no fim** (no meio institucional/simples dá para usar no começo) [5:04, 17:17, 19:17].
- **Modelos de design:** Opus 5 / Opus 5.5 e Astra são muito bons em design, e melhores ainda com referência [4:02].
- **Prompts em sequência curta**, cada um subindo a régua, em vez de um prompt gigante.
- **Durante o desenvolvimento, já direcionar para mobile** — por isso o Sobrado "passou" mesmo com 12/20 [16:15].
- **Publicação:** ele não abre painel; pede ao agente, que usa a linha de comando da Hostinger (plano Unlimited) e confere os arquivos [19:17].
- Próximo vídeo prometido: site do zero para a gelataria Monte Pelmo [23:20].

### Números
- 400+ referências no swipe, com vídeo · 6 em 10 visitas vêm do celular · Universo Rabisco: ~1h–1h30 de execução no 1º passe · audit 12/20 → 18 de 18 achados corrigidos · 112 linhas com cor literal.

### Sobre os frames
Não houve frames: em 19/11 os downloads do YouTube não completaram (nem um trecho de 10 s, com outros downloads rodando em paralelo). Tudo acima vem só da transcrição automática. Pontos a conferir na tela quando der:
- **Nome e comando da skill:** a legenda diz "impactable"/"impactp". O nome provável é **Impeccable** (skill open source de design para agentes), mas o comando exato de instalação (`npx impeccable install`, como ele fala) e os nomes dos subcomandos (`audit`, `init`, `polish`) precisam ser conferidos no site da skill antes de instalar.
- **Site do swipe** dele (400+ referências) e o nome completo do designer "Dylan": não aparecem na fala.
- Prompts do Universo Rabisco: registrados como ele os **falou**, não como foram digitados.

---

## 2. Delta de aplicação — o que muda para o MEU sistema

| A aula ensina | Onde eu estou |
|---|---|
| Swipe file próprio com vídeo de cada referência | O **Radar de referências** (Vercel) cobre perfis de conteúdo, não sites. Referências de landing hoje ficam soltas por projeto (Cindy, PCH) |
| Entregar a referência (vídeo/site), não adjetivos | Já é regra da casa: "simples e fiel à referência" + aula REA ("mandar vídeo/print, não URL") — a aula confirma |
| Subir a régua: "seja mais ousado" | **Choca com meu feedback**: firulas inventadas (anéis, sparkles) foram reprovadas. Nas landings da Cindy a régua é fidelidade e conversão, não "prêmio de site do ano" |
| Não começar pela skill; auditar no fim | Squad WebDesign (web-designer, frontend-developer, creative-director, cro-analyst) não tem etapa de **auditoria mobile/a11y antes do ar** |
| `impeccable audit` → P1/P2/P3 → corrigir | Skill **não instalada** no ARVEX (busca no repo não achou). Black Máquina Óptica tem live 25/11 e a página (`docs/lancamento-black-maquina-optica/pagina/`) vai ao ar via embed Elementor — tráfego pago é quase todo celular |
| Remover a cara de IA | Sistema visual Cindy (Inter 900, gold+navy+verde) já fixa identidade; a remoção de vícios vale mais para PCH e radar |
| Tokens vs cor literal (112 linhas) | Páginas da Cindy são HTML único com cor repetida; um audit apontaria isso |
| Publicar pedindo ao agente via CLI | Já faço (Vercel CLI); nada a adotar |

**Sinais acionáveis:**
1. 📱 **Black Máquina Óptica, antes da live de 25/11:** rodar uma auditoria mobile (Inspecionar → responsivo + `impeccable audit` se instalada) na `pagina/index.html` e no `embed-elementor.html`; corrigir só os **P1** (scroll lateral, toque, contraste, peso). Não aceitar mudanças de estética que fujam do sistema Cindy.
2. 🗂️ **Swipe file de landings:** juntar num lugar só as referências que já aprovaram (Luana, as que viraram Desafio/Workshop/Black, PCH), **com vídeo ou print de cada uma** e uma linha "o que copiar / o que NÃO copiar". Vira a entrada padrão do web-designer.
3. 🔧 **Etapa "audit antes do ar" no squad WebDesign:** cro-analyst ou frontend-developer roda a auditoria como última etapa de toda landing — encaixa com "decidir+executar rápido" porque é um comando, não uma rodada de opinião.
4. 🧪 **PCH Veículos** é o caso onde a regra 1 cabe: site de marca (vintage, dark+rosa neon), não página de venda. Ali vale "referência + vá mais longe".

**O que NÃO adotar (e por quê):**
- **"Seja mais criativo e ousado" nas landings da Cindy.** O feedback é explícito: simples, fiel, sem firulas. A régua lá é conversão e clareza; pedir ousadia é convite para os anéis e sparkles que já foram reprovados.
- **Gamificação estilo Sobrado** (XP, moedas, personagem) em página de venda: é vitrine de portfólio, aumenta peso e distrai do CTA.
- **`fix all` sem olhar o relatório** em página da Cindy: a skill "remove a cara de IA" e pode trocar fonte, cor e ícone — que ali são identidade aprovada. Corrigir P1 com revisão, não tudo às cegas.
- **Hostinger + cupom:** é publi; meu deploy é Vercel/Elementor e funciona.

**Ruído agora:** os sites-espetáculo da abertura (drone, tomate, porta-copos, quadrinhos), a moto do Batman, o Universo Rabisco em si, a gelataria Monte Pelmo, o swipe pago da comunidade.

---

## 3. Ação aplicada

- [ ] **Black Máquina Óptica (até 24/11):** auditoria mobile da página e do embed; corrigir só P1, mantendo o sistema visual Cindy. Instalar a Impeccable é decisão do Vitor (`npx impeccable install` instala em todos os agentes).
- [ ] **Swipe de landings:** criar a pasta de referências aprovadas com vídeo/print + "copiar / não copiar" (dono: web-designer).
- [ ] **Squad WebDesign:** acrescentar "audit mobile/a11y antes do ar" como etapa final de landing.
