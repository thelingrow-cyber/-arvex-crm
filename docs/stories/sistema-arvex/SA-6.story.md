# SA-6: Fontes de eventos, sede ao vivo, sessões na Mesa e aba Estrutura

**Status:** InReview (eventos reais dependem de gravar a fatia 1, publicar a função e gerar os tokens)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 1b · **Tamanho:** M
**Executor:** @dev (Dex) · @data-engineer (Dara) em 4.9
**Fonte:** `spec/implementation.yaml → phase-4` (4.5–4.9) · FR-3, AC-16 · CRIT-5, CRIT-21, CRIT-25
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Critérios de aceite
- [x] **AC-1 (4.5):** Gerente e Maestro registram começou, terminou, esperando seu OK e erro, sem nunca atrasar ou derrubar o script.
- [x] **AC-2 (4.6):** montagem de vídeo (Rui) e Radar registram ao rodar (o Radar segue desligado por decisão do Vitor).
- [x] **AC-3 (4.7):** hook de commit: trailer `Funcionario: <slug>` → evento; sem trailer → nenhum evento (não adivinha).
- [x] **AC-4 (4.8):** a sede assina os eventos da conta pelo Realtime e relê ao voltar à aba e a cada 60 s; status vem do último evento (trabalhando ≤ 2 h, esperando seu OK, erro ≤ 24 h, terminou ≤ 24 h); especialista vira lua enquanto trabalha; halo latão "com você"; feed "O que aconteceu"; sessão no cartão da Mesa; aba Estrutura.
- [x] **AC-5 (4.9):** quem assina a conta A não recebe evento da conta B (RLS do Realtime) e a tabela está na publicação.
- [ ] **AC-6 (AC-16 de ponta a ponta):** status novo em ≤ 10 s com a sede aberta — medir depois de gravar a fatia 1, publicar a função e gerar o token do Maestro.

## Tarefas
- [x] **4.5** `tools/maquina/gerente.py`, `tools/maquina/maestro.py` (roteiro e prévia → esperando OK; bruto → começou; agendado → terminou; falha → erro)
- [x] **4.6** `tools/maquina/montar.py` (Rui), `tools/radar/radar.py`
- [x] **4.7** `tools/sede/hook_commit.py` + `.githooks/post-commit` + `tools/sede/test_hook_commit.py` (6 testes). **Desligado** até o Vitor ativar: `git config core.hooksPath .githooks`
- [x] **4.8** `apps/sede/src/dados/aoVivo.ts`, eventos em `fonte.ts`, status por evento em `regras/sede.ts`, `estrutura/Estrutura.tsx` (Estrutura + feed), sessão em `mesa/Mesa.tsx`
- [x] **4.9** `supabase/tests/fatia1/realtime_isolamento.sql` (6 testes)

## Testes
- 93 pgTAP verdes no local e no ensaio, que tem Realtime de verdade.
- 23 unitários e 20 de tela (390 e 1440 px).
- Autotestes Python: registrar com 8 verificações, hook com 6.
- O app pesa 138 KB gzip.

## Decisões
- `registrar_em_fundo` roda numa thread e espera no máximo 6 s na saída do programa: script curto (montar) não perde o evento e script longo (maestro) não trava.
- Eventos e tokens fechados para `anon` também no Supabase (antes herdariam a leitura padrão; a RLS já devolvia zero, agora nem lê).
- "Decisões" na 1b = funcionários esperando OK (último evento). Limite conhecido: ainda não é por pessoa; a fila do OK por pessoa é a SA-7.
- Hook não usa o responsável da tarefa: é nome livre de pessoa no Projetos, não funcionário de IA.

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10) |
| 08/12/2026 | @dev (Dex) · @data-engineer (Dara) | 4.5–4.9 feitas; 93 pgTAP no ensaio, 20 testes de tela; InReview |
| 08/12/2026 | @devops (Gage) | ponta a ponta na produção: token do Maestro gerado pelo Vitor; `registrar.py maestro nota` → 201 → evento em eventos_trabalho (maestro, conta arvex, pelo token). Falta medir os 10 s com a sede aberta (AC-6) |
