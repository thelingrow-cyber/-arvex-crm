# SA-5: Eventos dos funcionários de IA — tokens e registrar-evento

**Status:** InReview (falta: gravar a fatia 1 na produção e publicar a função)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 1b · **Tamanho:** M
**Executor:** @data-engineer (Dara) em 4.1 · @dev (Dex) em 4.2–4.4 · @devops (Gage) na publicação
**Fonte:** `spec/implementation.yaml → phase-4` (4.1–4.4) · FR-16 · CRIT-6, CRIT-20, CRIT-25
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Por quê
Sem eventos, a sede só sabe se a rotina está ligada. Com eles, o Maestro, o Gerente e os outros contam "comecei", "terminei" e "esperando seu OK", e a Órbita passa a mostrar quem está trabalhando de verdade (a ligação ao vivo é a SA-6).

## Critérios de aceite
- [x] **AC-1 (4.1):** `eventos_trabalho` e `funcionarios_ia_tokens` com RLS por conta, exclusão lógica e Realtime; token guardado só como hash SHA-256; ninguém grava direto pela API.
- [x] **AC-2 (4.2):** Edge Function `registrar-evento`: funcionário e conta saem do token, nunca do corpo; 401 sem token, inválido ou revogado; 429 acima de 30/min; 400/405/413 nos demais casos.
- [x] **AC-3 (4.3):** token da conta A não grava em B; corpo com outra conta é ignorado; token revogado recusado (pgTAP + testes da função).
- [x] **AC-4 (4.4):** cliente `tools/sede/registrar.py` (nunca derruba o script) e guia de geração e revogação, com `supabase/aplicar/token.mjs`.
- [x] **AC-5:** na produção — fatia 1 gravada e função `registrar-evento` publicada pelo Vitor (08/12). Conferido: sem token 401, token falso 401 (vindo do banco), tipo errado 400, GET 405. Falta só gerar os tokens dos funcionários.

## Tarefas
- [x] **4.1** `supabase/migrations/20261214000100_eventos_tokens.sql` + volta + `supabase/tests/fatia1/eventos_tokens.sql` (18 testes)
- [x] **4.2** `supabase/functions/registrar-evento/` (`tratar.ts` puro, `index.ts` no Deno, sem segredo novo)
- [x] **4.3** `supabase/functions/registrar-evento/tratar.test.ts` (9 testes, no Node; Deno não está instalado e não é preciso)
- [x] **4.4** `tools/sede/registrar.py` (`--teste`: 7 verificações sem rede), `supabase/aplicar/token.mjs` (listar/gerar/revogar, ensaio por padrão), `plan/guia-tokens.md`

## Testes
- 87 testes pgTAP verdes no Postgres local e no **ensaio** (Supabase de verdade), com volta e reaplicação.
- Ciclo do token testado no ensaio com um diretor de teste: gerar (ensaio e gravado), usar o token salvo num evento (caiu no Maestro da ARVEX), listar, revogar; depois o ensaio foi limpo.
- Ensaio dentro da produção (`fatia1.mjs`, sem gravar): fatia 1 inteira verde, incluindo "usuário logado não chama registrar_evento" e "eventos_trabalho no Realtime".
- No CI: tratamento da função e autoteste do cliente.

## Decisões
- Sem pgcrypto: `gen_random_uuid()` (2 × 122 bits aleatórios) e `sha256()` nativos.
- O limite de 30 eventos/min fica no banco (por token), não na função: vale para qualquer caminho.
- A fatia 1b entrou no mesmo script de gravação da fatia 1 (um comando só para o Vitor).

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10) |
| 08/12/2026 | @data-engineer (Dara) · @dev (Dex) | 4.1–4.4 feitas; 87 pgTAP verdes local e ensaio; InReview |
| 08/12/2026 | @data-engineer (Dara) | **gravado na produção** pelo Vitor (gravar-fatia1.ps1, 14h48): 57 funcionários, 2 rotinas ligadas, 5 ligações, eventos/fila/semanas vazios e no Realtime, 95 tarefas intactas |
| 08/12/2026 | @devops (Gage) | função publicada pelo Vitor (
px supabase functions deploy registrar-evento --no-verify-jwt --remote=… --yes); recusas conferidas de fora |
