# EPIC-SA: Sistema ARVEX (a sede e as contas por cliente)

**Status:** Em andamento · **Prioridade:** Alta · **Owner:** Vitor e Gabriel (diretores)
**Criado:** 07/12/2026 por @pm (Morgan)
**Fonte:** `docs/stories/sistema-arvex/spec/spec.md` v4 (aprovada, nota 4,0) · plano `spec/implementation.yaml` (aprovado em 07/12) · [emenda-01](../stories/sistema-arvex/spec/emenda-01-visual-v4.md) (visual v4) · [emenda-02](../stories/sistema-arvex/spec/emenda-02-reaproveitamento.md) (reaproveitamento e ordem) · [emenda-03](../stories/sistema-arvex/spec/emenda-03-salas-como-dado.md) (salas e funcionários como cadastro) · [emenda-04](../stories/sistema-arvex/spec/emenda-04-modelo-alan.md) (modelo do Alan: bots, especialistas, Gerente no centro)
**Referência visual:** `docs/stories/sistema-arvex/prototipo-v4/`

---

## Objetivo

Construir a **sede da ARVEX**: o lugar onde os dois diretores e os funcionários de IA trabalham e onde se vê, de verdade, quem está fazendo o quê em cada sala. O mesmo sistema passa a separar as **contas**: a Sede ARVEX, a Cindy, os clientes e os outros projetos do Vitor. Cada pessoa entra só na conta da qual é membro.

## Problema

As tarefas vivem no módulo Projetos do CRM, mas não existe um lugar que mostre a empresa operando: quem trabalha, o que travou, o que espera os diretores. A operação da Cindy divide o mesmo banco com a ARVEX, sem separação por conta. Os funcionários de IA trabalham sem deixar rastro visível.

## Critério de sucesso do épico

- O Vitor e o Gabriel abrem `/sede` (celular e computador, mesmo login do CRM) e entram pela Órbita, que mostra as 6 salas, quem está nelas e o que travou, tudo a partir dos dados reais.
- O status dos funcionários de IA muda sozinho com eventos reais, sem ninguém digitar.
- A semana é aberta na segunda e fechada na sexta dentro da sede, com a fila do OK de cada diretor.
- A Cindy vira uma conta própria sem parar a operação. A equipe dela nunca vê a ARVEX.
- O cliente loga e vê só a conta dele, depois que o portão de segurança passar.

## Regras do épico

1. Cada fatia vai ao ar antes da próxima começar.
2. Toda escrita no banco de produção e toda publicação passam pelo OK do Vitor no momento.
3. Build, testes e prévias rodam na Vercel e no CI, não no computador do Vitor.
4. Ciclo de cada story: `@sm *draft → @po *validate → @dev/@data-engineer → @qa gate → @devops push`.

---

## Stories

