# SA-4: Sede 1a — menu lateral, Mesa, fichas, sala aberta e acesso ao Conteúdo

**Status:** InReview (3.14 espera o OK do Vitor)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 1a · **Tamanho:** M (~2 dias com a base da SA-3)
**Executor:** @dev (Dex) · @devops (Gage) na 3.14
**Fonte:** `spec/implementation.yaml → phase-3` (3.10, 3.11, 3.12, 3.13, 3.14, 3.15) · emenda-01 (Órbita = entrada, Mesa = onde trabalha, Estrutura = consulta) · memória do Vitor: "sede = sistema operando (menu lateral, clique, fluxo vivo), não slide"
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Por quê
A SA-3 pôs a Órbita de pé. Falta o resto da casa para usar no dia a dia: o menu para andar entre Agora e Mesa, a Mesa com o fluxo da semana, a ficha com endereço próprio e um toque até o Conteúdo.

## Escopo
**Entra:** menu lateral (celular: barra embaixo); Mesa com 4 colunas e filtro por sala; ficha em `#/conta/<conta>/ficha/<funcionário>`; atalho para o Painel do Conteúdo; "sem sala" visível (AC-21); testes de tela em 390 e 1440 px no CI.
**Fica fora:** Estrutura (SA-6, com o banco de especialistas); fila do OK de verdade (1c); sessões na Mesa (1b); arrastar cartão (a Mesa da 1a só lê); publicar no `main` sem o OK do Vitor.

## Critérios de aceite
- [x] **AC-1 (3.7 resto):** menu lateral com Agora (Órbita), Mesa, Conteúdo e a conta aberta sempre visível; no celular vira barra embaixo com alvo ≥ 44 px. *(emenda-01; AC-10)*
- [x] **AC-2 (3.15):** a Mesa mostra as tarefas da conta em A fazer / Em andamento / Com você / Feito (últimos 7 dias), com sala, dono, trava e filtro por sala; "Com você" explica que a fila do OK chega na 1c. *(emenda-01)*
- [x] **AC-3 (3.11):** a ficha abre por link (`#/conta/arvex/ficha/gerente`) com todos os campos do FR-4; campo vazio = "pendente". *(FR-4, AC-4)*
- [x] **AC-4 (3.10):** dentro da sala, membros, portais de trava e Esc voltando (feito na SA-3); tarefa aberta sem sala aparece numa lista "sem sala", nunca numa sala por suposição. *(AC-3, AC-18, AC-21)*
- [x] **AC-5 (3.12):** um toque no menu abre o Painel do Sistema de Conteúdo (radar-vs.vercel.app) em outra aba; as tarefas da marca pessoal (MP) aparecem em Marketing. *(FR-15, AC-15)*
- [x] **AC-6 (3.13):** testes de tela em 390 e 1440 px rodando no CI (modo demonstração).
- [ ] **AC-7 (3.14):** publicação em produção e medida em 4G — **só com o OK do Vitor** (vai para o `main`).

## Tarefas
- [x] **3.7 (resto)** casca com menu lateral (`telas/Sede.tsx`): conta aberta, Agora, Mesa, Conteúdo ↗ e as salas com travas; no celular, barra embaixo
- [x] **3.15** Mesa `src/mesa/Mesa.tsx`: A fazer (travadas por último) / Em andamento / Com você (explica a 1c) / Feito 7 dias; filtro por sala, "sem sala" e "só as que dependem de mim"; dono pelo `executor` (eu = IA, vitor, ambos, equipe = responsável); no celular, uma coluna por aba
- [x] **3.11** ficha `src/ficha/Ficha.tsx`, no painel e em `#/conta/<conta>/ficha/<slug>`; ligações com link para a ficha do outro; vazio = pendente
- [x] **3.10** sala aberta (SA-3) + lista "Sem sala" no painel da sede (AC-21)
- [x] **3.12** Conteúdo no menu → radar-vs.vercel.app em outra aba; tarefas MP já caem em Marketing pelo mapa de salas
- [x] **3.13** `e2e/sede-1a.spec.ts` + `playwright.config.ts`: 8 testes × 2 larguras (1440 e 390) = 16 verdes, no CI com o Chrome do runner
- [ ] **3.14** publicar em produção (merge no `main`) e medir em 4G — espera o OK do Vitor

## Testes
20 unitários (`npm test`) + 16 de tela (`npm run e2e`), typecheck e build verdes; 137 KB gzip (orçamento 200).
Os testes de tela acharam um defeito real, corrigido: com a animação desligada, uma lua parada cobria o centro da sala e roubava o toque de entrar (a sala agora fica por cima das luas).
Capturas: `telas/sa4-agora-1440.png`, `sa4-mesa-1440.png`, `sa4-ficha-1440.png`, `sa4-mesa-390.png`.

## Riscos
- Testes de tela no CI dependem de um navegador: usar o Chrome que já vem no runner (`channel: chrome`), sem baixar navegador.
- Mesa com muitas tarefas no celular: colunas viram abas.

## Pronto quando
AC-1 a AC-6 verdes no CI, capturas em 390 e 1440 px, QA; AC-7 depois do OK.

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10: falta só estimativa fina da 3.14, que depende do Vitor) |
| 08/12/2026 | @dev (Dex) | 3.7, 3.10–3.13, 3.15 feitas; 16 testes de tela verdes; InReview |
