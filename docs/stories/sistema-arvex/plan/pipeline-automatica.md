# Pipeline automática do CRM (08/12/2026)

Pedido do Vitor: "colocar onde cada lead está de acordo com o estado da conversa; pode usar IA". Decisões dele: cada lead na
etapa certa; no fim do follow-up, nada é perdido sem o OK dele. Regra dele da pipeline v2 (24/08): **silêncio não é recusa**:
quem fez call, passou pelos follow-ups e sumiu vai para "Abordar no futuro", não para "Perdido".

## Duas partes
| Parte | Como | Quando |
|---|---|---|
| **Fatos** (sem IA, sem custo) | `pipeline_fatos()` no banco: venda → Fechado; call marcada → Agendado; "Abordar no futuro" na data → Conversando; aplica os perdidos aprovados | pg_cron, minuto 15 de cada hora |
| **Conversa** (com IA) | `tools/maquina/pipeline.py`: lê as conversas com mensagem nova (`pipeline_para_ler`), o Claude decide a etapa e o próximo passo, `pipeline_decidir` confere as travas | rodada manual por enquanto; depois, tarefa do Windows |

A IA roda pelo plano do Claude do Vitor (`claude -p`, Sonnet), em lotes de 6 leads. O crachá é o do funcionário **Follow-up**
(só ele lê e move a pipeline). Telefone não vai para a IA.

## Travas
- Não mexe em lead que uma pessoa moveu nas últimas 24 h.
- Nunca tira lead de Fechado ou Perdido.
- Fechado só com venda registrada; se a conversa diz que pagou, vai para a fila do OK ("registrar a venda").
- Perdido só com o OK do Vitor na fila; a próxima rodada de fatos aplica com o motivo.
- Agendado só com call registrada; se o lead topou e não há call, aviso na fila.
- Call feita e follow-ups exigem próximo passo (como o CRM já exige); Abordar no futuro exige data.
- Confiança abaixo de 0,7: não mexe.
- Toda mudança: `status_history` com por = `pipeline-auto` e `pipeline_mudancas` com o motivo.

## Números de 08/12 (só contagem)
- Fatos hoje: 35 "Abordar no futuro" já na data → Conversando.
- Conversa: 49 leads escreveram depois de entrar na etapa e estão parados; mensagens chegando (416 em 7 dias).
- Pipeline parada: mudanças feitas por pessoas caíram de 446 (agosto) para 65 (novembro).

## Ligar (passos do Vitor)
1. `! node supabase/aplicar/pipeline.mjs --gravar` (backup de status e campos de cada lead antes).
2. `! node supabase/aplicar/token.mjs gerar follow-up --rotulo 'máquina do Vitor' --gravar`
3. Prévia: `! python tools/maquina/pipeline.py --limite 10` → conferir com a Thalita e o Gabriel.
4. Aplicar: `! python tools/maquina/pipeline.py --aplicar`

## Registro
- 08/12 17h58: gravada na produção pelo Vitor (backup dos 854 leads).
- 08/12 18h15: **primeira rodada dos fatos pelo pg_cron: 35 leads volta_depois → contato**, todos com por = pipeline-auto no histórico.
- 08/12: correção gravada: mantendo a etapa, a IA só preenche o próximo passo vazio (nunca troca o que uma pessoa escreveu).
- 08/12: prévia da conversa (10 leads, duas vezes): IA prudente; trava a maior parte por falta do lado da equipe na conversa. Pendente: saber por onde o time fala com os leads.
