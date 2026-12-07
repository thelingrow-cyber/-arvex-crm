# Spec: Sistema ARVEX — a sede e as contas por cliente

> **Story ID:** sistema-arvex
> **Complexity:** COMPLEX (22/25) — `complexity.json`
> **Generated:** 2026-12-07 · @pm (Morgan) via spec-write-spec
> **Status:** Draft (iteração 1, aguardando crítica do @qa)
> **Inputs:** `requirements.json` · `complexity.json` · `assessment.md` · `research.json` · `research.md` · `../conceitos/README.md` · decisões do Vitor em 07/12 (citadas como **[Vitor 07/12]**)

Legenda de rastreio: cada afirmação traz a origem entre colchetes. `[R]` = achado de `research.json`; `[A]` = achado de `assessment.md`/`complexity.json`; `[C]` = `conceitos/README.md`.

---

## 1. Overview

A ARVEX ganha um sistema que parece um **espaço**, não um sistema [NFR-3]. Ao entrar, a pessoa escolhe a **conta** em que vai trabalhar [FR-1]. A conta ARVEX é a **sede**: uma sala por área, quem trabalha em cada sala (diretores e funcionários de IA) e no que cada um está agora [FR-2, FR-3], com a ficha de cada funcionário [FR-4], a semana [FR-5] e a fila do OK [FR-6]. Cada cliente tem a própria conta, isolada no banco [FR-8, FR-11, NFR-1]; a operação atual da Cindy vira a primeira conta de cliente [FR-9]. O sistema evolui o arvex-crm, com o mesmo login e o mesmo banco [CON-1].

### 1.1 Goals

- Ver, num lugar só e sem digitação dupla, onde cada pessoa e cada funcionário de IA está trabalhando [FR-3, FR-16].
- Abrir e fechar a semana de Vitor e Gabriel no próprio sistema [FR-5].
- Concentrar as decisões pendentes de cada pessoa numa fila do OK [FR-6].
- Separar ARVEX e clientes em contas isoladas, com o cliente podendo entrar na dele [FR-8, FR-10, FR-11].
- Migrar a operação da Cindy sem parar o que funciona [FR-9, CON-3, NFR-5].
- Dar aos diretores uma visão dos clientes e as chaves de administração [FR-12, FR-13].

### 1.2 Non-Goals

- **Linguagem editorial do conceito B** (sede como capa de jornal): descartada como direção visual porque "viajou demais" [Vitor 07/12].
- **Mapa navegável com avatar andando** e Presence do Realtime: fora; o status vem de eventos [Vitor 07/12; R: "presença de relance, sem mapa navegável"].
- **Reaproveitar código do Viziom** para o isolamento [A: OQ-4, isolamento feito no navegador].
- **Lingrow e Viziom dentro da conta ARVEX**: ficam numa conta separada por enquanto [Vitor 07/12].
- **Painel admin separado**: as chaves são permissões dentro da sede [FR-13, terminologia "Chaves"].
- **Migrar o index.html atual para o app novo nesta spec**: ele fica congelado e servindo as salas da conta Cindy; a migração sala por sala é trabalho futuro [A: OQ-2].
- **Cargo de CEO**: Vitor e Gabriel são diretores, 50% cada, os dois com as chaves [Vitor 07/12].

---

## 2. Requirements Summary

### 2.1 Functional Requirements

