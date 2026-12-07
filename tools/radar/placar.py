"""Placar dos reels do @vitorsimoesb (story docs/stories/painel-sistema-conteudo.story.md, AC4).

Busca pelo Zernio (API oficial, grátis) todos os posts do Instagram dos últimos N dias, fica só com os reels e grava
docs/conteudo/maquina/08-Placar/placar.json com os números de cada um (views, compartilhamentos, salvamentos,
comentários, curtidas, tempo médio assistido, duração, skip rate e as taxas por mil views).

As etiquetas (título, quadro, molde, lente) ficam em 08-Placar/etiquetas.json, editável à mão. Este script só
acrescenta códigos novos e preenche campos que estão "?" — nunca sobrescreve o que o Vitor escreveu.
A semente procura o código do reel nos arquivos de 02-Rascunhos, 03-Publicados e em docs/sessions/CURRENT.md
(este último só para mapear; o conteúdo dele nunca vai para o painel).

uso:  python tools/radar/placar.py            # últimos 120 dias
      python tools/radar/placar.py --dias 60
Chave: ZERNIO_API_KEY (ambiente do processo ou variável de usuário do Windows). Nunca é impressa nem gravada.
"""
import argparse, datetime, glob, json, os, re, statistics, subprocess, sys, unicodedata, urllib.error, urllib.parse, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
MAQ = os.path.join(RAIZ, "docs", "conteudo", "maquina")
PLACAR_DIR = os.path.join(MAQ, "08-Placar")
PLACAR = os.path.join(PLACAR_DIR, "placar.json")
ETIQUETAS = os.path.join(PLACAR_DIR, "etiquetas.json")
CURRENT = os.path.join(RAIZ, "docs", "sessions", "CURRENT.md")
API = "https://zernio.com/api/v1"
CONTA_IG = "6ada8cccf527246cdb4441da"  # @vitorsimoesb (mesma de tools/maquina/insta.py)
CAMPOS = ("titulo", "quadro", "molde", "lente")

# Mapeamentos confirmados pelo Vitor/Orion (07/12/2026). Valem mais que a semente automática.
CONHECIDOS = {
    "Dd2s4kcoqjb": {"titulo": "Alexandre, estátua de um homem cauteloso", "quadro": "Lente", "lente": "Alexandre, o Grande"},
    "DfI3JlZjXLL": {"titulo": "Comer sal", "quadro": "Lente", "lente": "Aristóteles", "pasta": "02-Rascunhos/2026-10-30-comer-sal"},
    "DfeLvwkiQwS": {"titulo": "Ambição obsessiva", "lente": "ref. Jude Fredman"},
    "De6NNIdlKBT": {"titulo": "Napoleão e as cartas", "quadro": "Lente", "lente": "Napoleão"},
    "DfAyQmOH1FI": {"titulo": "Toyota andon", "quadro": "Curiosidade de negócio"},
    "DgZYWj4BJXA": {"titulo": "Lei de Parkinson", "molde": "Anton", "pasta": "02-Rascunhos/2026-12-01-lei-parkinson"},
    "DgP7CsPp_6G": {"titulo": "Peixe seco", "molde": "casa", "pasta": "02-Rascunhos/2026-11-27-peixe-seco"},
    "Dgjh5csIEEt": {"titulo": "Pensamento de segunda ordem", "molde": "Miranda"},
    "DghBbRXsAj8": {"titulo": "Grande demais", "molde": "Olivia", "pasta": "02-Rascunhos/2026-12-04-ref-olivia"},
    "Df_qbPsCW-9": {"titulo": "Anthropic / barco", "quadro": "Notícia"},
}

_CHAVE = None


def chave():
    """Ambiente do processo primeiro; senão a variável de usuário do Windows. Nunca exibe o valor."""
    global _CHAVE
    if _CHAVE:
        return _CHAVE
    v = os.environ.get("ZERNIO_API_KEY", "").strip()
    if not v and os.name == "nt":
        try:
            v = subprocess.run(["powershell", "-NoProfile", "-Command",
                                "[Environment]::GetEnvironmentVariable('ZERNIO_API_KEY','User')"],
                               capture_output=True, text=True, timeout=30).stdout.strip()
        except (OSError, subprocess.SubprocessError):
            v = ""
    if not v:
        sys.exit("falta ZERNIO_API_KEY (variável de ambiente ou de usuário do Windows)")
    _CHAVE = v
    return v


