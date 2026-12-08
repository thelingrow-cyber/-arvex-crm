# SA-0: Spike de /sede ao lado do CRM, com login único e instalação no iPhone

**Status:** InProgress
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Fatia:** spike (antes da fatia 0) · **Tamanho:** 1 dia, mais o pré-requisito de disco
**Executor:** @devops (Gage) em 1.1, 1.3 e 1.8 · @dev (Dex) em 1.2, 1.4, 1.5 e 1.6 · @data-engineer (Dara) em 1.7
**Fonte:** `spec/implementation.yaml → phase-1` · spec §3.1, CON-1, CON-8, DEC-6, NFR-4 · CRIT-5, CRIT-11, CRIT-14, CRIT-15, CRIT-20, CRIT-23
**Desenhada por:** @sm (River) em 07/12/2026

## Por quê

Antes de construir a sede, é preciso provar em 1 dia que ela vive ao lado do CRM sem quebrá-lo. Ela tem de usar o mesmo login, instalar no iPhone e receber dados ao vivo só da própria conta, com um peso que caiba no celular. Se algum desses pontos falhar, a decisão volta ao Vitor antes que se gaste uma semana.

## Escopo

**Entra:**
- esqueleto `apps/sede/` (Vite, React, TypeScript, vite-plugin-pwa) com base `/sede/`;
- uma prévia na Vercel que sirva `/sede/` e mantenha o CRM na raiz;
- a leitura da sessão do CRM dentro de `/sede`;
- o service worker restrito a `/sede/`;
- a instalação no iPhone;
- uma prova do Realtime com RLS num projeto de ensaio;
- a medição do peso inicial.

**Fica fora:**
- qualquer tela da sede, que é a SA-3 em diante;
- qualquer escrita no banco de produção;
- qualquer mudança no branch `main`, que é a produção do CRM;
- o CI, que é a SA-2.

## Critérios de aceite

- [ ] **AC-1:** com a prévia de `/sede` publicada, o CRM na raiz da prévia abre igual ao de hoje (status 200) e não registra nenhum service worker.
- [ ] **AC-2:** quem está logado no CRM abre `/sede` e vê o próprio e-mail, sem fazer login de novo.
- [ ] **AC-3:** em `/sede/`, `navigator.serviceWorker.getRegistrations()` devolve um único registro, com escopo `/sede/`. Na raiz, devolve uma lista vazia.
- [ ] **AC-4:** o app instalado no iPhone pela tela de início faz login por e-mail e senha e, fechado e reaberto, continua logado. Registrar com print.
- [ ] **AC-5:** no projeto de ensaio, quem assina pela conta A não recebe linhas da conta B; o UPDATE de `excluido_em` chega filtrado; e o que o DELETE entrega fica documentado.
- [x] **AC-6:** o JS inicial comprimido do esqueleto está medido. O orçamento de peso fica fixado (meta 200 KB, a validar) e as versões das dependências também.
- [x] **AC-7:** a estratégia de publicação (PD-2) está escolhida e registrada. É a opção que não muda o jeito de publicar o `index.html` do CRM.

## Tarefas

- [x] **1.1 Disco** (@devops com o Vitor): levantar o que ocupa o C: e propor uma lista do que liberar, sem apagar nada sem aprovação. Medir o espaço antes e depois e registrar em `plan/spike-disco.md`. Meta proposta: 5 GB livres.
- [x] **1.2 Esqueleto** (@dev): `apps/sede/package.json`, `vite.config.ts` (base `/sede/`, PWA com escopo `/sede/`) e `src/main.tsx`. Verificação: `npm --prefix apps/sede ci && npm --prefix apps/sede run build`, na Vercel ou localmente se houver disco.
- [ ] **1.3 Prévia** (@devops): Vercel servindo `/sede/` e o CRM na raiz, com rewrite apenas de `/sede/(.*)`, sem catch-all, e com `sw.js` e manifest sem cache. Decidir a PD-2. Registrar em `plan/spike-resultado.md`.
- [ ] **1.4 Login único** (@dev): `src/lib/supabase.ts` e `src/App.tsx` leem a sessão do CRM (mesma origem, mesma chave pública).
- [ ] **1.5 Escopo do service worker** (@dev): conferir o AC-3 na prévia.
- [ ] **1.6 iPhone** (Vitor, com o @dev): instalar, logar, fechar e reabrir. Print em `plan/spike-resultado.md`.
- [ ] **1.7 Realtime com RLS** (@data-engineer): tabela de teste no projeto de ensaio, nunca em produção, com dois usuários de contas diferentes. Script em `supabase/tests/spike/realtime_rls.sql`.
- [x] **1.8 Peso e versões** (@devops): medir, fixar as versões no `package-lock.json` e registrar o orçamento.

