# Story — Fechar a execução anônima de funções security definer do arvex-crm

**Status:** Draft
**Origem:** inventário CRIT-3 em `docs/stories/sistema-arvex/spec/architect-resolutions.md` (07/12/2026)
**Executor:** @data-engineer (Dara) com o squad security · **Aprova:** Vitor (escrita no banco de produção)

## Problema

Quatro funções `security definer` do CRM podem ser chamadas pela chave pública (que está no `index.html`), sem login, e gravam no banco sem checar quem chama:

| Função | Grava em | Efeito de um chamador anônimo |
|---|---|---|
| `registrar_evento_lead` | `leads` | cria lead ou anexa evento a qualquer telefone |
| `mover_lead_para_cs` | `clientes_cs` (+ gatilhos que criam checks) | manda qualquer lead para o CS |
| `registrar_tentativa` | `cs_checks`, `clientes_cs` | altera status e churn de cliente do CS |
| `atualizar_status_parcelas` | `parcelas` | marca parcelas vencidas como atrasadas (só antecipa a rotina) |

Motivo técnico: o `PUBLIC` tem `EXECUTE` nas funções (padrão do Postgres), e `anon` herda. Além disso, 6 funções `security definer` (as 4 acima + `is_admin` + `is_cs_or_admin`) não têm `search_path` fixo.

## Quem chama cada função (mapeado em 07/12)

| Função | Chamador | Papel usado |
|---|---|---|
| `registrar_evento_lead` | Edge Functions `sdr-webhook`, `lembrete-call`, `respondi-webhook`, `evolution-proxy`; fluxos n8n do agente SDR (nó "Registrar no CRM", credencial "Supabase CRM ARVEX") | `service_role` (n8n: AD-2 de `docs/crm/VIZIOM-INTEGRATION-PLAN.md`) |
| `mover_lead_para_cs` | `index.html` (botão "→ CS") | `authenticated` |
| `registrar_tentativa` | `index.html` (módulo CS) | `authenticated` |
| `atualizar_status_parcelas` | `index.html` (ao abrir o Financeiro) | `authenticated` |

Nenhuma página pública do repo, nenhum job do `pg_cron` (0 jobs), nenhuma outra função do banco e nenhum outro repositório (SAASOPTICO, AIOX, `tools/`) chama as quatro.

## Critérios de aceite

- [ ] AC-1: `anon` não executa nenhuma das 4 funções (`has_function_privilege('anon', …, 'EXECUTE') = false`).
- [ ] AC-2: `registrar_evento_lead` só é executável por `service_role`; Carol (n8n) e as Edge Functions seguem registrando eventos em leads.
- [ ] AC-3: `mover_lead_para_cs`, `registrar_tentativa` e `atualizar_status_parcelas` seguem funcionando no CRM logado.
- [ ] AC-4: as 6 funções têm `search_path` fixo (`public, extensions, pg_temp`).
- [ ] AC-5: o rollback restaura exatamente o estado anterior.

## Arquivos

- `docs/crm/seguranca-funcoes-anon-v1.sql`: a correção.
- `docs/crm/seguranca-funcoes-anon-v1-rollback.sql`: a volta.

## Decisões de desenho

- `search_path = public, extensions, pg_temp`, e não `''`: os corpos usam tabelas sem schema e disparam gatilhos de `clientes_cs` que não têm caminho próprio; com `''` esses gatilhos quebrariam.
- `is_admin` e `is_cs_or_admin` mantêm os grants: só leem `profiles` por `auth.uid()`, devolvem `false` para anônimo e são usadas em 19 políticas do papel `authenticated`.

## Risco

| Risco | Probabilidade | Sinal | Volta |
|---|---|---|---|
| A credencial "Supabase CRM ARVEX" do n8n ser a chave anon, e não a `service_role` | baixa (AD-2 diz `service_role`; a credencial Supabase do n8n pede o "Service Role Secret") | Carol para de registrar eventos em leads; erro `permission denied for function registrar_evento_lead` no n8n | conferir a credencial no n8n **antes** de aplicar; se for anon, rodar o rollback |
| Algum fluxo logado chamar `registrar_evento_lead` | baixa (não há chamada no `index.html`) | erro no console do CRM | rollback |

