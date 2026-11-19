# Paramos de pagar por software — Alan Nicolas

> Fonte: live "Paramos de pagar por software. Você também pode…" (09/11/2026, 1h24) — https://www.youtube.com/watch?v=9yMdEG1n5xI · transcrição automática + frames de 6 trechos de tela
> Tipo: case próprio (números da Academia Lendária) + método de decisão + material de prompts + aquecimento da Black Friday dele
> Destilado em: 2026-11-19 · @analyst (Alex)

---

## 1. Resumo

### A tese
O dinheiro mais rápido de pôr no bolso é o que **já entrou e ia sair** para pagar ferramenta: é lucro líquido, imposto já pago [1:00:49]. Com os modelos atuais (ele cita o Fable 5.2, lançado no dia), dá para trocar assinatura por **ferramenta própria, mais específica para a dor** e sem limite de usuário ou de recurso: "quando a ferramenta é sua, você não está morando de aluguel" [0:04:03–0:05:05]. Ele chama isso de **"SaaS on demand"**: criar a solução para o problema que você tem naquele momento [1:12:58].

Segunda camada da tese: **o que você constrói para você vira ativo vendável.** O financeiro que fizeram para a Academia, o contador deles quis implantar em outras empresas, em white label (troca logo, cor, tema) [0:28:25–0:29:26]. E é fácil vender algo que você usa e que te economiza [0:30:27].

### Os números dele [0:06:06–0:08:09 · 0:56:46–1:00:49]
| Item | Valor |
|---|---|
| Ferramentas pagas substituídas | **24** |
| Ferramentas próprias que substituem todas | **7** |
| Valor de mercado com tudo no máximo (usuários e recursos que usam hoje) | **R$ 71 mil/mês** |
| Pico real de gasto com ferramentas | R$ 40 mil/mês |
| Mínimo que pagavam (sem extras) | **R$ 12.864/mês** · R$ 120–143 mil/ano (ele tentava segurar em ~R$ 13 mil) |
| Custo hoje para manter as 7 no ar | **R$ 929/mês** = R$ 1,31 para cada R$ 100 do mercado (98,7% abaixo da tabela; na fala ele diz 1,8%, a tela diz 1,31%) |
| Por sistema (média) | R$ 10.156/mês de valor de mercado × R$ 133/mês de custo = **76× abaixo** |
| Custo por usuário novo | **R$ 0** |
| Fora da conta | custo de desenvolvimento (tokens + equipe técnica) |

**Infra que paga (do cartão de crédito, dados do Gabriel)** [0:56:46–0:59:49]:
| Serviço | Uso | R$/mês |
|---|---|---|
| **Supabase** | banco de dados (maior custo; "o melhor de todos"; mais caro que Postgres em VPS, mas o custo-benefício compensa) | 468 |
| **Hetzner** (servidores) | WhatsApp | 313 |
| **Vercel** | hospedagem dos sistemas (migrando para centralizar) | 110 |
| **Cloudflare** | sistemas rodando | 28 |
| **Hostinger** | todos os sites (em promoção de Black Friday) | ~7–8 |
| **Amazon SES** | disparo de e-mail (CRM, tarefas, avisos) | ~10 (sobe para 20–30 com mais volume) |

Custo variável que fica de fora: API oficial do WhatsApp, volume de e-mail. "Se você otimizar bem o sistema, deixar ele leve, ele roda em servidor baratinho" [0:57:48].

