"""Cobrança (funcionário do Financeiro): parcelas vencidas e a vencer viram lembretes em rascunho na fila do OK do Vitor.

Molde do Alan: rotina desligada por padrão; nunca cobra, nunca marca pago, nunca negocia. Sem IA: o lembrete é modelo fixo.
Lê pelo crachá da Cobrança (função cobranca_do_dia, só leitura); grava os pedidos pela registrar-evento (pedido_ok).

uso:
  python tools/maquina/cobranca.py              # PRÉVIA: mostra o que mandaria para a fila, não manda nada
  python tools/maquina/cobranca.py --aplicar    # manda até 7 cobranças (as mais urgentes) + o resumo para a fila do OK
  python tools/maquina/cobranca.py --teste      # confere o script sem rede
"""
from __future__ import annotations

import datetime
import json
import os
import re
import sys
import urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
sys.path.insert(0, os.path.join(RAIZ, "tools", "sede"))
try:
    from registrar import pedir_ok, registrar_em_fundo as sede_evento, token_de  # noqa: E402
except Exception:  # noqa: BLE001
    def pedir_ok(*_a, **_k):
        return False

    def sede_evento(*_a, **_k):
        return None

    def token_de(_slug):
        return None

URL = os.environ.get("SEDE_SUPABASE_URL", "https://sgeoikzyahhdrncesbpn.supabase.co")
CHAVE_PUBLICAVEL = "sb_publishable_awL7tcTl7HMzkvHqYihHKA_JZwO_CKI"   # a mesma do app e do CRM (pública por natureza)
MAX_ITENS = 7                                                        # regra da ficha do Gerente: no máximo 7 por fila
JANELA = 60                                                          # lembrete só até 60 dias de atraso; mais velho vai para revisão
# RECOMEÇO (decisão do Vitor, 08/12/2026): o que venceu até o marco fica arquivado e sai da cobrança; daqui em diante.
# Nada muda no financeiro do CRM: para voltar atrás, troque a data (ou SEDE_COBRANCA_MARCO=AAAA-MM-DD).
MARCO = os.environ.get("SEDE_COBRANCA_MARCO", "2026-12-08")
ROTULOS = {"loja", "otica", "ótica", "oticas", "óticas", "financeiro", "comercial", "studio", "cliente", "empresa", "dr", "dra"}


def reais(v: float) -> str:
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def data_br(iso: str) -> str:
    a, m, d = iso[:10].split("-")
    return f"{d}/{m}"


def primeiro_nome(cliente: str) -> str:
    """Só usa a primeira palavra se parecer nome (letras, 2+, e não rótulo de setor); senão, sem nome."""
    p = (cliente or "").strip().split()
    if not p:
        return ""
    w = re.sub(r"[^A-Za-zÀ-ÿ]", "", p[0])
    return w.capitalize() if len(w) >= 2 and w.lower() not in ROTULOS else ""


def depois_do_marco(parcelas: list[dict], marco: str | None = None) -> list[dict]:
    """Recomeço: só entra o que vence DEPOIS do marco; o que venceu até ele está arquivado."""
    m = marco or MARCO
    return [p for p in parcelas if str(p["vencimento"])[:10] > m]


def agrupar(parcelas: list[dict]) -> list[dict]:
    """Uma cobrança por venda: soma o que está aberto e guarda o atraso maior."""
    vendas: dict[str, dict] = {}
    for p in parcelas:
        v = vendas.setdefault(p["venda_id"], {"venda_id": p["venda_id"], "cliente": p.get("cliente") or "", "responsavel": p.get("responsavel"),
                                              "parcelas": [], "total": 0.0, "atraso": -99})
        v["parcelas"].append(p)
        v["total"] += float(p["valor"])
        v["atraso"] = max(v["atraso"], int(p["dias_atraso"]))
    for v in vendas.values():
        v["parcelas"].sort(key=lambda p: p["vencimento"])
    # mais urgente primeiro: mais dias de atraso, depois maior valor
    return sorted(vendas.values(), key=lambda v: (-v["atraso"], -v["total"]))


def _norm(t: str) -> str:
    import unicodedata
    return re.sub(r"\s+", " ", unicodedata.normalize("NFKD", t or "").encode("ascii", "ignore").decode().lower()).strip()


def separar(vendas: list[dict]) -> tuple[list[dict], list[dict], list[dict]]:
    """Divide em: cobrar (atraso até JANELA ou a vencer), velhas (mais de JANELA dias: revisar no financeiro) e duplicadas
    (mesmo cliente, mesmo valor e mesmos vencimentos de outra venda: fica uma, as outras vão para revisão)."""
    vistas, cobrar, velhas, dup = set(), [], [], []
    for v in vendas:
        chave = (_norm(v["cliente"]), round(v["total"], 2), tuple(p["vencimento"] for p in v["parcelas"]))
        if chave in vistas:
            dup.append(v)
            continue
        vistas.add(chave)
        (velhas if v["atraso"] > JANELA else cobrar).append(v)
    return cobrar, velhas, dup