## Fora desta story (próximo passo recomendado)

Usuário logado de qualquer papel (ex.: SDR) ainda executa as 3 funções do CRM. Checagem de papel dentro delas (`is_cs_or_admin()` em CS; financeiro em parcelas) e, a partir da fatia 2 do sistema-arvex, checagem de conta (`conta_id in (select minhas_contas())`).

## Plano de aplicação (quando o Vitor aprovar)

1. Conferir no n8n que a credencial "Supabase CRM ARVEX" usa a `service_role`.
2. Aplicar:
   ```bash
   python -c "import os,psycopg2;c=psycopg2.connect(os.environ['SUPABASE_DB_URL']);c.autocommit=True;c.cursor().execute(open('docs/crm/seguranca-funcoes-anon-v1.sql',encoding='utf-8').read());print('aplicado')"
   ```
3. Rodar o roteiro de verificação abaixo. Se algo falhar:
   ```bash
   python -c "import os,psycopg2;c=psycopg2.connect(os.environ['SUPABASE_DB_URL']);c.autocommit=True;c.cursor().execute(open('docs/crm/seguranca-funcoes-anon-v1-rollback.sql',encoding='utf-8').read());print('revertido')"
   ```

## Roteiro de verificação pós-aplicação

1. **Grants e search_path:**
   ```sql
   select p.proname, p.proconfig,
          has_function_privilege('anon', p.oid, 'EXECUTE')          as anon,
          has_function_privilege('authenticated', p.oid, 'EXECUTE') as logado,
          has_function_privilege('service_role', p.oid, 'EXECUTE')  as servico
   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname in ('registrar_evento_lead','mover_lead_para_cs','registrar_tentativa',
                       'atualizar_status_parcelas','is_admin','is_cs_or_admin');
   ```
   Esperado: `anon = false` nas 4 primeiras; `logado = false` só em `registrar_evento_lead`; `servico = true` em todas; `proconfig = {search_path=public, extensions, pg_temp}` nas 6; `is_admin`/`is_cs_or_admin` com `anon = true`.
2. **Chamada anônima deve falhar** (chave pública do CRM, sem login):
   ```bash
   curl -s -X POST "https://sgeoikzyahhdrncesbpn.supabase.co/rest/v1/rpc/atualizar_status_parcelas" \
     -H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY" -H "Content-Type: application/json" -d '{}'
   ```
   Esperado: erro `42501` / `permission denied for function`. Repetir para as outras 3 (com parâmetros inválidos, ex.: UUID zerado, para não gravar nada).
3. **Fluxos que devem seguir funcionando:**
   - CRM logado: abrir o Financeiro (sem erro no console); registrar uma tentativa no CS num cliente de teste; botão "→ CS" num lead de teste.
   - Carol/n8n: na próxima mensagem recebida, o evento aparece em `leads.activities`; conferir a última execução do nó "Registrar no CRM" no n8n.
   - Edge Functions: logs de `sdr-webhook`, `respondi-webhook` e `lembrete-call` sem `permission denied` nas 24 h seguintes.

## File List

- `docs/stories/seguranca-funcoes-anon.story.md`
- `docs/crm/seguranca-funcoes-anon-v1.sql`
- `docs/crm/seguranca-funcoes-anon-v1-rollback.sql`

## Change Log

- 07/12/2026 · @data-engineer: story criada; chamadores mapeados; migration e rollback preparados (não aplicados).

## Aplicação — 07/12/2026

- Aprovado pelo Vitor ("pode aplicar"), confiando na documentação de que a credencial do n8n é `service_role`.
- `seguranca-funcoes-anon-v1.sql` aplicado no banco de produção.
- Verificação por `has_function_privilege`: `registrar_evento_lead` só `service_role`; `mover_lead_para_cs`, `registrar_tentativa` e `atualizar_status_parcelas` sem anon, com `authenticated` e `service_role`; `is_admin` e `is_cs_or_admin` com grants mantidos de propósito; `search_path = public, extensions, pg_temp` nas 6.
- A observar: se a Carol parar de registrar eventos nos leads, a credencial do n8n é anon → rodar `seguranca-funcoes-anon-v1-rollback.sql` e trocar a credencial.