### O que trocaram por o quê
| Ferramenta paga (que saiu) | Ferramenta própria | Observação |
|---|---|---|
| GoHighLevel, HubSpot Service Hub, Intercom, Pipedrive, ActiveCampaign, QuotaPath, Beehiiv, Vitally, Chatwoot, Resend (10 ferramentas, R$ 27.972/mês a preço de tabela — frame) | **Lendária CRM** | integra LinkedIn, Facebook, Instagram, WhatsApp, e-mail, grupos de WhatsApp; tickets/chamados; landing page, segmentação, tags, relatórios, funil, newsletter [0:08:09–0:09:10 · 0:47:43] |
| ManyChat (meses com mais de R$ 100 mil em ManyChat + "Sflow") | **ManyChat próprio + "Sflow" próprio** | em teste, liberar para o time até o fim do mês [0:09:10–0:10:10] |
| ClickUp (**R$ 3.657/mês**) + Notion | **sistema de tarefas "igual ao ClickUp"** (copiaram o visual de propósito) + documentação | 39 usuários ativos sem pagar por usuário; migraram tudo do Notion e do ClickUp com **scripts de migração** feitos por IA [0:46:43–0:50:43 · 0:55:45] |
| várias ferramentas de controladoria/segurança | **central de segurança própria** | alerta de tentativa, testa sozinha se alguma página tem abertura [0:10:10] |
| — | **central pedagógica** (acompanhar evolução dos alunos) | [0:21:18] |
| ferramentas de disparo | **disparo próprio** (WhatsApp, Instagram, e-mail) | [0:46:43] |
| várias de tracking | **tracking próprio** (de onde vem a venda, onde clicaram) | "parte complexa" [0:55:45] |
| — | **financeiro/contabilidade** | o que virou produto white label [0:29:26] |
| app pago de teleprompter | **teleprompter de celular feito com 1 prompt** (engenharia reversa; na época com o Opus 5, agora melhor com o Fable 5.2) | [1:03:52] |

Também citados na lista da tela: ferramenta de formulário, de tarefas, de tracking, ManyChat, disparo de e-mail [0:08:09].

### Apps pessoais de "SaaS on demand" que ele demonstrou [1:08:55–1:17:01]
- **Catálogo de fotos para thumbnail:** fez benchmark dos canais de referência, descobriu as reações/expressões que se repetem e quanto cada tipo de foto aumenta a taxa de clique; lista quais fotos ele ainda não tem. Ao ligar a câmera, o app **guia por voz** ("quero ver um sorriso", "leve o olhar para a esquerda", "deixe mais espaço acima da cabeça") e tira a foto. Modo de enquadramento: antes de gravar, avisa quanto espaço falta em cima/lados e simula a posição dele enquanto ajusta a câmera.
- **Swipe (banco de referências):** sites bonitos, jogos, demos, páginas de venda, vídeos que estão bombando; cada vídeo vem com **o prompt que o gerou** (a IA dele acha onde o autor publicou o prompt no X), autor e modelo usado. Os agentes dele trazem referências todo dia; ele aprova o que entra.
- **Sistema de caso de visto/imigração** (genérico para qualquer processo documental): junta PDFs, e-mails e áudios, guarda o original, liga cada fato a uma prova e ao critério, **abre conflito quando duas fontes discordam**, avisa quando algo tem fonte única, trava etapa com dado vencido, gera painel para advogado e contador; **tudo fica no computador** e funciona com Claude, Codex, Grok, Gemini.
- O motion de apresentação desse sistema ele fez **da cama, por áudio**, com o notebook ligado em casa: mandou áudios, a IA respondeu com referências do swipe, ele escolheu, pediu ícones coloridos; ela gerou o motion e a página (com prints de depoimentos que ele mandou). Só funcionou "porque eu tinha um swipe" [1:17:01].

### Método: os 3 passos da semana + o salto para sistema [1:01:50–1:07:55]
1. **Levantamento (auditoria da fatura):** copiar o prompt de auditoria, anexar as faturas do cartão (e/ou dar acesso ao e-mail e pedir que revise os e-mails também) → a IA lista tudo o que você paga em ferramentas, empresa e pessoal. Motivo: assinatura de R$ 20 feita "para uma edição naquele momento" fica cobrando sem ninguém ver.
2. **Separar o que um prompt resolve do que pede sistema do que deve continuar assinado** (checklist abaixo).
3. **Troque uma** (como está na página): escolha a menor, monte a sua versão com o prompt correspondente, use por alguns dias e **só então** cancele a assinatura.
4. **Prompt de planejamento / "Do aplicativo ao sistema":** a IA analisa o seu problema e devolve, em ordem, o que fazer: criar sistema, usar open source, ou resolver com prompt; com perguntas do tipo "preciso pagar alguma coisa?", "que arquivo posso anexar?".

