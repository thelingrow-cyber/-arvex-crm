# Grava a fatia 0 na produção (SA-2 · 2.9). Rode você mesmo, depois do ensaio verde.
# Lê a conexão do registro do Windows (setx SUPABASE_DB_URL), sem mostrar a senha.
$env:SUPABASE_DB_URL = (Get-ItemProperty -Path 'HKCU:\Environment' -Name 'SUPABASE_DB_URL').SUPABASE_DB_URL
node "$PSScriptRoot\fatia0.mjs" --gravar
