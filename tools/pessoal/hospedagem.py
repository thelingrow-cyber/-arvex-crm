"""Karen — busca de hospedagem no Airbnb (lib pyairbnb) por zona, com teto por diária.

A busca vem de docs/pessoal/hospedagem.json (local, fora do Git):
  {"id": "rio", "check_in": "2026-12-05", "check_out": "2026-12-09", "tipo": "Private room",
   "diaria_max": 150, "nota_min": 4.7, "avaliacoes_min": 10,
   "zonas": [{"nome": "Barra da Tijuca", "sw": [-23.03, -43.42], "ne": [-22.98, -43.30]}]}

uso:  python tools/pessoal/hospedagem.py                  # todas as buscas
      python tools/pessoal/hospedagem.py --busca rio --check-in 2026-12-06 --check-out 2026-12-10
"""
import argparse, json, re, sys
from pathlib import Path

import pyairbnb

RAIZ = Path(__file__).resolve().parents[2]
CONFIG = RAIZ / "docs" / "pessoal" / "hospedagem.json"


def noites(ci, co):
    from datetime import date
    return (date.fromisoformat(co) - date.fromisoformat(ci)).days


def buscar(b, zona):
    n = noites(b["check_in"], b["check_out"])
    try:
        itens = pyairbnb.search_all(check_in=b["check_in"], check_out=b["check_out"],
                                    sw_lat=zona["sw"][0], sw_long=zona["sw"][1],
                                    ne_lat=zona["ne"][0], ne_long=zona["ne"][1], zoom_value=13,
                                    price_min=0, price_max=0, place_type=b.get("tipo", ""),
                                    adults=1, currency="BRL", language="pt")
    except Exception as e:
        print(f"  ! {zona['nome']}: {type(e).__name__} {e}", file=sys.stderr)
        return []
    out = []
    for it in itens:
        # o "amount" da lib quebra milhar ("1.180" vira 1.18); a diária confiável é o texto "4 noites x R$ 198,00"
        desc = " ".join(d.get("description", "") for d in (it.get("price") or {}).get("break_down") or [])
        m = re.search(r"x\s*R\$\s*([\d.]+,\d{2})", desc)
        if not m:
            continue
        diaria = round(float(m.group(1).replace(".", "").replace(",", ".")))
        total = diaria * n
        nota = (it.get("rating") or {}).get("value") or 0
        try:
            qtd = int(str((it.get("rating") or {}).get("reviewCount") or 0))
        except ValueError:
            qtd = 0
        if diaria > b["diaria_max"] or nota < b.get("nota_min", 0) or qtd < b.get("avaliacoes_min", 0):
            continue
        texto = f"{it.get('name') or ''} {it.get('title') or ''}".lower()
        if any(x in texto for x in b.get("excluir", [])):  # ex.: "mulheres" (quarto só feminino)
            continue
        out.append({"zona": zona["nome"], "nome": it.get("name") or it.get("title"), "titulo": it.get("title"),
                    "diaria": diaria, "total": total, "nota": nota, "avaliacoes": qtd,
                    "cancelamento_gratis": any(m.get("type") == "FREE_CANCELLATION_HIGHLIGHT"
                                               for m in it.get("paymentMessages") or []),
                    "link": f"https://www.airbnb.com.br/rooms/{it['room_id']}?check_in={b['check_in']}&check_out={b['check_out']}&adults=1"})
    return out


def pontuar(h, teto):
    # nota pesa mais que preço; muitas avaliações dão confiança; cancelamento grátis é bônus
    return (h["nota"] - 4) * 10 + min(h["avaliacoes"], 200) / 40 + (1 - h["diaria"] / teto) * 3 + (1 if h["cancelamento_gratis"] else 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--busca")
    ap.add_argument("--check-in")
    ap.add_argument("--check-out")
    ap.add_argument("--top", type=int, default=5)
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    for b in json.loads(CONFIG.read_text(encoding="utf-8")):
        if a.busca and b["id"] != a.busca:
            continue
        if a.check_in:
            b["check_in"], b["check_out"] = a.check_in, a.check_out
        print(f"\n== {b['id']} · {b['check_in']} → {b['check_out']} · até R$ {b['diaria_max']}/noite ==")
        for zona in b["zonas"]:
            achados = sorted(buscar(b, zona), key=lambda h: -pontuar(h, b["diaria_max"]))
            print(f"\n-- {zona['nome']} ({len(achados)} dentro do filtro)")
            for h in achados[:a.top]:
                cg = " · cancelamento grátis" if h["cancelamento_gratis"] else ""
                print(f"  R$ {h['diaria']}/noite (total R$ {h['total']}) · ★{h['nota']} ({h['avaliacoes']}){cg}\n"
                      f"    {h['nome']} — {h['titulo']}\n    {h['link']}")


if __name__ == "__main__":
    main()
