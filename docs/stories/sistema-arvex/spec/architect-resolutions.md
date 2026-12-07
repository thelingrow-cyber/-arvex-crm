# Sistema ARVEX — resoluções do @architect para a crítica v1

> Fase 5b do Spec Pipeline · @architect (Aria) · 07/12/2026
> Entrada: `critique.json` (BLOCKED 3,4; commit 39be6f9). Resolve CRIT-1, 2, 3, 4, 5, 6 e 8.
> Banco consultado **só em leitura** (`SET SESSION READ ONLY`). Nenhuma escrita, migration ou deploy.

---

## CRIT-1 (HIGH) · Nenhum registro fica sem conta durante a migração

**Invariante:** a partir do fim do passo 1, toda linha das 20 tabelas tem `conta_id`, e nenhuma inserção nova nasce sem ele.

| Passo | O que muda | Como a conta é carimbada | Critério de saída |
|---|---|---|---|
| 1 | `conta_id uuid` nas 20 tabelas com **DEFAULT = id da conta Cindy** (constante); preenchimento das linhas antigas pela DEC-2; `NOT NULL` aplicado ao fim (via `CHECK … NOT VALID` → `VALIDATE` → `SET NOT NULL`, sem travar a tabela) | o DEFAULT carimba tudo o que o `index.html` congelado, as Edge Functions e o n8n gravam, sem mudar nenhum deles | zero linhas com `conta_id` nulo nas 20 tabelas + roteiro de regressão (AC-9) passando |
| 2 | regras novas (`conta_id in (select minhas_contas())`) convivendo com as antigas | igual ao passo 1 | zero nulos + regressão + teste de acesso cruzado só nas tabelas novas |
| 3 | Edge Functions e n8n passam a gravar `conta_id` explícito, vindo de mapeamento confiável (ex.: instância do WhatsApp → conta), nunca do corpo da requisição | explícito; o DEFAULT continua como rede de segurança | zero nulos + regressão + log de 48 h sem gravação caindo no DEFAULT por engano em fluxo que não é da Cindy |
| 4 | retirada das regras antigas (`is_admin`, `is_cs_or_admin`, `pode_frente` …) | explícito + DEFAULT | zero nulos + regressão + teste de acesso cruzado completo (CRIT-4) |

- **Por que DEFAULT constante e não gatilho:** funciona para qualquer gravador (inclusive `service_role`, que ignora RLS), não depende de `auth.uid()` (Edge Functions não têm usuário) e não exige mexer no `index.html` congelado. Todo gravador legado hoje é da operação Cindy [assessment: tudo o que separa a Cindy é a coluna `expert`; DEC-2].
- **Quando o DEFAULT sai:** só quando o `index.html` deixar de gravar (migração sala por sala, fora desta spec). Até lá, o app novo sempre envia `conta_id` explícito, e a regra `WITH CHECK` recusa conta da qual a pessoa não é membro.
- **Volta de cada passo:** passo 1 = `DROP COLUMN conta_id` (as tabelas voltam ao estado anterior); passos 2 e 4 = recriar/derrubar políticas a partir dos arquivos versionados; passo 3 = reimplantar a versão anterior das Edge Functions e fluxos n8n (exportados antes).

## CRIT-2 · Onde ensaiar cada passo e a volta, sem Docker local

- **O banco tem 32 MB** (consulta de hoje). Cópia completa por `pg_dump` é rápida e cabe em qualquer lugar.
- **Ambiente de ensaio:** um segundo projeto Supabase, `arvex-crm-ensaio`, restaurado a partir do `pg_dump` da produção. Cada passo é aplicado lá, a volta é executada lá, e só então o passo vai para produção.
  - Se o plano da conta Supabase permitir **branching**, ele substitui o projeto de ensaio. Não verifiquei o plano (fora do alcance de leitura do banco) → **@devops confirma** antes da fatia 0.
  - Dados de clientes reais vão para o ensaio: acesso só para os diretores, sem chave pública em nenhum front.
