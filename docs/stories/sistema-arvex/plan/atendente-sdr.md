# Agente SDR nas Conversas — reaproveitando o atendente da Viziom

Pedido do Vitor (08/12/2026): "nas conversas, quero que a gente tenha esse agente e pegue boa parte do código da Viziom; se precisar criar instância (e n8n), crie".

## O que existe hoje (verificado em 08/12)

- **Instância do WhatsApp:** `arvex-agente-sdr` já existe na Evolution (servidor da Viziom), estado **"connecting"** — nunca escanearam o QR. Webhook dela: `MESSAGES_UPSERT` → ponte F1 do n8n (só cria o lead e grava a mensagem; não responde).
- **Duas versões do cérebro, nenhuma no ar:** o fluxo F2 no n8n (rascunho, nunca publicado) e a Edge Function `sdr-webhook` (construída 15/09, nunca publicada). A Carol nunca respondeu ninguém.
- **A sede já mostra a conversa** (aba Conversas e Ao vivo) a partir de `agente_sdr_historico`, e já assume/devolve pelo `leads.agente_pausado`.

## O que vem da Viziom (`SAASOPTICO/viziom-core/src`, ~3 mil linhas, em produção nas óticas)

| Peça | Arquivos | Traz? |
|---|---|---|
| Entrada: interpretar o evento da Evolution (texto, áudio, foto, de quem é) | `atendimento/interpretarEvento.ts`, `services/eventoEvolution.ts` | sim, como está |
| Laço do trabalhador: fila, janela para juntar mensagens seguidas, concorrência, trava por telefone | `atendimento/laco.ts`, `processadores.ts`, `trava.ts` | sim; troca só o repositório |
| Envio pela Evolution, dividir resposta em balões | `atendimento/provedorEvolution.ts`, `dividirResposta.ts` | sim, como está |
| Cérebro: prompt em camadas, histórico com resumo, intenção, validação da saída com resposta segura, custo por chamada | `agente/agenteIA.ts`, `prompt.ts`, `historico.ts`, `intencao.ts`, `validarSaida.ts`, `persona.ts`, `motor.ts` | sim; tira o que é de ótica |
| Áudio e foto (transcrição, descrição) | `agente/midia.ts` | sim |
| Ferramentas | `agente/ferramentas.ts` | adaptar: `abrir_atendimento` (pausa a IA e avisa a equipe), `avisar_humano`, `mover_card` (só para frente, mesmas etapas do pipeline), `registrar_agendamento` → call marcada. Saem: agenda da loja, exame de vista, campanhas |
| Repositórios (tabelas `SAAS_*`, `conversa_ia`, `caixa_saida`) | `atendimento/repositorio.ts`, `agente/repositorio.ts` | **reescrever** para as tabelas da ARVEX |

## Como fica na ARVEX

- **Onde roda:** um trabalhador próprio (container no mesmo servidor, stack separada, como o viziom-core). Sem n8n no caminho. Banco = Supabase da ARVEX; nunca o da Viziom.
- **Grava onde a sede já lê:** a conversa em `agente_sdr_historico` (mesmo formato), as mudanças de etapa em `leads.status` com `por = agente-sdr` (o trigger grava `status_history`), o trabalho em `eventos_trabalho` (funcionário `agente-sdr`, aparece na Órbita) e os pedidos de decisão na fila do OK.
- **Respeita a equipe:** lead com `agente_pausado` não recebe resposta da IA; `abrir_atendimento` pausa e avisa; a Thalita assume e devolve pela sede.
- **Tabelas novas (migration, OK do Vitor):** fila de eventos de entrada e caixa de saída (as duas da Viziom, enxutas), RLS só `service_role`.
- **Configuração do agente:** a linha que já existe em `agente_sdr` (instruções, conhecimento, cadência) vira a "ficha" do prompt.

## Decisões do Vitor (08/12/2026)

1. **Código em repositório PRIVADO `arvex-atendente`** (fora do repo público da ARVEX; o atendente é produto da Viziom). Pasta local: `Desktop/arvex-atendente`.
2. **Modelo: Claude pela API** (chave da Anthropic da ARVEX, em variável de ambiente; nunca no chat nem no repo). O cérebro da Viziom ganha um adaptador para o Claude.
3. **Número: o da Thalita/SDR** — o mesmo que os leads já usam. A Thalita continua vendo tudo no celular; a IA para quando ela assume.
4. **Publicar** (container + trocar o webhook da instância): só com OK no momento.

## Ordem

1. Portar as peças genéricas + repositórios ARVEX + testes (sem enviar nada; modo "teste" igual ao da Viziom).
2. Migration da fila/caixa de saída (ensaio → OK → produção).
3. Rodar em modo teste com uma lista de telefones permitidos (trava por telefone da Viziom) e só o número do Vitor.
4. QR do número, troca do webhook, liga para todos.
5. Desligar de vez a ponte F1 do n8n e apagar o rascunho F2 e a `sdr-webhook` (um caminho só).
