# Sistema ARVEX — avaliação de complexidade e impacto

> Fase 2 do Spec Pipeline · @architect (Aria) · 07/12/2026
> Entrada: `requirements.json` · Saída formal: `complexity.json`
> Banco consultado só em leitura. Nenhum código, migration ou deploy foi feito.

## Resultado: COMPLEX (22 de 25)

| Dimensão | Nota | Por quê, em uma linha |
|---|---|---|
| Escopo | 5 | app novo + 20 tabelas + 23 funções SQL + 9 Edge Functions + n8n + scripts |
| Integração | 4 | login com papel por conta, webhooks (Respondi, Kiwify, WhatsApp, Meet), n8n |
| Infraestrutura | 4 | schema muda em quase tudo e os dados migram para a conta Cindy |
| Conhecimento | 4 | multi-conta com cliente logado é padrão novo aqui; front moderno também |
| Risco | 5 | é o núcleo e a operação da Cindy está em produção |

Pela task, o caminho é o completo: pesquisa → spec → crítica → revisão → segunda crítica → plano.

## O que mais muda o plano

1. **Hoje não existe "conta" em lugar nenhum.** Zero colunas de conta no banco; o papel (admin, cs, financeiro) é global, em `profiles`. Tudo o que separa a Cindy hoje é uma coluna de texto `expert`.
2. **A migração da Cindy tem chave, mas com buraco.** A coluna `expert` existe em `leads`, `vendas`, `clientes_cs` e `agente_sdr`, mas **435 dos 854 leads estão com ela vazia** e `vendas` tem valores soltos ("", "Cindy", "VICTOR P"). A suposição "tudo é da Cindy" (ASM-1) precisa de uma regra decidida pelo Vitor antes de migrar.
3. **A sede precisa morar no mesmo domínio do CRM.** O login do Supabase fica guardado no navegador por domínio. Se a sede for outro endereço, a pessoa loga duas vezes. Servindo a sede em `arvex-crm.vercel.app/sede` (ou num domínio próprio para os dois), o login é um só.
4. **O Viziom não serve de base.** A plataforma white-label isola as óticas filtrando no navegador (`contaId` em ~160 consultas) e roda num workflow n8n único. Aproveita-se só o conceito (conta → usuários → plano), não o código.
5. **Metade do status automático já existe.** `projetos_tarefas` já tem executor, responsável, status e `atualizado_em`; o gerente já lê 5 fontes (estado do maestro, CURRENT.md, aulas, pendências, output). Falta um registro onde cada funcionário anota "comecei" e "terminei".

## Impacto no arvex-crm (o que precisa aprender "conta")

| Tipo | Itens |
|---|---|
| Tabelas (20) | leads · leads_audit · status_history · vendas · parcelas · clientes_cs · cs_checks · meetings · sales_knowledge · agente_sdr · agente_sdr_historico · sdr_followups · sdr_midias · conversa_estado · lembretes_call · lembretes_config · evo_sync_state · projetos_frentes · projetos_tarefas · cdb_* (Cindy de Bolso, 4 tabelas) |
| Views (3) | calls_agendadas · checks_hoje · v_followups_devidos (já com `security_invoker`; herdam a regra das tabelas) |
| Funções SQL | is_admin · is_cs_or_admin · is_financeiro_user · pode_frente · tem_projetos · handle_new_user e as que gravam em leads, CS e parcelas: viram verificação de "membro desta conta com tal papel" |
| Edge Functions (9) | sdr-webhook · respondi-webhook · lembrete-call · evolution-proxy · ingest-meeting · analyze-meeting · coach-chat · distill-knowledge · cindy-de-bolso: as que recebem dados de fora precisam carimbar a conta |
| Automações | fluxos n8n do agente SDR (F1–F4, outbound, lembrete) · `tools/maquina/gerente.py` e maestro |
| Front | `docs/crm/index.html` (53 consultas diretas a tabelas) |

Tabelas novas previstas: `contas`, `membros` (pessoa × conta × papel), `funcionarios_ia` (ficha), `eventos_trabalho` (quem fez o quê e quando), `semanas`, `fila_ok`.

## Recomendações (para decisão na fase de plano)

**OQ-1 — status dos funcionários de IA sem digitação humana**
- Uma tabela de eventos (`eventos_trabalho`: funcionário, tarefa, "começou / terminou / esperando OK", fonte, hora) e **um único jeito de escrever nela**: um pequeno comando (`registrar`) que as sessões do Claude e os scripts chamam ao começar e ao terminar.
- Ligar primeiro nas fontes que já rodam: maestro e gerente (`.estado.json`, pendências), edição de vídeo (`tools/video-recut`), radar e um hook de commit que lê o código da tarefa no `[OF-13]` / `[story]` da mensagem.
- Regra de exibição honesta: evento recente → "trabalhando"; item na fila do OK → "esperando OK"; `atualizado_em` antigo → "parado há N dias"; sem dado → "sem notícia". Nunca inferir de conversa.

**OQ-2 — front da sede**
- **App novo, separado do index.html**, no mesmo projeto Supabase e **no mesmo domínio** (rota `/sede` via rewrite da Vercel), para o login ser um só.
- Stack sugerida: **Vite + TypeScript + React**, com uma biblioteca de animação para a sensação de espaço, instalável no celular (PWA). React já é conhecido na casa (Lingrow); TypeScript dá segurança para o modelo de contas.
- O index.html atual **fica congelado** e vira, de início, a sala Comercial/CS/Financeiro da conta Cindy, aberta a partir da sede. Ele migra para o app novo sala por sala, depois.

**OQ-4 — Viziom**: não reaproveitar código (isolamento no navegador, n8n monolítico, auditoria de RLS das 37 tabelas pendente). Reaproveitar só o vocabulário e o modelo conta → usuários → plano.

## Fatias: ordem ajustada

| # | Fatia | Por quê nesta posição |
|---|---|---|
| 0 | **Fundação**: tabelas `contas` e `membros` com só a conta ARVEX, regra de acesso por membro nas tabelas novas, app vazio no mesmo domínio | a sede já nasce no modelo certo; não toca na Cindy |
| 1 | **Sede**: salas, funcionários e fichas, semana (lendo `projetos_*`), fila do OK, sala que esfria | a primeira coisa que o Vitor quer abrir |
| 2 | **Migração Cindy em 4 passos**: (a) `conta_id` opcional + preenchimento, (b) regras novas convivendo com as antigas, (c) Edge Functions e n8n carimbando a conta, (d) retirar as regras antigas | cada passo tem volta; a operação não para |
| 3 | Sala Clientes + chaves dos diretores | precisa das contas reais |
| 4 | **Login de cliente** | só depois do teste automático de acesso cruzado passar |
| 5 | Funcionários instalados no cliente | depende de tudo acima |

**Riscos principais:** vazamento entre contas na fatia 4 (mitigar com teste automático de acesso cruzado no banco); migração parar a operação da Cindy (passos reversíveis, um por vez); status virar digitação manual e morrer (OQ-1 antes da fatia 1); as frentes do Vitor que não são ARVEX (Lingrow, Viziom, marca pessoal) estão em `projetos_frentes` e precisam de destino (OQ-3).

## Próxima fase

Pela task: **research** (@analyst, fase 3b), em paralelo com o conceito visual (fase 3a). Pesquisa sugerida: isolamento multi-conta no Supabase com cliente logado e teste de acesso cruzado; referências de "espaço" (Linear, Arc, escritórios virtuais, equipe do Alan); PWA com Vite.