| ID | Description | Priority | Fatia | Source |
|---|---|---|---|---|
| FR-1 | Escolher a conta ao entrar; quem tem uma conta só entra direto | P0 | 0 (só ARVEX) · 2 (várias) | requirements.json |
| FR-2 | Conta ARVEX = sede com uma sala por área (Oferta, Comercial, Marketing e Social media, Entrega e Clientes, Financeiro, Organização) | P0 | 1 | requirements.json |
| FR-3 | Cada sala mostra quem trabalha nela e no que está agora, com status | P0 | 1 | requirements.json |
| FR-4 | Ficha de cada funcionário de IA | P0 | 1 | requirements.json |
| FR-5 | Semana por área e dono, teto de 5 itens humanos por pessoa | P0 | 1 | requirements.json |
| FR-6 | Fila do OK por pessoa, com aprovação em lote | P1 | 1 | requirements.json |
| FR-7 | Sala parada esfria | P1 | 1 | requirements.json |
| FR-8 | Contas por cliente com áreas ligadas a partir de um molde | P0 | 2 | requirements.json |
| FR-9 | Migração da operação atual para a conta Cindy sem interrupção | P0 | 2 | requirements.json |
| FR-10 | Papel por conta | P0 | 0 (modelo) · 2 (uso) | requirements.json |
| FR-11 | Cliente com login, vendo só a própria conta | P0 | 4 | requirements.json |
| FR-12 | Sala Clientes na sede | P1 | 3 | requirements.json |
| FR-13 | Chaves dos diretores | P1 | 4 | requirements.json |
| FR-14 | Funcionários instalados moram na conta do cliente | P2 | 5 | requirements.json |
| FR-15 | Acesso ao calendário e placar de conteúdo (link ao painel existente) | P2 | 1 | requirements.json |
| FR-16 | Funcionários de IA escrevem na mesma fonte que a sede lê | P0 | 1 | requirements.json |

> Distribuição por fatia derivada da ordem ajustada pelo @architect [A] e confirmada pelo Vitor [Vitor 07/12]. As chaves (FR-13) foram para a fatia 4, junto com o login de cliente, conforme a lista de fatias decidida.

### 2.2 Non-Functional Requirements

| ID | Category | Requirement | Metric |
|---|---|---|---|
| NFR-1 | security | Isolamento entre contas no banco | teste automatizado: conta A não lê nem altera nada da conta B; zero chave de serviço no front |
| NFR-2 | usability | Celular e computador com o mesmo cuidado | fluxos P0 completos em 390px e 1440px |
| NFR-3 | usability | Espaço, não sistema; identidade ARVEX | conceito aprovado pelo Vitor no protótipo antes do código de produção |
| NFR-4 | performance | Sede rápida no celular | primeira tela útil em até 2 s em 4G (risco aceito: só mensurável depois do app existir [R]) |
| NFR-5 | reliability | Migração em etapas reversíveis | plano de volta testado por etapa; zero hora de operação da Cindy parada |
| NFR-6 | usability | Status honesto | nenhum campo sem origem rastreável |

### 2.3 Constraints

| ID | Type | Constraint | Impact |
|---|---|---|---|
| CON-1 | technical | Evoluir o arvex-crm (Supabase + Vercel), mesmo login e banco | sede no mesmo domínio, em `/sede` [A] |
| CON-2 | technical | index.html de ~6.300 linhas; estrutura decidida pelo @architect | app novo separado; index.html congelado [A] |
| CON-3 | business | Operação da Cindy não pode parar | migração em 4 passos com volta [A] |
| CON-4 | business | Fonte única de tarefas = banco (Projetos) | a semana lê `projetos_*` [A] |
| CON-5 | business | Mostrar resultado, nunca a construção | fichas e sala Clientes com detalhe por papel |
| CON-6 | business | Vitor + IA constroem; entrega em fatias | ordem 0 → 5, cada fatia no ar antes da próxima |
| CON-7 | business | Identidade visual ARVEX dos carrosséis | base dos tokens visuais [C] |

---

## 3. Technical Approach

### 3.1 Architecture Overview

```
arvex-crm.vercel.app (mesmo domínio, mesmo Supabase Auth)            [A: login por domínio]
├─ /            → index.html atual (congelado) = salas da conta Cindy [A: OQ-2]
└─ /sede/       → app novo (PWA) = seletor de contas + sede + salas   [A: OQ-2; R: base '/sede/']

Supabase (projeto arvex-crm)
├─ contas, membros                → quem pertence a qual conta, com qual papel   [A; R]
├─ funcionarios_ia                → fichas                                       [A]
├─ eventos_trabalho               → "começou / terminou / esperando OK"          [A: OQ-1]
├─ semanas, fila_ok               → semana e decisões pendentes                  [A]
├─ projetos_frentes/_tarefas      → backlog (fonte única)                        [CON-4]
└─ tabelas atuais (20)            → ganham conta_id na fatia 2                   [A]
```

