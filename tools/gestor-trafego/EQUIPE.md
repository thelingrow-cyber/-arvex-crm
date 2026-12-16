# Equipe de tráfego da Arvex Growth — um funcionário por operação

> Pedido do Vitor (16/12/2026): "o agente faça o máximo; se tiver que ter outros funcionários dentro de cada operação, teremos".
> Todos leem o mesmo cérebro (`agente.md` + `conhecimento/`). Cada um tem fonte, ferramenta e escopo estreito.
> Diretor: Vitor. Canal: WhatsApp "Você" (máquina) e, na Sede, a fila do Gerente.

| # | Funcionário | Faz | Ferramenta | Autonomia hoje | Estado |
|---|---|---|---|---|---|
| 1 | **Recepcionista** (onboarding) | conduz a ótica nova pelas 11 etapas de `onboarding.md`, confere cada portão | WhatsApp da loja (Viziom) + `meta_ads.conta()` | conversa sozinho; avisa o diretor se travar 48 h | desenhado |
| 2 | **Leitor** (analista) | leitura diária de vigilância e leitura semanal de segunda, com propostas numeradas | `leitura.py` (API da Meta → agente) | só lê e propõe | **pronto, falta a chave da Meta** |
| 3 | **Operador** | executa o que o diretor aprovou ("pode N"): pausar, ativar, mudar orçamento | `meta_ads.mudar_status()` / `orcamento_diario()` com trava por hora e registro | só com "pode N" | código pronto, falta ligar ao "pode" |
| 4 | **Diretor de criativos** | transforma o pedido de criativos em briefing, roteiro para o dono gravar e pedido de edição | molde de `criativos.md` + máquina de roteiro/edição | sozinho até o briefing; vídeo segue o fluxo da máquina | a ligar |
| 5 | **Relator** | relatório semanal e mensal ao dono da ótica, em linguagem de loja (e vídeo mensal, aula 08) | leituras salvas + dados da Viziom | rascunho; o diretor aprova antes de enviar | a ligar |
| 6 | **Elo Viziom** | junta conversa → venda por anúncio (o `source_id` que a Viziom grava é o ID do anúncio) e devolve ao Leitor | banco da Viziom (leitura) | só leitura | a ligar |

## Na Sede (16/12/2026, SA-16)

A Growth é uma empresa com sede própria (conta `growth`), com 6 salas: Comercial · Onboarding · Tráfego · Criativos · Relacionamento · Financeiro.
O Leitor é o **Gestor de tráfego**, na sala Tráfego (decisão do Vitor: ele é uma das partes). No centro fica o **Gerente da Growth**: placar das 8h e a fila do OK de todas as salas. Entraram 8 funcionários que completam as áreas: **Vigia das contas** (sem IA, todo dia), **SDR da Growth**, **Cobrança da Growth**, **Suporte da Growth** e **Sucesso das óticas** (CS), **Auditor do atendimento** (a loja converte o que o anúncio traz?), **Ficha do Google** (aula 11) e **Radar da concorrência**. São 15 no total; o editor de vídeo é a máquina da ARVEX.
Fonte única: `supabase/seed/gera-growth.cjs` (fichas em `docs/organizacao/growth/`). O projeto GR traz o que falta para a 1ª ótica.
Cada ótica vira cliente da Growth (cartão próprio), não conta (GR-14).

## Ordem de ligar

1. **Leitor**: assim que a chave da Meta estiver salva (`conectar_meta.py`) e a ótica cadastrada em `clientes.json`.
2. **Operador**: o "pode N" que já existe no maestro da máquina passa a chamar o `meta_ads`.
3. **Elo Viziom**: liga o custo por venda, que é a métrica principal do método (D95).
4. **Recepcionista**, **Diretor de criativos** e **Relator**, conforme o primeiro cliente entrar.

## Regras comuns

- Ninguém gasta, publica ou muda orçamento sem "pode N". A autonomia sobe por regra escrita, depois que a equipe acertar seguidamente.
- Toda escrita na Meta fica registrada em `%LOCALAPPDATA%\ARVEX\gestor-trafego\escritas.jsonl` (quem aprovou, o quê, quando).
- Dado de uma ótica não vai para outra; aprendizado vira regra geral.
- Chaves só em arquivo local ou variável de ambiente; nunca no chat nem no git.
