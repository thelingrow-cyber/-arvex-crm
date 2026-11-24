@echo off
rem Radar de referências: coleta diária + radar (score, classificação, alerta, site). Tarefa "ARVEX Radar - diario".
cd /d "%~dp0..\.."
rem Saída vai para diario.out: o radar.py escreve no radar.log, e o Windows trava o arquivo se os dois abrirem juntos.
python tools\maquina\coletar.py >> docs\conteudo\maquina\07-Radar\diario.out 2>&1
python tools\radar\radar.py --publicar --avisar >> docs\conteudo\maquina\07-Radar\diario.out 2>&1
