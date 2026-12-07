"""Painel do Sistema de Conteúdo — build único (story docs/stories/painel-sistema-conteudo.story.md, AC3–AC7).

Lê as fontes do repo e grava em tools/radar/site/ os dados das abas que não vêm do radar:
  painel.json   → Marca, Hoje, Ideias idiotas, Moldes, Placar, pautas da manhã e o índice dos Roteiros
  roteiros.json → o texto de cada roteiro (carregado só quando a aba Roteiros abre)
  estudos.json  → estudo de cada referência (externos/<perfil>.md ou ESTUDO.md do BR), carregado sob demanda
O data.json (Virais, Notícias, Minhas) continua sendo escrito pelo radar.py.

Markdown vai bruto; o index.html renderiza no navegador. Nada de docs/sessions/CURRENT.md entra no site.

uso:  python tools/radar/painel.py              # gera
      python tools/radar/painel.py --publicar   # gera e publica (mesmo publicar() do radar.py, projeto radar-vs)
O radar.py chama build() ao gerar o site, então `radar.py --publicar` publica o painel completo.
"""
import argparse, datetime, glob, json, os, re, statistics, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
CONTEUDO = os.path.join(RAIZ, "docs", "conteudo")
MAQ = os.path.join(CONTEUDO, "maquina")
SITE = os.path.join(AQUI, "site")
PLACAR = os.path.join(MAQ, "08-Placar", "placar.json")
ETIQUETAS = os.path.join(MAQ, "08-Placar", "etiquetas.json")
ESTADO = os.path.join(RAIZ, "tools", "maquina", ".estado.json")
FONTES = {
    "marca": os.path.join(CONTEUDO, "marca", "MARCA.md"),
    "conflitos": os.path.join(CONTEUDO, "marca", "CONFLITOS.md"),
    "serie_readme": os.path.join(CONTEUDO, "series", "ideias-idiotas", "README.md"),
    "serie_banco": os.path.join(CONTEUDO, "series", "ideias-idiotas", "banco.md"),
    "moldes": os.path.join(CONTEUDO, "banco-roteiros", "players", "CATALOGO-MOLDES.md"),
}
MOLDES_CASA = ["Anton", "Olivia", "Miranda", "Kam", "casa"]
PRINCIPAIS = ["roteiro.md", "roteiros.md", "NOTAS.md", "pauta.md", "legenda.txt"]   # ordem de preferência
EXTRAS = ["legenda.txt", "NOTAS.md", "pauta.md", "edicao.md", "post.txt"]            # abas extras no leitor
LIMITE = 40_000  # caracteres por arquivo no site


def rel(p):
    return os.path.relpath(p, RAIZ).replace("\\", "/")


def ler_texto(arq):
    try:
        with open(arq, encoding="utf-8", errors="replace") as f:
            return f.read()
    except OSError:
        return None


def ler_json(arq, padrao):
    try:
        with open(arq, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return padrao


def gravar(arq, obj):
    os.makedirs(os.path.dirname(arq), exist_ok=True)
    tmp = arq + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, arq)


def doc(chave):
    arq = FONTES[chave]
    txt = ler_texto(arq)
    return {"arquivo": rel(arq), "texto": txt[:200_000] if txt else None}


def mediana(vals):
    vals = [v for v in vals if v is not None]
    return round(statistics.median(vals), 1) if vals else None


# ---------- placar ----------
def placar():
    p = ler_json(PLACAR, None)
    if not p:
        return None
    etq = ler_json(ETIQUETAS, {})
    reels = []
    for r in p.get("reels", []):
        e = etq.get(r["codigo"], {})
        reels.append({**r, "titulo": e.get("titulo") or "?", "quadro": e.get("quadro") or "?", "molde": e.get("molde") or "?",
                      "lente": e.get("lente") or "?", "pasta": e.get("pasta")})
    return {"gerado": p.get("gerado"), "dias": p.get("dias"), "mediana": p.get("mediana"), "reels": reels,
            "etiquetas": rel(ETIQUETAS)}


# ---------- rascunhos e publicados ----------
def data_da_pasta(nome):
    m = re.match(r"(\d{4}-\d{2}-\d{2})", nome)
    return m.group(1) if m else None


def bonito(nome):
    s = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", nome)
    s = re.sub(r"^(n\d|\d{3})-", "", s).replace("-", " ").strip()
    return s[:1].upper() + s[1:] if s else nome


def titulo_do_texto(txt, nome_arq):
    if not txt:
        return None
    m = re.search(r"^\*\*T[íi]tulo:\*\*\s*(.+)$", txt, re.M)
    if m:
        return m.group(1).strip()[:120]
    m = re.search(r"^#\s+(.+)$", txt, re.M)
    if m:
        t = re.sub(r"^(Roteiro|Pauta)\s*[:—-]\s*", "", m.group(1).strip(), flags=re.I)
        if not re.match(r"^Pauta do ", t, re.I):
            return t[:120]
    if nome_arq == "legenda.txt":
        linha = next((l.strip() for l in txt.split("\n") if l.strip() and not l.strip().startswith(("@", "#"))), "")
        return linha[:90] or None
    return None


