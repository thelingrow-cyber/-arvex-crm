"""Cliente "registrar" da sede (SA-5 · 4.4): os scripts locais contam à sede o que o funcionário de IA está fazendo.

Uso nos scripts:
    from tools.sede.registrar import registrar          # ou: sys.path + import registrar
    registrar("maestro", "comecou", resumo="roteiro da manhã", tarefa="MP-02")

Linha de comando:
    python tools/sede/registrar.py maestro comecou --resumo "roteiro da manhã" --tarefa MP-02
    python tools/sede/registrar.py --teste          # confere o cliente sem rede

Regras:
  • o token de cada funcionário fica em %LOCALAPPDATA%\\ARVEX\\tokens\\<slug> (gerado por supabase/aplicar/token.mjs);
    nunca no repositório, nunca a chave service_role na máquina [CRIT-6];
  • registrar NUNCA derruba o script que chamou: sem token, sem rede ou recusa → devolve False e anota no log local;
  • o log local não guarda o token.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

URL = os.environ.get("SEDE_EVENTOS_URL", "https://sgeoikzyahhdrncesbpn.supabase.co/functions/v1/registrar-evento")
BASE = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "ARVEX"
PASTA_TOKENS = BASE / "tokens"
LOG = BASE / "logs" / "eventos.log"
TIPOS = ("comecou", "terminou", "esperando_ok", "erro", "nota")


def _anotar(linha: str) -> None:
    try:
        LOG.parent.mkdir(parents=True, exist_ok=True)
        with LOG.open("a", encoding="utf-8") as f:
            f.write(f"{datetime.now().isoformat(timespec='seconds')} {linha}\n")
    except OSError:
        pass


def token_de(slug: str, pasta: Path | None = None) -> str | None:
    """Lê o token do funcionário; None se não houver ou se estiver fora do formato."""
    try:
        t = ((pasta or PASTA_TOKENS) / slug).read_text(encoding="utf-8").strip()
    except OSError:
        return None
    return t if t.startswith("arvx_") and len(t) >= 20 else None


def montar(slug: str, tipo: str, resumo: str | None = None, tarefa: str | None = None, token: str | None = None) -> urllib.request.Request | None:
    """Monta o pedido HTTP (sem enviar). None se faltar token ou o tipo for inválido."""
    if tipo not in TIPOS:
        return None
    token = token or token_de(slug)
    if not token:
        return None
    corpo = {"tipo": tipo}
    if resumo:
        corpo["resumo"] = resumo.strip()[:280]
    if tarefa:
        corpo["tarefa"] = tarefa.strip()[:40]
    return urllib.request.Request(
        URL, data=json.dumps(corpo).encode("utf-8"), method="POST",
        headers={"Content-Type": "application/json", "x-arvex-token": token},
    )


def registrar(slug: str, tipo: str, resumo: str | None = None, tarefa: str | None = None, timeout: float = 5) -> bool:
    """Registra um evento. Devolve True se a sede aceitou. Nunca levanta exceção."""
    req = montar(slug, tipo, resumo, tarefa)
    if req is None:
        _anotar(f"{slug} {tipo} NÃO ENVIADO (sem token em {PASTA_TOKENS} ou tipo inválido)")
        return False
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            ok = r.status == 201
            _anotar(f"{slug} {tipo} {r.status}")
            return ok
    except urllib.error.HTTPError as e:
        _anotar(f"{slug} {tipo} RECUSADO {e.code}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        _anotar(f"{slug} {tipo} SEM REDE ({type(e).__name__})")
    return False


def _teste() -> int:
    import tempfile
    falhas = 0

    def ok(c: bool, m: str) -> None:
        nonlocal falhas
        print(("ok     " if c else "FALHOU ") + m)
        falhas += 0 if c else 1

    with tempfile.TemporaryDirectory() as d:
        p = Path(d)
        (p / "maestro").write_text("arvx_" + "a" * 64 + "\n", encoding="utf-8")
        (p / "ruim").write_text("eyJhbGciOi", encoding="utf-8")
        ok(token_de("maestro", p) == "arvx_" + "a" * 64, "lê o token do arquivo, sem quebra de linha")
        ok(token_de("ruim", p) is None, "token fora do formato é ignorado")
        ok(token_de("nao-existe", p) is None, "sem arquivo, sem token")
    r = montar("x", "comecou", "  roteiro  ", "MP-02", token="arvx_" + "b" * 64)
    ok(r is not None and r.get_header("X-arvex-token") == "arvx_" + "b" * 64, "token vai no cabeçalho x-arvex-token")
    ok(r is not None and json.loads(r.data) == {"tipo": "comecou", "resumo": "roteiro", "tarefa": "MP-02"}, "corpo só com tipo, resumo e tarefa (nada de conta)")
    ok(montar("x", "hackeou", token="arvx_" + "b" * 64) is None, "tipo fora da lista não é enviado")
    ok(registrar("funcionario-sem-token-de-teste", "nota") is False, "sem token: devolve False e não derruba o script")
    print("\ntudo verde" if not falhas else f"\n{falhas} FALHA(S)")
    return 1 if falhas else 0


def main(argv: list[str]) -> int:
    if "--teste" in argv:
        return _teste()
    import argparse
    a = argparse.ArgumentParser(description="Registra um evento de trabalho na sede ARVEX.")
    a.add_argument("slug"), a.add_argument("tipo", choices=TIPOS)
    a.add_argument("--resumo"), a.add_argument("--tarefa")
    x = a.parse_args(argv)
    aceito = registrar(x.slug, x.tipo, x.resumo, x.tarefa)
    print("registrado" if aceito else f"não registrado (veja {LOG})")
    return 0 if aceito else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))