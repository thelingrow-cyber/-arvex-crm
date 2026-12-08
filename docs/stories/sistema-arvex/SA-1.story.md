# SA-1: Fundação de contas (contas, membros, salas como cadastro e conta e sala nas tarefas)

**Status:** InReview · QA: CONCERNS (aprovada para aplicar na SA-2)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 0 · **Tamanho:** M (2–3 dias)
**Executor:** @data-engineer (Dara) · aplicação com @devops (Gage) na SA-2
**Fonte:** `spec/implementation.yaml → phase-2` (subtasks 2.1–2.6) · spec §3.2-A · [emenda-02](spec/emenda-02-reaproveitamento.md) (modelo de contas da Viziom) · [emenda-03](spec/emenda-03-salas-como-dado.md) (salas como cadastro) · DEC-3, DEC-4, DEC-8, DEC-9 · CRIT-8, CRIT-17, CRIT-18, CRIT-20, CRIT-25, CRIT-26
**Desenhada por:** @sm (River) em 08/12/2026

## Por quê

A sede só pode mostrar a empresa se o banco souber de quem é cada coisa. Hoje as tarefas do módulo Projetos não têm dono de conta nem sala, e quem vê o quê depende de um campo global em `profiles`. Esta story cria a base: as contas, quem é membro de cada uma (com papel), as salas como cadastro e a conta e a sala de cada tarefa. Nada muda na tela do CRM, e o Gabriel passa a ver as frentes combinadas.

## Escopo

**Entra:**
- tabelas `contas` e `membros`, no modelo de contas da Viziom e melhorado: uma pessoa pode ser membro de **várias** contas; `status` da conta (ativa ou bloqueada); membro arquivado em vez de apagado;
- função `minhas_contas()` (security definer, stable, `search_path` vazio, `(select auth.uid())`) e `sou_diretor(conta)`; índices em `membros(user_id)`, `membros(conta_id)` e em todo `conta_id`;
- tabelas `salas` (por conta: nome, coordenador, cor, ordem, arquivada) e `salas_trilhas` (conta + frente + trilha → sala), semeadas com as 6 salas da ARVEX;
- as 3 contas: **ARVEX** (tipo arvex), **Cindy** (tipo cliente, sem membros) e **Vitor · outros projetos** (tipo pessoal);
- `conta_id` e `sala_id` em `projetos_frentes` e `projetos_tarefas`; gatilho que deriva a conta da frente e a sala da trilha em INSERT e UPDATE; frente sem conta recusada;
- exclusão lógica em `projetos_tarefas` (`excluido_em`, gatilho BEFORE DELETE) com política restritiva de leitura;
- regras novas por conta **somadas** às atuais (`pode_frente`), sem retirar nenhuma;
- testes pgTAP de tudo isso e o arquivo de volta (rollback) de cada migration.

**Fica fora:**
- aplicar em produção (SA-2, com backup e OK do Vitor na hora);
- os membros reais (Vitor e Gabriel) no arquivo versionado: o repositório é público, então os e-mails não entram nele. A SA-2 insere os dois por um script local que lê os e-mails de variável de ambiente;
- a equipe da Cindy (fatia 2, OQ-6/7);
- `funcionarios_ia`, `rotinas` e `ligacoes` (SA-3, emenda-04);
- qualquer mudança no `index.html` do CRM.

## Critérios de aceite

