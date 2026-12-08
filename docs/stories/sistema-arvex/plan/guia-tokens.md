# Guia de tokens dos funcionários de IA (SA-5 · 4.4)

Cada funcionário de IA que roda numa máquina (Maestro, Gerente, Rui, Radar…) conta à sede o que está fazendo com **um token só dele**.
O token decide **quem** é o funcionário e **de qual conta**: o que vier no corpo da chamada é ignorado.

## Onde fica
- Na máquina: `%LOCALAPPDATA%\ARVEX\tokens\<slug>` (ex.: `...\tokens\maestro`). Um arquivo por funcionário.
- No banco: só o **hash SHA-256** (`funcionarios_ia_tokens`). O token em claro existe uma vez, na hora de gerar.
- **Nunca** no repositório, no chat, no `CURRENT.md` ou em variável de ambiente compartilhada. Nunca a chave `service_role` na máquina.

## Gerar (diretor; até a fatia 4 quem roda é o @devops ou o Vitor)
```
! powershell -Command "$env:SUPABASE_DB_URL=(Get-ItemProperty HKCU:\Environment).SUPABASE_DB_URL; node supabase/aplicar/token.mjs gerar maestro --rotulo 'máquina do Vitor' --gravar"
```
Sem `--gravar`, é ensaio: o banco gera e desfaz. Com `--gravar`, o token vai direto para o arquivo acima e **não aparece na tela**.

## Ver e revogar
```
node supabase/aplicar/token.mjs listar                 # slug, rótulo, criado, último uso, ativo/revogado
node supabase/aplicar/token.mjs revogar maestro --gravar
```
Revogou, o próximo evento daquele token volta 401. Para trocar: revogar e gerar outro.

## Usar nos scripts
```python
from tools.sede.registrar import registrar
registrar("maestro", "comecou", resumo="roteiro da manhã", tarefa="MP-02")
registrar("maestro", "esperando_ok", resumo="roteiro pronto para você aprovar")
registrar("maestro", "terminou")
```
Tipos: `comecou`, `terminou`, `esperando_ok`, `erro`, `nota`. `registrar` nunca derruba o script: sem token ou sem rede, devolve `False` e anota em `%LOCALAPPDATA%\ARVEX\logs\eventos.log` (sem o token).
Autoteste sem rede: `python tools/sede/registrar.py --teste`.

## Limites e recusas (Edge Function `registrar-evento`)
| Situação | Resposta |
|---|---|
| evento aceito | 201 `{id}` |
| sem token, token inválido, revogado ou de funcionário arquivado | 401 |
| mais de 30 eventos no último minuto pelo mesmo token | 429 |
| tipo fora da lista, JSON quebrado | 400 |
| corpo acima de 4 KB | 413 |

## Publicar a função (feito em 08/12; para republicar)
```
npx supabase login
npx supabase functions deploy registrar-evento --no-verify-jwt --remote=sgeoikzyahhdrncesbpn --yes
```
`--no-verify-jwt` porque o token não é JWT. A função usa `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`, que o Supabase já injeta: nenhum segredo novo.