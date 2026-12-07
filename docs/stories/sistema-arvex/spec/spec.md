# Spec: Sistema ARVEX — a sede e as contas por cliente

> **Story ID:** sistema-arvex
> **Complexity:** COMPLEX (22/25) — `complexity.json`
> **Generated:** 2026-12-07 · @pm (Morgan) via spec-write-spec
> **Status:** Draft (iteração 4, revisada após a crítica v3; aguardando a quarta crítica do @qa, só sobre CRIT-24 a CRIT-28)
> **Inputs:** `requirements.json` · `complexity.json` · `assessment.md` · `research.json` · `research.md` · `../conceitos/README.md` · `critique.json` · `critique-2.json` · `critique-3.json` · `architect-resolutions.md` (rodadas 1, 2 e 3) · decisões do Vitor em 07/12 (citadas como **[Vitor 07/12]** ou DEC-n)

Legenda de rastreio: cada afirmação traz a origem entre colchetes. `[R]` = `research.json`; `[A]` = `assessment.md`/`complexity.json`; `[C]` = `conceitos/README.md`; `[AR]` = `architect-resolutions.md` (rodada 1); `[AR2]` = rodada 2; `[AR3]` = rodada 3; `[CRIT-n]` = item da crítica v1 (1–15), v2 (16–23) ou v3 (24–28).

---

## 1. Overview

A ARVEX ganha um sistema que parece um **espaço**, não um sistema [NFR-3]. Ao entrar, a pessoa escolhe a **conta** em que vai trabalhar [FR-1]. A conta ARVEX é a **sede**: o gerente recebe a pessoa na recepção [FR-17], as salas das áreas ficam em órbita em volta da ARVEX [FR-2, FR-18], cada sala mostra quem trabalha nela e no que está agora [FR-3], com a ficha de cada funcionário [FR-4], a semana [FR-5] e a fila do OK [FR-6]. Cada cliente tem a própria conta, isolada no banco [FR-8, FR-11, NFR-1]; a operação atual da Cindy vira a primeira conta de cliente [FR-9]. O sistema evolui o arvex-crm, com o mesmo login e o mesmo banco [CON-1].

### 1.1 Goals

- Ver, num lugar só e sem digitação dupla, onde cada pessoa e cada funcionário de IA está trabalhando [FR-3, FR-16].
- Abrir e fechar a semana de Vitor e Gabriel no próprio sistema [FR-5].
- Concentrar as decisões pendentes de cada pessoa numa fila do OK [FR-6].
- Separar ARVEX e clientes em contas isoladas, com o cliente podendo entrar na dele [FR-8, FR-10, FR-11].
- Migrar a operação da Cindy sem parar o que funciona e sem nenhum registro sem conta [FR-9, CON-3, NFR-5; CRIT-1].
- Dar aos diretores uma visão dos clientes e as chaves de administração [FR-12, FR-13].

### 1.2 Non-Goals

- **Linguagem editorial do conceito B** (sede como capa de jornal): descartada como direção visual porque "viajou demais" [DEC-1].
- **Mapa navegável com avatar andando**, Presence e Broadcast do Realtime: fora; o status vem de eventos [DEC-5; R].
- **Reaproveitar código do Viziom** para o isolamento [A: OQ-4].
- **Lingrow e Viziom dentro da conta ARVEX**: ficam na conta "Vitor · outros projetos" por enquanto [DEC-3].
- **Painel admin separado**: as chaves são permissões dentro da sede [FR-13].
- **Migrar o index.html atual para o app novo nesta spec**: ele fica congelado servindo as salas da conta Cindy [A: OQ-2].
- **Trazer os dados do Painel do Sistema de Conteúdo para dentro da sede**: na fatia 1 é só um clique até o painel [CRIT-7; FR-15].
- **Cargo de CEO** [DEC-4].
- **Corrigir as funções expostas do CRM atual** (achado de segurança pré-existente em §7.1): vai como story de segurança separada e imediata, fora desta spec [AR: CRIT-3].

---

## 2. Requirements Summary

### 2.1 Functional Requirements

| ID | Description | Priority | Fatia | Source |
|---|---|---|---|---|
| FR-1 | Escolher a conta ao entrar; quem tem uma conta só entra direto | P0 | 0 (seletor mínimo) · 2 (completo) | requirements.json; AR: CRIT-8 |
| FR-2 | Conta ARVEX = sede com uma sala por área (Oferta, Comercial, Marketing e Social media, Entrega e Clientes, Financeiro, Organização) | P0 | 1a | requirements.json |
| FR-3 | Cada sala mostra quem trabalha nela e no que está agora, com status | P0 | 1a (de `projetos_*`) · 1b (com eventos) | requirements.json |
| FR-4 | Ficha de cada funcionário de IA | P0 | 1a | requirements.json |
| FR-5 | Semana por área e dono, teto de 5 itens humanos por pessoa | P0 | 1c | requirements.json |
| FR-6 | Fila do OK por pessoa, com aprovação em lote | P1 | 1c | requirements.json |
| FR-7 | Sala parada esfria | P1 | 1a | requirements.json |
| FR-8 | Contas por cliente com áreas ligadas a partir de um molde | P0 | 2 | requirements.json |
| FR-9 | Migração da operação atual para a conta Cindy sem interrupção | P0 | 2 | requirements.json |
| FR-10 | Papel por conta | P0 | 0 (modelo) · 2 (uso) | requirements.json |
| FR-11 | Cliente com login, vendo só a própria conta | P0 | 4 | requirements.json |
| FR-12 | Sala Clientes na sede | P1 | 3 | requirements.json |
| FR-13 | Chaves dos diretores | P1 | 4 | requirements.json |
| FR-14 | Funcionários instalados moram na conta do cliente | P2 | 5 | requirements.json |
| FR-15 | Um clique até o calendário e o placar de conteúdo (painel existente) | P2 | 1a | requirements.json (revisto, CRIT-7) |
| FR-16 | Funcionários de IA escrevem na mesma fonte que a sede lê | P0 | 1b | requirements.json |
| FR-17 | Recepção: saudação do gerente, frase de estado da fonte e fila do OK no balcão | P0 | 1a (saudação e estado) · 1c (fila) | requirements.json (novo, CRIT-9); DEC-1 |
| FR-18 | Órbita e passagens travadas, com alternativa acessível | P0 | 1a | requirements.json (novo, CRIT-9, CRIT-12); DEC-1 |

> Fatias: ordem da DEC-7, com a fatia 1 dividida em 1a/1b/1c [CRIT-11] e as contas criadas na fatia 0 [AR: CRIT-8].

### 2.2 Non-Functional Requirements

| ID | Category | Requirement | Metric |
|---|---|---|---|
| NFR-1 | security | Isolamento entre contas no banco | teste de acesso cruzado gerado do catálogo (§6.2) passando; zero chave de serviço no front ou em script local [AR: CRIT-4, CRIT-6] |
| NFR-2 | usability | Celular e computador com o mesmo cuidado | fluxos P0 completos em 390px e 1440px; AC-19 na órbita |
| NFR-3 | usability | Espaço, não sistema; identidade ARVEX | conceito aprovado pelo Vitor no protótipo antes do código de produção |
| NFR-4 | performance | Sede rápida no celular | primeira tela útil em até 2 s em 4G (critério principal); orçamento de JS inicial de 200 KB comprimido como **meta a validar no spike** (medir o esqueleto real e fixar o número com registro), checado no build desde a fatia 1a [CRIT-15; CRIT-23] |
| NFR-5 | reliability | Migração em etapas reversíveis | cada passo ensaiado com volta no ambiente de ensaio; backup antes de cada passo; zero hora de operação da Cindy parada [AR: CRIT-2] |
| NFR-6 | usability | Status honesto | nenhum campo, status ou passagem sem origem rastreável na fonte |

### 2.3 Constraints

