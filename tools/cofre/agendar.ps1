# Agenda (ou remove, com -Remover) a rotina de segunda do cofre. Se o computador estiver desligado às 8h, roda quando ligar.
param([switch]$Remover)
$nome = 'ARVEX Cofre - segunda 8h'
if ($Remover) { Unregister-ScheduledTask -TaskName $nome -Confirm:$false; "removida"; exit }
$raiz = (Resolve-Path "$PSScriptRoot\..\..").Path
$py = Join-Path (Split-Path (Get-Command python).Source) 'pythonw.exe'
$acao = New-ScheduledTaskAction -Execute $py -Argument 'tools\cofre\semana.py --gravar' -WorkingDirectory $raiz
$quando = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 8am
$conf = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 40) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName $nome -Action $acao -Trigger $quando -Settings $conf -Force | Out-Null
$t = Get-ScheduledTask $nome; "$($t.TaskName): $($t.State), próxima em $((Get-ScheduledTaskInfo $nome).NextRunTime)"
