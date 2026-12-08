# CRM → Sede: migração módulo a módulo

Decisão do Vitor (08/12/2026): **o CRM deixa de existir; tudo acontece e é registrado na Sede.**

## Primeiro: a sala Comercial AO VIVO (esclarecimento do Vitor, 08/12)

A sala Comercial não é o CRM redesenhado. É a **versão visual** para a Thalita (e o Vitor) **acompanhar** a operação e **se meter quando quiser**:

- **Pipeline ao vivo:** os cards se movem na frente dela quando um agente (ou alguém) muda a etapa; cada card mostra quem moveu (IA ou pessoa) e há quanto tempo.
- **Conversas ao vivo:** o agente respondendo o lead aparece no chat em tempo real; ela lê sem interromper.
- **Atividade dos agentes:** o que cada funcionário de IA está fazendo agora (Agente SDR, Follow-up, pipeline automática).
- **Se meter:** assumir a conversa (a IA para naquele lead — takeover que já existe no banco), responder, mover o card na mão, devolver para a IA.

Acompanhar é o padrão; intervir é exceção, sempre registrada (quem, quando, o quê).
Realidade hoje: quem move cards sozinho é a pipeline automática (fatos de hora em hora + IA do Follow-up); o Agente SDR está parado. A sala mostra o que de fato acontece — sem simulação na produção (só no `?demo=1`).

## O que sai e o que fica

- **Sai:** a tela `docs/crm/index.html` (6.322 linhas, 11 telas, publicada na raiz do arvex-crm).
- **Fica, sem mudança:** o banco Supabase (leads, status_history, vendas, parcelas, meetings, clientes_cs, agente_sdr, conversa_estado, projetos_*), as Edge Functions (evolution-proxy, analyze-meeting, coach-chat, distill-knowledge, registrar-evento), os fluxos do n8n, o Agente SDR, o meet transcriber, os crons (lembrete de call, pipeline-fatos).
- Não há migração de dados: a Sede lê e grava nas MESMAS tabelas. O que muda é onde a pessoa clica.

## Onde cada tela do CRM vai morar

| Tela do CRM | Vira | Sala | Quem usa hoje |
|---|---|---|---|
| Relatório de Movimento | aba **Relatório** | Comercial | admin |
| Pipeline (10 etapas, arrastar) | aba **Pipeline** | Comercial | SDR, closer, admin |
| Leads (lista + detalhe) | aba **Leads** (detalhe no painel lateral) | Comercial | todos do comercial |
| Por Expert | some: cada expert já é uma empresa no seletor | — | admin |
| Atendimento (WhatsApp) | aba **Atendimento** | Comercial | SDR |
| Agente SDR (config) | ficha do funcionário Agente SDR | Comercial | admin |
| Reuniões / Coach | aba **Reuniões** | Comercial | closer, admin |
| CS — Cindy | aba **Carteira** | Mentoria (Cindy) | CS |
| Financeiro — Cobranças | aba **Cobranças** | Financeiro | Vitor, Gabriel, Pacheco |
| Financeiro — Clientes | aba **Clientes** | Financeiro | idem |
| Projetos | **Mesa** (ganha criar/mover/editar tarefa) | todas | diretores |

Cada sala ganha abas no topo da vista dela: **Visão** (o que existe hoje: Órbita da sala, quem está, tarefas) + os módulos. Visual: o do protótipo v4.1 (prototipo.css), nada do CRM antigo.

## Regras escondidas na tela do CRM que NÃO podem se perder

Levantadas do index.html; cada uma vira critério de aceite do módulo.

- **Pipeline:** mover para Perdido pede motivo; para Agendado pede data da call; para Fechado abre a venda (valor, parcelas); "volta_depois" pede a data de reabordar. Reordenar na coluna grava `posicao`. Soma em R$ por coluna. Avisos: "Xh sem contato" em Novo, "Xd parado" nas etapas de fechamento, "retomar hoje/atrasada" em Abordar no futuro. Card "Em CS" e botão → CS (`mover_lead_para_cs`). Mudança de etapa grava `status_history` (trigger) — e agora a autoria aparece: pessoa ou `pipeline-auto` (IA).
- **Etapas:** ids do banco não mudam (`quente` = "Call feita", `call` = "Agendado"); `qualificado`/`followup` só existem no histórico.
- **Papéis:** admin vê tudo; `cs` só vê o CS; Financeiro só Vitor, Gabriel e Pacheco (flag, não papel); Agente SDR e Por Expert só admin. Na Sede isso vira papel por empresa (membros_contas) + permissão por módulo.
- **Ao vivo:** o CRM atualiza pelo Realtime e segura o redesenho enquanto um card está sendo arrastado.
- **Atendimento:** conversa pela `evolution-proxy` (instância da empresa, nunca a global), `conversa_estado`, tomar a conversa da IA (takeover).
- **Financeiro:** `atualizar_status_parcelas`; Cobrança da Sede respeita o marco zero de 08/12.

## Pré-requisitos (antes do 1º módulo com leads)

1. **Leads com empresa:** aprovar o mapa de grafias do expert (`20270125000100_expert_mapa.sql`, SA-8) → leads da Cindy na empresa Cindy; Dr. Alex/Outro no histórico da ARVEX. Sem isso, o módulo mostraria leads de todos para todos.
2. **Equipe na empresa certa:** Thalita, closers e CS entram como membros da empresa Cindy com papel (sdr, closer, cs) — SA-9.
3. **Empresas gravadas:** `20270201000100_contas_cindy_viziom.sql`.

## Ordem

1. **Pipeline** (uso diário, onde a IA já move leads: mostrar quem moveu cada card).
2. **Leads + detalhe do lead** (o detalhe é aberto pelo Pipeline).
3. **Atendimento.**
4. **Relatório** + **Desempenho dos funcionários de IA** (dados reais: eventos, fila do OK, movimentos da IA desfeitos pela equipe).
5. **Reuniões/Coach.**
6. **Cobranças + Clientes** (sala Financeiro).
7. **Carteira do CS** (sala Mentoria da Cindy).
8. **Mesa editável** (substitui o Projetos).
9. **Desligar o CRM:** a raiz do arvex-crm passa a abrir /sede; o index.html antigo fica no git.

## Funcionando em paralelo

O CRM continua no ar até cada módulo ser trocado e a equipe usar uma semana na Sede sem voltar. Mesmos dados, então mexer em um aparece no outro na hora (Realtime). Nada de "dia da virada" para a equipe.