- **Backup antes de cada passo em produção:** `pg_dump` completo guardado fora do repositório (`%LOCALAPPDATA%\ARVEX\backups\` ou artefato privado do CI), com nome `aaaa-mm-dd-passo-N.dump`. Sem backup conferido, o passo não começa.

## CRIT-3 · Funções `security definer` existentes (inventário de hoje)

15 funções `security definer` no schema `public`. **Achado pré-existente, fora do escopo da migração e mais urgente que ela:**

| Função | Grava em | Executável por `anon` | Checa quem chama | `search_path` fixo |
|---|---|---|---|---|
| `registrar_evento_lead(tel, nome, texto, autor, por)` | `leads` | **sim** | **não** | não |
| `mover_lead_para_cs(lead_id)` | `clientes_cs` | **sim** | não (só valida dados) | não |
| `registrar_tentativa(check_id, resultado, obs, por)` | `clientes_cs`, `cs_checks` | **sim** | não (só valida dados) | não |
| `atualizar_status_parcelas()` | `parcelas` | **sim** | **não** | não |
| `is_admin()`, `is_cs_or_admin()` | — | sim | — | **não** |
| `cdb_contar(...)` | `cdb_uso` | não | — | sim |
| `is_financeiro_user`, `pode_frente`, `tem_projetos`, `rls_auto_enable` | — | sim | — | sim |
| `leads_log_changes`, `leads_set_owner`, `log_status_change`, `meetings_marcar_ganhou_ao_vender` | via gatilho | (funções de gatilho: não são chamáveis por RPC) | — | sim |

⚠️ **Hoje, quem tem a chave pública do CRM (ela está no `index.html`) pode chamar as 4 primeiras pela API e gravar em leads, CS e parcelas sem login.** Recomendação: story de segurança separada e imediata (não esperar a fatia 2): `REVOKE EXECUTE … FROM anon, public` nas 4, checagem de usuário logado dentro delas e `SET search_path = ''` nas 6 sem caminho fixo. Responsável: @data-engineer, com o squad security; quem aprova é o Vitor.

**Regra para a fatia 2 em diante:** toda função `security definer` exposta pela API checa a conta do membro (`conta_id in (select minhas_contas())`) ou tem `EXECUTE` revogado de `anon` e `authenticated`. O teste da CRIT-4 falha se alguma escapar.

## CRIT-4 · Teste de acesso cruzado gerado a partir do catálogo

O teste não usa uma lista escrita à mão: ele **pergunta ao Postgres** o que a API expõe e falha se algo ficar sem regra.

1. **Tabelas** de `public` (`pg_class`): RLS ligada, e ao menos uma política que referencia `minhas_contas()`/`conta_id`. Exceções só por uma lista de permissões versionada (`tests/acesso-cruzado/excecoes.sql`) com o motivo de cada uma.
2. **Views**: `security_invoker = true` em toda view (`pg_class.reloptions`).
3. **Funções** com `EXECUTE` para `anon` ou `authenticated` (`has_function_privilege`): se `prosecdef`, precisam estar na lista de funções que checam conta.
4. **Realtime**: toda tabela na publicação `supabase_realtime` precisa passar no item 1 (hoje: `agente_sdr_historico`).
5. **Storage**: todo bucket precisa de política (hoje: nenhum bucket).
6. **Comportamento**: para cada tabela exposta, dois usuários de teste (conta A e conta B) via pgTAP com `set local role authenticated` + `request.jwt.claims`: A lê 0 linhas de B, A não insere/atualiza/apaga em B. Mais um teste pela API com a chave pública.

Roda em CI (GitHub Actions com `supabase start`, onde há Docker) contra as migrations; é o portão da fatia 4 e roda também ao fim dos passos 2 e 4 da migração. Onde fica o CI: OQ-9 (@devops).

## CRIT-5 · Como a sede se atualiza

- **Mecanismo:** Realtime `postgres_changes` em `eventos_trabalho`, `fila_ok` e `projetos_tarefas` (a RLS da tabela vale para cada assinante). **Sem Broadcast e sem Presence** (DEC-5), então não há política em `realtime.messages` a criar.
- **Rede de segurança:** ao voltar o foco para a aba ou o app, a sede refaz a leitura; com a sede aberta e sem eventos, relê a cada 60 s.
- **Prazo (vai para o AC-16):** com a sede aberta, o novo status aparece em até **10 s**; ao reabrir, na primeira tela.
- **Teste:** o item 4 da CRIT-4 + assinante da conta A não recebe evento da conta B.

## CRIT-6 · Credencial do `registrar`

- `registrar` é uma **Edge Function** (`registrar-evento`). Quem chama manda um **token de funcionário** no cabeçalho.
- Tabela `funcionarios_ia_tokens`: hash SHA-256 do token, `funcionario_id`, `conta_id`, `ativo`, `criado_em`, `ultimo_uso`. O token em claro só existe uma vez, ao ser gerado.
- A função descobre **funcionário e conta pelo token**, nunca pelo corpo; a única ação permitida é inserir em `eventos_trabalho` (e, na fatia 1c, em `fila_ok`) daquela conta. Limite de chamadas por token.
- Nas máquinas, o token fica fora do repositório (`%LOCALAPPDATA%\ARVEX\tokens\`, mesmo padrão do `meta.json` do radar). **Nunca `service_role` em script local.**
- Geração e revogação: na fatia 1b, por comando do @devops; a partir da fatia 4, pelas chaves dos diretores.
- O hook de commit usa o token do funcionário dono do repositório e lê o código da tarefa na mensagem (`[OF-13]`).

## CRIT-8 · Um momento só para as contas e o `conta_id` em `projetos_*`

**Decisão: tudo na fatia 0.**
- Fatia 0 cria **três contas**: ARVEX, Cindy (só o registro; a migração das 20 tabelas continua na fatia 2) e "Vitor · outros projetos".
- `projetos_frentes` e `projetos_tarefas` ganham `conta_id` **na fatia 0** (são 2 tabelas pequenas, usadas só por Vitor e Gabriel): OF e MP → ARVEX (DEC-3); CD → Cindy; LG, VZ e PS → outros projetos.
- **Seletor mínimo** já na fatia 0 (lista simples de contas). A conta sem sede ("outros projetos" e, até a fatia 2, Cindy) mostra uma tela simples com as frentes e tarefas dela, sem salas.
- Com isso a sede da fatia 1 lê só as tarefas da conta ARVEX, sem filtro especial.
- ⚠️ **Decisão do Vitor necessária:** hoje o Gabriel enxerga as frentes CD e VZ no Projetos (escopo de 04/08). Com o Viziom em "outros projetos", o Gabriel só continua vendo o Viziom se for membro dessa conta.

## Achados de hoje (leitura do banco)

- Tamanho do banco: 32 MB.
- Realtime: `agente_sdr_historico` já está publicado → precisa de regra por conta na fatia 2 (está entre as 20 tabelas).
- Storage: nenhum bucket.
- 12 gatilhos em `leads`, `vendas`, `parcelas`, `clientes_cs`, `agente_sdr` e `projetos_tarefas`: no passo 1, conferir no ensaio se algum insere em outra tabela sem `conta_id` (o DEFAULT cobre, mas o roteiro de regressão confirma).

---

# Rodada 2 — resoluções para a crítica v2

> Fase 5b, rodada 2 · @architect (Aria) · 07/12/2026
> Entrada: `critique-2.json` (NEEDS_REVISION 3,8; commit 6e08e5a). Resolve CRIT-16, 17, 20 e 21; dá a base de dados da CRIT-18.
> Decisões novas do Vitor usadas aqui: DEC-8 (Gabriel membro de "outros projetos"), DEC-9 (equipe da Cindy só na conta Cindy), DEC-7 revista (fatia 0 com 3 contas).
> Fato novo: a semana de 07/12 foi gravada no módulo Projetos — a frente OF chama-se "ARVEX" e as trilhas dela já são as 6 áreas (Oferta, Comercial, Marketing, Social media, Entrega e clientes, Organização).

## CRIT-16 · O carimbo automático registra a origem e não esconde dado que não é da Cindy

**Troca do DEFAULT por um gatilho de carimbo** (substitui a linha "DEFAULT = conta Cindy" da rodada 1):
- Cada uma das 20 tabelas ganha `conta_id uuid` **sem DEFAULT** e `conta_por_default boolean not null default false`.
- Gatilho `BEFORE INSERT` `carimbar_conta()`: se `NEW.conta_id` vier nulo, deriva a conta e marca `NEW.conta_por_default = true`. A derivação, nesta ordem:
  1. coluna `expert` da própria linha (nas tabelas que a têm): `'ARVEX'` → conta ARVEX; qualquer outro valor ou vazio → conta Cindy (DEC-2; "Dr. Alex"/"Outro" dependem da OQ-14);
  2. tabelas sem `expert`: conta da linha-mãe (ex.: parcela → venda; histórico → lead), quando houver;
  3. sem nada disso: conta Cindy.
- `NOT NULL` continua sendo checado **depois** do gatilho, então o invariante "toda linha tem conta" da rodada 1 se mantém.
- Por que gatilho e não DEFAULT: o DEFAULT não registra que foi usado. O gatilho funciona igual para qualquer gravador (inclusive `service_role`, que ignora RLS, porque gatilho não depende de RLS) e **não usa `auth.uid()`**, que era a objeção da rodada 1.

**Onde o comercial da ARVEX grava até ter sala própria:**
- No CRM atual, com `expert = 'ARVEX'`. Hoje a lista de experts é uma constante no `index.html` (`EXPERTS`, linha ~1777): entra **uma linha** (`{ id: 'ARVEX', … ativo: true }`). É a única exceção ao congelamento do `index.html`, de risco baixo, e precisa estar no ar **antes** do passo 1.
- O formulário do futuro site da ARVEX (OF-04) e qualquer fluxo novo gravam `conta_id` **explícito** pela Edge Function, a partir de mapeamento confiável (formulário → conta ARVEX), nunca pelo carimbo.

**Métrica no lugar das "48 h sem fluxo não-Cindy":**
- **Relatório diário** (consulta fixa): por tabela, linhas com `conta_por_default = true` criadas nas últimas 24 h, com `expert`, origem e hora.
- **Critério de saída do passo 3:** depois do deploy do passo 3, **7 dias corridos com zero linhas carimbadas por padrão nas tabelas cujo gravador é só Edge Function ou n8n** (lista fechada no ensaio). Nas tabelas que o `index.html` grava, toda linha carimbada por padrão aparece no relatório e é conferida.
- **Portão da fatia 4 (login de cliente):** (a) zero linhas carimbadas por padrão nos últimos 14 dias cuja conta derivada não seja a Cindy e (b) o gatilho fica **restrito** às tabelas que o `index.html` ainda grava; nas demais, `conta_id` nulo passa a ser **recusado** (`RAISE EXCEPTION`). (c) Toda linha antiga com `conta_por_default = true` revisada uma vez: as que forem da ARVEX trocam de conta antes do login.

**Volta:** passo 1 = remover gatilho e as duas colunas. A troca DEFAULT → gatilho não muda as voltas dos passos 2 a 4.

## CRIT-17 · `conta_id` em `projetos_*` (fatia 0)

- `projetos_frentes.conta_id` preenchido na migração da fatia 0, frente a frente: **OF e MP → ARVEX; CD → Cindy; LG, VZ e PS → "Vitor · outros projetos"** (DEC-3). Frente nova sem conta é **recusada** (são raras e criadas por diretor).
- `projetos_tarefas.conta_id` preenchido pelo gatilho `BEFORE INSERT OR UPDATE OF frente` `conta_da_frente()`: `NEW.conta_id := (select conta_id from projetos_frentes where key = NEW.frente)`. Vale para o Projetos antigo, os scripts e o app novo, sem mudar nenhum deles. Mudar a tarefa de frente move a conta junto.
- **Convivência das regras:** as políticas novas (`conta_id in (select minhas_contas())`) entram **permissivas**, ao lado das atuais (`tem_projetos()` + `pode_frente()`). No Postgres, políticas permissivas somam (OU): cada pessoa passa a ver a união das duas regras.
  - Efeito real hoje: o Gabriel, membro de ARVEX e de "outros projetos" (DEC-4, DEC-8), passa a ver OF, MP, LG, VZ e PS além do escopo atual `{CD, VZ}`. Isso **é o desejado** pelas decisões; o CD segue visível pelo escopo antigo até a OQ-6 definir o papel dele na conta Cindy.
  - O `projetos_escopo` em `profiles` continua valendo para a tela antiga até o passo 4 da fatia 2, quando as regras antigas de `projetos_*` saem junto com as outras.
- Teste: tarefa nova criada pelo `index.html` na frente LG recebe a conta "outros projetos"; mudar de frente CD → OF troca a conta para ARVEX.

## CRIT-20 · Realtime e exclusões

- No Realtime `postgres_changes`, um DELETE não passa pela RLS do assinante e chega só com a chave primária [research; confirmar na documentação no spike].
- Decisão: **exclusão lógica** nas tabelas publicadas (`projetos_tarefas`, `eventos_trabalho`, `fila_ok`): coluna `excluido_em timestamptz`. As consultas e a sede ignoram linhas com `excluido_em` preenchido.
- O Projetos antigo apaga tarefas com `.delete()` (`index.html`, ~linha 5468). Para não mexer nele: gatilho `BEFORE DELETE` em `projetos_tarefas` que faz `UPDATE … SET excluido_em = now()` e cancela o DELETE (`RETURN NULL`). O Realtime emite um UPDATE, que passa pela RLS.
- Limpeza física, se um dia for necessária, só por rotina de manutenção, fora do horário de uso; o que vaza nesse caso é só o id (uuid).
- Item do spike: confirmar o comportamento de DELETE e de `REPLICA IDENTITY` na documentação atual do Supabase.

## CRIT-21 · Atribuição do commit ao funcionário certo

O hook de commit não usa mais um token único. Ordem de atribuição:
1. **Trailer** na mensagem: `Funcionario: <slug>` (ex.: `Funcionario: editor-video`). As sessões e scripts dos funcionários passam a escrever esse trailer.
2. Sem trailer: código da tarefa na mensagem (`[OF-13]`) → `responsavel` da tarefa em `projetos_tarefas`, se for um funcionário de IA.
3. Sem nenhum dos dois: **nenhum evento** é registrado (só um log local). Não atribuir a ninguém por suposição (NFR-6).

O hook usa o **token do funcionário atribuído**, lido de `%LOCALAPPDATA%\ARVEX\tokens\<slug>` (modelo da CRIT-6 mantido: um token por funcionário, preso à conta). Funcionário sem token na máquina → nenhum evento, com log local.

## Base de dados da CRIT-18 · coluna `area` separada da trilha

- As salas da sede são as 6 do FR-2: **Oferta, Comercial, Marketing (inclui social media), Entrega e clientes, Financeiro, Organização**. As trilhas gravadas em 07/12 na frente OF são outras 6 (Oferta, Comercial, Marketing, Social media, Entrega e clientes, Organização): não coincidem, por isso área ≠ trilha.
- `projetos_tarefas` ganha `area text` com `CHECK (area in ('Oferta','Comercial','Marketing','Entrega e clientes','Financeiro','Organização'))`, nula fora da conta ARVEX.
- Preenchimento na fatia 0 (tabela de mapeamento versionada, não regra solta):
  - frente OF: trilha Oferta → Oferta; Comercial → Comercial; **Marketing e Social media → Marketing**; Entrega e clientes → Entrega e clientes; Organização → Organização;
  - frente MP (qualquer trilha) → **Marketing** (DEC-3);
  - demais frentes → nula.
- Tarefa nova da ARVEX: o gatilho `conta_da_frente()` aplica o mesmo mapeamento; trilha fora do mapa deixa `area` nula e a tarefa aparece num aviso "sem sala" na sede (nunca numa sala por suposição).
- A sede, as passagens e o esfriamento usam `area`; a `trilha` continua sendo a ordem de execução dentro da frente.
- "Financeiro" não tem trilha hoje: a sala existe e aparece fria ("ninguém aqui ainda") até ter tarefa.

---

# Rodada 3 — resoluções para a crítica v3

> Fase 5b, rodada 3 · @architect (Aria) · 07/12/2026
> Entrada: `critique-3.json` (NEEDS_REVISION 3,8; commit 1028655). Resolve CRIT-24, CRIT-25 e CRIT-27; dá a base técnica da CRIT-26.
> Conferido no código do CRM atual (`docs/crm/index.html`): o lead é editado por `updateLeadField(id, fields)` (~linha 2060, `update(fields)` genérico, que pode trocar `expert`); a venda por `salvarEditVenda()` (~linha 4932, `expert` em texto livre com `.trim()`); o Projetos lê `projetos_tarefas` com `select('*')` sem filtro em `loadProjetos()` (~linha 5097) e exclui com `.delete().eq('id', id)` em `excluirTarefa()` (~linha 5467), sem conferir quantas linhas saíram.

## CRIT-24 · A conta acompanha a edição do expert enquanto for automática

**Origem da conta passa a ter três valores** (substitui o booleano `conta_por_default` da rodada 2, com o mesmo papel no relatório e no portão):
- coluna `conta_origem text not null` com `CHECK (conta_origem in ('expert','mae','padrao','explicita'))`:
  - `expert` = derivada do campo `expert` da própria linha;
  - `mae` = herdada da linha-mãe (parcela → venda; histórico → lead…);
  - `padrao` = nenhum dos dois, caiu na conta Cindy;
  - `explicita` = gravada com `conta_id` pelo gravador (Edge Function/n8n do passo 3, app novo, migração).
- "Carimbada por padrão" no relatório e no portão (rodada 2) passa a significar `conta_origem in ('expert','mae','padrao')`, isto é, **qualquer conta automática**.

**Normalização do expert** (a venda tem texto livre): `lower(trim(expert))`; `'arvex'` → conta ARVEX; `'dr. alex'` e `'outro'` → conta ARVEX, como histórico (DEC-10, Vitor 07/12, fecha a OQ-14); vazio, nulo ou qualquer outro valor → conta Cindy (DEC-2). A mesma função `conta_do_expert(text)` serve ao INSERT, ao UPDATE e ao relatório.

**Gatilhos:**
1. `carimbar_conta()` (rodada 2) passa a ser `BEFORE INSERT OR UPDATE OF expert`:
   - INSERT: igual à rodada 2, gravando `conta_origem`.
   - UPDATE com `NEW.expert IS DISTINCT FROM OLD.expert` e `OLD.conta_origem in ('expert','padrao')`: recalcula `NEW.conta_id := conta_do_expert(NEW.expert)` e `NEW.conta_origem := 'expert'`.
   - UPDATE com `conta_origem = 'explicita'`: **não muda a conta**; a linha entra no relatório como **divergência** se `conta_do_expert(NEW.expert) <> NEW.conta_id`.
2. `propagar_conta()` `AFTER UPDATE OF conta_id` nas tabelas-mãe com `expert` (leads, vendas, clientes_cs, agente_sdr — as 4 com a coluna, achado da fase 2): atualiza as linhas-filhas com `conta_origem = 'mae'` e chave estrangeira para a linha alterada. Filhas `explicita` não mudam (viram divergência no relatório se diferirem da mãe). Lista exata de pares mãe → filha fechada no ensaio, a partir das chaves estrangeiras do catálogo.
- Os gatilhos são `security definer` com `search_path` fixo **só** para a propagação (a filha pode estar fora do que a RLS do editor enxerga); não aceitam conta vinda de parâmetro, só derivam de `expert` e das chaves estrangeiras.

**Relatório diário** (rodada 2) ganha duas consultas:
- **divergência**: linhas em que `conta_id <> conta_do_expert(expert)` (mãe) ou `conta_id <> conta da mãe` (filha);
- **mudança de conta** nas últimas 24 h, por tabela, com expert antes e depois (tabela de auditoria `conta_mudancas`, gravada pelo gatilho).

**Portão da fatia 4** (soma ao da rodada 2): **zero divergências** e, nas linhas de conta automática, `conta_id = conta_do_expert(expert)` para toda linha-mãe e `conta_id = conta da mãe` para toda filha — conferido sobre a conta **atual**, não sobre a da criação (era o furo apontado).

**Volta:** passo 1 = remover os dois gatilhos, `conta_origem`, `conta_mudancas`; nada mais muda nas voltas.

**Teste:** lead criado pelo webhook do Respondi sem expert → Cindy (`padrao`); editado no CRM para `ARVEX` → conta ARVEX, `conta_origem = 'expert'`, eventos e parcelas-filhas (`mae`) acompanham; venda com expert `" arvex "` → ARVEX; linha `explicita` com expert editado → conta mantida e divergência no relatório.

## CRIT-25 · Tarefa excluída não volta no Projetos antigo

**Decisão: esconder as excluídas na leitura, pelo banco, sem mexer no `index.html`.**
- Política `AS RESTRICTIVE FOR SELECT TO authenticated USING (excluido_em IS NULL)` em `projetos_tarefas` (e, por coerência, em `eventos_trabalho` e `fila_ok`). Restritiva soma com E: nenhuma regra atual se amplia; o `select('*')` do Projetos antigo e do app novo passa a não trazer excluídas.
- O gatilho `BEFORE DELETE` (rodada 2) faz o `UPDATE … SET excluido_em = now()` e cancela o DELETE (`RETURN NULL`). Para o UPDATE interno não depender das políticas de UPDATE nem da visibilidade da linha nova, a função do gatilho é `security definer`, com `search_path` fixo, e só altera `excluido_em` da própria linha: o gatilho só dispara para linhas que **já passaram** pela política de DELETE de quem pediu, então não abre permissão nova.
- O `.delete()` do Projetos antigo continua sem erro (o PostgREST responde sucesso com 0 linhas removidas; `excluirTarefa()` não confere a contagem) e a recarga logo depois já não traz a tarefa.
- Realtime: como o assinante não enxerga a linha marcada, ele **não recebe** o UPDATE de exclusão; a sede tira a tarefa na releitura (foco ou a cada 60 s, rodada 1). Fica dentro do AC-16 porque o AC-16 trata de status novo, não de exclusão; registrado na spec.
- Limpeza física continua só por rotina de manutenção (rodada 2).
- **Teste de regressão (fatia 0):** excluir uma tarefa no Projetos antigo → recarregar → ela não aparece; no banco a linha existe com `excluido_em` preenchido; o app novo também não a mostra. Confirmar no ensaio o comportamento do `RETURN NULL` com o PostgREST (contagem 0, sem erro).
- Alternativa descartada: exceção no `index.html` (`.is('excluido_em', null)` nas leituras) — quebra o congelamento em mais de um ponto e esquece leitores futuros.

## CRIT-26 · O gatilho da tarefa também reage à trilha

`conta_da_frente()` passa a `BEFORE INSERT OR UPDATE OF frente, trilha`: a conta continua vindo da frente e a `area` é recalculada pelo mapeamento versionado sempre que a frente **ou** a trilha mudar. Teste: mover uma tarefa OF da trilha Social media para Comercial → `area` vai de Marketing para Comercial.

## CRIT-27 · Regra antecipada: a equipe da Cindy não vê registros da ARVEX no CRM atual

**Viável, sem quebrar o CRM atual, e entra no passo 1 da fatia 2** (não depende de aceite de risco):
- Função `pode_ver_conta(conta uuid)` (`security definer`, `stable`, `search_path` fixo, `(select auth.uid())`): verdadeiro se a conta **não** é a ARVEX, ou se quem lê é membro da conta ARVEX (`membros`, criados na fatia 0: Vitor e Gabriel, DEC-4).
- Política `AS RESTRICTIVE FOR SELECT TO authenticated USING (pode_ver_conta(conta_id))` nas 20 tabelas, criada no **mesmo passo 1** em que `conta_id` nasce.
  - Restritiva soma com E às regras atuais (`is_admin`, `is_cs_or_admin`, `pode_frente`…): para linhas da Cindy nada muda; linhas da ARVEX somem para quem não é membro da ARVEX, mesmo admin da Cindy.
  - Só `FOR SELECT`: inserir e editar seguem pelas regras atuais. Se alguém da equipe da Cindy trocar um expert para `ARVEX`, a edição passa e a linha some da tela dele na recarga (comportamento esperado; vai para o relatório de mudança de conta).
  - Edge Functions e n8n usam `service_role` e não são afetados.
- **Ordem que fecha a janela:** a linha `ARVEX` na constante `EXPERTS` do `index.html` (rodada 2) entra **no mesmo deploy do passo 1, depois** da política, e não antes. Assim nenhum registro da ARVEX é gravado enquanto a equipe da Cindy ainda o enxergaria. (Corrige a rodada 2, que pedia a linha "antes do passo 1".)
- **Volta:** derrubar a política e a função (arquivo versionado do passo 1).
- **Teste:** usuário de papel `cs` sem vínculo com a ARVEX não lê nenhum lead, venda, parcela ou cliente de CS com conta ARVEX (0 linhas pela API); Vitor e Gabriel leem; os 7 fluxos do AC-9 seguem iguais para a equipe da Cindy.
- Risco residual: contagens e somas do `index.html` (dashboard, relatórios do financeiro) feitas no navegador deixam de incluir a ARVEX para a equipe da Cindy — desejado pela DEC-9; para Vitor e Gabriel, os números passam a somar Cindy + ARVEX, como hoje somam tudo. Registrado na spec.