| ID | Story | Fatia | Executor | Depende de | Status |
|---|---|---|---|---|---|
| SA-0 | Spike: /sede ao lado do CRM, login único e instalação no iPhone | spike | @devops + @dev | disco liberado (1.1) | **Ready** · 1.1 em andamento |
| SA-1 | Fundação de contas: contas, membros, salas como cadastro e conta/área nas tarefas | 0 | @data-engineer | SA-0 | **InReview** · 38 testes verdes no ensaio (pgTAP real); QA CONCERNS, liberada para aplicar na SA-2 |
| SA-2 | App /sede no ar com seletor mínimo e CI | 0 | @dev + @devops | SA-1, OQ-9 | **InProgress** · app e CI feitos; fatia 0 com ensaio verde na produção, gravação com o Vitor |
| SA-3 | Sede 1a: casca, Órbita de entrada, passagens e esfriamento | 1a | @dev (+ @data-engineer) | SA-2 | **InReview** · QA CONCERNS: Órbita com dados reais no app; falta gravar a fatia 1 na produção (gravar-fatia1.ps1) |
| SA-4 | Sede 1a: zoom por sala, Mesa, fichas e acesso ao Conteúdo | 1a | @dev + @devops | SA-3 | **InReview** · menu, Mesa, ficha por link, 16 testes de tela; publicar no main espera o OK |
| SA-5 | Eventos dos funcionários de IA: tokens e registrar-evento | 1b | @data-engineer + @dev | SA-4 | **InReview** · 87 pgTAP verdes no ensaio; falta gravar (gravar-fatia1.ps1) e publicar a função |
| SA-6 | Fontes de eventos, sede ao vivo, sessões na Mesa e aba Estrutura | 1b | @dev | SA-5 | **InReview** · scripts ligados, Realtime, Estrutura; ponta a ponta depois de gravar e publicar |
| SA-7 | Semana e fila do OK na sede | 1c | @data-engineer + @dev | SA-6 | **InReview** · semana, fila por pessoa em lote, Gerente grava a fila; primeira semana real depois de gravar |
| SA-8 | Preparação da migração: ensaio, acesso cruzado no CI, grafias do expert e saída das Edge Functions | prep | @devops + @data-engineer | SA-15 (emenda-02) | **InProgress** · acesso cruzado no CI, grafias e inventário prontos; falta OK do Vitor (mapa, cópia no ensaio) |
| SA-9 | Migração Cindy, passo 1: conta em tudo e a ARVEX invisível para a equipe da Cindy | 2 | @data-engineer + @dev + @devops | SA-8, OQ-6/7 | — |
| SA-10 | Migração Cindy, passos 2 e 3: regras por conta e gravação explícita | 2 | @data-engineer + @dev + @devops | SA-9 (+7 dias) | — |
| SA-11 | Migração Cindy, passo 4 e seletor completo | 2 | @data-engineer + @dev + @devops | SA-10 | — |
| SA-12 | Sala Clientes (a Cindy entra como cliente; ficha no modelo do CS) | 3 | @data-engineer + @dev | SA-7 (emenda-02) | **InReview** · cartão por cliente, saúde, só diretores da ARVEX |
| SA-13 | Portão de segurança e chaves dos diretores (modelo de contas da Viziom) | 4 | @data-engineer + @dev | SA-11 (emenda-02) | — |
| SA-14 | Login de cliente (tela nova no padrão v4) | 4 | @dev + @devops | SA-13 | — |
| SA-15 | Funcionários instalados no cliente (resumo no cartão) | 5 | @data-engineer + @dev | SA-12 e SA-6 (emenda-02) | **InReview** · tipo instalado, resumo sem construção no cartão |

**Ordem de execução (emenda-02):** SA-0 → SA-7 → SA-12 → SA-15 → SA-8 → SA-11 → SA-13 → SA-14. Reaproveitamento: código da v4 na SA-3/SA-4; modelo de contas da Viziom na SA-1/SA-13/SA-14; modelo do CS na SA-12.

O detalhe de cada story (subtasks, arquivos, verificação) está em `spec/implementation.yaml → storiesProposta`. O @sm desenha cada uma quando a anterior estiver perto do fim.

## O que depende do Vitor

| Antes de | O que | Situação |
|---|---|---|
| SA-0 | aprovar a lista do que liberar no disco; instalar a prévia no iPhone | aberto |
| SA-0 | onde roda o ensaio do banco (OQ-13): projeto Supabase separado ou branch | **feito** (08/12): `arvex-crm-ensaio`, gratuito, us-west-2 |
| SA-2 | onde roda o CI (OQ-9) | **feito** (08/12): GitHub Actions do repositório |
| SA-3 | aprovar o protótipo da sede | **feito** (v4, 07/12) |
| SA-7 | ritual de segunda e sexta combinado com o Gabriel | aberto |
| SA-9 | papéis e lista nominal da equipe da Cindy (OQ-6/7); grafias do expert; janela de cada passo | aberto |
| SA-14 | qual cliente recebe login primeiro | aberto |
| SA-15 | quais funcionários estão instalados em qual cliente | aberto |

## Riscos principais

Ver `spec/implementation.yaml → riscos`. Os dois que mais pesam: a ARVEX aparecer para a equipe da Cindy durante a migração, e a operação da Cindy parar num passo. Os dois são mitigados com ensaio antes de cada passo, volta pronta e o teste de acesso cruzado no CI.

## Change Log

| Data | Quem | O que |
|---|---|---|
| 07/12/2026 | @pm (Morgan) | Épico criado a partir do plano aprovado e da emenda-01 |
