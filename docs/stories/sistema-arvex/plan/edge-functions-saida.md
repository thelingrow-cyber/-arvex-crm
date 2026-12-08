# Edge Functions: quem lê com service_role e devolve dado a quem (SA-8 · 6.5)

Levantamento feito no código em 08/12/2026 (`supabase/functions/*/index.ts`). Todas leem com `service_role`, ou seja, **passam por cima da RLS**: quem decide o que sai é o próprio código. [CRIT-31; DEC-9]

O risco que importa: **antes do primeiro login de cliente (SA-14)**, toda função que atende "usuário logado" precisa descobrir a **conta** de quem chama (JWT → `membros`) e filtrar por ela. Hoje várias só olham `profiles.role`, e a equipe da Cindy já usa os papéis `admin`, `cs` e `sdr` no CRM.

| Função | Quem chama | Como confere quem chama | Devolve | Risco com cliente logado | Filtro por conta (proposta) |
|---|---|---|---|---|---|
| `coach-chat` | usuário do CRM | JWT → `profiles.role`; closer da reunião **ou** `role = admin` | análise e conversa sobre calls de venda | **Alto**: um `admin` da equipe Cindy lê calls da ARVEX | permitir se `meeting.closer_id = eu` **ou** `sou_diretor_arvex()`; nunca só `role = admin` |
| `analyze-meeting` | usuário do CRM / ingest | JWT → `profiles.role` (mesma regra) ou service_role | análise da call | **Alto**, igual ao `coach-chat` | igual ao `coach-chat` |
| `distill-knowledge` | admin | JWT → `role = admin` | grava e devolve blocos do cérebro de vendas | **Médio**: `admin` de cliente alimentaria o cérebro da ARVEX | exigir `sou_diretor_arvex()` |
| `evolution-proxy` | qualquer usuário logado | só "está logado" | QR, status, **envio de WhatsApp**, mídia de mensagens, sincronização de leads | **Crítico**: qualquer login (inclusive cliente) manda mensagem pela instância e baixa mídia | exigir membro da conta dona da instância (hoje: conta da operação do SDR); `send`/`qr`/`disconnect` só diretor |
| `ingest-meeting` | plugin do Meet | segredo compartilhado `ARVEX_INGEST_KEY`, comparado em tempo constante | só o id da reunião | baixo | nenhum (serviço a serviço) |
| `cindy-de-bolso` | alunas (produto próprio) | login próprio em `cdb_alunas` + token; webhook Kiwify com `CDB_WEBHOOK_TOKEN` | conversas da própria aluna | baixo (não usa login do CRM) | manter separado; não ligar ao login do CRM |
| `lembrete-call` | pg_cron | `service_role` no Bearer (`papelDoToken`) | nada a usuário | baixo | nenhum |
| `sdr-webhook` | Evolution | `SDR_WEBHOOK_TOKEN` na URL | nada sensível | baixo | nenhum |
| `respondi-webhook` | formulário Respondi | **nenhuma** | nada (só grava lead) | **Médio**: qualquer um cria lead falso no CRM | exigir token na URL (como o `sdr-webhook`) |
| `registrar-evento` | funcionários de IA | token por funcionário (hash), conta sai do token | id do evento | baixo | já filtra (SA-5) |

## Como descobrir a conta de quem chama (padrão para todas)
1. `admin.auth.getUser(jwt)` → `user.id`.
2. `select conta_id, papel from membros where user_id = $1 and arquivado_em is null` (com service_role).
3. Filtrar a leitura por `conta_id in (...)`; ações de administração exigem `papel = 'diretor'` na conta certa.
4. Nunca usar `profiles.role` sozinho como permissão entre contas.

## Ordem sugerida (entra na SA-10, antes do login de cliente)
1. `evolution-proxy` (crítico).
2. `coach-chat` e `analyze-meeting`.
3. `distill-knowledge`.
4. Token no `respondi-webhook`.

Cada uma com teste de API: usuário da conta A chamando com JWT válido não recebe nada da conta B (entra no teste de acesso cruzado pela API, 6.3).
