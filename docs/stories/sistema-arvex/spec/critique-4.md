# Quarta crítica da especificação (v4) — sistema-arvex

> @qa (Quinn) · 07/12/2026 · task `spec-critique`, quarta rodada, sobre `spec.md` v4 (commits 27ce3b0 e c8da204), com `architect-resolutions.md` (rodada 3) e `requirements.json`, confrontada com a terceira crítica (commit 1028655). Detalhe em `critique-4.json`.

## Veredito: APPROVED · nota 4,0 de 5

| Dimensão | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| Precisão | 4 | 4 | 4 | 4 |
| Completude | 3 | 4 | 4 | 4 |
| Consistência | 3 | 3 | 3 | 4 |
| Viabilidade | 3 | 4 | 4 | 4 |
| Alinhamento | 4 | 4 | 4 | 4 |
| **Média** | **3,4** | **3,8** | **3,8** | **4,0** |

As 5 questões da terceira crítica fecharam, conferidas contra o código real do CRM (`updateLeadField` ~2060, `salvarEditVenda` ~4932, `loadProjetos` ~5097, `excluirTarefa` ~5468). Não sobrou problema grave nem médio. Ficam 3 pequenos, que entram como critério de aceite nas stories, sem nova rodada de spec.

## O que a v4 fechou

- **CRIT-24:** a conta acompanha a edição do expert enquanto for automática; expert normalizado; propagação para as filhas; registro de mudanças; portão da fatia 4 sobre a conta atual (AC-23).
- **CRIT-25:** a tarefa excluída some na leitura por uma regra do banco, sem mexer no `index.html`; o "excluir" antigo segue sem erro (AC-22).
- **CRIT-26:** a sala é recalculada quando muda a trilha.
- **CRIT-27:** regra antecipada esconde a conta ARVEX de quem não é membro, desde o passo 1, sem depender de aceite de risco.
- **CRIT-28:** a frase da recepção só considera salas com histórico.
- **DEC-10** (Dr. Alex e "Outro" → ARVEX, como histórico) está coerente no carimbo e no passo 1 da fatia 2.
- Rastreabilidade (Art. IV): ok. OQ-6 e OQ-7 seguem como pendências que travam só a fatia 2.

## Pequenos (LOW) — para a fase de plano

- **CRIT-29 · Gravar linha da ARVEX sem ser membro dá erro, não sucesso.** O CRM cria lead e venda com `.insert(...).select()`. Com a regra antecipada, quem não é membro da ARVEX e grava uma linha que vira ARVEX recebe erro de permissão. Não vaza nada, mas a spec diz que "a edição passa". Corrigir o texto e decidir se a opção ARVEX na lista de experts aparece só para Vitor e Gabriel.
- **CRIT-30 · Venda com expert digitado errado vai para a Cindy.** Venda e cliente de CS têm expert próprio e também um lead-mãe. Expert vazio ou não reconhecido vira Cindy mesmo quando o lead é da ARVEX, e o portão não acusa. Correção: nessas tabelas, expert não reconhecido herda a conta do lead; fechar no ensaio a lista real de grafias do expert.
- **CRIT-31 · Edge Functions que leem com a chave interna e devolvem dados ao usuário** (atendimento, Sales Coach) não passam pela regra antecipada. Inventariar e filtrar pela conta de quem chama antes do login de cliente (e antes, se a equipe da Cindy usa essas telas).

## Risco externo

As 4 funções expostas sem login foram corrigidas em produção em 07/12 (commit 10a918a). Fechado.

## Próximo passo

Fase 6: plano de implementação do @architect (`implementation.yaml`), com CRIT-29, CRIT-30 e CRIT-31 como critérios de aceite das stories da fatia 2 e do portão da fatia 4.
