"""Karen — monitor de passagens. Varre datas no Google Flights (lib fast-flights) e acha a mais barata.

As rotas vêm de docs/pessoal/rotas.json (local, fora do Git). O histórico de preços fica em
docs/pessoal/historico-passagens.json; cada rodada compara com o menor preço já visto e, com --avisar,
manda WhatsApp para o Vitor (tools/maquina/zap.py) quando surge um novo mínimo ou o preço fica abaixo do teto.

uso:  python tools/pessoal/passagens.py               # roda todas as rotas ativas e imprime o resumo
      python tools/pessoal/passagens.py --rota rio    # só uma rota
      python tools/pessoal/passagens.py --avisar      # idem + WhatsApp quando houver novidade

Formato de rota (rotas.json):
  {"id": "rio", "tipo": "ida-volta-separadas", "origens": ["FLN"], "destinos": ["RIO"],
   "ida": ["2026-12-05", "2026-12-12"], "volta": ["2026-12-08", "2026-12-15"],
   "dias_min": 3, "dias_max": 5, "teto": 600}
  {"id": "eua", "tipo": "so-ida", "origens": ["GRU"], "destinos": ["MIA", "NYC"],
   "ida": ["2026-12-20", "2027-01-20"], "passo_dias": 4, "teto": 2500}
"""
import argparse, datetime as dt, json, subprocess, sys, time
from pathlib import Path

from fast_flights import FlightQuery, create_query, get_flights

RAIZ = Path(__file__).resolve().parents[2]
PASTA = RAIZ / "docs" / "pessoal"
ROTAS, HIST = PASTA / "rotas.json", PASTA / "historico-passagens.json"


def datas(intervalo, passo=1):
    d, fim = (dt.date.fromisoformat(x) for x in intervalo)
    while d <= fim:
        yield d
        d += dt.timedelta(days=passo)


def mais_barato(origem, destino, dia):
    """Menor preço (BRL) de um trecho só-ida num dia; None se não achar ou o Google recusar."""
    q = create_query(flights=[FlightQuery(date=dia.isoformat(), from_airport=origem, to_airport=destino)],
                     trip="one-way", currency="BRL", language="pt-BR")
    for tentativa in range(2):
        try:
            voos = [f for f in get_flights(q) if f.price]
            break
        except Exception as e:  # FlightsNotFound, bloqueio, rede
            if tentativa:
                print(f"  ! {origem}->{destino} {dia}: {type(e).__name__}", file=sys.stderr)
                return None
            time.sleep(5)
    if not voos:
        return None
    f = min(voos, key=lambda f: f.price)
    pernas = f.flights
    return {"preco": f.price, "cia": ", ".join(f.airlines), "data": dia.isoformat(),
            "de": pernas[0].from_airport.code, "para": pernas[-1].to_airport.code,
            "saida": "%02d:%02d" % pernas[0].departure.time, "paradas": len(pernas) - 1}


def varrer(origens, destinos, dias):
    res = []
    for d in dias:
        for o in origens:
            for de in destinos:
                r = mais_barato(o, de, d)
                if r:
                    r["q_de"], r["q_para"] = o, de  # código pesquisado (cidade), para casar trechos separados
                    res.append(r)
                time.sleep(1.5)  # gentil com o Google
    return res