def quadro_inferido(nome, txt):
    if re.search(r"^\d{4}-\d{2}-\d{2}-n\d-", nome) or re.search(r"Molde:\*\*\s*📰", txt or ""):
        return "Notícia"
    if "-story" in nome:
        return "Story"
    if "-pov-" in nome:
        return "POV"
    if re.search(r"^\d{4}-\d{2}-\d{2}-\d{3}-", nome):
        return "Ideia (lote)"
    if "video-drive" in nome:
        return "Vídeo do Drive"
    return "?"


def etapas(d, base, publicada):
    arqs = os.listdir(d)
    tem = lambda pred: any(pred(a) for a in arqs)
    roteiro = tem(lambda a: re.match(r"(roteiro.*|roteiros|pauta|NOTAS)\.md$", a) or a == "legenda.txt")
    gravado = (os.path.isdir(os.path.join(d, "bruto")) or
               tem(lambda a: a.lower().endswith(".mp4") and (a.startswith(("take", "limpo")) or
                                                               re.match(r"[0-9A-F]{8}-[0-9A-F]{4}-", a))) or
               tem(lambda a: a == "transc.json"))
    editado = tem(lambda a: a.lower().endswith(".mp4") and re.match(r"(final|pronto|habilidade)", a))
    postado = base == "03-Publicados" or publicada or "post.txt" in arqs
    return {"roteiro": bool(roteiro), "gravado": bool(gravado or editado or postado), "editado": bool(editado or postado),
            "postado": bool(postado)}


def estado_maquina():
    """O que a máquina mandou (tools/maquina/.estado.json). Pode não existir; o formato de 'itens' é livre."""
    e = ler_json(ESTADO, {})
    itens = e.get("itens") if isinstance(e, dict) else None
    return json.dumps(itens, ensure_ascii=False) if itens else ""


def rascunhos(pl):
    por_pasta = {}
    for r in (pl or {}).get("reels", []):
        if r.get("pasta"):
            por_pasta.setdefault(r["pasta"], r)
    maquina = estado_maquina()
    indice, textos = [], {}
    for base in ("02-Rascunhos", "03-Publicados"):
        for d in sorted(glob.glob(os.path.join(MAQ, base, "*"))):
            if not os.path.isdir(d):
                continue
            nome = os.path.basename(d)
            chave = f"{base}/{nome}"
            reel = por_pasta.get(chave)
            arqs = sorted(a for a in os.listdir(d) if os.path.isfile(os.path.join(d, a)))
            principal = next((a for a in PRINCIPAIS if a in arqs), None)
            if not principal:
                principal = next((a for a in arqs if a.endswith(".md")), None)
            txt = ler_texto(os.path.join(d, principal)) if principal else None
            arquivos = {}
            for a in [principal] + [x for x in EXTRAS if x != principal]:
                if a and a in arqs:
                    t = ler_texto(os.path.join(d, a))
                    if t and t.strip():
                        arquivos[a] = t[:LIMITE]
            if arquivos:
                textos[chave] = arquivos
            quadro = (reel or {}).get("quadro")
            if not quadro or quadro == "?":
                quadro = quadro_inferido(nome, txt)
            titulo = ((reel or {}).get("titulo") if (reel or {}).get("titulo") not in (None, "?") else None) \
                or titulo_do_texto(txt, principal) or bonito(nome)
            st = etapas(d, base, bool(reel))
            trecho = ""
            if txt:
                m = re.search(r"```\s*\n(.+?)(?:\n|```)", txt, re.S)
                trecho = (m.group(1) if m else re.sub(r"[#>*`_|-]", " ", txt)).strip()
                trecho = re.sub(r"\s+", " ", trecho)[:220]
            indice.append({
                "id": chave, "base": base, "pasta": nome, "data": data_da_pasta(nome), "titulo": titulo, "quadro": quadro,
                "molde": (reel or {}).get("molde") if (reel or {}).get("molde") not in (None, "?") else None,
                "situacao": "publicado" if st["postado"] else "rascunho", "etapas": st,
                "na_maquina": bool(maquina and nome in maquina),
                "reel": (reel or {}).get("url"), "compart_mil": (reel or {}).get("compart_mil"), "views": (reel or {}).get("views"),
                "arquivos": list(arquivos), "outros": [a for a in arqs if a not in arquivos and not a.endswith((".mp4", ".jpg", ".png"))][:20],
                "trecho": trecho,
            })
    indice.sort(key=lambda r: (r["data"] or "0000", r["pasta"]), reverse=True)
    return indice, textos


