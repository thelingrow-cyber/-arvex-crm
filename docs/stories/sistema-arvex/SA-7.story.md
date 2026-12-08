# SA-7: Semana e fila do OK na sede

**Status:** InReview (a primeira semana real depende de gravar a fatia 1 e publicar a sede)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 1c · **Tamanho:** M
**Executor:** @data-engineer (Dara) em 5.1 · @dev (Dex) em 5.2–5.6
**Fonte:** `spec/implementation.yaml → phase-5` · FR-5, FR-6, FR-17 · AC-5, AC-6, AC-17 · DM-7, DM-8 · CRIT-6
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Critérios de aceite
- [x] **AC-1 (5.1):** `semanas`, `semana_itens` e `fila_ok` com RLS por conta; a fila é de UMA pessoa e cada um vê só a sua, mesmo sendo diretor (AC-6); exclusão lógica e Realtime na fila.
- [x] **AC-2 (5.2):** a `registrar-evento` aceita `pedido_ok` (para, título, detalhe, tarefa, quem decide); conta sai do token; pessoa fora da conta → 422; pedido repetido não duplica.
- [x] **AC-3 (5.3):** o Gerente separa a mensagem dele (formato fixo da ficha, sem IA) em itens e grava na fila do Vitor; WhatsApp segue desligado (OF-21).
- [x] **AC-4 (5.4):** abrir a semana por sala e dono, aviso acima de 5 itens humanos por pessoa (AC-5); fechar tira a foto do status e dá os números por sala.
- [x] **AC-5 (5.5):** balcão da fila do OK na Agora, com aprovação em lote, adiar e recusar; a frase do AC-17 usa o número da fila; "Com você" da Mesa mostra a fila.
- [x] **AC-6 (5.6):** testes de tela da semana e da fila em 390 e 1440 px.
- [ ] **AC-7 (5.7):** primeira semana real aberta e fechada por Vitor e Gabriel — roteiro em `plan/fatia1c-primeira-semana.md`.

## Testes
- 111 pgTAP verdes no local e no ensaio (18 novos: semana, teto, fila por pessoa, lote, dois logins "Gabriel" → o de login mais recente, repetido não duplica).
- 25 unitários (teto e segunda-feira), 26 de tela, 11 da função, 5 do separador do Gerente (na fila real de 04/12: 7 decisões e 4 "eu resolvo").
- Ensaio dentro da produção (`fatia1.mjs`, agora com 1, 1b e 1c): verde, incluindo "o gerente acha vitor entre os membros".

## Decisões
- Fila por pessoa também para diretor (AC-6 literal); auditoria de toda a fila fica para quando houver pedido.
- Quem recebe o pedido é achado pelo primeiro nome no perfil, entre os membros ativos da conta do token; dois logins com o mesmo nome → o de login mais recente.
- "Humano" sugere-se pelo executor da tarefa (eu = IA → não humano); o diretor ajusta.

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10) |
| 08/12/2026 | @data-engineer (Dara) · @dev (Dex) | 5.1–5.6 feitas; InReview |
| 08/12/2026 | @data-engineer (Dara) | **gravado na produção** pelo Vitor (gravar-fatia1.ps1, 14h48): 57 funcionários, 2 rotinas ligadas, 5 ligações, eventos/fila/semanas vazios e no Realtime, 95 tarefas intactas |
