# Referências top para a sede — modelo prático e duas direções visuais

> 07/12/2026 · @analyst (Alex) pesquisou e extraiu os mecanismos; o creative director do squad WebDesign (Leo) traduziu em modelo prático, direções visuais e correções da v2.
> Pedido do Vitor sobre a v2: "ainda ficou feio, datado; tem um negócio mais sofisticado. Pode ser essa organização, mas também tem que ter a versão mais órbita. Veja os melhores… o nosso bem top mesmo." Memória: `feedback_sede_sistema_nao_slide`.
> Legenda de certeza: **[fonte]** = está na fonte citada · **[secundária]** = fonte de terceiros, conferir · **[dedução]** = conclusão nossa, sem fonte direta.
> Regra: extraímos princípios. Nenhuma marca, ícone ou layout proprietário é copiado.

---

## 1. Referências e o mecanismo de cada uma

| Produto | Fonte | Mecanismo extraído | Onde aplicar na sede |
|---|---|---|---|
| **Linear (redesign 2024)** | [How we redesigned the Linear UI](https://linear.app/blog/how-we-redesigned-the-linear-ui) · [changelog 20/03/2024](https://linear.app/changelog/2024-03-20-new-linear-ui) | Tema gerado em **LCH** a partir de 3 entradas (base, acento, contraste) em vez de 98 variáveis; superfícies elevadas e translúcidas por passos de luminosidade perceptual; menos ruído em sidebar, abas, cabeçalhos e painéis para hierarquia mais forte **[fonte]** | Paleta das duas direções gerada por passos de luminosidade (não por bordas); um acento só |
| **Linear (refresh mar/2026)** | [Behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh) · [changelog 12/03/2026](https://linear.app/changelog/2026-03-12-ui-refresh) | Sidebar **mais escura** que o conteúdo para não competir; ícones menores e mais suaves, texto inativo de baixo contraste, mais respiro vertical; densidade mantida sem sobrecarga **[fonte]**. Princípio "não dispute atenção que você não conquistou" **[secundária]** | Menu lateral da sede apagado; só o item ativo e os contadores que pedem você acendem |
| **Linear Agents** | [Agent interaction](https://linear.app/developers/agent-interaction) · [Working with agents](https://linear.app/enablement/guide/ai-agents) · [SDK](https://linear.app/blog/our-approach-to-building-the-agent-interaction-sdk) | Humano é **dono**, agente é **delegado** da tarefa; o agente mostra progresso por **atividades semânticas**: pensamento, uso de ferramenta, pedido de esclarecimento, resposta final, erro; deve dar sinal em até **10 s** e a sessão fica "parada" após 30 min, recuperável **[fonte]** | Modelo de dados do card: dono humano + funcionário delegado; o feed e a sessão do funcionário usam esses 5 tipos de atividade; "sem notícia" após 30 min |
| **GitHub Copilot — mission control / Agents tab** | [Mission control (27/11/2025)](https://github.blog/changelog/2025-11-27-a-mission-control-to-assign-steer-and-track-copilot-coding-agent-tasks/) · [Agents tab (26/01/2026)](https://github.blog/changelog/2026-01-26-introducing-the-agents-tab-in-your-repository) · [logs](https://docs.github.com/en/copilot/using-github-copilot/coding-agent/using-the-copilot-coding-agent-logs) | Uma visão central para **atribuir, guiar e acompanhar** tarefas de agentes; clicar na sessão abre log com raciocínio e ferramentas, tempo e tokens; cada commit liga à sessão que o produziu **[fonte]** | "Funcionários" vira um mission control: lista de sessões abertas, clique abre a sessão com o log; cada entrega liga à sessão |
| **Devin (Cognition)** | [Session tools](https://docs.devin.ai/work-with-devin/devin-session-tools) | Shell, IDE e navegador numa **visão unificada de progresso**; clicar num passo mostra o detalhe; passos futuros aparecem acinzentados; humano assume com **pausar → assumir → avisar** **[fonte]** | Timeline da sessão do funcionário com "voltar no tempo"; botão "pausar funcionário" antes de o humano mexer |
| **Factory (Droids desktop)** | [Factory Desktop](https://factory.ai/news/factory-desktop) · [Tessl](https://tessl.io/blog/factory-brings-its-droids-software-development-agents-out-of-the-terminal-with-new-desktop-app/) | Várias sessões em paralelo, **cada uma na sidebar com contexto, progresso e histórico**; durante a execução, log de atividade + painel de contexto que muda; ao terminar, a revisão vira o foco **[fonte]** | Estado do card muda a ação principal: em andamento → acompanhar; esperando OK → revisar e aprovar |
| **Vercel (Geist)** | [Geist](https://vercel.com/geist) · [Typography](https://vercel.com/geist/typography) · [Geist Mono](https://vercel.com/font) | Família sans + mono no mesmo nível; **mono para conteúdo tabular e técnico** (IDs, horários, números) **[fonte]** | IDs (OF-13), horários do feed e números em mono com números tabulares |
| **Raycast** | [The new Raycast](https://raycast.com/blog/the-new-raycast) · [Deep dive](https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast) | Janela translúcida flutuante que não rouba o foco; vidro usado "com gosto" para reforçar a função **[fonte]**. Profundidade por anel fino + brilho interno duplo **[secundária]** | Paleta Ctrl+K e painéis flutuantes da direção Órbita |
| **Attio** | [Design at Attio](https://verifiedinsider.substack.com/p/design-at-attio) · [TechRadar](https://www.techradar.com/pro/software-services/attio-crm-review) | Produto e marca alinhados em tipografia e iconografia; elemento real de interface vira ativo de marca **[fonte]**. Fundo quase preto, um acento verde-azulado, Inter 14 px, títulos 600 com espaçamento apertado, "material sutil em vez de marca barulhenta" **[secundária]** | Prova de que verde escuro + um acento + Inter cabe num produto "caro"; o card da tarefa vira ativo de marca da ARVEX |
| **Mercury** | [vagas de design](https://job-boards.greenhouse.io/mercury/jobs/5677872004) · [análise](https://kombai.com/gallery/inspirations/mercury/) | Time cobra **tipografia, espaçamento, cor e motion** como marca premium; padrão de craft "excepcionalmente alto" **[fonte]**. Grotesca própria, fundo escuro profundo, um acento **[secundária]** | Critério de aceite visual: espaçamento e tipografia antes de efeito |
| **Anduril Lattice** | [vaga UI Lattice C2](https://job-boards.greenhouse.io/andurilindustries/jobs/5106773007) · [Lattice solutions](https://builtin.com/company/anduril/teams/lattice-solutions) | **Um operador comanda muitos agentes autônomos**; "quadro operacional comum" + interface para **transmitir intenção** aos agentes, que vira tarefa executável **[fonte, linguagem de vaga]** | Direção Órbita: um quadro comum da empresa; a decisão do diretor é a "intenção" que os funcionários executam |
| **Palantir AIP** | [Chatbot/Agent Studio](https://www.palantir.com/docs/foundry/chatbot-studio/overview/) · [Pro-code agents](https://palantir.com/docs/foundry/agents/overview/) | Agente embutido no app operacional, ligado ao **estado da aplicação**; age por ações e funções sobre a ontologia **[fonte]** | O funcionário sempre aparece no contexto da sala ou da tarefa, nunca num chat solto |
| **NASA — telas de operação** | [Granaas & Rhea 1988](https://ntrs.nasa.gov/citations/19990009348) · [cockpit displays](https://www.nasa.gov/human-systems-integration-division/cockpit-display-design-intelligent-spacecraft-interface-systems/) · [relatório de display](https://ntrs.nasa.gov/api/citations/20130014064/downloads/20130014064.pdf) | Memória de curto prazo sobrecarrega rápido em sala de controle; **estado normal calmo, ênfase só para alerta**; fundo neutro e muted reduz fadiga; modos diferentes visualmente distintos; ação crítica pede dois comandos **[fonte]** | Cor forte só para "precisa de você" e "travado"; simulação visualmente distinta do real; aprovar algo irreversível pede confirmação |
| **visionOS** | [HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md) · [WWDC23 10076](https://developer.apple.com/videos/play/wwdc2023/10076/) | Vidro como material de base, vibrância por cima para legibilidade; **não empilhar materiais claros** (perde contraste) **[fonte]**; profundidade com deslocamentos sutis entre camadas **[secundária]** | Direção Órbita: no máximo 2 níveis de vidro; texto sempre sobre camada opaca o bastante |
| **Bloomberg Terminal** | [Concealing complexity](https://www.bloomberg.com/company/stories/how-bloomberg-terminal-ux-designers-conceal-complexity) · [Fast Company](https://www.fastcompany.com/3051883/the-bloomberg-terminal) | Âmbar sobre preto como assinatura protegida; mudança de detalhe atrapalha quem usa todo dia; esconder complexidade sem tirar dado **[fonte]** | O latão da ARVEX pode ser o "âmbar" da casa: a cor que significa "é com você" |

**O que torna "datado" vs "atual" em 2026**
- Datado: fileira de 4–8 **cards de KPI** com ícones de cores diferentes **[secundária: [DEV](https://dev.to/thekitbase/saas-dashboard-design-trends-in-2026-with-examples-121m)]**; bordas grossas e contraste duro em todo bloco **[secundária: [Tilda](https://blog-en.tilda.cc/tpost/p515npkuk1-web-design-anti-trends-that-should-be-l)]**; animação em tudo e gradientes barulhentos **[secundária: [Octet](https://octet.design/journal/outdated-design-trends)]**; cor como enfeite em vez de sinal **[dedução, coerente com NASA]**.
- Atual: pouco cromo, informação densa, escuro primeiro **[secundária: DEV]**; hierarquia por luminosidade e não por borda (Linear LCH) **[fonte]**; sidebar recuada (Linear 2026) **[fonte]**; mono para dado técnico (Geist) **[fonte]**; agentes mostrados como colegas com sessão e atividades (Linear, Copilot, Devin) **[fonte]**.

---

## 2. Modelo prático (como o Vitor e o Gabriel usam)

Compatível com a spec v4 (FR-1 a FR-18) e com a organização da v2.

1. **Abre em "Agora"** — uma faixa no topo com o que **só você decide** (fila do OK, FR-6), ordenada por urgência, aprovável por teclado (`A` aprova, `S` adia, `Shift` seleciona em lote). Estado normal é calmo; só o que pede você tem cor (NASA).
2. **Acompanha o fluxo** — abaixo, o trabalho da semana em fluxo (a fazer → em andamento → esperando OK → feito), cada card com **dono humano + funcionário delegado** (Linear Agents). O feed à direita é o **mission control**: sessões ativas agrupadas por funcionário, cada uma com a última atividade (pensou · usou ferramenta · pediu você · entregou · erro) e "sem notícia" após 30 min.
3. **Mergulha sem sair** — clicar num funcionário abre a **sessão** (timeline de atividades, entregas ligadas, pausar/assumir como no Devin) com a ficha numa aba; clicar numa sala abre a sala (mesas do conceito A); clicar num card abre o card. Tudo em painel lateral; `Esc` volta.
4. **Troca de vista, mesmo dado** — `V` alterna **Sistema** (fluxo + feed) e **Órbita** (quadro de comando). Mesma seleção, mesmos filtros: a Órbita não é outra tela, é outro jeito de ver a mesma operação.
5. **Ritual** — segunda: abrir a semana (teto de 5 itens humanos); sexta: fechar com os números por área; a qualquer hora, **replay do dia** na linha do tempo inferior (Devin "voltar no tempo").

---

## 3. Duas direções visuais

### Direção 1 — "Sistema" (organização da v2, nível Linear/Vercel 2026)

- **Ideia:** a sede como ferramenta de trabalho silenciosa: quase nada de cromo, hierarquia por luz, e a cor latão aparece só quando algo é com você.
- **Paleta** (passos de luminosidade sobre verde-carvão, à la LCH) **[dedução, valores propostos]**:
  - fundo `#0A0D0C` · sidebar `#080B0A` (mais escura que o conteúdo) · superfície `#101513` · elevada `#161C19` · linha fina `rgba(255,255,255,0.06)`
  - texto `#E6EAE8` · secundário `#9AA39F` · terciário `#6B7470`
  - acento único **latão** `#C8A96E` (é com você / selecionado) · ao vivo `#7FC8B0` (verde-água frio, sutil) · travado `#D98B6A` (coral apagado, só no ícone e na contagem)
- **Tipografia:** **Geist** para interface (400/500/600) e **Geist Mono** para IDs, horários e números (ambas no Google Fonts — conferir no spike **[dedução]**); alternativa já instalada: Inter + números tabulares. 4 tamanhos: 12 · 13 · 15 · 22. Serifa (Instrument Serif) só no logotipo.
- **Profundidade:** sem bordas grossas; camadas por luminosidade; painel lateral com sombra longa e suave; raio 8 px.
- **Motion:** uma só, com propósito: o card **desliza** quando muda de etapa e o feed **empurra** a linha nova (180–220 ms, ease-out). Nada pulsando em loop, exceto um ponto de 6 px "ao vivo".
- **3 detalhes-assinatura:**
  1. Barra de sessão no card: linha de 2 px na base que avança enquanto o funcionário trabalha e para quando ele pede você.
  2. Latão como semântica: toda coisa latão é uma decisão sua (contador, botão, card esperando OK).
  3. ID em mono com ponto de cor da área (`● OF-13`), o "carimbo" ARVEX.
- **O que a separa de datado:** sem fileira de KPIs, sem borda por bloco, sem cor decorativa, sidebar recuada, mono para dado.

### Direção 2 — "Órbita" (centro de comando, nível Lattice/visionOS)

- **Ideia:** um quadro operacional comum da empresa: as 6 salas em órbita no centro, os funcionários como satélites junto à sala onde estão trabalhando, e o trabalho passando de uma sala para outra como arcos vivos. É vista principal funcional: clica, seleciona, aprova.
- **Paleta** **[dedução, valores propostos]**: espaço `#050807` com vinheta radial `#0C1411` no centro · vidro `rgba(18,28,24,0.62)` com desfoque 24 px e borda-luz superior `rgba(255,255,255,0.08)` · texto `#EEF2EF` · latão `#D4B67C` (decisões, travas que dependem de você) · sinal ao vivo `#8FD3C1` · alerta `#E59A72`.
- **Tipografia:** Geist Mono para telemetria (contadores, tempos, IDs nos nós); Geist para rótulos; números grandes em Geist 300 com números tabulares.
- **Profundidade:** no máximo 2 níveis de vidro (visionOS: não empilhar claros); trilhos laterais flutuantes (esquerda: fila do OK; direita: inspetor/sessão); centro sem caixa.
- **Motion:**
  - partículas pequenas percorrem o arco de passagem quando uma tarefa muda de sala;
  - o satélite do funcionário migra para a sala onde ele começa a trabalhar;
  - o anel de cada sala enche conforme a semana avança;
  - tudo desliga com `prefers-reduced-motion`.
- **3 detalhes-assinatura:**
  1. Anel de progresso por sala: o anel mostra feito/total da semana, e o brilho mostra a atividade das últimas horas (esfriamento AC-7).
  2. Arco de passagem: tracejado latão quando travado esperando você; contínuo verde-água quando o trabalho está passando.
  3. Linha do tempo inferior com replay: arrastar mostra a órbita em qualquer hora do dia.
- **O que a separa de brinquedo:** cada elemento é clicável e corresponde a um dado (nada orbita por enfeite); texto sempre legível sobre vidro opaco o bastante; mesma seleção que a vista Sistema.

---

## 4. O que corrigir da v2 (específico)

1. **Tirar a fileira de 4 cards de KPI** (Abertas, Em andamento, Travadas, Esperando você). Os números viram uma linha compacta no cabeçalho, em mono.
2. **Parar o ruído de cor:** os cards "espera OF-01" têm borda tracejada laranja e texto vermelho em série. Basta um cadeado cinza com o ID; a cor fica só na contagem de travados e no arco da trava.
3. **Apagar a sidebar:** hoje ela é tão clara quanto o conteúdo e cada sala tem barra e ponto. Proposta: sidebar mais escura, texto inativo de baixo contraste, um único ponto de calor por sala.
4. **Unificar a tipografia:** uma família de interface + mono para IDs e horários, 4 tamanhos e pesos 400/500/600. Hoje há negrito demais e três famílias.
5. **Trocar bordas por luminosidade:** cards com linha fina de 6% e camadas por passo de luz; coluna "Feito" vazia vira faixa colapsada.
6. **Feed como mission control:** agrupar por funcionário e sessão, com ícone por tipo de atividade (pensou, ferramenta, pediu você, entregou, erro). A etiqueta "sim" aparece uma vez no cabeçalho, não em cada linha.
7. **Funcionário com sessão, não só ficha:** o painel abre primeiro a timeline de atividades e as entregas ligadas, com pausar/assumir. A ficha fica numa aba.
8. **Botão "Decidir (8)" amarelo pesado:** substituir pela fila do OK como inbox no topo, com atalhos (`A`, `S`, lote).
9. **Motion com um propósito só:** tirar a linha de varredura e as pulsações em loop; manter o card deslizando entre etapas e a entrada no feed.
10. **Órbita como vista de primeira classe:** atalho `V`, mesma seleção e filtros, trilhos de fila e inspetor, linha do tempo com replay.