def hoje(indice, dias=14, minimo=8):
    com_data = [r for r in indice if r["data"]]
    limite = (datetime.date.today() - datetime.timedelta(days=dias)).isoformat()
    recentes = [r for r in com_data if r["data"] >= limite]
    if len(recentes) < minimo:
        recentes = com_data[:minimo]
    return [r["id"] for r in recentes]


def pautas(n=3):
    arqs = sorted(glob.glob(os.path.join(CONTEUDO, "pautas", "20*.md")), reverse=True)[:n]
    return [{"data": os.path.basename(a)[:10], "arquivo": rel(a), "texto": (ler_texto(a) or "")[:60_000]} for a in arqs]


def moldes(pl):
    reels = (pl or {}).get("reels", [])
    nomes = list(MOLDES_CASA) + sorted({r["molde"] for r in reels if r["molde"] not in ("?", None)} - set(MOLDES_CASA))
    out = []
    for nome in nomes:
        rs = [r for r in reels if (r.get("molde") or "").lower() == nome.lower()]
        out.append({"nome": nome, "n": len(rs), "compart_mil": mediana([r["compart_mil"] for r in rs]),
                    "views": mediana([r["views"] for r in rs]), "salv_mil": mediana([r["salv_mil"] for r in rs]),
                    "reels": [{"titulo": r["titulo"], "url": r["url"], "data": r["data"], "views": r["views"],
                               "compart_mil": r["compart_mil"]} for r in rs]})
    return out


CONCORRENTES = os.path.join(MAQ, "05-Concorrentes", "concorrentes.json")
GANCHOS = os.path.join(MAQ, "07-Radar", "ganchos_adaptados.json")
PLAYERS = os.path.join(CONTEUDO, "banco-roteiros", "players")
# perfil BR → pasta do estudo completo (quando existe)
ESTUDO_BR = {"fabianocarvalhojr": "fabiano-carvalho", "elias.maman": "elias-maman", "tay.ldantas": "tay-dantas",
             "luanacarolina.s": "luana-carolina", "beprecht": "bernardo-precht", "brunobelissimo": "bruno-belissimo"}


def referencias():
    """Quem é referência e para quê (grupo em concorrentes.json) + estudos (lidos sob demanda no site)."""
    cfg = ler_json(CONCORRENTES, {"perfis": []})
    perfis, estudos = [], {}
    for p in cfg.get("perfis", []):
        u = p["usuario"]
        arq = os.path.join(PLAYERS, "externos", f"{u}.md")
        if not os.path.exists(arq) and u in ESTUDO_BR:
            arq = os.path.join(PLAYERS, ESTUDO_BR[u], "ESTUDO.md")
        txt = ler_texto(arq) if os.path.exists(arq) else None
        if txt:
            estudos[u] = {"arquivo": rel(arq), "texto": txt[:LIMITE]}
        perfis.append({"usuario": u, "nome": p.get("nome", u), "pais": p.get("pais", ""), "grupo": p.get("grupo", "fora"),
                       "linha": p.get("linha", ""), "por_que": p.get("por_que", ""), "estudo": bool(txt)})
    guia = os.path.join(PLAYERS, "externos", "README.md")
    return {"perfis": perfis, "guia": {"arquivo": rel(guia), "texto": ler_texto(guia)}}, estudos


def build():
    pl = placar()
    indice, textos = rascunhos(pl)
    refs, estudos = referencias()
    gravar(os.path.join(SITE, "estudos.json"), estudos)
    dados = {
        "gerado": datetime.datetime.now().strftime("%d/%m/%Y %H:%M"),
        "marca": doc("marca"), "conflitos": doc("conflitos"),
        "serie": {"readme": doc("serie_readme"), "banco": doc("serie_banco")},
        "moldes": {"catalogo": doc("moldes"), "casa": moldes(pl)},
        "placar": pl, "pautas": pautas(), "roteiros": indice, "hoje": hoje(indice),
        "referencias": refs, "ganchos": ler_json(GANCHOS, {}).get("itens", {}),
    }
    gravar(os.path.join(SITE, "painel.json"), dados)
    gravar(os.path.join(SITE, "roteiros.json"), textos)
    faltam = [k for k in ("marca", "conflitos") if not dados[k]["texto"]] + \
             [f"serie_{k}" for k in ("readme", "banco") if not dados["serie"][k]["texto"]]
    print(f"painel: {len(indice)} pastas de roteiro · {len(dados['hoje'])} em Hoje · "
          f"{len((pl or {}).get('reels', []))} reels no placar · {len(dados['pautas'])} pautas"
          + (f" · em montagem: {', '.join(faltam)}" if faltam else ""), flush=True)
    return dados


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--publicar", action="store_true")
    a = ap.parse_args()
    build()
    if a.publicar:
        sys.path.insert(0, AQUI)
        import radar  # noqa: E402  (só importa quando publica)
        radar.publicar()


if __name__ == "__main__":
    main()