**Decisões que esta arquitetura implementa:**
- App novo separado do index.html, servido em `/sede` no mesmo domínio para o login ser um só [A: OQ-2, recomendação do @architect].
- Stack sugerida: Vite + TypeScript + React, instalável no celular (PWA) [A: OQ-2]. ⚠️ Não verificada em conjunto [R: dependências com `verified: false`]; por isso o **spike de 1 dia** antes da fatia 0 [Vitor 07/12; R].
- Isolamento por conta com RLS no padrão "membros + função de pertencimento" [R].
- Status dos funcionários de IA por eventos registrados automaticamente, sem Presence [Vitor 07/12; A: OQ-1; R].
- Login por e-mail e senha, inclusive no app instalado no iPhone, porque o app da tela de início não compartilha o armazenamento com o Safari e o link mágico abriria fora dele [Vitor 07/12; R].

### 3.2 Component Design

**A. Fundação de contas (fatia 0)** [A; R]
- Tabela `contas` (nome, tipo `arvex | cliente`) e `membros` (conta, pessoa, papel `diretor | equipe | cliente`, áreas permitidas) [DM-1, DM-3].
- Função de pertencimento `security definer`, `stable`, `search_path` vazio, usando `(select auth.uid())`; cada tabela filtra `conta_id in (select minhas_contas())` [R].
- Índices em `membros(user_id)`, `membros(conta_id)` e em `conta_id` de toda tabela de dados [R].
- Papel de diretor checado em `membros` da conta, não no papel global de `profiles` [R].
- Na fatia 0 só existe a conta ARVEX, com Vitor e Gabriel como diretores [A; Vitor 07/12].
- A conta "Vitor · outros projetos" também é criada aqui, para receber as frentes Lingrow e Viziom de `projetos_frentes` [Vitor 07/12; A: OQ-3].

**B. Sede (fatia 1)** — direção visual = conceito C (Recepção e órbita), com a órbita já na fatia 1 [Vitor 07/12; C]
- **Recepção** ao entrar: saudação do gerente e a fila do OK "no balcão" [Vitor 07/12; FR-6; C].
- **Órbita**: as 6 salas em volta da ARVEX [FR-2]; em cada uma, quem está e em quê, com status `trabalhando | esperando OK | parado há N dias | sem notícia | concluído` [FR-3; A: regra de exibição honesta].
- **Passagens entre salas**: linhas mostrando o trabalho passando de uma sala para outra, com a passagem travada destacada (ex.: Oferta → Comercial) [Vitor 07/12; C]. A passagem só é desenhada quando houver origem na fonte (bloqueio registrado em `projetos_tarefas.bloqueado_por` entre tarefas de áreas diferentes); sem origem, não aparece [NFR-6; CON-4]. Ver OQ-11.
- **Sala que esfria**: perda de cor (brilho = calor, cinza = fria) proporcional aos dias sem atualização [FR-7; C].
- **Sala aberta**: as mesas de cada um (do conceito A) [Vitor 07/12; C].
- **Ficha do funcionário**: redesenhada na linguagem visual do C/A (não no estilo jornal do B), mantendo os campos: o que faz, o que entrega, pedidos prontos, o que nunca faz sozinho, rotina, modelo e custo, status existente/desenho; campo sem informação aparece como pendente [Vitor 07/12; FR-4, AC-4].
- **Celular**: recepção em cima e órbita embaixo, como no protótipo do conceito C em 390px [NFR-2; C]. O README dos conceitos aponta a órbita como a parte mais cara de manter legível no celular: risco em §7.
- **Semana**: abrir na segunda escolhendo itens do backlog por área e dono, aviso acima de 5 itens humanos por pessoa, fechar na sexta com os números [FR-5].
- **Conteúdo**: link para o Painel do Sistema de Conteúdo existente [FR-15].
- A marca pessoal do Vitor aparece na sala Marketing da ARVEX, como canal da empresa [Vitor 07/12].
- **Direção visual revisável**: cores, tipografia, espaçamentos e texturas ficam em tokens separados dos componentes, para que as referências que o Vitor ainda vai mandar troquem a aparência sem refazer telas nem dados [Vitor 07/12: "vou mandar referências"; NFR-3; CON-7]. Diretriz: ousado, sem "viajar na maionese" — o excesso apontado foi a linguagem de jornal do B [Vitor 07/12].

