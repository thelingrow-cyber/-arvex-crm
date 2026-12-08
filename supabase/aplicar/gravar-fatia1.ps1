# Grava a fatia 1 na produção (funcionários, rotinas e ligações; eventos e tokens; semana e fila do OK; sala Clientes). Rode você mesmo, depois do ensaio verde.
# Lê a conexão do registro do Windows (setx SUPABASE_DB_URL), sem mostrar a senha.
$env:SUPABASE_DB_URL = (Get-ItemProperty -Path 'HKCU:\Environment' -Name 'SUPABASE_DB_URL').SUPABASE_DB_URL
node "$PSScriptRoot\fatia1.mjs" --gravar