def get(caminho, **params):
    q = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    req = urllib.request.Request(f"{API}{caminho}?{q}", headers={"Authorization": f"Bearer {chave()}"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Zernio GET {caminho} → {e.code}: {e.read().decode()[:300]}") from None


def ler(arq, padrao):
    try:
        with open(arq, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return padrao


def gravar(arq, obj):
    os.makedirs(os.path.dirname(arq), exist_ok=True)
    tmp = arq + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, arq)


def norm(t):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFKD", (t or "").lower()).encode("ascii", "ignore").decode()).strip()


def codigo(url):
    m = re.search(r"instagram\.com/(?:[^/]+/)?(?:reel|reels|p)/([A-Za-z0-9_-]+)", url or "")
    return m.group(1) if m else None


def eh_reel(p):
    tipo = (p.get("mediaProductType") or "").upper()
    return tipo == "REELS" or (tipo == "FEED" and p.get("mediaType") == "video" and codigo(p.get("platformPostUrl")))


def analytics(p):
    a = p.get("analytics")
    if not a:
        pl = next((x for x in p.get("platforms") or [] if x.get("platform") == "instagram"), {})
        a = pl.get("analytics")
    return a or {}


def primeira_linha(leg):
    """Primeira linha com conteúdo: pula linhas só de @menção/#hashtag e o "O que você acha?" de fecho."""
    linhas = [l.strip() for l in (leg or "").split("\n") if l.strip()]
    for l in linhas:
        if (re.fullmatch(r"([@#][\w.]+\s*)+", l) or norm(l).rstrip("?! ") in ("o que voce acha", "comenta")
                or norm(l).startswith("siga")):
            continue
        if len(l.split()) >= 2:
            return l
    return ""


def por_mil(x, views):
    return round(1000 * x / views, 1) if views else None


def buscar(dias):
    desde = (datetime.date.today() - datetime.timedelta(days=dias)).isoformat()
    posts, pagina, paginas = [], 1, 1
    while pagina <= paginas and pagina <= 50:
        d = get("/analytics", accountId=CONTA_IG, platform="instagram", fromDate=desde, limit=100, page=pagina,
                sortBy="date", order="desc")
        posts += d.get("posts") or []
        paginas = int((d.get("pagination") or {}).get("pages") or 1)
        pagina += 1
    return posts


def montar(posts):
    reels, vistos = [], set()
    for p in posts:
        if not eh_reel(p):
            continue
        url = p.get("platformPostUrl") or next((x.get("platformPostUrl") for x in p.get("platforms") or []), None)
        cod = codigo(url)
        if not cod or cod in vistos:
            continue
        vistos.add(cod)
        a = analytics(p)
        views = a.get("views") or 0
        leg = (p.get("content") or "").strip()
        reels.append({
            "data": (p.get("publishedAt") or "")[:10], "codigo": cod, "url": f"https://www.instagram.com/reel/{cod}/",
            "views": views, "alcance": a.get("reach"), "compart": a.get("shares") or 0, "salv": a.get("saves") or 0,
            "coment": a.get("comments") or 0, "curt": a.get("likes") or 0,
            "assist_s": round((a.get("igReelsAvgWatchTime") or 0) / 1000, 1), "dur_s": a.get("videoDurationSeconds"),
            "skip": a.get("reelsSkipRate"), "seguiu": a.get("follows"),
            "compart_mil": por_mil(a.get("shares") or 0, views), "salv_mil": por_mil(a.get("saves") or 0, views),
            "legenda": leg.split("\n")[0][:160], "_legenda_toda": leg,
        })
    reels.sort(key=lambda r: r["data"], reverse=True)
    return reels


# ---------- semente das etiquetas ----------
def bonito(pasta):
    s = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", pasta)
    s = re.sub(r"^(n\d|\d{3})-", "", s).replace("-", " ").strip()
    return s[:1].upper() + s[1:] if s else pasta


def quadro_da_pasta(pasta):
    if re.search(r"^\d{4}-\d{2}-\d{2}-n\d-", pasta):
        return "Notícia"
    return None


def pastas():
    for base in ("02-Rascunhos", "03-Publicados"):
        for d in sorted(glob.glob(os.path.join(MAQ, base, "*"))):
            if os.path.isdir(d):
                yield base, d


def textos_da_pasta(d):
    for arq in glob.glob(os.path.join(d, "*")):
        if os.path.isfile(arq) and arq.lower().endswith((".md", ".txt", ".json")) and os.path.getsize(arq) < 400_000:
            try:
                with open(arq, encoding="utf-8", errors="ignore") as f:
                    yield os.path.basename(arq), f.read()
            except OSError:
                pass


def titulo_current(linhas, i):
    """Título a partir do CURRENT.md: texto entre aspas na própria linha; senão no cabeçalho mais próximo acima;
    senão o negrito da linha. Só serve de sugestão: o Vitor corrige em etiquetas.json."""
    aspas = r"[\"“]([^\"”]{3,60})[\"”]"
    m = re.search(aspas, linhas[i])
    if m:
        return m.group(1).strip()
    for j in range(i, -1, -1):
        if linhas[j].startswith("#"):
            m = re.search(aspas, linhas[j])
            if m:
                return m.group(1).strip()
            break
    m = re.search(r"\*\*([^*]{3,60})\*\*", linhas[i])
    if m and "http" not in m.group(1):
        return m.group(1).strip(" :")
    return None


def semear(reels):
    etq = ler(ETIQUETAS, {})
    codigos = {r["codigo"] for r in reels}
    achado = {}  # codigo -> {titulo, pasta, quadro}
    # 1) código citado em arquivo de uma pasta de rascunho/publicado
    for base, d in pastas():
        nome = os.path.basename(d)
        for _, txt in textos_da_pasta(d):
            for cod in codigos & set(re.findall(r"[A-Za-z0-9_-]{11}", txt)):
                achado.setdefault(cod, {"titulo": bonito(nome), "pasta": f"{base}/{nome}", "quadro": quadro_da_pasta(nome)})
    # 2) legenda.txt da pasta igual à legenda do post
    legendas = {}
    for base, d in pastas():
        arq = os.path.join(d, "legenda.txt")
        if os.path.isfile(arq):
            with open(arq, encoding="utf-8", errors="ignore") as f:
                primeira = norm(primeira_linha(f.read()))[:60]
            if len(primeira) >= 25:
                legendas.setdefault(primeira, (base, os.path.basename(d)))
    for r in reels:
        chave_leg = norm(primeira_linha(r["legenda"]))[:60]
        if r["codigo"] not in achado and len(chave_leg) >= 25 and chave_leg in legendas:
            base, nome = legendas[chave_leg]
            achado[r["codigo"]] = {"titulo": bonito(nome), "pasta": f"{base}/{nome}", "quadro": quadro_da_pasta(nome)}
    # 3) CURRENT.md (só para mapear)
    if os.path.isfile(CURRENT):
        with open(CURRENT, encoding="utf-8", errors="ignore") as f:
            linhas = f.read().split("\n")
        for i, l in enumerate(linhas):
            for cod in codigos & set(re.findall(r"[A-Za-z0-9_-]{11}", l)):
                if cod not in achado:
                    t = titulo_current(linhas, i)
                    if t:
                        achado[cod] = {"titulo": t}
                        slug = re.sub(r"[^a-z0-9]+", "-", norm(t)).strip("-")
                        for base, d in pastas():   # "Rockefeller" no CURRENT → pasta 2026-11-01-rockefeller
                            if len(slug) >= 6 and re.sub(r"^\d{4}-\d{2}-\d{2}-", "", os.path.basename(d)) == slug:
                                achado[cod]["pasta"] = f"{base}/{os.path.basename(d)}"
    novos = 0
    for r in reels:
        e = etq.setdefault(r["codigo"], {})
        if not e:
            novos += 1
        base = {**{k: "?" for k in CAMPOS}}
        auto = achado.get(r["codigo"], {})
        sug = {"titulo": auto.get("titulo") or primeira_linha(r["legenda"])[:60] or "?", "quadro": auto.get("quadro") or "?"}
        sug.update(CONHECIDOS.get(r["codigo"], {}))
        for k in CAMPOS:
            if not e.get(k) or e.get(k) == "?":
                e[k] = sug.get(k) or base[k]
        pasta = CONHECIDOS.get(r["codigo"], {}).get("pasta") or auto.get("pasta")
        if pasta and not e.get("pasta"):
            e["pasta"] = pasta
    gravar(ETIQUETAS, dict(sorted(etq.items())))
    return etq, novos


def mediana(vals):
    vals = [v for v in vals if v is not None]
    return round(statistics.median(vals), 1) if vals else None


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--dias", type=int, default=120)
    a = ap.parse_args()
    posts = buscar(a.dias)
    reels = montar(posts)
    etq, novos = semear(reels)
    for r in reels:
        r.pop("_legenda_toda", None)
    dados = {"gerado": datetime.datetime.now().strftime("%d/%m/%Y %H:%M"), "dias": a.dias, "posts_lidos": len(posts),
             "reels": reels,
             "mediana": {"views": mediana([r["views"] for r in reels]), "compart_mil": mediana([r["compart_mil"] for r in reels]),
                         "salv_mil": mediana([r["salv_mil"] for r in reels]), "assist_s": mediana([r["assist_s"] for r in reels])}}
    gravar(PLACAR, dados)
    print(f"placar: {len(reels)} reels de {len(posts)} posts ({a.dias} dias) · etiquetas novas: {novos} · {PLACAR}")


if __name__ == "__main__":
    main()