**C. Registro de trabalho dos funcionários de IA (fatia 1)** [A: OQ-1; R]
- Tabela `eventos_trabalho` (funcionário, tarefa, tipo `começou | terminou | esperando OK`, fonte, hora) e um único comando `registrar` que sessões do Claude e scripts chamam [A].
- Primeiras fontes ligadas: maestro e gerente, edição de vídeo, radar e um hook de commit que lê o código da tarefa na mensagem (ex.: `[OF-13]`) [A].
- Sem evento, o status é "sem notícia"; nunca inferido de conversa [A; NFR-6].

**D. Contas de cliente e migração Cindy (fatia 2)** [A]
- Conta Cindy criada a partir do molde de áreas, com Comercial, CS e Financeiro ligados [FR-8].
- Migração em 4 passos, cada um com volta [A; NFR-5]:
  1. `conta_id` opcional nas 20 tabelas e preenchimento;
  2. regras novas convivendo com as antigas;
  3. Edge Functions e n8n carimbando a conta a partir de fonte confiável (nunca do corpo da requisição) [R];
  4. retirada das regras antigas (`is_admin`, `is_cs_or_admin`, `pode_frente` etc.) [A].
- **Regra de migração:** todo registro de `leads`, `vendas`, `clientes_cs` e `agente_sdr` sem `expert` (435 de 854 leads, mais os valores soltos de `vendas`) vai para a conta Cindy [Vitor 07/12; A].
- Seletor de contas passa a valer com mais de uma conta, com indicação permanente da conta aberta [FR-1, INT-5].

**E. Sala Clientes (fatia 3)** [FR-12]
- Um cartão por conta de cliente: trabalho em andamento, quem da ARVEX está nisso, travas.

**F. Chaves e login de cliente (fatia 4)** [FR-11, FR-13]
- Chaves (criar conta, convidar, dar papel, ligar áreas) só para membros com papel `diretor` na ARVEX: Vitor e Gabriel [Vitor 07/12].
- **Portão:** o login de cliente só é liberado depois que o teste automatizado de acesso cruzado passar em CI [Vitor 07/12; R].

**G. Funcionários instalados (fatia 5)** [FR-14]
- Funcionário instalado num cliente mora na conta dele e aparece resumido na sala Clientes, sem detalhes de construção [CON-5].

### 3.3 Data Flow

```
Sessão do Claude / script / commit ──registrar──▶ eventos_trabalho ─┐
Diretor abre/fecha semana ─────────────────────▶ semanas + projetos_tarefas ─┤
Funcionário pede decisão ──────────────────────▶ fila_ok ─────────┤
                                                                  ▼
                                RLS por conta (membros + minhas_contas())
                                                                  ▼
                                   /sede → recepção, órbita, salas, fichas
```
[FR-16; A: OQ-1; R: padrão de isolamento]

---

## 4. Dependencies

### 4.1 External Dependencies

| Dependency | Version | Purpose | Verified |
|---|---|---|---|
| Supabase Postgres RLS | Postgres 15+ (security_invoker em views) | isolamento por conta | ✅ [R] |
| pgTAP + Supabase CLI (`supabase test db`) | — | teste de acesso cruzado em CI | ✅ [R] |
| Vite + React + TypeScript | — | app da sede | ⚠️ [R] — validar no spike |
| vite-plugin-pwa | — | instalação no celular, escopo `/sede/` | ⚠️ [R] — validar no spike |
| Vercel rewrites | — | servir `/sede/` sem afetar a raiz | ⚠️ [R] — validar no spike |
| Supabase Auth em PWA no iOS | — | login dentro do app instalado | ⚠️ [R] — validar no spike |

### 4.2 Internal Dependencies

| Module | Purpose |
|---|---|
| `projetos_frentes`, `projetos_tarefas` | backlog e semana [CON-4; A] |
| `profiles` (papel global atual) | convive com `membros` durante a migração [R: conflito listado] |
| `tools/maquina/gerente.py`, maestro | primeiras fontes de eventos e da fila do OK [A] |
| `docs/organizacao/gerente/ficha.md` | molde da ficha [FR-4] |
| Painel do Sistema de Conteúdo | destino do link de Conteúdo [FR-15] |
| `docs/crm/index.html` | salas da conta Cindy durante a transição [A] |
| 9 Edge Functions + fluxos n8n do agente SDR | passam a carimbar a conta na fatia 2 [A] |

