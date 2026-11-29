"""Karen — radar de promoções. Lê os feeds dos sites que caçam promoção e tarifa errada e avisa
no WhatsApp só o que bate com as viagens do Vitor. Leve (um GET por feed), então pode rodar a cada 30 min
sem risco de bloqueio — ao contrário de consultar o Google Flights.

Config em docs/pessoal/radar.json (local, fora do Git):
  {"feeds": ["https://www.melhoresdestinos.com.br/feed", ...],
   "grupos": [{"nome": "EUA", "termos": ["miami", "nova york", ...], "exige": ["r$", "milhas", "promo"]}]}
Um post entra num grupo se o título tem algum termo do grupo E algum termo de "exige" (sinal de preço).

uso:  python tools/pessoal/radar.py            # imprime o que bateu (e marca como visto)
      python tools/pessoal/radar.py --avisar   # idem + WhatsApp
      python tools/pessoal/radar.py --tudo     # ignora o histórico de vistos (teste)
"""
import argparse, html, json, re, subprocess, sys, unicodedata, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
PASTA = RAIZ / "docs" / "pessoal"
CONFIG, VISTOS = PASTA / "radar.json", PASTA / "radar-vistos.json"


def norm(t):
    t = unicodedata.normalize("NFKD", html.unescape(t).lower())
    return "".join(c for c in t if not unicodedata.combining(c))


def ler_feed(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Karen radar)"})
    try:
        xml = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    except Exception as e:
        print(f"  ! {url}: {type(e).__name__}", file=sys.stderr)
        return []
    itens = []
    for bloco in re.findall(r"<item>(.*?)</item>", xml, re.S):
        tit = re.search(r"<title>(.*?)</title>", bloco, re.S)
        link = re.search(r"<link>(.*?)</link>", bloco, re.S)
        if tit and link:
            t = re.sub(r"<!\[CDATA\[|\]\]>", "", tit.group(1)).strip()
            itens.append({"titulo": html.unescape(t), "link": link.group(1).strip()})
    return itens


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--avisar", action="store_true")
    ap.add_argument("--tudo", action="store_true")
    a = ap.parse_args()
    if sys.stdout is None:  # pythonw (tarefa agendada) não tem console: vai para log
        sys.stdout = sys.stderr = open(PASTA / "karen.log", "a", encoding="utf-8")
        print(f"--- {Path(__file__).name} {__import__('datetime').datetime.now():%Y-%m-%d %H:%M}")
    else:
        sys.stdout.reconfigure(encoding="utf-8")

    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    vistos = set() if a.tudo or not VISTOS.exists() else set(json.loads(VISTOS.read_text(encoding="utf-8")))
    achados = []
    for url in cfg["feeds"]:
        for it in ler_feed(url):
            if it["link"] in vistos:
                continue
            vistos.add(it["link"])
            t = norm(it["titulo"])
            # milheiro caro não é oportunidade: "milheiro a partir de R$ 29,40" com teto de R$ 16 fica de fora
            mil = re.search(r"milheiro.*?r\$\s*([\d]+,\d{2})", t)
            if mil and float(mil.group(1).replace(",", ".")) > cfg.get("milheiro_max", 99):
                continue
            for g in cfg["grupos"]:
                if any(norm(x) in t for x in g["termos"]) and any(norm(x) in t for x in g.get("exige", [""])):
                    achados.append((g["nome"], it))
                    break

    prioridade = {nome: ordem for ordem, nome in enumerate(cfg.get("prioridade", []))}
    achados.sort(key=lambda achado: prioridade.get(achado[0], len(prioridade)))

    for nome, it in achados:
        print(f"[{nome}] {it['titulo']}\n   {it['link']}")
    if a.avisar and achados:
        corpo = "\n\n".join(f"[{n}] {it['titulo']}\n{it['link']}" for n, it in achados[:6])
        subprocess.run([sys.executable, str(RAIZ / "tools" / "maquina" / "zap.py"), "texto",
                        f"Karen aqui 📡 Promoção que bate com as suas viagens:\n\n{corpo}"], check=False)
    VISTOS.write_text(json.dumps(sorted(vistos)[-3000:], ensure_ascii=False), encoding="utf-8")
    if not achados:
        print("nada novo que bata com as viagens")


if __name__ == "__main__":
    main()
