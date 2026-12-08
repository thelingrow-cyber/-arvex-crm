# SA-8: Preparação da migração da Cindy — ensaio, acesso cruzado, grafias do expert e saída das Edge Functions

**Status:** InProgress (partes que dependem do Vitor: aprovar o mapa de grafias; OK para copiar a produção no ensaio; usuários de teste para a 6.3)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** preparação da 2 · **Tamanho:** M
**Executor:** @devops (Gage) · @data-engineer (Dara)
**Fonte:** `spec/implementation.yaml → phase-6` · CRIT-2, CRIT-3, CRIT-4, CRIT-30, CRIT-31 · DEC-2, DEC-9, DEC-10
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Critérios de aceite
- [ ] **AC-1 (6.1):** script de restauração do ensaio a partir do pg_dump da produção — **escrito** (`tools/sede/ensaio_restaurar.sh`, `--conferir` e `--restaurar` com confirmação digitada; recusa a produção como destino; dump fora do repositório). Falta: instalar o cliente do Postgres e o **OK do Vitor** (copia dados pessoais de leads para o ensaio).
- [x] **AC-2 (6.2):** teste de acesso cruzado **gerado do catálogo**, no CI e no ensaio (6 verificações sobre toda tabela com `conta_id` e toda função `security definer`); exceções versionadas com motivo. Achado corrigido: 11 funções abertas para quem não fez login (`20270126000100_fecha_funcoes_anon.sql`). Auditoria só leitura do catálogo da produção em `plan/acesso-cruzado.md`.
- [ ] **AC-3 (6.3):** teste pela API com chave pública e usuário logado — roteiro escrito; precisa de dois usuários de teste no ensaio (passo do Vitor/@devops).
- [x] **AC-4 (6.4):** grafias reais levantadas (só leitura) e mapa versionado: `plan/expert-grafias.md` + `20270125000100_expert_mapa.sql` (`normalizar_expert`, `conta_por_expert`; fora do mapa → null, nunca por suposição). **Falta o Vitor aprovar** o mapa; a migration só entra na gravação depois disso.
- [x] **AC-5 (6.5):** inventário das 10 Edge Functions com o filtro por conta proposto: `plan/edge-functions-saida.md`. Crítico: `evolution-proxy` (qualquer login manda WhatsApp e baixa mídia); alto: `coach-chat` e `analyze-meeting` (liberam por `role = admin`, que a equipe da Cindy também usa).

## Testes
- 14 pgTAP novos (8 do mapa, 6 do acesso cruzado), verdes no local e no ensaio.
- Ensaio na produção com as 7 migrations: verde.

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada |
| 08/12/2026 | @devops (Gage) · @data-engineer (Dara) | 6.2, 6.4, 6.5 feitas; 6.1 escrita; 6.3 com roteiro |
| 08/12/2026 | @data-engineer (Dara) | **gravado na produção** pelo Vitor (gravar-fatia1.ps1, 14h48): 57 funcionários, 2 rotinas ligadas, 5 ligações, eventos/fila/semanas vazios e no Realtime, 95 tarefas intactas |
