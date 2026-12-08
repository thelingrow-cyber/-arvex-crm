"""Hook de commit da sede (SA-6 · 4.7): o commit vira evento do funcionário que o fez.

Atribuição [CRIT-21], nesta ordem:
  1. trailer "Funcionario: <slug>" na mensagem do commit → evento "terminou" desse funcionário;
  2. sem trailer → nenhum evento (só anota no log local). O responsável da tarefa citada é um nome livre de pessoa
     no Projetos, não um funcionário de IA: usar como atribuição seria adivinhar.
A tarefa é o primeiro código entre colchetes no assunto ([OF-13], [SA-6]); o banco só a guarda se for da mesma conta.

Ligar (uma vez, na máquina): git config core.hooksPath .githooks
Simular: python tools/sede/hook_commit.py --simular "feat: x [OF-13]

Funcionario: maestro"
"""
from __future__ import annotations

import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from registrar import registrar  # noqa: E402

TRAILER = re.compile(r"^Funcion[aá]rio:\s*([a-z0-9-]+)\s*$", re.IGNORECASE | re.MULTILINE)
CODIGO = re.compile(r"\[([A-Z]{2,4}-\d{1,4})\]")


def atribuir(mensagem: str) -> dict | None:
    """Devolve {slug, resumo, tarefa} ou None se o commit não diz qual funcionário fez."""
    m = TRAILER.search(mensagem)
    if not m:
        return None
    assunto = mensagem.strip().splitlines()[0] if mensagem.strip() else ""
    c = CODIGO.search(assunto)
    return {"slug": m.group(1).lower(), "resumo": f"commit: {assunto}"[:280], "tarefa": c.group(1) if c else None}


def main(argv: list[str]) -> int:
    if argv[:1] == ["--simular"]:
        a = atribuir(argv[1] if len(argv) > 1 else "")
        print(a if a else "sem trailer Funcionario: → nenhum evento")
        return 0
    try:
        msg = subprocess.run(["git", "log", "-1", "--format=%B"], capture_output=True, text=True, encoding="utf-8", timeout=10).stdout
    except Exception:  # noqa: BLE001 — hook nunca atrapalha o commit
        return 0
    a = atribuir(msg)
    if a:
        registrar(a["slug"], "terminou", a["resumo"], a["tarefa"], timeout=4)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))