---

## 5. Files to Modify/Create

> Estimativa a partir do escopo (nota 5) [A]. Caminhos exatos do app novo se fecham no plano do @architect.

### 5.1 New Files

| File Path | Purpose |
|---|---|
| app da sede (Vite/React/TS) servido em `/sede/` | front novo [A: OQ-2] |
| migrations SQL: `contas`, `membros`, função de pertencimento, índices | fatia 0 [R] |
| migrations SQL: `funcionarios_ia`, `eventos_trabalho`, `semanas`, `fila_ok` | fatia 1 [A] |
| migrations SQL: `conta_id` nas 20 tabelas, em 4 passos com volta | fatia 2 [A] |
| comando `registrar` (eventos de trabalho) | FR-16 [A] |
| testes pgTAP de acesso cruzado + teste pela API com chave pública | NFR-1, portão da fatia 4 [R] |

### 5.2 Modified Files

| File Path | Changes | Risk |
|---|---|---|
| `vercel.json` do arvex-crm | rewrite só de `/sede/(.*)`; `sw.js` e manifest sem cache | Med [R] |
| 9 Edge Functions | carimbar a conta a partir de fonte confiável | High [R] |
| fluxos n8n do agente SDR | carimbar a conta | High [A] |
| funções SQL `is_admin`, `is_cs_or_admin`, `is_financeiro_user`, `pode_frente`, `tem_projetos`, `handle_new_user` | passam a checar papel por conta | High [A] |
| `tools/maquina/gerente.py` e maestro | registrar eventos e alimentar a fila do OK | Med [A] |
| `docs/crm/index.html` | congelado; só ajustes mínimos se a migração exigir | Low [A] |

---

## 6. Testing Strategy

### 6.1 Unit Tests

| Test | Covers | Priority |
|---|---|---|
| Regra de exibição do status (evento recente / fila / dias parado / sem notícia) | FR-3, NFR-6 | P0 |
| Cálculo de esfriamento por dias sem atualização | FR-7 | P1 |
| Aviso do teto de 5 itens humanos por pessoa | FR-5 | P0 |
| Ficha com campo vazio exibido como pendente | FR-4, NFR-6 | P0 |
| Comando `registrar` grava evento com fonte e hora | FR-16 | P0 |

### 6.2 Integration Tests

| Test | Components | Scenario |
|---|---|---|
| Acesso cruzado (pgTAP) | RLS, membros, função de pertencimento | usuário da conta A lê/escreve na conta B → vazio ou erro [R] |
| Acesso cruzado pela API | chave pública + Auth | cliente logado tenta ler outra conta → negado [R] |
| Views | `security_invoker` | toda view nova respeita a RLS de quem consulta [R] |
| Edge Functions | webhook → tabela | conta vem do mapeamento confiável, nunca do corpo [R] |
| Migração passo a passo | migrations + volta | cada passo aplica e reverte sem perda [NFR-5] |
| `/sede` na Vercel | rewrite + service worker | CRM na raiz segue funcionando; app instala no iPhone [R; spike] |

### 6.3 Acceptance Tests (Given-When-Then)

