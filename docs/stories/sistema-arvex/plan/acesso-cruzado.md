# Acesso cruzado (SA-8 · 6.2 e 6.3)

## 6.2 — teste gerado do catálogo (`supabase/tests/acesso-cruzado/acesso_cruzado.sql`)
Roda no CI (PGlite) e no ensaio. Não lista tabela à mão: varre o esquema `public` e, para **toda tabela com `conta_id`**, confere:
1. RLS ligada.
2. A equipe da Cindy lê 0 linhas da ARVEX e dos outros projetos.
3. Um diretor só da ARVEX (sem perfil do CRM antigo) lê 0 linhas da Cindy.
4. Sem login, 0 linhas de qualquer conta.
5. Nenhuma função `security definer` executável por `anon`.
6. A equipe da Cindy não escreve na ARVEX.

Exceções versionadas no próprio arquivo, cada uma com motivo e quando sai:
| Tipo | Nome | Motivo | Sai |
|---|---|---|---|
| leitura | `projetos_tarefas`, `projetos_frentes` | CRM antigo: `pode_frente` dá acesso por perfil | SA-10 |
| leitura | `expert_mapa` | configuração da migração, só diretores da ARVEX | — |

**Achado e corrigido:** 11 funções `security definer` (gatilhos da fatia 0 e da sede, e `pode_frente`) executáveis por quem não fez login → fechadas em `20270126000100_fecha_funcoes_anon.sql`.

## Auditoria do catálogo da produção (só leitura, 08/12/2026)
- Tabelas sem RLS: **nenhuma**.
- RLS ligada e sem política (só o servidor lê; correto): `_evo_sync_debug`, `cdb_alunas`, `cdb_conversas`, `cdb_sessoes`, `cdb_uso`, `evo_sync_state`, `sdr_midias`.
- Tabela com política para `anon`: **nenhuma**.
- `security definer` executável por `anon`: gatilhos (não chamáveis direto) e checagens que devolvem falso sem login (`is_admin`, `is_cs_or_admin`, `is_financeiro_user`, `tem_projetos`, `pode_frente`). Não vaza dado. As da fatia 0 e `pode_frente` fecham com a migration acima; as do CRM antigo ficam como recomendação (baixo risco), para a SA-10.

## 6.3 — teste pela API (pendente)
Precisa de dois usuários de teste de contas diferentes no **ensaio** (login com senha), e criar usuário e logar com senha é passo do Vitor ou do @devops. Roteiro: com a chave publicável do ensaio, logar como A, chamar `select` em cada tabela de `_tabs` e as funções expostas (`resumo_clientes`, `decidir_ok` …) e as Edge Functions da `edge-functions-saida.md`; nada de B pode voltar.