# Terceira crítica da especificação (v3) — sistema-arvex

> @qa (Quinn) · 07/12/2026 · task `spec-critique`, terceira rodada, sobre `spec.md` v3 (commit a2ae61b), com `architect-resolutions.md` (rodada 2) e `requirements.json`, confrontada com a segunda crítica (commit 6e08e5a). Detalhe completo em `critique-3.json`.

## Veredito: NEEDS_REVISION · nota 3,8 de 5

| Dimensão | v1 | v2 | v3 |
|---|---|---|---|
| Precisão | 4 | 4 | 4 |
| Completude | 3 | 4 | 4 |
| Consistência | 3 | 3 | 3 |
| Viabilidade | 3 | 4 | 4 |
| Alinhamento | 4 | 4 | 4 |
| **Média** | **3,4** | **3,8** | **3,8** |

Nenhum problema grave. As 8 questões da segunda crítica foram tratadas: 6 fechadas e 2 parciais. Conferindo a v3 contra o código do CRM atual, apareceram **2 problemas médios novos**, ambos estreitos. Pela regra da task, problema médio pede revisão antes do plano.

## O que a v3 fechou

- **CRIT-17, 18, 19, 21 e 23** fechadas.
  - A conta da tarefa vem da frente, e frente sem conta é recusada.
  - A coluna `area` fica separada da trilha (Social media e MP vão para Marketing).
  - A DEC-7 foi revista com a DEC-8 e a DEC-9.
  - O commit é atribuído pelo trailer ou pelo responsável da tarefa.
  - Os 200 KB viraram meta a validar no spike.
- **CRIT-22** fechada: frase da recepção por modelo fixo, com texto exato no AC-17.
- **CRIT-16** e **CRIT-20** ficaram parciais (ver abaixo).
- Rastreabilidade (Art. IV): ok.
- **OQ-14** (Dr. Alex e "Outro") está registrada como bloqueante só do passo 1 da fatia 2 e não trava esta aprovação.

## Problemas novos médios (MEDIUM)

- **CRIT-24 · A conta é decidida na criação, mas o expert muda depois.** O carimbo só age quando a linha é criada. No CRM atual, o expert do lead e o da venda podem ser editados depois; na venda, o campo é texto livre.
  - Exemplo: um lead que chega pelo Respondi sem expert é marcado como Cindy. Se alguém trocar o expert para "ARVEX", ele **continua na conta Cindy**.
  - O portão da fatia 4 não pega esse caso, porque a conta derivada na criação era mesmo a Cindy. O lead da ARVEX ficaria visível para a equipe da Cindy quando ela passar a logar.
  - **Correção:** refazer o carimbo também quando o expert mudar, enquanto a conta for automática, propagando às linhas filhas. Ou fazer o relatório e o portão compararem a conta atual com a que o expert atual daria. → @architect.
- **CRIT-25 · A exclusão lógica faz a tarefa excluída voltar no Projetos antigo.** O gatilho transforma o "excluir" em marcação. Só que o Projetos que você e o Gabriel usam hoje lê todas as tarefas sem filtro, então a tarefa excluída reaparece ao recarregar.
  - **Correção, uma de duas:** esconder as excluídas na leitura com uma regra do banco, e a sede tira a tarefa na releitura de até 60 s; ou manter a exclusão de verdade nessa tabela, aceitando que o Realtime só entrega o id.
  - Nos dois casos, entra no roteiro de regressão: "excluir no Projetos antigo → não volta". → @architect.

## Pequenos (LOW)

- **CRIT-26** · O gatilho da tarefa só recalcula a sala quando a frente muda. Mudar só a trilha deixa a sala velha. Correção: disparar também na trilha.
- **CRIT-27** · Até o passo 4 da migração, os leads da ARVEX gravados no CRM atual ficam visíveis a todos os usuários dele, inclusive a equipe da Cindy. Registrar como risco aceito pelo Vitor, ou antecipar uma regra que esconda os leads da ARVEX.
- **CRIT-28** · A regra "sala mais parada" da recepção não diz o que fazer com sala sem histórico (hoje, Financeiro). Correção: só considerar salas com histórico.

## Risco externo (fora da spec)

As 4 funções do CRM atual executáveis sem login continuam abertas em produção. A correção está em story separada (`seguranca-funcoes-anon`). A spec não depende dela, e o teste do catálogo barra a fatia 4 enquanto não for feita.

## Próximo passo

Fase 5b, rodada 3, curta:
1. O @architect decide CRIT-24 e CRIT-25.
2. O @pm aplica as 5 correções (spec v4) e registra a CRIT-27 com o aceite do Vitor.
3. A quarta crítica cobre só as CRIT-24 a CRIT-28. Aprovada, segue para a fase 6 (plano do @architect).
