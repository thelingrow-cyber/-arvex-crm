"""Gera apps/sede/public/plugin/arvex-call.zip e versao.json a partir desta pasta. Uso: python empacotar.py"""
import json, zipfile
from pathlib import Path
aqui = Path(__file__).parent; saida = aqui.parent.parent / "apps/sede/public/plugin"; saida.mkdir(parents=True, exist_ok=True)
ARQ = ["manifest.json", "config.js", "fundo.js", "canal-meet.js", "caption-parser.js", "transcript-core.js", "nucleo-call.js", "content.js", "styles.css", "entrar.html", "entrar.css", "entrar.js", "icone-128.png"]
with zipfile.ZipFile(saida / "arvex-call.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for a in ARQ:
        i = zipfile.ZipInfo("arvex-call/" + a, (2026, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; z.writestr(i, (aqui / a).read_bytes())
v = json.loads((aqui / "manifest.json").read_text(encoding="utf-8"))["version"]
(saida / "versao.json").write_text(json.dumps({"versao": v}), encoding="utf-8"); print("versão", v, (saida / "arvex-call.zip").stat().st_size, "bytes")