- [ ] **AC-1:** Dado o banco com as migrations aplicadas, quando se lê `contas`, então existem as 3 contas com tipo e status `ativa`. *(DEC-4, DEC-8, DEC-9)*
- [ ] **AC-2:** Dado um membro só da conta A, quando ele lê `contas`, `membros`, `salas` ou `salas_trilhas`, então só vê linhas da conta A. Quem não é membro de nenhuma conta não vê nada. *(NFR-1)*
- [ ] **AC-3:** Dado um membro arquivado ou uma conta bloqueada, quando a pessoa lê, então `minhas_contas()` não devolve aquela conta. *(modelo Viziom)*
- [ ] **AC-4:** Dado uma tarefa nova ou editada, quando se grava `frente` e `trilha`, então `conta_id` vem da frente e `sala_id` vem de `salas_trilhas`. Trilha fora do mapa deixa `sala_id` nulo ("sem sala"), nunca uma sala por suposição. *(CRIT-17, CRIT-18, CRIT-26, AC-21)*
- [ ] **AC-5:** Dado o mapa inicial, então: OF e MP → ARVEX; CD → Cindy; LG, VZ e PS → outros projetos; trilhas da OF → sala de mesmo nome, com **Social media → Marketing** e **Entrega e clientes → Entrega** (a sala se chama Entrega, como na v4 e no MAPA); Financeiro começa sem trilha; toda a frente MP → Marketing. *(DEC-3, spec §3.2-A)*
- [ ] **AC-6:** Dado uma frente nova sem conta, quando se insere, então o banco recusa. *(CRIT-17)*
- [ ] **AC-7:** Dado uma tarefa, quando o board antigo faz `.delete()`, então a resposta é sucesso, a linha ganha `excluido_em` e deixa de aparecer na leitura. *(AC-22, CRIT-20, CRIT-25)*
- [ ] **AC-8:** Dado o Gabriel membro de ARVEX e de outros projetos, com `projetos_escopo = {CD,VZ}`, quando ele lê `projetos_frentes`, então vê OF, MP, LG, VZ, PS e CD (CD pelo escopo antigo). Quem hoje vê só pelo escopo antigo continua vendo igual. *(CRIT-17, DEC-4, DEC-8)*
- [ ] **AC-9:** Dado cada migration, quando se aplica e depois se roda o arquivo de volta, então o banco volta ao estado anterior sem erro.
- [ ] **AC-10:** Só membro com papel `diretor` na conta escreve em `salas` e `salas_trilhas`. *(spec §3.2-A: papel checado em `membros`, não em `profiles`)*

## Tarefas

- [x] **2.1** `contas`, `membros`, `minhas_contas()`, `sou_diretor()` e índices · `supabase/migrations/20261208000100_contas_membros.sql` + rollback
- [x] **2.2** as 3 contas · `20261208000200_contas_iniciais.sql` + rollback (sem membros, ver Escopo)
- [x] **2.2b** `salas` e `salas_trilhas` com as 6 salas da ARVEX e o mapa inicial · `20261208000250_salas.sql` + rollback *(emenda-03)*
- [x] **2.3** `conta_id` e `sala_id` em `projetos_*`, gatilho `conta_e_sala_da_tarefa()` e preenchimento das linhas atuais · `20261208000300_projetos_conta_sala.sql` + rollback
- [x] **2.4** exclusão lógica · `20261208000400_projetos_exclusao_logica.sql` + rollback
- [x] **2.5** regras por conta somadas · `20261208000500_projetos_rls_conta.sql` + rollback
- [x] **2.6** testes pgTAP em `supabase/tests/fatia0/` (contas, salas, conta e sala das tarefas, exclusão lógica, regras somadas)

## Dependências

| Depende de | Situação |
|---|---|
| SA-0 fechado (login único e iPhone com o Vitor) | aberto; esta story só escreve e testa arquivos, então pode andar em paralelo |
| Onde os testes rodam (OQ-13: projeto de ensaio) | aberto; enquanto isso, as migrations são testadas num Postgres local em memória (PGlite) com `auth.uid()` simulado |
| Gabriel coordenador de Comercial e Financeiro | **decidido** (Vitor, 08/12) |

## Riscos

| Risco | Sinal | Volta |
|---|---|---|
| A regra nova esconder algo que alguém vê hoje | teste do AC-8 falha | regras novas só **somam** (permissivas); as antigas ficam até o passo 4 da fatia 2 |
| O `.delete()` do board antigo passar a dar erro | AC-7 falha | o gatilho troca o DELETE por UPDATE e devolve sucesso; rollback pronto |
| Função security definer virar atalho entre contas | teste do AC-2 falha | `search_path` vazio, nomes com esquema, checagem de membro dentro da função |
| Repositório e produção divergirem | coluna esperada não existe | inspeção de produção, só leitura, feita em 08/12 (colunas, políticas e trilhas conferidas) |

## Critério de pronto

Os ACs 1 a 10 passam nos testes pgTAP, num Postgres local e depois no ensaio. Cada migration tem o arquivo de volta testado. O File List está atualizado. Nada foi aplicado em produção.

## Arquivos

### File List
- `supabase/migrations/20261208000100_contas_membros.sql` + `supabase/rollback/…0100`
- `supabase/migrations/20261208000200_contas_iniciais.sql` + rollback
- `supabase/migrations/20261208000250_salas.sql` + rollback
- `supabase/migrations/20261208000300_projetos_conta_sala.sql` + rollback
- `supabase/migrations/20261208000400_projetos_exclusao_logica.sql` + rollback
- `supabase/migrations/20261208000500_projetos_rls_conta.sql` + rollback
- `supabase/tests/fatia0/contas.sql` (13) · `projetos_conta_sala.sql` (13) · `exclusao_logica.sql` (6) · `projetos_rls.sql` (6)
- `supabase/tests/_local/` (base do CRM espelhada da produção, `base-auth-local.sql`, pgTAP mínimo, `rodar.mjs` em PGlite, `rodar-ensaio.mjs` no ensaio com pgTAP real, `package.json`)
- `docs/stories/sistema-arvex/qa/SA-1-gate.yaml`