def lembrete(v: dict) -> str:
    nome = primeiro_nome(v["cliente"])
    oi = f"Oi, {nome}! Tudo bem?" if nome else "Oi! Tudo bem?"
    ps = v["parcelas"]
    vencidas = [p for p in ps if int(p["dias_atraso"]) > 0]
    if not vencidas:
        p = ps[0]
        return f"{oi} Passando para lembrar que a parcela {p['numero']}/{p['total']} de {reais(float(p['valor']))} vence em {data_br(p['vencimento'])}. Qualquer dúvida, é só me chamar."
    if len(vencidas) == 1:
        p = vencidas[0]
        trecho = f"da parcela {p['numero']}/{p['total']} de {reais(float(p['valor']))}, que venceu em {data_br(p['vencimento'])}"
    else:
        nums = ", ".join(f"{p['numero']}/{p['total']}" for p in vencidas)
        trecho = f"das parcelas {nums}, que somam {reais(sum(float(p['valor']) for p in vencidas))}; a mais antiga venceu em {data_br(vencidas[0]['vencimento'])}"
    return f"{oi} Passando para lembrar {trecho}. Se já pagou, me manda o comprovante que eu dou baixa aqui. Se precisar de outra forma de pagamento, é só falar."


def resumo(parcelas: list[dict]) -> dict:
    vencidas = [p for p in parcelas if int(p["dias_atraso"]) > 0]
    a_vencer = [p for p in parcelas if int(p["dias_atraso"]) <= 0]
    pendente_vencida = [p for p in vencidas if p.get("status") == "pendente"]
    return {"vencidas": len(vencidas), "valor_vencido": sum(float(p["valor"]) for p in vencidas), "a_vencer": len(a_vencer),
            "pendente_vencida": len(pendente_vencida)}