def rodar(rota):
    if rota["tipo"] == "so-ida":
        trechos = varrer(rota["origens"], rota["destinos"], datas(rota["ida"], rota.get("passo_dias", 1)))
        trechos.sort(key=lambda r: r["preco"])
        melhores = [{"preco": t["preco"], "ida": t} for t in trechos]
    elif rota["tipo"] == "conexao-separada":
        # 2 bilhetes: origem -> hub (ex.: Bogotá, Panamá, Cancún) e hub -> destino, com 0-1 dia no hub.
        # Mais barato às vezes, mas é auto-conexão: se o 1º atrasar, a cia do 2º não tem obrigação nenhuma.
        dias1 = list(datas(rota["ida"], rota.get("passo_dias", 1)))
        cmin, cmax = rota.get("conexao_dias", [1, 1])
        fim2 = dt.date.fromisoformat(rota["ida"][1]) + dt.timedelta(days=cmax)
        dias2 = sorted({d + dt.timedelta(days=k) for d in dias1 for k in range(cmin, cmax + 1) if d + dt.timedelta(days=k) <= fim2})
        p1 = varrer(rota["origens"], rota["hubs"], dias1)
        p2 = varrer(rota["hubs"], rota["destinos"], dias2)
        melhores = []
        for a in p1:
            for b in p2:
                gap = (dt.date.fromisoformat(b["data"]) - dt.date.fromisoformat(a["data"])).days
                if a["q_para"] == b["q_de"] and cmin <= gap <= cmax:
                    melhores.append({"preco": a["preco"] + b["preco"], "ida": a, "volta": b, "dias": gap, "separada": True})
        melhores.sort(key=lambda m: m["preco"])
    else:  # ida-volta-separadas: compra 2 só-idas e combina pela duração da estadia
        idas = varrer(rota["origens"], rota["destinos"], datas(rota["ida"]))
        voltas = varrer(rota["destinos"], rota["origens"], datas(rota["volta"]))
        melhores = []
        for i in idas:
            for v in voltas:
                n = (dt.date.fromisoformat(v["data"]) - dt.date.fromisoformat(i["data"])).days
                if rota.get("dias_min", 1) <= n <= rota.get("dias_max", 99):
                    melhores.append({"preco": i["preco"] + v["preco"], "ida": i, "volta": v, "dias": n})
        melhores.sort(key=lambda m: m["preco"])
    return melhores


def linha(m):
    i = m["ida"]
    txt = f"R$ {m['preco']:,}".replace(",", ".") + f" | ida {i['data']} {i['de']}->{i['para']} {i['saida']} {i['cia']} ({i['paradas']} parada(s))"
    if m.get("separada"):
        v = m["volta"]
        txt += f" + 2º bilhete {v['data']} {v['de']}->{v['para']} {v['saida']} {v['cia']} ({v['paradas']} parada(s)) | {m['dias']} dia(s) no hub"
    elif "volta" in m:
        v = m["volta"]
        txt += f" | volta {v['data']} {v['de']}->{v['para']} {v['saida']} {v['cia']} | {m['dias']} dias"
    return txt


def avisar(msg):
    subprocess.run([sys.executable, str(RAIZ / "tools" / "maquina" / "zap.py"), "texto", msg], check=False)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rota")
    ap.add_argument("--avisar", action="store_true")
    a = ap.parse_args()
    if sys.stdout is None:  # pythonw (tarefa agendada) não tem console: vai para log
        sys.stdout = sys.stderr = open(PASTA / "karen.log", "a", encoding="utf-8")
        print(f"--- {Path(__file__).name} {__import__('datetime').datetime.now():%Y-%m-%d %H:%M}")
    else:
        sys.stdout.reconfigure(encoding="utf-8")

    rotas = [r for r in json.loads(ROTAS.read_text(encoding="utf-8")) if r.get("ativa", True)]
    if a.rota:
        rotas = [r for r in rotas if r["id"] == a.rota]
    hist = json.loads(HIST.read_text(encoding="utf-8")) if HIST.exists() else {}
    hoje = dt.datetime.now().isoformat(timespec="minutes")

    for rota in rotas:
        melhores = rodar(rota)
        print(f"\n== {rota['id']} ({len(melhores)} opções) ==")
        for m in melhores[:5]:
            print("  " + linha(m))
        if not melhores:
            continue
        h = hist.setdefault(rota["id"], {"minimo": None, "rodadas": []})
        top = melhores[0]
        h["rodadas"].append({"quando": hoje, "preco": top["preco"], "top": top})
        h["rodadas"] = h["rodadas"][-90:]
        # só conta como novo mínimo se cair pelo menos 3% (evita WhatsApp por R$ 5 de diferença)
        novo_min = h["minimo"] is None or top["preco"] <= h["minimo"]["preco"] * 0.97
        abaixo_teto = rota.get("teto") and top["preco"] <= rota["teto"]
        if novo_min:
            h["minimo"] = {"quando": hoje, **top}
        if a.avisar and (novo_min or abaixo_teto):
            motivo = "novo menor preço" if novo_min else f"abaixo do teto de R$ {rota['teto']}"
            avisar(f"Karen aqui ✈️ Passagem {rota['id'].upper()} — {motivo}:\n{linha(top)}\n\nConfere no Google Flights antes de comprar.")

    HIST.write_text(json.dumps(hist, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
