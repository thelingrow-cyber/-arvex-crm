# SA-3: Sede 1a — casca, Órbita de entrada (Gerente no centro), passagens e esfriamento

**Status:** InReview · QA: CONCERNS resolvido (fatia 1 gravada na produção em 08/12)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** 1a · **Tamanho:** L (~2–3 dias com o código da v4, emenda-02)
**Executor:** @data-engineer (Dara) em 3.1 · @dev (Dex) no app
**Fonte:** `spec/implementation.yaml → phase-3` · emendas 01 a 04 · referência visual `prototipo-v4/` (v4.1)
**Desenhada por:** @sm (River) em 08/12/2026 · **Validada:** @po (Pax) 9/10 GO

## Por quê
É aqui que a sede passa a existir com dados reais: a Órbita com o Gerente no centro, as salas do cadastro, os bots como luas e os especialistas só enquanto trabalham.

## Critérios de aceite
- [x] **AC-1 (3.1):** cadastro de funcionários no molde do Alan (`funcionarios_ia`, `rotinas`, `ligacoes`) com RLS por conta: 8 bots, 49 especialistas, o Gerente como único no centro, rotinas no estado real (Maestro e Rui ligados), ligações do MAPA. Rotina nova nasce desligada; ligar carimba quem e quando. *(emenda-04)*
- [x] **AC-2:** a Órbita lê salas, tarefas e funcionários da conta aberta e desenha como a v4.1 (canvas, zoom por sala, 3 tipos de linha). *(FR-2, AC-2, AC-18)*
- [x] **AC-3:** frase de estado, passagens travadas e salas que esfriam a partir das tarefas reais. *(FR-17, FR-18)*
- [x] **AC-4:** acessível: alvo ≥ 44 px, lista equivalente no celular, sem animação com `prefers-reduced-motion`. *(AC-19)*
- [x] **AC-5:** peso abaixo do orçamento. *(NFR-4)*

## Tarefas
- [x] **3.1** `supabase/migrations/20261210000100_funcionarios_ia.sql`, `…0200_funcionarios_arvex.sql` (gerado por `supabase/seed/gera-funcionarios-arvex.cjs`), voltas e `supabase/tests/fatia1/funcionarios_ia.sql` (13 testes)
- [x] **3.2** tokens da v4.1 no `apps/sede/src/estilo.css` (palco, rótulos, lista, ficha)
- [x] **3.3** camada de dados `apps/sede/src/dados/fonte.ts` (`dadosDaSede`): salas, tarefas, funcionários, rotinas, ligações e nome do coordenador; sem a fatia 1 no banco, a sede abre com aviso em vez de quebrar; demo em `dados/demo.ts`
- [x] **3.4** regras puras `apps/sede/src/regras/sede.ts`: status honesto (sem eventos, ninguém "trabalhando"), esfriamento max(0,25; 1 − N/14), passagens só entre salas diferentes com as duas tarefas abertas, contagem por status
- [x] **3.5** frase de estado por modelo fixo (4 regras, até 2 frases; texto exato do AC-17)
- [x] **3.6** 14 testes em `apps/sede/testes/regras.test.ts` (`npm test`, sem dependência; no CI)
- [x] **3.7** casca: `telas/Conta.tsx` (conta com salas vira sede, sem salas a tela simples), rota `#/conta/<conta>/sala/<sala>`, releitura ao voltar à aba e a cada 2 min
- [x] **3.8** Órbita `apps/sede/src/orbita/motor.ts` (motor da v4.1 em TypeScript) + `orbita/modelo.ts`: Gerente no centro, salas do cadastro (1–9; acima disso a lista vira a vista), bots como luas, passagens travadas em latão, sala fria perde cor, zoom para dentro da sala com portais de trava, parecer em lilás e passagem entre funcionários; painel com resumo da sala e ficha no molde do Alan (campo vazio = pendente)
- [x] **3.9** acessibilidade: alvo ≥ 44 px, camada HTML com `aria-label` em cada sala e funcionário, lista equivalente sempre no documento, Esc volta, sem animação com `prefers-reduced-motion`

## Testes
51 testes pgTAP verdes no Postgres local e no ensaio (fatia 0 + fatia 1), com volta e reaplicação.
20 testes da sede verdes (`npm --prefix apps/sede test`: 14 das regras, 6 do modelo da Órbita). Typecheck e build verdes; peso 134,5 KB gzip (orçamento 200 KB).
Capturas em modo demonstração: `telas/sa3-orbita-1440.png`, `sa3-sala-marketing-1440.png`, `sa3-orbita-390.png`, `sa3-sala-390.png`.

## Notas
- Na produção já existem as salas e as tarefas com sala (fatia 0 gravada em 08/12). A fatia 1 (funcionários) ainda **não** está na produção: ensaio dentro da produção verde em 08/12 (`supabase/aplicar/fatia1.mjs`); a gravação pelo agente foi bloqueada pelo modo automático → o Vitor roda `! powershell -ExecutionPolicy Bypass -File supabase/aplicar/gravar-fatia1.ps1`. Até lá a Órbita mostra salas, passagens e esfriamento reais, sem luas, e um aviso.
- Dado real de 08/12 (leitura da produção): a OF-01 (Oferta) segura Comercial (OF-14, OF-15) e Marketing (OF-02 a OF-05); nenhuma sala parada há 3+ dias; Financeiro sem histórico → a frase de estado fica "Oferta segura Comercial e Marketing."
- Decisões ainda não existem como dado (fila do OK é da fatia 1c): o número de decisões fica 0 e o Gerente mostra "nada esperando você".

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 08/12/2026 | @sm (River) · @po (Pax) | desenhada e validada (9/10) |
| 08/12/2026 | @data-engineer (Dara) | 3.1 feita: 13 testes novos verdes no local e no ensaio |
| 08/12/2026 | @dev (Dex) | 3.2–3.9 feitas: Órbita da v4.1 portada, regras com 14 testes, lista acessível, 134,5 KB; InReview |
| 08/12/2026 | @qa (Quinn) | gate CONCERNS (qa/SA-3-gate.yaml): 1 achado corrigido (cor inválida), +6 testes do modelo; pendente gravar a fatia 1 (ensaio na produção verde, supabase/aplicar/gravar-fatia1.ps1) |
| 08/12/2026 | @data-engineer (Dara) | **gravado na produção** pelo Vitor (gravar-fatia1.ps1, 14h48): 57 funcionários, 2 rotinas ligadas, 5 ligações, eventos/fila/semanas vazios e no Realtime, 95 tarefas intactas |