| ID | Type | Constraint | Impact |
|---|---|---|---|
| CON-1 | technical | Evoluir o arvex-crm (Supabase + Vercel), mesmo login e banco | sede no mesmo domínio, em `/sede` [A] |
| CON-2 | technical | index.html de ~6.300 linhas | app novo separado; index.html congelado [A] |
| CON-3 | business | Operação da Cindy não pode parar | migração em 4 passos com volta e invariante de conta [A; AR: CRIT-1] |
| CON-4 | business | Fonte única de tarefas = banco (Projetos) | a sede lê `projetos_*` [A] |
| CON-5 | business | Mostrar resultado, nunca a construção | fichas e sala Clientes com detalhe por papel |
| CON-6 | business | Vitor + IA constroem; entrega em fatias | ordem spike → 0 → 1a → 1b → 1c → 2 → 3 → 4 → 5 |
| CON-7 | business | Identidade visual ARVEX dos carrosséis | base dos tokens visuais [C] |
| CON-8 | technical | Máquina do Vitor com pouca RAM e disco | build e prévias na Vercel/CI; testes com Docker só no CI [CRIT-11; R; requirements.json desde a v3, CRIT-23] |

---

## 3. Technical Approach

### 3.1 Architecture Overview

```
arvex-crm.vercel.app (mesmo domínio, mesmo Supabase Auth)            [A]
├─ /            → index.html atual (congelado) = salas da conta Cindy [A: OQ-2]
└─ /sede/       → app novo (PWA) = seletor de contas + sede + salas   [A; R: base '/sede/']

Supabase (projeto arvex-crm, 32 MB)                                   [AR]
├─ contas, membros                → quem pertence a qual conta, com qual papel   [A; R]
├─ funcionarios_ia (+ _tokens)    → fichas e credencial de cada funcionário      [A; AR: CRIT-6]
├─ eventos_trabalho               → "começou / terminou / esperando OK"          [A: OQ-1]
├─ semanas, fila_ok               → semana e decisões pendentes                  [A]
├─ projetos_frentes/_tarefas      → backlog (fonte única), com conta_id e area na fatia 0 [CON-4; AR: CRIT-8; AR2]
├─ tabelas atuais (20)            → ganham conta_id + conta_origem no passo 1 da fatia 2 [A; AR: CRIT-1; AR2: CRIT-16; AR3: CRIT-24]
└─ Edge Function registrar-evento → única porta de escrita dos funcionários de IA [AR: CRIT-6]

Supabase arvex-crm-ensaio (ou branch)  → ensaio de cada passo da migração e da volta [AR: CRIT-2]
CI (GitHub Actions + supabase start)   → teste de acesso cruzado, build e orçamento de peso [AR: CRIT-4; CRIT-11]
```

**Decisões que esta arquitetura implementa:**
- App novo separado do index.html, servido em `/sede` no mesmo domínio para o login ser um só [A: OQ-2].
- Stack sugerida: Vite + TypeScript + React, PWA [A: OQ-2]. Versões fixadas no fim do spike [CRIT-14; R].
- Isolamento por conta com RLS no padrão "membros + função de pertencimento" [R].
- Status dos funcionários de IA por eventos, escritos só pela Edge Function `registrar-evento` com token por funcionário [DEC-5; A: OQ-1; AR: CRIT-6].
- Atualização ao vivo por Realtime `postgres_changes` (sem Broadcast/Presence) [AR: CRIT-5].
- Login por e-mail e senha, inclusive no app instalado no iPhone [DEC-6; R].
- Build e prévias na Vercel (deploy de prévia por branch) e no CI, não na máquina do Vitor [CON-8; CRIT-11].

### 3.2 Component Design

**A. Fundação de contas (fatia 0)** [A; R; AR: CRIT-8]
- Tabelas `contas` (nome, tipo `arvex | cliente | pessoal`) e `membros` (conta, pessoa, papel `diretor | equipe | cliente`, áreas permitidas) [DM-1, DM-3].
- Função de pertencimento `security definer`, `stable`, `search_path` vazio, usando `(select auth.uid())`; cada tabela nova filtra `conta_id in (select minhas_contas())` [R].
- Índices em `membros(user_id)`, `membros(conta_id)` e em `conta_id` de toda tabela de dados [R].
- Papel de diretor checado em `membros` da conta, não em `profiles` [R].
- **Três contas criadas aqui** [AR: CRIT-8; DEC-7 revista]: ARVEX (Vitor e Gabriel diretores [DEC-4]), Cindy (só o registro; a migração das 20 tabelas é da fatia 2; a equipe da Cindy só entra nela [DEC-9]) e "Vitor · outros projetos" (Vitor e Gabriel [DEC-3, DEC-8]).
- `projetos_frentes` e `projetos_tarefas` ganham `conta_id` **aqui**: OF e MP → ARVEX; CD → Cindy; LG, VZ e PS → outros projetos [AR: CRIT-8; DEC-3]. Frente nova sem conta é recusada [AR2: CRIT-17].
- **Gatilho `conta_da_frente()`** em `projetos_tarefas` (`BEFORE INSERT OR UPDATE OF frente, trilha`): a conta da tarefa vem sempre da frente, e a `area` é recalculada sempre que a frente **ou a trilha** mudar, para o Projetos antigo, os scripts e o app novo, sem mudar nenhum deles [AR2: CRIT-17; AR3: CRIT-26].
- **Coluna `area`** em `projetos_tarefas`, separada da `trilha`, com as 6 salas do FR-2 (Oferta, Comercial, Marketing, Entrega e clientes, Financeiro, Organização). Mapeamento versionado: trilhas Marketing e Social media → Marketing; demais trilhas da OF → sala de mesmo nome; toda a frente MP → Marketing (DEC-3); fora da ARVEX → nula. Trilha fora do mapa → área nula e aviso "sem sala" na sede, nunca sala por suposição [AR2: CRIT-18; AC-21].
- **Regras dos `projetos_*`:** as novas, por conta, entram permissivas ao lado das atuais (`tem_projetos` + `pode_frente`); cada pessoa vê a união. Efeito desejado: o Gabriel, membro de ARVEX e de "outros projetos" (DEC-4, DEC-8), passa a ver OF, MP, LG, VZ e PS; o CD segue pelo escopo antigo até a OQ-6. As regras antigas saem no passo 4 da fatia 2 [AR2: CRIT-17].
- **Exclusão lógica** em `projetos_tarefas` (`excluido_em`), com gatilho `BEFORE DELETE` (`security definer`, só altera `excluido_em` da própria linha) que transforma o DELETE do Projetos antigo em marcação, para o Realtime não emitir exclusões sem passar pela RLS [AR2: CRIT-20; AR3: CRIT-25].
- **Excluída não volta:** política `AS RESTRICTIVE FOR SELECT TO authenticated USING (excluido_em IS NULL)` em `projetos_tarefas` (e depois em `eventos_trabalho` e `fila_ok`). O `select('*')` do Projetos antigo e do app novo deixa de trazer as excluídas, sem mudar o `index.html`; o `.delete()` antigo segue respondendo sucesso [AR3: CRIT-25; AC-22].
- **Seletor mínimo** de contas; conta sem sede mostra uma tela simples com as frentes e tarefas dela [AR: CRIT-8].
- App vazio publicado em `/sede` com o orçamento de peso já ligado no build [NFR-4].