### Dev Notes (@data-engineer, 08/12)
- **Inspeção de produção, só leitura** (`begin read only`): colunas, políticas e gatilhos de `projetos_*`, as 6 frentes, as 22 trilhas e as colunas de `profiles`. Nada gravado.
- **Teste local verde:** `npm --prefix supabase/tests/_local ci && node supabase/tests/_local/rodar.mjs`. Aplica a base, as 6 migrations, roda os 36 testes, desfaz tudo em ordem inversa (AC-9: o esquema volta idêntico) e reaplica.
- **AC-1 a AC-10 passam no ensaio** (`arvex-crm-ensaio`, ref `sfmernwozkrkbdhkekyi`, criado em 08/12; pgTAP real): 38 testes, voltas e reaplicação verdes. `node supabase/tests/_local/rodar-ensaio.mjs [--limpar]`; recusa o ref da produção. A variável `SUPABASE_ENSAIO_DB_URL` do Vitor guarda só a senha; o script monta o endereço.
- **Achado do @qa, corrigido:** o código da tarefa excluída fica livre (sufixo `~` + 8 letras do id), porque o board calcula o próximo código pelo maior visível. Desfazer a 0400 apaga de verdade as já excluídas (escrito no arquivo de volta).
- **Decisões de implementação:** a coluna `area` virou `sala_id`, ligada ao cadastro de salas (emenda-03). O preenchimento das tarefas atuais desliga o carimbo `trg_projetos_touch` para não mexer em `atualizado_em`. Sala arquivada devolve as tarefas para "sem sala". Escrita por conta só para diretor.
- **Consequência conhecida da exclusão lógica:** frente com tarefas não pode mais ser apagada de verdade, porque a cascata é cancelada. Frente se arquiva com `ativo = false`. Código de tarefa excluída continua reservado (`codigo` é único).
- **Para a SA-2:** script local que insere Vitor e Gabriel como diretores nas contas ARVEX e outros projetos e põe o coordenador das salas, lendo os e-mails de variável de ambiente. Backup antes; OK do Vitor na hora.

## Validação do @po (Pax), 08/12/2026

| # | Ponto | Nota |
|---|---|---|
| 1 | Título claro | ✅ |
| 2 | Descrição do problema | ✅ |
| 3 | ACs testáveis (Dado/quando/então) | ✅ |
| 4 | Escopo entra e fica fora | ✅ inclui por que os e-mails não entram no repo |
| 5 | Dependências | ✅ OQ-13 com alternativa local |
| 6 | Tamanho | ✅ M |
| 7 | Valor | ✅ base de tudo; Gabriel passa a ver as frentes |
| 8 | Riscos | ✅ |
| 9 | Critério de pronto | ✅ |
| 10 | Alinhamento com o épico e a spec | ✅ emendas 02 e 03 rastreadas |

**Veredito:** GO (10/10). Status Draft → Ready.

## QA Results

**@qa (Quinn), 08/12/2026: CONCERNS.** Liberada para aplicar em produção na SA-2. Detalhe em `qa/SA-1-gate.yaml`: 7 checagens PASS; 1 achado alto (código repetido depois de excluir) corrigido e coberto por teste; 2 observações baixas aceitas (volta da 0400 apaga as já excluídas; frente com tarefas não se apaga mais).

## Change Log

| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) | story desenhada a partir da phase-2, com as emendas 02 e 03 e a inspeção de produção, só leitura |
| 08/12/2026 | @po (Pax) | validada 10/10, GO; Draft → Ready |
| 08/12/2026 | @data-engineer (Dara) | 2.1 a 2.6 escritas; 36 testes verdes no Postgres local; Ready → InProgress (falta o ensaio) |
| 08/12/2026 | @data-engineer (Dara) | ensaio criado pelo Vitor; 38 testes verdes com pgTAP real; correção do código liberado |
| 08/12/2026 | @qa (Quinn) | gate CONCERNS (1 alta corrigida, 2 baixas aceitas); InProgress → InReview, liberada para a SA-2 |