## Dependências

| Depende de | Quem | Situação |
|---|---|---|
| Lista do disco aprovada (1.1) | Vitor | **não precisou**: 11,7 GB livres, acima da meta |
| Projeto de ensaio do Supabase (1.7, OQ-13). Recomendação: projeto gratuito `arvex-crm-ensaio`, separado da produção | Vitor cria ou autoriza a criação na conta dele | **feito** em 08/12 (ref `sfmernwozkrkbdhkekyi`); o teste de Realtime da 1.7 ainda precisa de dois usuários de teste no ensaio |
| iPhone em mãos para o teste (1.6) | Vitor | aberto |

## Riscos

| Risco | Sinal | Volta |
|---|---|---|
| O service worker de `/sede` capturar a raiz e afetar o CRM | registro com escopo `/` | a PWA fica para depois e a sede vai como site no navegador |
| A instalação no iPhone não segurar o login (o armazenamento do app instalado é separado do Safari) | pede login a cada abertura | a sede segue no navegador e a decisão volta ao Vitor |
| **`main` e `master` divergem no CRM** (alerta de 10/07: `main` tem o módulo de Reuniões que o `master` não tem) | qualquer sincronização às cegas apagaria funções da produção | o spike não toca no `main`; a PD-2 escolhe uma estratégia que não depende de sincronizar o `index.html` |
| Falta de disco para instalar as dependências localmente | `npm ci` falha | build e prévia rodam na Vercel (CON-8) |

## Critério de pronto

Os ACs 1 a 7 estão marcados ou têm uma decisão registrada do Vitor no caso de falha. `plan/spike-resultado.md` traz as versões fixadas, o orçamento de peso, a PD-2 escolhida e os prints. O CRM em produção não foi alterado.

## Arquivos

- `docs/stories/sistema-arvex/plan/spike-disco.md`
- `docs/stories/sistema-arvex/plan/spike-resultado.md`
- `apps/sede/` (package.json, vite.config.ts, src/main.tsx, src/App.tsx, src/lib/supabase.ts)
- `vercel.json` (só na prévia, nunca no `main` antes da fatia 0)
- `supabase/tests/spike/realtime_rls.sql` (pendente, depende da OQ-13)

### File List (até agora)

- `apps/sede/package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- `apps/sede/src/main.tsx`, `src/App.tsx`, `src/lib/supabase.ts`
- `apps/sede/public/icone-180.png`, `icone-192.png`, `icone-512.png`
- `apps/sede/scripts/montar-saida.mjs`, `scripts/peso.mjs`
- `vercel.json`, `.gitignore` (saida-vercel/)
- `docs/stories/sistema-arvex/plan/spike-disco.md`, `plan/spike-resultado.md`

## Andamento (Dev Notes)

- **1.1:** 11,7 GB livres, sem nada a apagar (`plan/spike-disco.md`).
- **1.2:** esqueleto pronto. Typecheck e build passando.
- **1.3:** `vercel.json` e `montar-saida.mjs` prontos. A PD-2 foi escolhida: o build roda na Vercel pelo `master` e o `main` não muda. Falta conferir na URL de prévia depois do push.
- **1.4:** cliente Supabase com o mesmo projeto e a mesma chave do CRM. Falta o teste com login real (Vitor).
- **1.5:** verificado localmente no Chrome headless. O escopo é só `/sede/` e a raiz não fica controlada. Falta repetir na prévia.
- **1.6:** ícones, manifest e login dentro do app prontos. Falta o Vitor instalar.
- **1.7:** bloqueado pelo projeto de ensaio (OQ-13).
- **1.8:** 122 KB gzip; orçamento fixado em 200 KB.

## Validação @po (Pax), 07/12/2026

Checklist de 10 pontos: título claro ✔ · descrição do problema ✔ · ACs testáveis ✔ · escopo dentro e fora ✔ · dependências mapeadas ✔ · tamanho ✔ · valor (decidir antes de gastar uma semana) ✔ · riscos ✔ · critério de pronto ✔ · alinhamento ao épico e à fase 1 do plano ✔ → **10/10, GO**. Status passa de Draft para Ready.

## Change Log

| Data | Quem | O que |
|---|---|---|
| 07/12/2026 | @sm (River) | Story desenhada a partir de `implementation.yaml → phase-1` |
| 07/12/2026 | @po (Pax) | Validada com 10/10, GO. Status passa de Draft para Ready |
| 07/12/2026 | @devops + @dev | Status passa para InProgress. Feitos 1.1, 1.2 e 1.8; 1.3 e 1.5 verificados localmente |