### Checklist de decisão [1:04:52–1:06:54]
| Resolve com **prompt** (ou sistema pequeno) | Pede **sistema** | **Continue assinando** (ou pense bem antes de trocar) |
|---|---|---|
| uso individual, configurado no seu computador ou celular | time inteiro usando o mesmo sistema | emissão de nota fiscal |
| exemplos: teleprompter, recibo, cobrança, painel de assinaturas, formulário de captação, agenda no WhatsApp, gerador de UTM, pesquisa de satisfação | precisa de login, permissão, histórico | telefonia |
| | precisa disparar mensageria | integração pesada com banco/pagamento |
| | guarda dado pessoal de cliente (segurança compatível com LGPD) | se 1 dia parado custa mais que a mensalidade |
| | não dá para fazer CRM, ferramenta de segurança ou um ClickUp com 1 prompt | se não há ninguém (ou acesso a alguém) para dar manutenção de vez em quando |

### O material que ele entregou (link no grupo de WhatsApp da semana)
Página com **calculadora** (lista as ferramentas e o custo mensal), **18 prompts numerados de 0 a 17** (criados com o Fable 5.2 a partir dos prompts que ele tinha salvo + os mais compartilhados na internet sobre economizar com ferramentas), **cuidados antes de cancelar** (backup dos dados, uso dos dados de cliente, segurança de acesso), o **checklist de decisão** e o **prompt de planejamento** [0:22:19–0:23:21 · 1:06:54]. O conteúdo literal dos prompts não foi lido em voz alta; ver o que os frames mostraram mais abaixo.

### Regras práticas
- **Segurança é o pré-requisito**, não um extra: ferramenta com banco e dado sensível tem que estar 100% [0:21:18].
- **Diminuir o quanto precisa estar online:** muita coisa pode rodar como **app local** (Windows/Mac/celular, dados carregados do próprio computador) e aí não há servidor para cuidar [0:25:24–0:26:25].
- **Login sem senha armazenada:** entrar só por link/código enviado ao e-mail transfere a proteção para o provedor de e-mail; se você guarda usuário e senha, quem invade o banco pode gerar senha nova [0:23:21].
- **Open source para começar, mas não para CRM e mensageria:** projeto aberto já tem melhorias e é bom ponto de partida; porém código público deixa as falhas visíveis. Sistema de disparo invadido = acesso a todos os leads + disparo de golpe ("como se fosse o Banco do Brasil" com link malicioso). Nesses, nada de open source cru nem "vibe-coded de qualquer jeito" [0:52:43–0:54:44].
- **Migração deixou de ser o problema:** com IA, migrar banco de um sistema para outro "é uma das partes mais tranquilas". Difícil é **pensar o sistema todo** (como conecta, integrações), segurança e **performance** (encher de feature "porque ficou bonito" trava o front) [0:50:43–0:51:43].
- **O maior risco é virar Frankenstein:** criar ficou fácil; difícil é chegar em algo fácil de manter. Adaptar algo já pronto e testado (cor, logo, versão mobile/desktop) é a parte simples [1:21:04].
- **Assinatura de ferramenta agora cobra token em cima:** IA do Notion, IA do ClickUp, e elas dificultam plugar os seus agentes porque querem vender a IA delas [0:48:43].
- **Fluxo com modelo novo:** primeiro pede sem framework nem skill, para ver a "inteligência crua"; depois molda; quando está encaminhado, põe dentro do framework (AIOX) [1:01:50].