def ler() -> list[dict]:
    token = token_de("cobranca")
    if not token:
        raise SystemExit("falta o token da Cobrança: node supabase/aplicar/token.mjs gerar cobranca --rotulo 'máquina do Vitor' --gravar")
    req = urllib.request.Request(f"{URL}/rest/v1/rpc/cobranca_do_dia", data=json.dumps({"p_token": token}).encode("utf-8"), method="POST",
                                 headers={"apikey": CHAVE_PUBLICAVEL, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def rodar(aplicar: bool) -> None:
    todas = ler()
    parcelas = depois_do_marco(todas)
    arquivadas = len(todas) - len(parcelas)
    if arquivadas:
        print(f"recomeço: {arquivadas} parcelas vencidas até {data_br(MARCO)}/{MARCO[:4]} estão arquivadas (fora da cobrança; nada mudou no CRM)")
    vendas = agrupar(parcelas)
    r = resumo(parcelas)
    print(f"{r['vencidas']} parcelas vencidas ({reais(r['valor_vencido'])}) · {r['a_vencer']} vencem em até 3 dias · "
          f"{r['pendente_vencida']} vencidas ainda marcadas como \"pendente\" · {len(vendas)} vendas para cobrar\n")
    cobrar, velhas, dup = separar(vendas)
    print(f"para cobrar (até {JANELA} dias): {len(cobrar)} · para revisar no financeiro: {len(velhas)} com mais de {JANELA} dias"
          f" ({reais(sum(v["total"] for v in velhas))}) e {len(dup)} possíveis duplicadas\n")
    if aplicar:
        sede_evento("cobranca", "comecou", f"cobrança do dia: {len(cobrar)} para cobrar, {len(velhas) + len(dup)} para revisar")
    enviados = 0
    for v in cobrar[:MAX_ITENS]:
        msg = lembrete(v)
        titulo = f"Cobrar {v['cliente'][:60]}: {reais(v['total'])}" + (f", {v['atraso']} dias de atraso" if v["atraso"] > 0 else ", vence em breve")
        print(f"- {titulo}\n  {msg}\n")
        if aplicar:
            quem = (v.get("responsavel") or "").split(" ")[0]
            ok = (quem and pedir_ok("cobranca", quem, titulo, msg)) or pedir_ok("cobranca", "vitor", titulo, msg)
            enviados += bool(ok)
    if velhas or dup:
        detalhe = "; ".join(f"{v["cliente"][:30]} {reais(v["total"])} ({v["atraso"]}d)" for v in velhas[:12])
        detalhe += (" · possíveis duplicadas: " + "; ".join(f"{v["cliente"][:30]} {reais(v["total"])}" for v in dup[:8])) if dup else ""
        titulo_rev = f"Revisar no financeiro: {len(velhas)} vendas com mais de {JANELA} dias de atraso e {len(dup)} possíveis duplicadas"
        print(f"- {titulo_rev}\n  {detalhe[:600]}\n")
        if aplicar:
            enviados += bool(pedir_ok("cobranca", "vitor", titulo_rev, ("Provavelmente pagas sem baixa, perdidas ou repetidas no cadastro. " + detalhe)[:1000]))
    if r["pendente_vencida"] and aplicar:
        enviados += bool(pedir_ok("cobranca", "vitor", f"Corrigir no CRM: {r['pendente_vencida']} parcelas vencidas ainda marcadas como pendente",
                                  "No financeiro do CRM, essas parcelas venceram e continuam como \"pendente\": marcar como atrasadas (ou pagas, se já entrou).",
                                  decide="ia_resolve"))
    if aplicar:
        sede_evento("cobranca", "terminou", f"{enviados} pedidos na fila do OK · {r['vencidas']} vencidas ({reais(r['valor_vencido'])})")
        print(f"{enviados} pedidos na fila do OK.")
    else:
        print(f"prévia: nada foi mandado (use --aplicar). Iriam até {min(len(cobrar), MAX_ITENS)} cobranças, a revisão e o resumo.")


def _teste() -> int:
    falhas = 0

    def ok(c: bool, m: str) -> None:
        nonlocal falhas
        print(("ok     " if c else "FALHOU ") + m)
        falhas += 0 if c else 1

    P = [{"venda_id": "a", "cliente": "Marcela Souza", "responsavel": "Thalita", "numero": 2, "total": 3, "valor": 1000, "vencimento": "2026-11-28", "status": "pendente", "dias_atraso": 10},
         {"venda_id": "a", "cliente": "Marcela Souza", "responsavel": "Thalita", "numero": 3, "total": 3, "valor": 1000, "vencimento": "2026-12-05", "status": "atrasado", "dias_atraso": 3},
         {"venda_id": "b", "cliente": "Ótica Visão", "responsavel": None, "numero": 1, "total": 1, "valor": 500, "vencimento": "2026-12-10", "status": "pendente", "dias_atraso": -2},
         {"venda_id": "c", "cliente": "João", "responsavel": None, "numero": 1, "total": 2, "valor": 2447.5, "vencimento": "2026-12-01", "status": "pendente", "dias_atraso": 7}]
    v = agrupar(P)
    ok([x["venda_id"] for x in v] == ["a", "c", "b"], "uma cobrança por venda, a mais atrasada primeiro")
    ok(v[0]["total"] == 2000 and v[0]["atraso"] == 10, "soma o aberto da venda e guarda o maior atraso")
    ok(lembrete(v[0]).startswith("Oi, Marcela!") and "parcelas 2/3, 3/3" in lembrete(v[0]) and "R$ 2.000,00" in lembrete(v[0]), "junta as parcelas vencidas numa mensagem")
    ok(lembrete(v[2]).startswith("Oi! Tudo bem?") and "vence em 10/12" in lembrete(v[2]), "nome que é rótulo (Ótica) fica de fora; a vencer avisa a data")
    ok("R$ 2.447,50" in lembrete(v[1]) and "venceu em 01/12" in lembrete(v[1]), "dinheiro e data no formato brasileiro")
    r = resumo(P)
    ok(r == {"vencidas": 3, "valor_vencido": 4447.5, "a_vencer": 1, "pendente_vencida": 2}, "resumo conta vencidas, a vencer e 'pendente' que já venceu")
    ok(primeiro_nome("  ") == "" and primeiro_nome("🩵") == "" and primeiro_nome("Dr. Alex") == "", "nome estranho não vira saudação")
    V = agrupar(P + [{"venda_id": "d", "cliente": "marcela  souza", "responsavel": None, "numero": 2, "total": 3, "valor": 1000, "vencimento": "2026-11-28", "status": "pendente", "dias_atraso": 10},
                     {"venda_id": "d", "cliente": "marcela  souza", "responsavel": None, "numero": 3, "total": 3, "valor": 1000, "vencimento": "2026-12-05", "status": "pendente", "dias_atraso": 3},
                     {"venda_id": "e", "cliente": "Antiga", "responsavel": None, "numero": 1, "total": 1, "valor": 900, "vencimento": "2026-04-01", "status": "pendente", "dias_atraso": 251}])
    c, velhas, dup = separar(V)
    ok([x["venda_id"] for x in velhas] == ["e"], "atraso acima de 60 dias vai para revisão, não para lembrete")
    ok([x["venda_id"] for x in dup] == ["d"], "venda repetida (mesmo cliente sem acento/caixa, valor e datas) vira possível duplicada")
    ok({x["venda_id"] for x in c} == {"a", "b", "c"}, "o resto vai para cobrança")
    ok([p["venda_id"] for p in depois_do_marco(P, "2026-12-08")] == ["b"], "recomeço: o que venceu até o marco fica arquivado; só entra o que vence depois")
    print("\ntudo verde" if not falhas else f"\n{falhas} FALHA(S)")
    return 1 if falhas else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if "--teste" in sys.argv:
        sys.exit(_teste())
    rodar("--aplicar" in sys.argv)
