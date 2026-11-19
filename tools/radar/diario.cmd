@echo off
rem Radar de referências: coleta diária + radar (score, classificação, alerta, site). Tarefa "ARVEX Radar - diario".
cd /d "%~dp0..\.."
python tools\maquina\coletar.py >> docs\conteudo\maquina\07-Radar\radar.log 2>&1
python tools\radar\radar.py --publicar --avisar >> docs\conteudo\maquina\07-Radar\radar.log 2>&1
