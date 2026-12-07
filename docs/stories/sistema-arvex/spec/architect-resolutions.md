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