### Contexto macro que ele usa para vender a urgência [0:11:10–0:45:42]
Ciberataques em escala com enxames de agentes (exemplos que ele cita sem fonte: banco de sangue na França, Binance, sites de governo, vulnerabilidade de PHP); dicas pessoais (dinheiro em 3 bancos de sistemas diferentes, até R$ 250 mil por banco por causa do FGC, ter algum dinheiro em espécie). Recessão em 2027 + **split payment** da reforma tributária (imposto retido na entrada aperta o caixa do pequeno negócio) + **escala 6x1 → 5x2** (44h → 40h, +10% no custo-hora). Conta dele: empresa de 100 pessoas perde 400 h/semana → contratar 5 pessoas a R$ 8 mil = **R$ 40 mil/mês** a mais, contra **~R$ 10 mil/mês** pagos a quem implanta IA e faz as 100 pessoas renderem "1000 horas". Conclusão: "ano que vem vai chover trabalho" para quem torna empresas mais agênticas, e o melhor vendedor disso é **quem aplicou na própria empresa** [0:41:39–0:45:42].

### Frames (o que veio da tela)
Extraí frames únicos (não clipes) em 7:20–8:55, 22:25–23:25, 56:45–57:35, 1:04:55–1:07:40. São **duas páginas** que ele mostrou:

**a) "Sistemas Lendários" (página local, dark, Academia Lendár[IA])** — seções "A conta · Sistemas · Custo"
- Card 01 "Mercado × Lendários": ferramentas do mercado **R$ 71.093/mês** × sistemas lendários **R$ 929/mês** → "R$ 1,31 para cada R$ 100 do mercado". Card 02 "Economia real": **R$ 12.864** assinaturas que pagavam por mês · **R$ 120 a 143 mil** por ano, já sem o custo de manter · **98,7%** abaixo da tabela de mercado.
- Card 03 "Escala": **7** sistemas no ar · **24** ferramentas equivalentes · **R$ 0** por usuário novo. Card 04 "Por sistema": **R$ 10.156** valor de mercado médio/mês · **R$ 133** custo médio/mês · **76×** abaixo da tabela.
- "O que saiu, o que entrou — Sete sistemas. Uma operação.": grade com 24 logos (legenda: assinatura que a Academia pagava × equivalente de mercado a preço de tabela). Identificáveis: GoHighLevel, HubSpot, Intercom, Pipedrive, ActiveCampaign, QuotaPath, Beehiiv, Vitally, Chatwoot, Resend, Make, Treasy, ClickUp, Trello, entre outros.
- **01 · Lendária CRM** (crm.lendario.ai) — "10 ferramentas", **R$ 27.972/mês** a preço de tabela. No lugar de: GoHighLevel (R$ 2.231/mês pagos), HubSpot Service Hub, Intercom, Pipedrive, ActiveCampaign (R$ 2.834/mês), QuotaPath, Beehiiv (R$ 1.810/mês), Vitally, Chatwoot (R$ 434/mês), Resend (R$ 108/mês). Menu do CRM: Início, Minhas atividades · Conversas (Caixa de entrada, Grupos de WhatsApp) · CRM (Contatos, Leads quentes, Duplicados, Telefones em revisão, Negócios) · Atendimento (Tickets, Ao vivo, Cancelamentos, Alunos em risco) · Marketing (Campanhas, Newsletter, Automações, Formulários).
- "Tudo no ar por R$ 929 por mês": Banco de dados, login e rotinas automáticas — Supabase, todos os sistemas — 468 · Servidor do WhatsApp — Hetzner, Disparos — 313 · Hospedagem — Vercel, Tasks — 110 · Onde os sistemas rodam, domínios e rede — Cloudflare (CRM, Disparos, Tecnologia, Pedagógico, Tracking e Financeiro) — 28 · Envio de e-mail — Amazon SES (CRM, Tasks e Tecnologia) — 10.
- Os 7 sistemas, pelo que aparece nas legendas: **CRM, Disparos, Tasks, Tecnologia (segurança), Pedagógico, Tracking, Financeiro.**

