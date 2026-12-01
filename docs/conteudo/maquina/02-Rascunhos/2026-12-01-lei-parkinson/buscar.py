"""Busca candidatas no Wikimedia Commons (só licença livre) e monta folha para escolher.
uso: python buscar.py            -> baixa 4 candidatas por ideia em cand/<chave>-N.jpg + cand/meta.json + cand/folha-<chave>.jpg
"""
import json, os, re, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
CAND = os.path.join(AQUI, "cand")
UA = {"User-Agent": "ARVEX-editor/1.0 (uso editorial; contato via projeto)"}

BUSCAS = {
    "escritorio": "clerks office 1900s black and white photograph",
    "relogio": "Harold Lloyd Safety Last clock",
    "parkinson": "Cyril Northcote Parkinson",
    "papelada": "office paperwork piles old photograph civil servants",
    "pensador": "Rodin The Thinker sculpture",
    "enfeita": "baroque ornate ceiling gilded decoration",
    "depois": "Van Gogh Noon Rest from Work",
    "escultor": "Michelangelo Awakening Slave unfinished",
    "vazio": "Hammershoi Interior Strandgade 30",
    "sisifo": "Franz Stuck Sisyphus",
    "ampulheta": "vanitas still life hourglass painting",
}


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({**params, "format": "json"})
    for t in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))
        except Exception as e:
            print("  retry", e); time.sleep(3 * (t + 1))
    raise RuntimeError(url)


def baixar(url, dest):
    for t in range(5):
        try:
            open(dest, "wb").write(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
            return
        except Exception as e:
            print("  retry", e); time.sleep(4 * (t + 1))


def main():
    import sys
    os.makedirs(CAND, exist_ok=True)
    arq = os.path.join(CAND, "meta.json")
    meta = json.load(open(arq, encoding="utf-8")) if os.path.exists(arq) else {}
    buscas = dict(a.split("=", 1) for a in sys.argv[1:]) or BUSCAS   # chave="consulta" para rodadas extras
    for chave, q in buscas.items():
        r = api({"action": "query", "generator": "search", "gsrsearch": f"{q} filetype:bitmap", "gsrnamespace": 6,
                 "gsrlimit": 8, "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 1000})
        pags = sorted((r.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
        n = 0
        for p in pags:
            ii = p["imageinfo"][0]
            em = ii.get("extmetadata", {})
            lic = em.get("LicenseShortName", {}).get("value", "")
            if not re.search(r"public domain|pd|cc0|cc by", lic, re.I) or ii["width"] < 500:
                continue
            dest = os.path.join(CAND, f"{chave}-{n}.jpg")
            baixar(ii["thumburl"], dest)
            try:
                Image.open(dest).convert("RGB").save(dest, quality=92)
            except Exception:
                continue
            artista = re.sub("<[^>]+>", "", em.get("Artist", {}).get("value", "")).strip()
            meta[f"{chave}-{n}"] = {"titulo": p["title"], "licenca": lic, "autor": artista,
                                   "pagina": ii.get("descriptionurl")}
            n += 1
            time.sleep(1)
            if n == 4:
                break
        print(chave, n)
        folha(chave, n)
    json.dump(meta, open(os.path.join(CAND, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def folha(chave, n):
    if not n:
        return
    f = Image.new("RGB", (4 * 400, 340), "black")
    d = ImageDraw.Draw(f)
    for i in range(n):
        im = Image.open(os.path.join(CAND, f"{chave}-{i}.jpg")); im.thumbnail((390, 300))
        f.paste(im, (i * 400 + 5, 5)); d.text((i * 400 + 8, 312), f"{chave}-{i}", fill="white")
    f.save(os.path.join(CAND, f"folha-{chave}.jpg"))


if __name__ == "__main__":
    main()
