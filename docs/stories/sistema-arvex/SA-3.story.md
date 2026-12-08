# SA-3: Sede 1a — casca, Órbita de entrada (Gerente no centro), passagens e esfriamento

**Status:** InProgress
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 1a · **Tamanho:** L (~2–3 dias com o código da v4, emenda-02)
**Executor:** @data-engineer (Dara) em 3.1 · @dev (Dex) no app
**Fonte:** `spec/implementation.yaml → phase-3` · emendas 01 a 04 · referência visual `prototipo-v4/` (v4.1)
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Por quê
É aqui que a sede passa a existir com dados reais: a Órbita com o Gerente no centro, as salas do cadastro, os bots como luas e os especialistas só enquanto trabalham.

## Critérios de aceite
- [x] **AC-1 (3.1):** cadastro de funcionários no molde do Alan (`funcionarios_ia`, `rotinas`, `ligacoes`) com RLS por conta: 8 bots, 49 especialistas, o Gerente como único no centro, rotinas no estado real (Maestro e Rui ligados), ligações do MAPA. Rotina nova nasce desligada; ligar carimba quem e quando. *(emenda-04)*
- [ ] **AC-2:** a Órbita lê salas, tarefas e funcionários da conta aberta e desenha como a v4.1 (canvas, zoom por sala, 3 tipos de linha). *(FR-2, AC-2, AC-18)*
- [ ] **AC-3:** frase de estado, passagens travadas e salas que esfriam a partir das tarefas reais. *(FR-17, FR-18)*
- [ ] **AC-4:** acessível: alvo ≥ 44 px, lista equivalente no celular, sem animação com `prefers-reduced-motion`. *(AC-19)*
- [ ] **AC-5:** peso abaixo do orçamento. *(NFR-4)*

## Tarefas
- [x] **3.1** `supabase/migrations/20261210000100_funcionarios_ia.sql`, `…0200_funcionarios_arvex.sql` (gerado por `supabase/seed/gera-funcionarios-arvex.cjs`), voltas e `supabase/tests/fatia1/funcionarios_ia.sql` (13 testes)
- [ ] 3.2 tokens visuais · 3.3 camada de dados · 3.4 regras puras · 3.5 frase de estado · 3.7 casca · 3.8 Órbita em canvas (portar o motor da v4) · 3.9 acessibilidade

## Testes
51 testes pgTAP verdes no Postgres local e no ensaio (fatia 0 + fatia 1), com volta e reaplicação.

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10) |
| 08/12/2026 | @data-engineer (Dara) | 3.1 feita: 13 testes novos verdes no local e no ensaio |