**b) "Pare de pagar por software" (artifact no claude.ai, fundo creme)** — o material entregue
- **Três passos para esta semana:** 1 **Liste** — "Copie o prompt 0 e anexe a fatura do cartão. Ele separa o que é assinatura de software e soma quanto sai por mês e por ano." · 2 **Separe** — "Use a régua abaixo: o que um prompt resolve, o que pede um sistema de verdade e o que continua assinado." · 3 **Troque uma** — "Escolha a menor e monte a sua versão. Use por alguns dias. Só então cancele a assinatura."
- **Calculadora** "Quanto as suas assinaturas custam por ano" (linhas de exemplo: página de links 80, agendamento 65, formulários 210 → R$ 355/mês · R$ 4.260/ano · R$ 21.300 em cinco anos). "A conta fica só neste navegador. Para a lista completa com a decisão de cada assinatura, use o prompt 0 e o prompt 12."
- **A régua — "Quando um prompt resolve, e quando não"** (texto literal):
  - *Um prompt resolve:* uma pessoa usa, ou poucas, cada uma com a sua cópia · o dado pode ficar no seu navegador ou num arquivo exportado · não envia mensagem, não cobra e não guarda dado de cliente · se quebrar, você refaz em dez minutos.
  - *Pede sistema:* o time inteiro precisa ver o mesmo dado ao mesmo tempo · tem login, permissão e histórico · dispara e-mail ou WhatsApp, recebe pagamento ou integra com outro sistema · guarda dado pessoal de cliente; aí entram segurança e LGPD.
  - *Continua assinado:* o valor está na infraestrutura do fornecedor: banco, pagamento, nota fiscal, telefonia · ficar um dia parado custa mais que a mensalidade do ano · você não tem quem cuide.
- Avisos acima dos prompts: os dados ficam no navegador de quem usa (exporte um backup de vez em quando) · "O resultado muda um pouco a cada vez e de uma IA para outra. Teste antes de depender dele." Mais abaixo: **"Confira o que a IA leu"** (ela pode ler errado um valor de PDF ou foto; compare os totais com o original) e **"Confira as contas"** (em tudo que soma dinheiro, teste com três valores cujo resultado você sabe).
- **"Dezoito prompts para a sua fatura"** (filtros: Dinheiro · Vender · Divulgar · Organizar): 0 Auditor da fatura · 1 Link na bio · 2 Propostas e orçamentos · 3 Funil de vendas · 4 Caixa do mês · 5 Quadro de tarefas · 6 Gerador de UTM · 7 Agenda por WhatsApp · 8 Formulário e quiz de captação · 9 Controle de horas · 10 Teleprompter · 11 Recibos e cobranças · 12 Painel de assinaturas · 13 Calculadora de preço · 14 Página de captura · 15 Controle de estoque · 16 Pesquisa de satisfação · 17 Metas do trimestre. Cada um tem: "No lugar de…", **Anexe, se tiver**, **Até onde vai** (o limite honesto) e o prompt.
- **Molde de cada prompt** (visto nos prompts 2, 9 e 17): `Crie o meu [X].` → `Dos anexos, tire: [dados que a IA deve extrair dos arquivos]` → `O aplicativo deve:` + lista de funções. Exemplos de "Até onde vai": propostas — "sem assinatura eletrônica com validade jurídica e sem aviso de que o cliente abriu"; controle de horas — "cada pessoa mede o seu; sem relatório do time e sem integração com cobrança"; metas — "uma pessoa acompanha as próprias metas; time atualizando junto, com histórico e permissão, já pede sistema".
- **Prompt 0 — Auditor da fatura** (início literal; o resto ficou cortado na tela): "Analisa a sua fatura e diz, linha por linha, o que cancelar, o que trocar por um prompt, o que pede sistema próprio e o que manter. Não gera aplicativo: gera a lista." Anexe: fatura do cartão ou extrato da empresa (PDF, foto ou planilha); cubra o número do cartão e o CPF. Até onde vai: a IA sugere, quem decide o corte é você.
  > Você é um auditor de assinaturas de software. Anexei a fatura do meu cartão ou o extrato da empresa (pode ser PDF, foto, planilha ou texto colado abaixo). Leia tudo e faça o trabalho inteiro sem me fazer perguntas.
  > 1. Liste apenas o que é assinatura de software ou serviço digital recorrente. Ignore o resto.
  > 2. Monte uma tabela com: nome, para que serve (em poucas palavras), valor por mês em reais e valor por ano. Cobrança em dólar: use o valor em reais que aparece na fatura. Cobrança anual: divida por doze.
  > 3. Classifique cada linha em uma destas decisões e explique em uma frase:
  >    - CANCELAR: parece duplicada, esquecida ou sem uso.
  >    - TROCAR POR PROMPT: ferramenta simples, de uso individual, que um aplicativo gerado por IA resolve […]