```gherkin
Feature: Sistema ARVEX

  Scenario: Escolher a conta (AC-1)
    Given uma pessoa com acesso às contas ARVEX e Cindy
    When ela entra
    Then vê o seletor de contas e, ao escolher, só o conteúdo da conta escolhida

  Scenario: Sede abre com as 6 salas (AC-2)
    Given um diretor na conta ARVEX
    When a sede abre
    Then aparecem as 6 salas com o essencial de cada uma visível sem clicar

  Scenario: Status bate com a fonte (AC-3)
    Given uma tarefa em andamento de um funcionário de IA
    When o diretor abre a sala da área
    Then vê o funcionário, a tarefa e o status atual, igual à fonte

  Scenario: Ficha sem suposição (AC-4)
    Given um funcionário de IA listado numa sala
    When o diretor abre a ficha
    Then vê todos os campos, e campo sem informação aparece como pendente

  Scenario: Teto da semana (AC-5)
    Given a segunda-feira
    When os diretores abrem a semana
    Then escolhem itens por área e dono, e o sistema avisa acima de 5 itens humanos por pessoa

  Scenario: Fila do OK pessoal (AC-6)
    Given itens esperando decisão do Gabriel
    When ele abre a fila do OK
    Then vê só os dele e aprova vários de uma vez

  Scenario: Sala que esfria (AC-7)
    Given uma área sem atualização há N dias
    When a sede é exibida
    Then a sala aparece dessaturada em proporção a N

  Scenario: Conta nasce do molde (AC-8)
    Given o molde padrão de áreas
    When um diretor cria a conta de um cliente
    Then a conta nasce com as áreas do molde e cada uma pode ser ligada ou desligada

  Scenario: Migração da Cindy sem perda (AC-9)
    Given a migração para a conta Cindy concluída
    When a equipe da Cindy usa leads, CS, financeiro e atendimento
    Then tudo funciona como antes, sem perda, e nada aparece na conta ARVEX

  Scenario: Papel muda com a conta (AC-10)
    Given o Gabriel diretor na ARVEX e com papel limitado na conta Cindy
    When ele troca de conta
    Then as permissões mudam conforme o papel naquela conta

  Scenario: Isolamento pela API (AC-11)
    Given um usuário cliente da conta A
    When tenta ler qualquer dado da conta B, inclusive pela API
    Then o banco nega

  Scenario: Sala Clientes (AC-12)
    Given contas de cliente ativas
    When um diretor abre a sala Clientes
    Then vê um cartão por conta com trabalho em andamento, responsável e travas

  Scenario: Chaves só para diretores (AC-13)
    Given um usuário que não é diretor
    When procura as chaves
    Then não as vê e o banco recusa as ações de chave

  Scenario: Funcionário instalado resumido (AC-14)
    Given um funcionário instalado na conta Cindy
    When o diretor abre a sala Clientes
    Then vê o resumo da atividade sem detalhes de construção

  Scenario: Conteúdo sem novo login (AC-15)
    Given a sede
    When o diretor vai para Conteúdo
    Then chega ao calendário e ao placar sem novo login

  Scenario: Status sem digitação (AC-16)
    Given um funcionário de IA que concluiu uma tarefa
    When ele registra a conclusão na fonte
    Then a sede mostra o novo status sem nenhum humano digitar
```

**NFRs testáveis:** NFR-1 pelos testes de acesso cruzado; NFR-2 pelos fluxos P0 em 390px e 1440px; NFR-3 pela aprovação do Vitor no protótipo; NFR-4 por medição após a fatia 1 [R: risco aceito]; NFR-5 pelo teste de volta de cada passo; NFR-6 pelo teste de exibição de status e ficha.

---

## 7. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Dados de um cliente aparecerem para outro quando o cliente tiver login | Med | High | RLS no padrão de membros; views com `security_invoker`; teste de acesso cruzado em CI como portão da fatia 4 [R; A] |
| Edge Functions com `service_role` gravarem na conta errada | Med | High | conta vinda de mapeamento confiável, nunca do corpo [R] |
| Migração parar a operação da Cindy | Med | High | 4 passos com volta, um por vez [A; NFR-5] |
| Status virar digitação manual e morrer | High | High | eventos automáticos desde a fatia 1; "sem notícia" explícito [A; ASM-2] |
| `/sede` com PWA quebrar o CRM na raiz | Med | High | escopo do service worker em `/sede/`; rewrite sem catch-all; spike de 1 dia [R] |
| Login no iPhone instalado confundir o usuário | Med | Med | e-mail e senha dentro do app; onboarding explica [R; Vitor 07/12] |
| Sede bonita e desatualizada porque a semana não é aberta e fechada | High | High | ritual de segunda e sexta; sala que esfria denuncia [ASM-4; FR-7] |
| Papel global (`profiles`) e por conta (`membros`) em conflito na transição | Med | Med | conviver no passo 2 e retirar no passo 4 [R; A] |
| Órbita cara de construir e ilegível com muitas salas ou no celular | Med | Med | 6 salas fixas na fatia 1; validar a versão 390px no protótipo antes do código; tokens e layout separados para ajustar sem refazer dados [C; Vitor 07/12] |
| Máquina do Vitor sem folga para Supabase local (Docker) | High | Med | testes rodando em CI [R] |
| Primeira tela acima de 2 s em 4G | Low | Med | medir após a fatia 1 [R: risco aceito] |