**B. Sede (fatia 1a)** — direção visual = conceito C com a órbita; sala aberta do A; ficha na linguagem C/A [DEC-1; C]
- **Recepção** [FR-17]: saudação do gerente pelo nome e uma frase de estado montada por **modelo de texto fixo, sem IA**, a partir de fatos da fonte. Regras, em ordem, no máximo duas frases [CRIT-22]:
  1. itens na fila do OK da pessoa (n > 0): "A casa está esperando {n} decisão/decisões sua(s)." (da fatia 1c em diante; na 1a, o número vem de tarefas com executor humano e status aberto marcadas como decisão);
  2. entre as salas **com histórico**, a mais fria com N ≥ 3: "A sala {Sala} está parada há {N} dias." Sala sem nenhum histórico nunca entra nesta regra (ela só aparece fria na órbita, com "ninguém aqui ainda") [AR3: CRIT-28];
  3. passagem travada: "{Sala X} segura {Sala Y}.";
  4. nada acima: "Tudo andando hoje."
  A fila do OK entra no balcão na fatia 1c.
- **Órbita** [FR-2, FR-18]: as 6 salas fixas em volta da ARVEX. Cada sala mostra, sem clicar, o "essencial" do AC-2: nome, estado (calor ou fria), quem está nela, quantos itens há em cada status e o item travado.
- **Status por pessoa/funcionário** [FR-3]: na fatia 1a vem de `projetos_tarefas` (status, executor, responsável, `atualizado_em`); na 1b passa a usar `eventos_trabalho`. Regra de exibição: evento recente → `trabalhando`; item na fila do OK → `esperando OK`; `atualizado_em` antigo → `parado há N dias`; sem dado → `sem notícia`; concluída → `concluído` [A; NFR-6].
- **Passagens** [FR-18]: linha entre as salas X e Y **se e somente se** existe tarefa aberta da área Y com `bloqueado_por` apontando para tarefa aberta da área X; desenhada como travada. Sem esse registro, nenhuma linha. A sala de uma tarefa é a coluna `area` (nunca a `trilha`) [AC-18; AC-21; AR2: CRIT-18; NFR-6]. Passagens ativas ficam para a OQ-11.
- **Sala que esfria** [FR-7]: saturação = max(0,25; 1 − N/14), em que N = dias desde a última atualização (tarefa ou evento) das tarefas daquela `area`. Sala sem nenhum histórico fica no piso (25%) com "ninguém aqui ainda" [AC-7; CRIT-10; CRIT-22].
- **Sala aberta**: as mesas de cada um, do conceito A [DEC-1; C].
- **Ficha do funcionário** [FR-4]: campos o que faz, o que entrega, pedidos prontos, o que nunca faz sozinho, rotina, modelo e custo, status existente/desenho; campo vazio aparece como pendente; desenho na linguagem C/A [DEC-1].
- **Celular** [NFR-2, FR-18]: recepção em cima e órbita embaixo; área de toque ≥ 44 px por sala; animação desligada com `prefers-reduced-motion`; a mesma informação em lista acessível a leitor de tela [AC-19; CRIT-12].
- **Conteúdo** [FR-15]: um clique abre o Painel do Sistema de Conteúdo (`radar-vs.vercel.app`, senha própria lembrada no aparelho) [CRIT-7].
- **Marca pessoal** do Vitor na sala Marketing [DEC-3].
- **Direção visual revisável**: cores, tipografia, espaçamentos e texturas em tokens separados dos componentes, para as referências do Vitor ajustarem a aparência sem refazer telas nem dados [DEC-1; OQ-8].

