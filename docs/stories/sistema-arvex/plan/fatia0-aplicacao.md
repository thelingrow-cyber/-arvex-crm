# Fatia 0 — aplicação em produção (SA-2, subtask 2.9)

> Executor: @devops (Gage) com @data-engineer (Dara). **Só com o OK do Vitor na hora.**

## Passos

1. **Backup** (automático, só leitura): `projetos_frentes` e `projetos_tarefas` em JSON, fora do repositório (`%LOCALAPPDATA%\ARVEX\backups\`).
2. **Ensaio na produção:** `node supabase/aplicar/fatia0.mjs` aplica as 6 migrations, os diretores e os coordenadores numa transação, confere e desfaz. Nada fica gravado.
3. **Gravar:** com o OK do Vitor, o mesmo comando com `--gravar`.
4. **Regressão no board antigo** (Vitor e Gabriel, em produção): excluir uma tarefa e recarregar (não volta); criar uma tarefa na mesma frente (código novo sem erro); mudar a trilha de uma tarefa.
5. **Se algo der errado:** voltas em `supabase/rollback/`, em ordem inversa (a volta da 0400 apaga de verdade as tarefas que o board já tinha excluído).

## Conferências automáticas do passo 2

3 contas · 4 vínculos de diretor · toda tarefa com conta · nenhuma tarefa sumida · `atualizado_em` intacto · Gabriel vê CD, LG, MP, OF, PS e VZ · quantas tarefas da ARVEX ficam sem sala.

## Como gravar

No terminal desta sessão do Claude Code: `! powershell -ExecutionPolicy Bypass -File supabase/aplicar/gravar-fatia0.ps1`. Sem variáveis `SEDE_*`, o script acha Vitor e Gabriel pelo nome de exibição no CRM.

## Diretores

Entram por id do login (`SEDE_VITOR`, `SEDE_GABRIEL`), nunca por e-mail no repositório. Coordenadores: Gabriel em Comercial e Financeiro; Vitor nas demais.