---

## 8. Open Questions

| ID | Question | Blocking | Assigned To |
|---|---|---|---|
| OQ-1 | Captura automática do status: **recomendação** em §3.2-C (eventos + `registrar`); confirmar no plano | Sim (fatia 1) | @architect |
| OQ-2 | Stack e organização do front: **recomendação** em §3.1 (app novo em `/sede`); confirmar após o spike | Sim (fatia 0) | @architect |
| OQ-3 | ~~Destino das frentes fora da ARVEX~~ **Fechada [Vitor 07/12]**: Lingrow e Viziom na conta "Vitor · outros projetos"; marca pessoal na ARVEX (sala Marketing). Viziom pode entrar na ARVEX no futuro | — | — |
| OQ-4 | ~~Viziom multi-conta reaproveitável?~~ **Respondida [A]**: não reaproveitar código; só o modelo conta → usuários → plano | — | — |
| OQ-5 | Nome do sistema | Não | @ux-design-expert |
| OQ-6 | Papel do Gabriel e de cada pessoa da equipe Cindy dentro da conta Cindy | Sim (fatia 2) | @pm (com Vitor e Gabriel) |
| OQ-7 | Quais pessoas da equipe Cindy hoje em `profiles` viram membros da conta Cindy, e com qual papel (inclui contas a revogar) | Sim (fatia 2) | @pm + @data-engineer |
| OQ-8 | Referências visuais do Vitor: ajustam os tokens da sede antes do código da fatia 1? | Não (tokens revisáveis) | @ux-design-expert |
| OQ-9 | Onde roda o CI do teste de acesso cruzado (GitHub Actions no repo atual?) | Sim (fatia 4) | @devops |
| OQ-11 | As passagens entre salas devem vir só de `bloqueado_por` entre áreas, ou também de eventos de entrega (ex.: tarefa de Marketing concluída que alimenta Comercial)? | Não (fatia 1 começa só com `bloqueado_por`) | @architect + @ux-design-expert |
| OQ-10 | Molde padrão de áreas por tipo de cliente além da Cindy (ex.: Álvaro com Conteúdo e Entregas) — lista fechada ou livre? | Não | @pm |

---

## 9. Implementation Checklist

- [ ] Spike de 1 dia: Vite + PWA em `/sede` no projeto Vercel do CRM, login único e instalação no iPhone [R; Vitor 07/12]
- [ ] Fatia 0: `contas`, `membros`, função de pertencimento, índices; contas ARVEX e "Vitor · outros projetos"; app vazio em `/sede`
- [ ] Fatia 1: recepção, órbita com passagens, salas (mesas), fichas na linguagem C/A, semana, fila do OK, esfriamento, link de Conteúdo; `eventos_trabalho` + `registrar` ligados nas primeiras fontes
- [ ] Fatia 2: conta Cindy pelo molde; migração em 4 passos com volta; regra dos registros sem `expert` → Cindy; seletor de contas
- [ ] Fatia 3: sala Clientes
- [ ] Fatia 4: teste de acesso cruzado em CI passando → chaves dos diretores → login de cliente
- [ ] Fatia 5: funcionários instalados no cliente
- [ ] Testes para FR-1 a FR-16 conforme §6
- [ ] Documentação: onboarding do login no iPhone; guia de tokens visuais

---

## Metadata

- **Generated by:** @pm (Morgan) via spec-write-spec
- **Inputs:** requirements.json, complexity.json, assessment.md, research.json, research.md, conceitos/README.md, decisões do Vitor em 07/12
- **Iteration:** 1
- **Validação da task:** 16/16 FR referenciados; 6/6 NFR com teste; 7/7 CON refletidos; 7/7 dependências da pesquisa listadas (4 com ⚠️); conteúdo sem origem levado a §8.
- **Próxima fase:** critique (@qa, `*critique-spec sistema-arvex`)