**C. Registro de trabalho dos funcionários de IA (fatia 1b)** [A: OQ-1; AR: CRIT-5, CRIT-6]
- Tabela `eventos_trabalho` (funcionário, tarefa, tipo `começou | terminou | esperando OK`, fonte, hora) [A].
- **Edge Function `registrar-evento`**: recebe o token do funcionário no cabeçalho; descobre funcionário e conta **pelo token** (hash SHA-256 em `funcionarios_ia_tokens`), nunca pelo corpo; só insere em `eventos_trabalho` daquela conta; limite de chamadas por token [AR: CRIT-6].
- Tokens fora do repositório (`%LOCALAPPDATA%\ARVEX\tokens\`); **nunca `service_role` em script local**; gerados e revogados pelo @devops na 1b e pelas chaves dos diretores a partir da fatia 4 [AR: CRIT-6].
- Primeiras fontes: maestro e gerente, edição de vídeo, radar e hook de commit [A].
- **Atribuição do commit** [AR2: CRIT-21]: (1) trailer `Funcionario: <slug>` na mensagem; (2) sem trailer, código da tarefa (`[OF-13]`) → `responsavel` da tarefa, se for funcionário de IA; (3) sem nenhum dos dois, nenhum evento (só log local). O hook usa o token **do funcionário atribuído** (`%LOCALAPPDATA%\ARVEX\tokens\<slug>`); sem token na máquina, nenhum evento.
- **Atualização da sede**: Realtime `postgres_changes` em `eventos_trabalho`, `fila_ok` e `projetos_tarefas`; releitura ao voltar o foco e a cada 60 s com a sede aberta; novo status visível em até 10 s [AR: CRIT-5; AC-16]. As três tabelas usam **exclusão lógica** (`excluido_em`), porque o DELETE no Realtime não passa pela RLS e traz só o id; confirmar o comportamento na documentação durante o spike [AR2: CRIT-20]. Como a linha excluída fica invisível pela política restritiva, o assinante não recebe a exclusão em tempo real: a sede tira a tarefa na releitura (foco ou a cada 60 s); o prazo de 10 s do AC-16 vale para status novo, não para exclusão [AR3: CRIT-25].

**D. Semana e fila do OK (fatia 1c)** [FR-5, FR-6, FR-17]
- Abrir a semana na segunda escolhendo itens do backlog da conta por área e dono; aviso acima de 5 itens humanos por pessoa; fechar na sexta com os números [FR-5].
- Fila do OK por pessoa, com aprovação em lote, exibida no balcão da recepção [FR-6, FR-17]. A Edge Function `registrar-evento` passa a aceitar também itens de `fila_ok` da conta do token [AR: CRIT-6].

**E. Contas de cliente e migração Cindy (fatia 2)** [A; AR: CRIT-1, CRIT-2, CRIT-3]
- Conta Cindy (criada na fatia 0) ganha o molde de áreas: Comercial, CS e Financeiro ligados [FR-8].
- **Invariante:** do fim do passo 1 em diante, toda linha das 20 tabelas tem `conta_id`, e nenhuma inserção nasce sem ele [AR: CRIT-1].
- **Carimbo com origem registrada** [AR2: CRIT-16; AR3: CRIT-24]: sem DEFAULT; coluna `conta_origem` (`expert | mae | padrao | explicita`). Gatilho `carimbar_conta()` **`BEFORE INSERT OR UPDATE OF expert`**:
  - no INSERT, preenche a conta que vier nula. Derivação por `conta_do_expert(lower(trim(expert)))`: `'arvex'`, `'dr. alex'` e `'outro'` → ARVEX (os dois últimos como histórico, DEC-10); outro valor ou vazio → Cindy (DEC-2); sem `expert`, a conta da linha-mãe (`mae`); sem nada, Cindy (`padrao`). Não usa `auth.uid()` e vale para qualquer gravador, inclusive `service_role`;
  - no UPDATE do `expert`, enquanto a conta for automática (`expert` ou `padrao`), **recalcula a conta**; conta `explicita` não muda e, se divergir do expert, entra no relatório;
  - gatilho `propagar_conta()` `AFTER UPDATE OF conta_id` nas 4 tabelas com `expert` leva a conta às linhas-filhas com origem `mae` (pares mãe → filha fechados no ensaio pelas chaves estrangeiras); cada mudança fica em `conta_mudancas`.
  - "Conta automática" = `conta_origem in ('expert','mae','padrao')`; é o que o relatório e os portões chamavam de "carimbada por padrão".
- **Comercial da ARVEX até ter sala própria** [AR2: CRIT-16; AR3: CRIT-27]: grava no CRM atual com `expert = 'ARVEX'` (uma linha nova na constante `EXPERTS` do `index.html`, única exceção ao congelamento). A linha entra **no mesmo deploy do passo 1, depois** da regra antecipada abaixo, nunca antes, para nenhum registro da ARVEX existir enquanto a equipe da Cindy ainda o enxergaria.
- **Regra antecipada: a equipe da Cindy não vê a ARVEX no CRM atual** [AR3: CRIT-27; DEC-9]: no passo 1, política `AS RESTRICTIVE FOR SELECT TO authenticated USING (pode_ver_conta(conta_id))` nas 20 tabelas; `pode_ver_conta` é falsa só para linha da conta ARVEX lida por quem não é membro da ARVEX (membros da fatia 0: Vitor e Gabriel). Soma com E às regras atuais: nada muda para as linhas da Cindy; inserir e editar seguem as regras atuais; Edge Functions e n8n (`service_role`) não são afetados. Efeito colateral desejado: dashboards e somas do `index.html` deixam de contar a ARVEX para a equipe da Cindy [AC-23]. O site da ARVEX (OF-04) e fluxos novos gravam conta explícita pela Edge Function, de mapeamento confiável.
- **Relatório diário** [AR2: CRIT-16; AR3: CRIT-24]: linhas com conta automática criadas nas últimas 24 h (tabela, `expert`, origem, hora); **mudanças de conta** das últimas 24 h (`conta_mudancas`, expert antes e depois); e **divergências** (conta diferente da que o expert atual daria, ou filha diferente da mãe).

| Passo | O que muda | Carimbo da conta | Critério de saída |
|---|---|---|---|
| 1 | `conta_id` + `conta_origem` nas 20 tabelas; gatilhos `carimbar_conta()` (INSERT e UPDATE do expert) e `propagar_conta()`; regra antecipada `pode_ver_conta` (restritiva, SELECT); depois, a linha `ARVEX` em `EXPERTS`; preenchimento das linhas antigas pela DEC-2 e DEC-10; `NOT NULL` ao fim (`CHECK NOT VALID` → `VALIDATE` → `SET NOT NULL`) | gatilho cobre o index.html, Edge Functions e n8n sem mudá-los, registrando a origem | zero nulos + roteiro AC-9 + AC-23 |
| 2 | regras novas por conta convivendo com as antigas | gatilho | zero nulos + AC-9 + acesso cruzado das tabelas novas |
| 3 | Edge Functions e n8n gravam `conta_id` explícito, de mapeamento confiável (nunca do corpo) [R] | explícito + gatilho de rede | zero nulos + AC-9 + **7 dias corridos com zero linhas de conta automática nas tabelas gravadas só por Edge Function/n8n** (lista fechada no ensaio) e toda linha carimbada das demais conferida no relatório [AR2: CRIT-16] |
| 4 | retirada das regras antigas (`is_admin`, `is_cs_or_admin`, `pode_frente` …, inclusive as de `projetos_*`) | explícito + gatilho | zero nulos + AC-9 + teste de acesso cruzado completo (§6.2) |

- **Volta:** passo 1 = remover os gatilhos, a regra antecipada, a tabela `conta_mudancas` e as colunas (`conta_id`, `conta_origem`); passos 2 e 4 = recriar/derrubar políticas pelos arquivos versionados; passo 3 = reimplantar a versão anterior das Edge Functions e fluxos n8n, exportados antes [AR: CRIT-1].
- **Ensaio:** cada passo e a volta rodam antes no projeto `arvex-crm-ensaio` (ou branch do Supabase, se o plano permitir — OQ-13), restaurado por `pg_dump`; backup completo antes de cada passo em produção, guardado fora do repositório [AR: CRIT-2].
- O carimbo automático fica restrito às tabelas que o index.html ainda grava no portão da fatia 4 e sai de vez quando o index.html deixar de gravar (fora desta spec) [AR2: CRIT-16].
- **Regra de migração:** registros sem `expert` (435 de 854 leads e valores soltos de `vendas`) vão para a conta Cindy [DEC-2]; `expert = 'Dr. Alex'` e `'Outro'` vão para a conta ARVEX, como histórico [DEC-10], e por isso ficam invisíveis à equipe da Cindy pela regra antecipada [AR3: CRIT-27; DEC-9].
- **Funções `security definer`:** toda função exposta pela API checa a conta do membro ou tem `EXECUTE` revogado de `anon` e `authenticated` [AR: CRIT-3].
- Seletor de contas completo, com indicação permanente da conta aberta [FR-1, INT-5].

**F. Sala Clientes (fatia 3)** [FR-12]
- Um cartão por conta de cliente: trabalho em andamento, quem da ARVEX está nisso, travas.

**G. Chaves e login de cliente (fatia 4)** [FR-11, FR-13]
- Chaves (criar conta, convidar, dar papel, ligar áreas, gerar e revogar tokens de funcionário) só para membros com papel `diretor` na ARVEX: Vitor e Gabriel [DEC-4; AR: CRIT-6].
- **Portão:** login de cliente só depois que o teste de acesso cruzado (§6.2) passar no CI [DEC-7; R] **e** [AR2: CRIT-16; AC-20]:
  - zero linhas de conta automática, nos últimos 14 dias, cuja conta não seja a Cindy;
  - carimbo automático restrito às tabelas que o index.html ainda grava; nas demais, `conta_id` nulo é recusado;
  - toda linha antiga com conta automática revisada uma vez; as que forem da ARVEX mudam de conta;
  - **zero divergências**, conferidas sobre a conta **atual** e não sobre a da criação: em toda linha-mãe de conta automática, `conta_id = conta_do_expert(expert)`; em toda filha, `conta_id` = conta da mãe [AR3: CRIT-24; AC-23].

**H. Funcionários instalados (fatia 5)** [FR-14]
- Moram na conta do cliente e aparecem resumidos na sala Clientes, sem detalhes de construção [CON-5].

### 3.3 Data Flow

```
Sessão do Claude / script / commit ──token──▶ registrar-evento ──▶ eventos_trabalho / fila_ok ─┐
Diretor abre/fecha semana ───────────────────────────────────────▶ semanas + projetos_tarefas ─┤
                                                                                                ▼
                                       RLS por conta (membros + minhas_contas())
                                                                                                ▼
                         Realtime postgres_changes (≤ 10 s) + releitura no foco / a cada 60 s
                                                                                                ▼
                                    /sede → recepção, órbita, passagens, salas, fichas
```
[FR-16; A: OQ-1; R; AR: CRIT-5, CRIT-6]

---

## 4. Dependencies

### 4.1 External Dependencies

| Dependency | Version | Purpose | Verified |
|---|---|---|---|
| Supabase Postgres RLS | Postgres 15+ (security_invoker em views) | isolamento por conta | ✅ [R] |
| pgTAP + Supabase CLI (`supabase test db`) | fixada no CI | teste de acesso cruzado | ✅ [R] |
| Supabase Realtime `postgres_changes` | — | atualização da sede | ✅ RLS vale por assinante [R; AR: CRIT-5] |
| Vite + React + TypeScript | fixar no fim do spike | app da sede | ⚠️ [R; CRIT-14] |
| vite-plugin-pwa | fixar no fim do spike | instalação no celular, escopo `/sede/` | ⚠️ [R; CRIT-14] |
| Vercel rewrites + deploy de prévia | — | servir `/sede/` sem afetar a raiz; build fora da máquina | ⚠️ [R] — spike |
| Supabase Auth em PWA no iOS | — | login dentro do app instalado | ⚠️ [R] — spike |
| GitHub Actions (ou outro CI) | — | testes, build, orçamento de peso | ⚠️ OQ-9 |

### 4.2 Internal Dependencies

| Module | Purpose |
|---|---|
| `projetos_frentes`, `projetos_tarefas` | backlog e semana [CON-4]. A semana de 07/12 já está no banco: frente OF = "ARVEX", trilhas Oferta, Comercial, Marketing, Social media, Entrega e clientes e Organização; MP-14 incluída. A sede lê a coluna `area` derivada delas (§3.2-A) [AR2: CRIT-18] |
| `profiles` (papel global atual) | convive com `membros` até o passo 4 [R] |
| `tools/maquina/gerente.py`, maestro | primeiras fontes de eventos e da fila do OK [A] |
| `docs/organizacao/gerente/ficha.md` | molde da ficha [FR-4] |
| Painel do Sistema de Conteúdo (`radar-vs.vercel.app`) | destino do clique de Conteúdo [FR-15; CRIT-7] |
| `docs/crm/index.html` | salas da conta Cindy durante a transição; uma linha `ARVEX` em `EXPERTS` antes do passo 1 [A; AR2: CRIT-16] |
| 9 Edge Functions + fluxos n8n do agente SDR | carimbam a conta no passo 3 [A; AR] |

---

## 5. Files to Modify/Create

> Estimativa a partir do escopo [A]. Caminhos exatos do app novo se fecham no plano do @architect.

### 5.1 New Files

| File Path | Purpose |
|---|---|
| app da sede (Vite/React/TS) servido em `/sede/` | front novo [A] |
| migrations SQL fatia 0: `contas`, `membros`, função de pertencimento, índices, `conta_id` e `area` em `projetos_*`, gatilho `conta_da_frente()`, mapeamento trilha → sala, exclusão lógica em `projetos_tarefas`, 3 contas | [R; AR: CRIT-8; AR2: CRIT-17, 18, 20] |
| migrations SQL fatia 1: `funcionarios_ia`, `funcionarios_ia_tokens`, `eventos_trabalho`, `semanas`, `fila_ok`, publicação Realtime | [A; AR: CRIT-5, CRIT-6] |
| Edge Function `registrar-evento` | FR-16 [AR: CRIT-6] |
| migrations SQL fatia 2: 4 passos com volta, gatilhos `carimbar_conta()` e `propagar_conta()`, coluna `conta_origem`, tabela `conta_mudancas`, regra antecipada `pode_ver_conta` e consultas do relatório diário (automáticas, mudanças, divergências) | [AR: CRIT-1; AR2: CRIT-16] |
| `tests/acesso-cruzado/` (pgTAP gerado do catálogo + `excecoes.sql` + teste pela API) | NFR-1 [AR: CRIT-4] |
| `tests/regressao-cindy/` (roteiro dos 7 fluxos do AC-9) | NFR-5 [CRIT-10] |
| workflow de CI (testes, build, orçamento de peso) | [CON-8; OQ-9] |

### 5.2 Modified Files

| File Path | Changes | Risk |
|---|---|---|
| `vercel.json` do arvex-crm | rewrite só de `/sede/(.*)`; `sw.js` e manifest sem cache | Med [R] |
| 9 Edge Functions | carimbar a conta de mapeamento confiável (passo 3) | High [R; AR] |
| fluxos n8n do agente SDR | carimbar a conta (passo 3) | High [A] |
| funções SQL `is_admin`, `is_cs_or_admin`, `is_financeiro_user`, `pode_frente`, `tem_projetos`, `handle_new_user` | papel por conta (passos 2 e 4) | High [A] |
| `tools/maquina/gerente.py` e maestro | chamar `registrar-evento` com token | Med [A; AR] |
| hook de commit (repositório ARVEX) | atribuir por trailer `Funcionario:` ou responsável da tarefa; token do funcionário atribuído | Low [AR2: CRIT-21] |
| `docs/crm/index.html` | congelado; única mudança: `{ id: 'ARVEX' … }` em `EXPERTS`, antes do passo 1 | Low [AR2: CRIT-16] |

---

## 6. Testing Strategy

### 6.1 Unit Tests

| Test | Covers | Priority |
|---|---|---|
| Regra de exibição do status (evento recente / fila / parado / sem notícia / concluído) | FR-3, NFR-6 | P0 |
| Esfriamento: max(0,25; 1 − N/14) nos pontos N = 0, 7, 14, 30 | FR-7, AC-7 | P1 |
| Passagens: só com `bloqueado_por` entre áreas diferentes e ambas abertas; some ao concluir | FR-18, AC-18 | P0 |
| Frase de estado da recepção: cada uma das 4 regras do modelo fixo, com entradas conhecidas → texto exato esperado | FR-17, NFR-6, AC-17 | P0 |
| Sala sem histórico: saturação 25% e "ninguém aqui ainda" | FR-7, AC-7 | P1 |
| Mapeamento trilha → sala (Social media → Marketing; MP → Marketing; trilha fora do mapa → sem sala) | FR-2, AC-21 | P0 |
| Atribuição do commit: trailer > responsável da tarefa > nenhum evento | FR-16, NFR-6 | P1 |
| Aviso do teto de 5 itens humanos por pessoa | FR-5 | P0 |
| Ficha com campo vazio exibido como pendente | FR-4, NFR-6 | P0 |

### 6.2 Integration Tests

| Test | Components | Scenario |
|---|---|---|
| **Acesso cruzado gerado do catálogo** | pg_catalog + pgTAP | lista sozinho toda tabela, view, função exposta, tabela do Realtime e bucket; falha se algum não tiver regra por conta (exceções só em `excecoes.sql`, com motivo); afirma `security_invoker` em toda view; conta A lê 0 linhas de B e não insere/altera/apaga em B [AR: CRIT-4] |
| Acesso cruzado pela API | chave pública + Auth | cliente logado tenta ler outra conta → negado [R] |
| Funções `security definer` | catálogo | toda função exposta checa a conta ou não é executável por `anon`/`authenticated` [AR: CRIT-3] |
| Realtime | `postgres_changes` | assinante da conta A não recebe evento da conta B; evento aparece na sede em ≤ 10 s [AR: CRIT-5] |
| `registrar-evento` | Edge Function + tokens | token da conta A não grava na conta B; corpo com outra conta é ignorado; token revogado é recusado [AR: CRIT-6] |
| Migração passo a passo | ensaio + produção | cada passo aplica, passa no critério de saída e reverte no ensaio antes da produção; zero nulos [AR: CRIT-1, CRIT-2] |
| Regressão Cindy | index.html + Edge Functions | os 7 fluxos do AC-9 antes e depois de cada passo [CRIT-10] |
| Carimbo com origem | gatilho `carimbar_conta()` | inserção sem conta: `expert='ARVEX'` → ARVEX com `conta_origem='expert'`; vazio → Cindy (`expert`/`padrao`); com conta explícita → `explicita` [AR2: CRIT-16; AC-20] |
| Carimbo na edição do expert | `carimbar_conta()` + `propagar_conta()` | lead do Respondi sem expert → Cindy; editado para "ARVEX" → conta ARVEX e filhas `mae` acompanham, mudança em `conta_mudancas`; venda com " arvex " → ARVEX; linha `explicita` editada → conta mantida e divergência no relatório [AR3: CRIT-24; AC-23] |
| Regra antecipada | `pode_ver_conta` + API | usuário `cs` sem vínculo com a ARVEX lê 0 linhas da conta ARVEX nas 20 tabelas; Vitor e Gabriel leem; os 7 fluxos do AC-9 seguem iguais [AR3: CRIT-27; AC-23] |
| Excluída não volta | Projetos antigo + `projetos_tarefas` | excluir no board → recarregar → a tarefa não aparece; no banco `excluido_em` preenchido; `.delete()` responde sucesso sem erro; o app novo também não mostra [AR3: CRIT-25; AC-22] |
| Área segue a trilha | `conta_da_frente()` | mover tarefa OF de Social media para Comercial → `area` de Marketing para Comercial [AR3: CRIT-26] |
| Conta da tarefa pela frente | gatilho `conta_da_frente()` | tarefa nova em LG → "outros projetos"; mudar de CD para OF → ARVEX; frente sem conta recusada [AR2: CRIT-17] |
| Exclusão lógica | `projetos_tarefas` + Realtime | DELETE do Projetos antigo vira `excluido_em`; o assinante recebe UPDATE filtrado pela RLS, nunca DELETE de outra conta [AR2: CRIT-20] |
| `/sede` na Vercel | rewrite + service worker | CRM na raiz segue funcionando; app instala no iPhone [R; spike] |
| Orçamento de peso | build | JS inicial ≤ 200 KB comprimido [NFR-4; CRIT-15] |

Onde rodam: no CI, porque a máquina do Vitor não roda Docker [R; CON-8; OQ-9].

### 6.3 Acceptance Tests (Given-When-Then)

```gherkin
Feature: Sistema ARVEX

  Scenario: Escolher a conta (AC-1)
    Given uma pessoa com acesso às contas ARVEX e Cindy
    When ela entra
    Then vê o seletor de contas e, ao escolher, só o conteúdo da conta escolhida

  Scenario: Sede abre com o essencial das 6 salas (AC-2)
    Given um diretor na conta ARVEX
    When a sede abre
    Then cada uma das 6 salas mostra, sem clicar: nome, estado (calor ou fria), quem está nela,
         quantos itens há em cada status e o item travado, se houver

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
    Given uma área cuja última atualização foi há N dias, ou que nunca teve atualização
    When a sede é exibida
    Then a saturação da sala é max(0,25; 1 − N/14)
    And a sala sem nenhum histórico fica no piso (25%) com "ninguém aqui ainda"

  Scenario: Conta nasce do molde (AC-8)
    Given o molde padrão de áreas
    When um diretor cria a conta de um cliente
    Then a conta nasce com as áreas do molde e cada uma pode ser ligada ou desligada

  Scenario: Migração da Cindy sem perda (AC-9)
    Given cada passo da migração para a conta Cindy
    When o roteiro de regressão roda antes e depois do passo:
         criar lead à mão, receber lead pelo webhook do Respondi, mover lead no pipeline,
         registrar venda e parcela, responder no atendimento, abrir cliente no CS e registrar um check
    Then os 7 fluxos dão o mesmo resultado, nenhuma linha das 20 tabelas fica sem conta,
         e nada da Cindy aparece na conta ARVEX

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

  Scenario: Um clique até o conteúdo (AC-15)
    Given a sede
    When o diretor toca em Conteúdo
    Then um clique abre o Painel do Sistema de Conteúdo, com a senha lembrada no aparelho após a primeira vez

  Scenario: Status sem digitação (AC-16)
    Given um funcionário de IA que concluiu uma tarefa
    When ele registra a conclusão pelo registrar-evento, com o token dele
    Then com a sede aberta o novo status aparece em até 10 s, e ao reabrir já na primeira tela

  Scenario: Recepção (AC-17)
    Given um diretor com 3 itens na fila do OK e a sala Oferta parada há 54 dias
    When ele abre a sede
    Then a recepção mostra a saudação com o nome dele e a frase de estado do modelo fixo, exatamente:
         "A casa está esperando 3 decisões suas. A sala Oferta está parada há 54 dias."
    And da fatia 1c em diante, os 3 itens da fila dele aparecem no balcão

  Scenario: Passagem travada (AC-18)
    Given a tarefa aberta OF-14 (Comercial) com bloqueado_por = OF-01 (Oferta, aberta)
    And nenhuma outra dependência entre áreas
    When a órbita é desenhada
    Then existe exatamente uma passagem, Oferta → Comercial, marcada como travada
    And ao concluir a OF-01 a passagem some

  Scenario: Órbita acessível no celular (AC-19)
    Given a sede num celular de 390px
    When a pessoa usa a órbita
    Then cada sala tem área de toque de pelo menos 44 px, a animação para com prefers-reduced-motion,
         e a mesma informação existe em lista acessível a leitor de tela

  Scenario: Carimbo automático auditável e portão do login de cliente (AC-20)
    Given a migração da conta Cindy entre o passo 1 e a fatia 4
    When um registro é gravado sem conta explícita
    Then o gatilho grava a conta, registra conta_origem automática e a linha entra no relatório diário
    And antes do login de cliente há zero linhas de conta automática, nos últimos 14 dias, que não sejam da Cindy,
        zero divergências entre a conta atual e a do expert atual (ou da mãe),
        e o carimbo fica restrito às tabelas que o index.html ainda grava

  Scenario: Sala vem da área, não da trilha (AC-21)
    Given tarefas da conta ARVEX nas trilhas Marketing e Social media e tarefas da frente MP
    When a sede monta as salas, as passagens e o esfriamento
    Then todas aparecem na sala Marketing
    And uma tarefa com trilha fora do mapa aparece no aviso "sem sala", nunca numa sala por suposição

  Scenario: Tarefa excluída não volta (AC-22)
    Given uma tarefa aberta no Projetos antigo
    When o diretor a exclui pelo board e a tela recarrega
    Then a tarefa não aparece no Projetos antigo nem na sede
    And no banco a linha continua com excluido_em preenchido

  Scenario: A conta acompanha o expert e a equipe da Cindy não vê a ARVEX (AC-23)
    Given um lead que chegou pelo Respondi sem expert (conta Cindy, automática) com um evento registrado
    When alguém edita o expert para "ARVEX" no CRM atual
    Then o lead e o evento passam para a conta ARVEX e a mudança aparece no relatório diário
    And um usuário da equipe da Cindy que não é membro da ARVEX deixa de ver esse lead pela tela e pela API
    And Vitor e Gabriel continuam vendo o lead
```

**NFRs testáveis:** NFR-1 pelo acesso cruzado gerado do catálogo, pelo AC-20 e pelo AC-23; NFR-2 pelos fluxos P0 em 390px e 1440px e AC-19; NFR-3 pela aprovação do Vitor no protótipo; NFR-4 pela medição em 4G após a 1a e pelo orçamento de peso fixado no spike; NFR-5 pelo ensaio com volta e pelo AC-9; NFR-6 pelos testes de status, passagens, recepção e ficha.

---

## 7. Risks & Mitigations

### 7.1 Achado pré-existente (fora desta spec, mais urgente que ela)

Quatro funções `security definer` do CRM atual (`registrar_evento_lead`, `mover_lead_para_cs`, `registrar_tentativa`, `atualizar_status_parcelas`) **podem ser chamadas pela chave pública, sem login, e gravam em leads, CS e parcelas** sem checar quem chama; seis funções `security definer` não têm `search_path` fixo [AR: CRIT-3, leitura do banco em 07/12]. Encaminhamento: story de segurança separada e imediata (revogar `EXECUTE` de `anon`/`public`, checar usuário logado, fixar `search_path`), com @data-engineer e o squad security; aprovação do Vitor.

**Resolvido em 07/12:** a correção foi **aplicada em produção** (commit 10a918a, story `seguranca-funcoes-anon`), com aprovação do Vitor. Risco externo EXT-1 fechado; o teste do catálogo (§6.2) segue como guarda para que nada volte a ficar exposto.

### 7.2 Riscos do sistema

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Dados de um cliente aparecerem para outro com cliente logado | Med | High | RLS por membros; acesso cruzado gerado do catálogo como portão da fatia 4 [R; AR: CRIT-4] |
| Registros sem conta somem para a Cindy no passo 4 | Med | High | gatilho de carimbo desde o passo 1, NOT NULL ao fim do passo 1, zero nulos como critério de saída de cada passo [AR: CRIT-1; AR2: CRIT-16] |
| Registro da ARVEX carimbado como Cindy e exposto à equipe dela | Med | High | `expert = 'ARVEX'` no CRM atual; conta que acompanha a edição do expert, com propagação às filhas; regra antecipada `pode_ver_conta` desde o passo 1 (linha `ARVEX` em `EXPERTS` só depois dela); relatório diário com mudanças e divergências; portão da fatia 4 com zero divergências na conta atual [AR2: CRIT-16; AR3: CRIT-24, CRIT-27] |
| Tarefa excluída voltar no Projetos antigo (regressão da exclusão lógica) | Med | Med | política restritiva `excluido_em IS NULL` no SELECT; teste de regressão na fatia 0 (AC-22) [AR3: CRIT-25] |
| Dashboards do CRM atual mudarem de número para a equipe da Cindy | High | Low | efeito desejado (DEC-9): deixam de contar a ARVEX; Vitor e Gabriel seguem vendo o total [AR3: CRIT-27] |
| Gabriel passa a ver frentes novas no Projetos antigo (união das regras) | High | Low | efeito desejado pelas DEC-4 e DEC-8; documentado; regras antigas saem no passo 4 [AR2: CRIT-17] |
| Volta de um passo nunca ensaiada | Med | High | projeto de ensaio (ou branch) + backup antes de cada passo [AR: CRIT-2] |
| Funções `security definer` virando atalho entre contas | Med | High | regra de checagem de conta + teste do catálogo [AR: CRIT-3, CRIT-4] |
| Credencial de script local com poder demais | Med | High | token por funcionário preso à conta, só para inserir eventos; nunca `service_role` local [AR: CRIT-6] |
| Edge Functions com `service_role` gravando na conta errada | Med | High | conta de mapeamento confiável, nunca do corpo [R] |
| Status virar digitação manual e morrer | High | High | eventos automáticos desde a 1b; "sem notícia" explícito [A; ASM-2] |
| `/sede` com PWA quebrar o CRM na raiz | Med | High | escopo do service worker em `/sede/`; rewrite sem catch-all; spike [R] |
| Máquina do Vitor sem RAM/disco para o app novo e o Docker | High | Med | build e prévias na Vercel/CI; testes no CI; liberar disco antes do spike [CON-8; CRIT-11] |
| Órbita cara e ilegível no celular | Med | Med | 6 salas fixas; AC-19; lista alternativa; tokens separados [C; CRIT-12] |
| Fatia grande demais travar a entrega | Med | Med | fatia 1 dividida em 1a/1b/1c [CRIT-11] |
| Login no iPhone instalado confundir | Med | Med | e-mail e senha dentro do app; onboarding [R; DEC-6] |
| Sede bonita e desatualizada sem o ritual da semana | High | High | ritual de segunda e sexta; sala que esfria [ASM-4; FR-7] |
| Papel global e por conta em conflito na transição | Med | Med | convivem até o passo 4 [R; A] |
| Primeira tela acima de 2 s em 4G | Low | Med | orçamento de peso fixado no spike e checado no build desde a 1a [NFR-4; CRIT-15; CRIT-23] |

---

## 8. Open Questions

| ID | Question | Blocking | Assigned To |
|---|---|---|---|
| OQ-1 | Captura automática do status: recomendação adotada em §3.2-C (eventos + `registrar-evento` com token); confirmar no plano | Sim (1b) | @architect |
| OQ-2 | Stack do front: recomendação adotada em §3.1; confirmar no spike | Sim (fatia 0) | @architect |
| OQ-3 | **Fechada [DEC-3]** | — | — |
| OQ-4 | **Respondida [A]** | — | — |
| OQ-5 | Nome do sistema | Não | @ux-design-expert |
| OQ-6 | Papel do Gabriel e de cada pessoa da equipe Cindy na conta Cindy. **Parcial [DEC-9]:** equipe da Cindy só na conta Cindy; faltam os papéis | Sim (fatia 2) | @pm + Vitor e Gabriel |
| OQ-7 | Quem de `profiles` vira membro da conta Cindy, com qual papel, e quais contas revogar. **Parcial [DEC-9]:** só a conta Cindy; falta a lista nominal | Sim (fatia 2) | @pm + @data-engineer |
| OQ-8 | Referências visuais do Vitor ajustam os tokens antes da fatia 1a? | Não | @ux-design-expert |
| OQ-9 | Onde roda o CI (GitHub Actions no repositório atual?) | Sim (passos 2 e 4; fatia 4) | @devops |
| OQ-10 | Molde de áreas por tipo de cliente: lista fechada ou livre? | Não | @pm |
| OQ-11 | Passagens ativas a partir de eventos de entrega entre áreas? | Não (1a só travadas) | @architect + @ux-design-expert |
| OQ-12 | **Fechada [DEC-8]:** o Gabriel é membro de "Vitor · outros projetos" | — | — |
| OQ-13 | Branching do Supabase disponível no plano, ou projeto `arvex-crm-ensaio`? | Sim (fatia 2) | @devops |
| OQ-14 | **Fechada [DEC-10]:** `expert = 'Dr. Alex'` e `'Outro'` → conta ARVEX, como histórico | — | — |

---

## 9. Implementation Checklist

- [x] Pré-requisito: story de segurança das 4 funções expostas (§7.1), fora desta spec — aplicada em produção em 07/12 (commit 10a918a)
- [ ] Pré-requisito: liberar disco na máquina do Vitor antes do spike [CRIT-11]
- [ ] Spike de 1 dia: Vite + PWA em `/sede` com deploy de prévia na Vercel, login único e instalação no iPhone; **fixar versões** ao fim [R; CRIT-14]
- [ ] Fatia 0: `contas`, `membros`, função de pertencimento, índices; 3 contas com membros (DEC-4, DEC-8); `conta_id`, `area`, gatilho `conta_da_frente()` (frente e trilha) e exclusão lógica com política restritiva em `projetos_*`, com o teste de regressão do AC-22; seletor mínimo; app vazio em `/sede` com orçamento de peso no build
- [ ] Fatia 1a: recepção (saudação e estado), órbita com passagens travadas, salas com o essencial, sala aberta, fichas C/A, esfriamento, clique para Conteúdo, alternativa acessível — lendo `projetos_*`
- [ ] Fatia 1b: `eventos_trabalho`, `funcionarios_ia_tokens`, `registrar-evento`, fontes (maestro, gerente, edição, radar, hook de commit), Realtime ≤ 10 s
- [ ] Fatia 1c: semana (abrir/fechar, teto de 5) e fila do OK no balcão com aprovação em lote
- [x] Antes do passo 1: OQ-14 respondida [DEC-10]. A linha `ARVEX` em `EXPERTS` entra **no deploy do passo 1, depois** da regra antecipada [AR3: CRIT-27]
- [ ] Fatia 2: ensaio pronto (OQ-13) → passos 1 a 4 com backup, critério de saída e volta; gatilhos de carimbo (INSERT e edição do expert) e de propagação, regra antecipada `pode_ver_conta`, relatório diário com mudanças e divergências; regra DEC-2; funções `security definer` com checagem; seletor completo
- [ ] Fatia 3: sala Clientes
- [ ] Fatia 4: acesso cruzado gerado do catálogo passando no CI + portão do carimbo (AC-20) → chaves dos diretores (incluindo tokens) → login de cliente
- [ ] Fatia 5: funcionários instalados no cliente
- [ ] Testes para FR-1 a FR-18 e AC-1 a AC-23 conforme §6
- [ ] Documentação: onboarding do login no iPhone; guia de tokens visuais; guia de tokens de funcionário

---

## Metadata

- **Generated by:** @pm (Morgan) via spec-write-spec; revisões 5b (rodadas 1, 2 e 3) com @architect (Aria)
- **Inputs:** requirements.json, complexity.json, assessment.md, research.json, research.md, conceitos/README.md, critique.json, critique-2.json, critique-3.json, architect-resolutions.md (rodadas 1, 2 e 3), decisões do Vitor em 07/12 (DEC-1 a DEC-10)
- **Iteration:** 4
- **Validação:** 18/18 FR referenciados; 23/23 AC em Given/When/Then; 6/6 NFR com teste; 8/8 CON refletidos; 28/28 CRIT tratados (change log); perguntas sem resposta em §8 e no requirements.json.
- **Próxima fase:** quarta crítica (@qa), só sobre CRIT-24 a CRIT-28

---

## Change log

### v1 → v2 (07/12/2026, após a crítica BLOCKED 3,4)

| CRIT | Sev. | Como foi tratado | Onde |
|---|---|---|---|
| CRIT-1 | HIGH | Invariante "toda linha tem conta": DEFAULT = conta Cindy no passo 1, NOT NULL ao fim do passo 1, zero nulos como critério de saída de cada passo; volta de cada passo | §3.2-E, §7.2; AR |
| CRIT-2 | MED | Ensaio em `arvex-crm-ensaio` (ou branch, OQ-13) restaurado por `pg_dump` (banco de 32 MB); backup antes de cada passo | §3.2-E; AR |
| CRIT-3 | MED | Inventário das 15 funções `security definer`; 4 expostas sem checagem viraram achado pré-existente com story própria; regra de checagem para a fatia 2 | §7.1, §3.2-E; AR |
| CRIT-4 | MED | Teste de acesso cruzado gerado do catálogo (tabelas, views, funções, Realtime, Storage) com lista de exceções versionada | §6.2; AR |
| CRIT-5 | MED | Realtime `postgres_changes`, sem Broadcast/Presence; releitura no foco e a cada 60 s; ≤ 10 s no AC-16 | §3.2-C, AC-16; AR |
| CRIT-6 | MED | `registrar-evento` com token por funcionário preso à conta; nunca `service_role` local | §3.2-C; AR |
| CRIT-7 | MED | FR-15/AC-15 viraram "um clique, senha lembrada no aparelho" | §2.1, §3.2-B, AC-15 |
| CRIT-8 | MED | Três contas e `conta_id` em `projetos_*` na fatia 0, com seletor mínimo e tela de conta sem sede; OQ-12 sobre o Gabriel e o Viziom | §3.2-A; AR |
| CRIT-9 | MED | FR-17 (recepção) e FR-18 (órbita e passagens) com AC-17 e AC-18 e testes | §2.1, §3.2-B, §6 |
| CRIT-10 | MED | AC-2 com o essencial listado; AC-7 com fórmula; AC-9 com roteiro de 7 fluxos | §6.3 |
| CRIT-11 | MED | Fatia 1 dividida em 1a/1b/1c; build e prévias na Vercel/CI; liberar disco antes do spike; CON-8 | §2, §3, §9 |
| CRIT-12 | MED | AC-19: toque ≥ 44 px, `prefers-reduced-motion`, lista acessível | §3.2-B, §6.3 |
| CRIT-13 | LOW | OQ-7 a OQ-13 registradas no requirements.json e ordenadas | §8 |
| CRIT-14 | LOW | Versões fixadas ao fim do spike (item do checklist) | §4.1, §9 |
| CRIT-15 | LOW | Orçamento de 200 KB de JS inicial checado no build desde a 1a | NFR-4, §6.2 |

### v2 → v3 (07/12/2026, após a crítica NEEDS_REVISION 3,8)

| CRIT | Sev. | Como foi tratado | Onde |
|---|---|---|---|
| CRIT-16 | MED | DEFAULT trocado por gatilho `carimbar_conta()` que registra `conta_por_default`; ARVEX grava no CRM atual com `expert = 'ARVEX'`; relatório diário; passo 3 com 7 dias de zero carimbos nas tabelas só de Edge Function/n8n; portão da fatia 4 com zero carimbos não-Cindy em 14 dias, carimbo restrito e revisão das linhas antigas; AC-20 | §3.2-E, §3.2-G, §6, §7.2; AR2 |
| CRIT-17 | MED | Gatilho `conta_da_frente()` em `projetos_tarefas`; frente sem conta recusada; regras novas permissivas somando às antigas (união documentada; efeito sobre o Gabriel desejado pelas DEC-4/DEC-8) até o passo 4 | §3.2-A, §6.2, §7.2; AR2 |
| CRIT-18 | MED | Coluna `area` separada da `trilha`, com as 6 salas do FR-2; Marketing e Social media → Marketing; MP → Marketing; trilha fora do mapa → "sem sala"; AC-21 | §3.2-A, §3.2-B, §4.2, §6; AR2 |
| CRIT-19 | LOW | DEC-7 revista (fatia 0 com 3 contas) com DEC-8 e DEC-9 do Vitor; OQ-12 fechada | §3.2-A, §8; requirements.json |
| CRIT-20 | LOW | Exclusão lógica (`excluido_em`) nas tabelas publicadas; gatilho `BEFORE DELETE` no Projetos antigo; confirmar no spike | §3.2-A, §3.2-C, §6.2; AR2 |
| CRIT-21 | LOW | Commit atribuído por trailer `Funcionario:` > responsável da tarefa > nenhum evento; token do funcionário atribuído | §3.2-C, §5.2, §6.1; AR2 |
| CRIT-22 | LOW | Frase da recepção por modelo fixo de 4 regras, sem IA, com texto exato no AC-17; sala sem histórico no piso com "ninguém aqui ainda" (AC-7) | §3.2-B, §6 |
| CRIT-23 | LOW | 200 KB virou meta a validar no spike (sem fonte externa); critério principal segue 2 s em 4G; CON-8 no requirements.json | NFR-4, §2.3 |

Também na v3: DEC-8 e DEC-9 registradas; OQ-6 e OQ-7 parcialmente respondidas; **OQ-14 nova** (destino dos registros "Dr. Alex" e "Outro"), que trava o passo 1 da fatia 2.

### v3 → v4 (07/12/2026, após a crítica NEEDS_REVISION 3,8)

| CRIT | Sev. | Como foi tratado | Onde |
|---|---|---|---|
| CRIT-24 | MED | `conta_origem` (`expert`, `mae`, `padrao`, `explicita`) no lugar do booleano; `carimbar_conta()` também no UPDATE do expert, recalculando a conta enquanto for automática; expert normalizado (`lower(trim())`); `propagar_conta()` leva a conta às filhas `mae`; `conta_mudancas`; relatório com mudanças e divergências; portão da fatia 4 com zero divergências sobre a conta **atual**; AC-23 | §3.2-E, §3.2-G, §5, §6, §7.2; AR3 |
| CRIT-25 | MED | Política `AS RESTRICTIVE FOR SELECT … excluido_em IS NULL` em `projetos_tarefas` (e nas tabelas novas): o `select('*')` antigo não traz excluídas, sem mexer no `index.html`; gatilho de exclusão `security definer` só sobre `excluido_em`; exclusão chega à sede na releitura; teste de regressão e AC-22 | §3.2-A, §3.2-C, §6, §7.2, §9; AR3 |
| CRIT-26 | LOW | `conta_da_frente()` dispara em `UPDATE OF frente, trilha` e recalcula a `area` | §3.2-A, §6.2; AR3 |
| CRIT-27 | LOW | Regra antecipada no passo 1: `pode_ver_conta` restritiva no SELECT das 20 tabelas esconde a conta ARVEX de quem não é membro dela; a linha `ARVEX` em `EXPERTS` entra no mesmo deploy, depois da regra (corrige a ordem da v3); sem depender de aceite de risco; AC-23 | §3.2-E, §6, §7.2, §9; AR3 |
| CRIT-28 | LOW | Regra 2 da recepção considera só salas com histórico; sala sem histórico só aparece fria na órbita | §3.2-B |

Também na v4: AC-22 e AC-23 novos no requirements.json; arestas EC-7 e EC-8; **DEC-10** do Vitor ("Dr. Alex" e "Outro" → conta ARVEX, como histórico) fecha a OQ-14 e entra na derivação do `carimbar_conta()` e no passo 1 da fatia 2; risco externo EXT-1 (funções expostas) **resolvido**: correção aplicada em produção em 07/12 (commit 10a918a).