- **Depois dos 18:** "Prompts de ajuste, para usar na mesma conversa" e **"Do aplicativo ao sistema"** ("quando o prompt ficar pequeno": se mais gente precisar usar junto, se entrar dado de cliente ou se a ferramenta virar parte da operação). Prompt literal:
  > Quero transformar o aplicativo desta conversa em um sistema de verdade, para uso de um time. Atue como analista de produto e escreva a especificação. Não escreva código ainda.
  >
  > Use como fonte o aplicativo que já está nesta conversa e todos os arquivos anexados. Se eu estiver em uma conversa nova, o arquivo do aplicativo está em anexo. Não me peça para descrever nada: deduza do que existe. O que não der para deduzir entra no item 10, como pergunta em aberto, com a sua recomendação ao lado.
  >
  > Entregue, nesta ordem:
  > 1. Objetivo do sistema em duas frases e o que fica fora da primeira versão.
  > 2. Perfis de usuário e o que cada um pode ver e fazer.
  > 3. Lista de telas, com o que cada uma mostra e as ações possíveis.
  > 4. Modelo de dados: tabelas, campos, tipos e relações.
  > 5. Regras de negócio, uma por linha, escritas de forma que dê para testar.
  > 6. Segurança e privacidade: login, permissões, quais dados pessoais são guardados, por quanto tempo e como apagar a pedido do titular.
  > 7. Integrações necessárias e o que acontece quando cada uma falha.
  > 8. Backup, registro de quem alterou o quê e como exportar tudo.
  > 9. Plano de entrega em três etapas, cada uma utilizável sozinha.
  > 10. Riscos e perguntas em aberto, cada uma com a sua recomendação.

Observação: o "prompt de planejamento" que ele descreve na fala [1:06:54] corresponde, na página, a esse bloco final ("Do aplicativo ao sistema") e às perguntas de apoio. A página em si é um artifact do claude.ai (link enviado no grupo de WhatsApp da semana); tentei abrir e não é acessível de fora.

---

## 2. Delta de aplicação — o que muda para o MEU sistema

| A aula ensina | Onde eu estou |
|---|---|
| Auditoria da fatura: listar tudo o que se paga | Nunca fiz a lista consolidada. Sei de cabeça: Claude Max, Zernio, ElevenLabs, Kie.ai, Looker. Falta o número total por mês e o que está rodando esquecido no cartão |
| Construir em vez de alugar | Já é a minha prática: arvex-crm (no lugar de CRM pago), Evolution própria (VPS Hostinger + n8n), WhisperFlow (no lugar do WisprFlow), edição grátis (ffmpeg + HyperFrames + Groq), Sales Coach, Meet transcriber, radar, Karen. Estou na frente do público dele aqui |
| Tabela "valor de mercado × custo real" das ferramentas próprias | Não tenho. É **prova pronta** para a oferta "Negócios AI Native" e para o conteúdo da marca pessoal |
| O que você constrói vira ativo vendável (white label) | O **Viziom** é exatamente isso (o CRM que eu fiz virando SaaS de ótica). O módulo de edição já está decidido como entrega da oferta, não como SaaS |
| Checklist prompt × sistema × manter assinatura | Útil como filtro de dispersão: antes de construir a próxima coisa, passar por ele. Zernio (postagem IG) e Looker são candidatos a "manter"; não vale reconstruir agendamento de post |
| CRM e mensageria não podem ser open source cru nem vibe-coded | Meu CRM tem SDR e Evolution ligados: é o alvo que ele descreve (acesso a todos os leads + disparo). A dívida de segurança das chaves da Railway (aula de 29/10) continua aberta |
| Rodar local quando possível | WhisperFlow, radar e Karen já são locais. Mas meu PC tem 6 GB de RAM e disco cheio, então "local" para mim tem teto |
| Swipe com o prompt que gerou cada referência | O radar de referências já existe; falta guardar **o prompt/receita** junto da referência (hoje guardo o vídeo e a análise) |
| App que guia por voz para tirar foto/enquadrar | Mesma dor das minhas gravações (enquadramento, HDR do iPhone, card do topo). Ideia boa, mas não é agora |
| A conta 400 h → R$ 40 mil vs R$ 10 mil | Argumento de venda pronto para a oferta AI Native em empresa com equipe (5x2 + split payment como gatilho de 2027) |

