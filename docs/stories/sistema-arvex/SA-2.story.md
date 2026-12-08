# SA-2: App /sede no ar com seletor mínimo, CI e a fatia 0 aplicada

**Status:** InProgress
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 0 · **Tamanho:** M
**Executor:** @dev (Dex) em 2.7 · @devops (Gage) em 2.8 e 2.9 · @data-engineer (Dara) em 2.9
**Fonte:** `spec/implementation.yaml → phase-2` (2.7–2.9) · FR-1 (mínimo), EC-4, NFR-4, CRIT-8, CON-8 · OQ-9 decidida: GitHub Actions
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO (sem estimativa de risco nova; reaproveita os riscos da SA-1)

## Por quê
Pôr a casca do `/sede` no ar, já lendo as contas reais, e a rede de segurança automática (CI) antes de construir a sede em si. E aplicar a fundação de contas da SA-1 em produção.

## Critérios de aceite
- [x] **AC-1:** quem é membro de 2+ contas vê o seletor; com 1 conta, entra direto nela. *(FR-1)*
- [x] **AC-2:** a conta abre numa tela simples com as frentes, as tarefas abertas, a sala de cada uma e a trava. *(CRIT-8)*
- [x] **AC-3:** quem não é membro de nenhuma conta vê como pedir acesso. *(EC-4)*
- [x] **AC-4:** modo demonstração `?demo=1` com dados fictícios, para testar sem banco. *(padrão da casa)*
- [x] **AC-5:** o JS inicial fica abaixo do orçamento de 200 KB gzip (medido: 123,4 KB). *(NFR-4)*
- [x] **AC-6:** o CI roda o build com orçamento e os testes do banco a cada push em `apps/sede` ou `supabase`. *(2.8)*
- [ ] **AC-7:** a fatia 0 está aplicada em produção, com backup antes e OK do Vitor, e a regressão do board antigo foi feita por Vitor e Gabriel. *(2.9)*

## Tarefas
- [x] **2.7** casca do app: `src/App.tsx` (rotas por hash), `telas/Entrar`, `SeletorContas`, `ContaSimples`, `SemConta`, `dados/fonte.ts` (Supabase ou demo), `estilo.css`
- [x] **2.8** `.github/workflows/sistema-arvex.yml` (sem segredo; banco em memória)
- [ ] **2.9** aplicar: ensaio dentro da produção **verde** em 08/12 (95 tarefas, todas com conta, `atualizado_em` intacto, Gabriel vê as 6 frentes); gravar = `supabase/aplicar/gravar-fatia0.ps1`. **GRAVADO em 08/12 10h46** a pedido do Vitor, backup antes; conferido por fora: 3 contas, 6 vínculos de diretor, 95/95 tarefas com conta, 35 com sala, 6 salas. Falta só a regressão do board com Vitor e Gabriel para fechar o AC-7

## Fica fora
A Órbita, a Mesa e as fichas (SA-3 e SA-4); publicar `/sede` no `main` (depende da reconciliação `main` × `docs/crm`, ver `plan/spike-resultado.md`).

## File List
- `apps/sede/src/App.tsx`, `estilo.css`, `dados/{tipos,fonte,demo}.ts`, `telas/{Entrar,SeletorContas,ContaSimples,SemConta}.tsx`
- `.github/workflows/sistema-arvex.yml`
- `supabase/aplicar/{fatia0.mjs,gravar-fatia0.ps1,package.json}` · `plan/fatia0-aplicacao.md`

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10, GO) |
| 08/12/2026 | @dev (Dex) | 2.7 feita; typecheck, build e peso verdes; telas conferidas no modo demonstração |
| 08/12/2026 | @devops (Gage) | 2.8 escrita e verde no GitHub Actions (run 47998421545: app e banco ok); ensaio da 2.9 verde na produção, gravação aguardando o Vitor |
| 08/12/2026 | @data-engineer (Dara) | 2.9 gravada na produção a pedido do Vitor (backup antes, verificação independente ok); falta a regressão do board |