**Sinais acionáveis:**
1. 💸 **Auditoria da fatura, uma vez:** passar as faturas do cartão (pessoal + ARVEX), com número do cartão e CPF cobertos, pelo prompt 0 (início literal na seção Frames) e fechar a lista real do que pago, com a decisão CANCELAR / TROCAR POR PROMPT / SISTEMA / MANTER. Custo baixo, uma sessão, e fecha o vazamento silencioso que ele descreve.
2. 📊 **Minha tabela "valor de mercado × custo real":** listar o que eu construí, quanto o equivalente pago custaria (CRM por usuário, WisprFlow, ManyChat/disparo, editor, transcrição de call) e quanto me custa (Supabase, Vercel, VPS Hostinger, Groq). Vira slide da oferta AI Native e pauta de vídeo ("paramos de pagar X"), sem inventar número.
3. 🔒 **Segurança do CRM + Evolution antes de qualquer feature nova:** é o sistema que ele diz ser o alvo preferido. Juntar com a pendência das chaves da Railway (29/10): girar chaves, conferir RLS e o acesso à instância da Evolution.
4. 🧭 **Usar a régua dele como porteiro de build:** qualquer "vou construir X" passa primeiro pelas 3 colunas (prompt / sistema / manter assinatura). Quando for "sistema", rodar antes o prompt "Do aplicativo ao sistema" (especificação em 10 itens, sem código). Ajuda a heurística "1 build por vez".

**O que NÃO adotar (e por quê):**
- **Reconstruir o que está na coluna "manter":** postagem no IG (Zernio), voz (ElevenLabs), geração de mídia (Kie.ai). São APIs/infra que eu não reproduzo, e trocar só traria manutenção. Nota fiscal e pagamento também ficam com terceiros.
- **Sair construindo as 24 ferramentas dele:** ele tem equipe técnica; eu sou um só, com PC fraco. O próprio aviso dele vale para mim: o risco é virar Frankenstein.
- **Comprar o pacote de código da Black Friday dele** para trocar o que já tenho: meu CRM já existe e está integrado. Só faria sentido para uma peça que eu não tenho e não vou construir.
- **O alarmismo macro** (apagões, "reset mundial", Rick and Morty, dicas de banco): não é conhecimento de negócio verificável; não levar para roteiro.
- **Os números dele como se fossem meus:** R$ 71 mil → R$ 929 é o case da Academia (30+ pessoas). No conteúdo, só os meus números.

**Ruído agora:** o app de fotos guiado por voz, o sistema de visto (interessante para a Karen, mas não é foco), o motion feito da cama, a venda da Black Friday dele, a futurologia de recessão.

---

## 3. Ação aplicada

- [ ] **Auditoria da fatura:** o Vitor exporta as faturas do cartão (últimos 3 meses) e rodo um prompt de auditoria → lista de assinaturas com valor, uso real e decisão (manter / cancelar / substituir), usando as 3 colunas do checklist.
- [ ] **Tabela "valor de mercado × custo real"** das ferramentas que eu já construí, com números conferidos (sem estimativa inventada) → usar na oferta AI Native e como pauta.
- [ ] **Segurança CRM + Evolution:** girar as chaves pendentes (Railway, 29/10) e revisar o acesso ao disparo. Precisa do Vitor no painel de cada provedor.
