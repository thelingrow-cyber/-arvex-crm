"""Molde Martell (09/12/2026, ref. Dan Martell "The most dangerous people", reel Df2a98_hzOD).

Igual à referência: take único falando, título fixo numa caixa branca de letra preta no alto, legenda de 2-3
palavras na altura do peito e fotos quadradas EMBAIXO da legenda, entrando quando a palavra é dita (uma sozinha,
duas lado a lado ou grade de 6 na abertura e no fecho).
Melhorias nossas: "+" dourado entre as duas fotos de uma dupla (o tema do vídeo), foto entra com escala curta
(0,2 s, sem mexer em fonte), grupo pode SUMIR animado ("essa fila some"), palavra-chave da legenda em dourado,
zoom alternado a cada corte para esconder o pulo, mesma cor leve em todas as fotos.

Entrada: <pasta>/edicao.json
  {"bruto": "bruto/x.mp4", "keep": [[a, b], ...]  (tempos do bruto), "zoom": [1.10, 1.17, ...] (um por trecho),
   "ancora": [540, 1000, 908]   (ponto do bruto que fica parado na tela: x, y no bruto, y na tela),
   "titulo": ["linha 1", "linha 2"],
   "legenda": [{"de": 0.0, "ate": 0.9, "texto": "quem mais", "ouro": ["mais"]}, ...],
   "fotos": {"chave": {"arquivo": "fotos/x.jpg", "foco": [0.5, 0.5], "zoom": 1.0, "conter": "#ffd400"}},
   "grupos": [{"de": 5.38, "ate": 6.76, "tipo": "dupla"|"uma"|"grade", "itens": [["vendedor", 5.38], ["codigo", 6.02]],
               "sai": 22.2 (opcional: some animado a partir daqui), "tam": 420 (opcional, "uma")}]}
Saída: <pasta>/final.mp4 e <pasta>/previa.jpg (folha de quadros)

uso: python tools/maquina/molde_martell.py <pasta> [--so-base] [--previa]
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
FONTES = os.path.join(RAIZ, "tools", "video-recut", "assets", "fontes")
MONT = os.path.join(FONTES, "Montserrat.ttf")
SERIF_B = "C:/Windows/Fonts/georgiab.ttf"
W, H, FPS = 1080, 1920, 30
OURO = (232, 196, 121, 255)

# posições (tela 1080x1920)
TITULO_Y = 250          # topo da caixa do título
LEG_Y = 1228            # centro da legenda
FOTO_Y = 1290           # topo das fotos
DUPLA, DUPLA_GAP = 360, 70
GRADE, GRADE_GAP = 230, 14
UMA = 400
ENTRA, SAI = 0.20, 0.30


def fonte(peso, tam):
    f = ImageFont.truetype(MONT, tam)
    try: f.set_variation_by_name(peso)
    except Exception: pass
    return f


# ---------- base: cortes + zoom alternado + cor ----------
def base(pasta, spec, saida):
    bruto = os.path.join(pasta, spec["bruto"])
    ax, ay, ay_tela = spec.get("ancora", [540, 1000, 908])
    zooms = spec.get("zoom") or [1.0]
    partes, rot = [], []
    for i, (a, b) in enumerate(spec["keep"]):
        s = zooms[i % len(zooms)] if len(zooms) < len(spec["keep"]) else zooms[i]
        sw, sh = round(W * s / 2) * 2, round(H * s / 2) * 2
        ox = max(0, min(sw - W, round(ax * s - W / 2)))
        oy = max(0, min(sh - H, round(ay * s - ay_tela)))
        d = b - a
        partes.append(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS,scale={sw}:{sh}:flags=lanczos,crop={W}:{H}:{ox}:{oy},setsar=1[v{i}]")
        partes.append(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d - 0.012:.3f}:d=0.012[a{i}]")
        rot.append(f"[v{i}][a{i}]")
    n = len(spec["keep"])
    cor = spec.get("cor", "eq=contrast=1.05:saturation=1.06:gamma=0.98,colorbalance=rm=0.02:bm=-0.025")
    fc = ";".join(partes) + f";{''.join(rot)}concat=n={n}:v=1:a=1[vc][ac];[vc]{cor},fps={FPS},format=yuv420p[v]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bruto, "-filter_complex", fc, "-map", "[v]", "-map", "[ac]",
                    "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-c:a", "aac", "-b:a", "192k", saida], check=True)


def duracao(arq):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                                capture_output=True, text=True).stdout.strip())


# ---------- peças ----------
def caixa_titulo(linhas):
    f = fonte("Bold", 46)
    larg = max(f.getlength(l) for l in linhas)
    lh = 56
    pw, ph = 30, 16
    w, h = int(larg + 2 * pw), int(len(linhas) * lh + 2 * ph)
    im = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rounded_rectangle((20, 24, 20 + w, 24 + h), 14, fill=(0, 0, 0, 90))
    im.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(9)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, 20 + w, 20 + h), 14, fill=(255, 255, 255, 255))
    for i, l in enumerate(linhas):
        d.text((20 + w / 2, 20 + ph + i * lh + lh / 2), l, font=f, fill=(12, 12, 12, 255), anchor="mm")
    return im


def titulo_estrategista(l1, l2, y=300):
    """Estilo do vídeo do estrategista (05/12, aprovado): degradê escuro suave no topo, linha fina em caixa alta (Inter)
    e, embaixo, a frase grande em serifada negrito (Georgia Bold), branca com sombra. Ocupa a tela toda (1080x620)."""
    alt = 620
    grad = Image.new("L", (1, alt))
    for i in range(alt):
        grad.putpixel((0, i), int(120 * (1 - i / alt) ** 1.4))
    tela = Image.new("RGBA", (W, alt), (0, 0, 0, 255)); tela.putalpha(grad.resize((W, alt)))
    f1 = ImageFont.truetype(os.path.join(FONTES, "Inter-400.ttf"), 44)
    tam = 90
    while ImageFont.truetype(SERIF_B, tam).getlength(l2) > 990: tam -= 2
    f2 = ImageFont.truetype(SERIF_B, tam)
    camada = Image.new("RGBA", (W, alt), (0, 0, 0, 0)); d = ImageDraw.Draw(camada)
    d.text((W / 2, y), l1, font=f1, fill="white", anchor="ms")
    d.text((W / 2, y + tam + 14), l2, font=f2, fill="white", anchor="ms")
    sombra = Image.new("RGBA", (W, alt), (0, 0, 0, 0)); sombra.paste((0, 0, 0, 170), (0, 3), camada)
    tela.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(5)))
    tela.alpha_composite(camada)
    return tela


def legenda_img(texto, ouro):
    f = fonte("ExtraBold", 58)
    palavras = texto.split()
    esp = f.getlength(" ")
    larg = sum(f.getlength(p) for p in palavras) + esp * (len(palavras) - 1)
    im = Image.new("RGBA", (int(larg) + 60, 130), (0, 0, 0, 0))
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ds, d = ImageDraw.Draw(sombra), ImageDraw.Draw(im)
    x = 30
    for p in palavras:
        limpa = p.strip(",.!?").lower()
        cor = OURO if limpa in {w.lower() for o in ouro for w in o.split()} else (255, 255, 255, 255)
        ds.text((x, 68), p, font=f, fill=(0, 0, 0, 235), anchor="lm", stroke_width=4, stroke_fill=(0, 0, 0, 235))
        d.text((x, 65), p, font=f, fill=cor, anchor="lm", stroke_width=2, stroke_fill=(0, 0, 0, 110))
        x += f.getlength(p) + esp
    sombra = sombra.filter(ImageFilter.GaussianBlur(8))
    sombra.alpha_composite(im)
    return sombra


def foto_quadrada(pasta, info, lado):
    im = Image.open(os.path.join(pasta, info["arquivo"])).convert("RGB")
    if info.get("conter"):
        fundo = Image.new("RGB", (lado, lado), info["conter"])
        c = im.copy(); c.thumbnail((int(lado * 0.94), int(lado * 0.94)), Image.LANCZOS)
        fundo.paste(c, ((lado - c.width) // 2, (lado - c.height) // 2)); im = fundo
    else:
        fx, fy = info.get("foco", [0.5, 0.5])
        s = min(im.size) / info.get("zoom", 1.0)
        cx, cy = fx * im.width, fy * im.height
        x0 = max(0, min(im.width - s, cx - s / 2)); y0 = max(0, min(im.height - s, cy - s / 2))
        im = im.crop((int(x0), int(y0), int(x0 + s), int(y0 + s))).resize((lado, lado), Image.LANCZOS)
        im = ImageEnhance.Contrast(im).enhance(1.04)
        im = ImageEnhance.Color(im).enhance(0.92)
    r = max(14, lado // 16)
    mask = Image.new("L", (lado, lado), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, lado - 1, lado - 1), r, fill=255)
    pad = 28
    out = Image.new("RGBA", (lado + 2 * pad, lado + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 8, pad + lado, pad + lado + 8), r, fill=(0, 0, 0, 120))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
    tile = Image.new("RGBA", (lado, lado), (0, 0, 0, 0)); tile.paste(im, (0, 0), mask)
    out.alpha_composite(tile, (pad, pad))
    return out, pad


def sinal_mais():
    f = fonte("Bold", 78)
    im = Image.new("RGBA", (110, 110), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((55, 58), "+", font=f, fill=(0, 0, 0, 200), anchor="mm")
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    ImageDraw.Draw(sh).text((55, 54), "+", font=f, fill=OURO, anchor="mm")
    return sh


def posicoes(tipo, n, tam=None):
    if tipo == "grade":
        lw = 3 * GRADE + 2 * GRADE_GAP; x0 = (W - lw) // 2
        return GRADE, [(x0 + (i % 3) * (GRADE + GRADE_GAP), FOTO_Y + (i // 3) * (GRADE + GRADE_GAP)) for i in range(n)]
    if tipo == "dupla":
        lw = 2 * DUPLA + DUPLA_GAP; x0 = (W - lw) // 2
        return DUPLA, [(x0, FOTO_Y), (x0 + DUPLA + DUPLA_GAP, FOTO_Y)]
    lado = tam or UMA
    return lado, [((W - lado) // 2, FOTO_Y)]


def suave(p):
    p = max(0.0, min(1.0, p)); return 1 - (1 - p) ** 3


# ---------- sobreposição quadro a quadro ----------
class Overlay:
    def __init__(self, pasta, spec):
        self.spec = spec
        self.titulo_xy = None
        if spec.get("titulo_estilo") == "estrategista":
            self.titulo = titulo_estrategista(*spec["titulo"]); self.titulo_xy = (0, 0)
        else:
            self.titulo = caixa_titulo(spec["titulo"]) if spec.get("titulo") else None
        self.leg = [(c["de"], c["ate"], legenda_img(c["texto"], c.get("ouro", []))) for c in spec["legenda"]]
        self.mais = sinal_mais()
        cache = {}
        self.grupos = []
        for g in spec["grupos"]:
            lado, pos = posicoes(g["tipo"], len(g["itens"]), g.get("tam"))
            itens = []
            for (chave, t), (x, y) in zip(g["itens"], pos):
                k = (chave, lado)
                if k not in cache: cache[k] = foto_quadrada(pasta, spec["fotos"][chave], lado)
                img, pad = cache[k]
                itens.append((t, img, pad, x, y, lado))
            self.grupos.append((g, itens))

    def estado(self, t):
        chave = []
        for i, (de, ate, _) in enumerate(self.leg):
            if de <= t < ate: chave.append(("L", i))
        for gi, (g, itens) in enumerate(self.grupos):
            if not (g["de"] <= t < g["ate"]): continue
            fora = round(suave((t - g["sai"]) / SAI), 2) if g.get("sai") and t >= g["sai"] else 0
            for ii, (te, *_r) in enumerate(itens):
                if t >= te: chave.append(("F", gi, ii, round(suave((t - te) / ENTRA), 2), fora))
        return tuple(chave)

    def quadro(self, chave):
        tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        if self.titulo is not None:
            tela.alpha_composite(self.titulo, self.titulo_xy or ((W - self.titulo.width) // 2, TITULO_Y - 20))
        for k in chave:
            if k[0] == "L":
                im = self.leg[k[1]][2]
                tela.alpha_composite(im, ((W - im.width) // 2, LEG_Y - im.height // 2))
        for k in chave:
            if k[0] != "F": continue
            _, gi, ii, e, fora = k
            g, itens = self.grupos[gi]
            _te, img, pad, x, y, lado = itens[ii]
            esc = (0.86 + 0.14 * e) * (1 - 0.18 * fora)
            alfa = e * (1 - fora)
            if alfa <= 0.01: continue
            im = img if abs(esc - 1) < 0.005 else img.resize((max(1, int(img.width * esc)), max(1, int(img.height * esc))), Image.BILINEAR)
            if alfa < 0.99:
                a = im.getchannel("A").point(lambda v: int(v * alfa)); im = im.copy(); im.putalpha(a)
            cx, cy = x + lado / 2, y + lado / 2
            tela.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
            if g["tipo"] == "dupla" and ii == 1:
                m = self.mais
                if alfa < 0.99:
                    m = m.copy(); m.putalpha(m.getchannel("A").point(lambda v: int(v * alfa)))
                tela.alpha_composite(m, (W // 2 - m.width // 2, FOTO_Y + DUPLA // 2 - m.height // 2))
        return tela


def montar(pasta, so_base=False, previa=False):
    spec = json.load(open(os.path.join(pasta, "edicao.json"), encoding="utf8"))
    work = os.path.join(pasta, "work"); os.makedirs(work, exist_ok=True)
    arq_base = os.path.join(work, "base.mp4")
    if not os.path.exists(arq_base) or "--base" in sys.argv:  # --base refaz cortes/zoom/cor
        base(pasta, spec, arq_base)
    if so_base: return
    dur = duracao(arq_base)
    ov = Overlay(pasta, spec)
    if previa:
        return folha(pasta, arq_base, ov, dur)
    final = os.path.join(pasta, "final.mp4")
    n = int(math.floor(dur * FPS))
    mus = spec.get("musica")   # {"arquivo": "tools/video-recut/assets/musica/x.mp3", "inicio": 0, "volume": 0.12}
    ent_mus, aud = [], "[0:a]loudnorm=I=-15:TP=-1.5[a]"
    if mus:
        ent_mus = ["-ss", str(mus.get("inicio", 0)), "-i", os.path.join(RAIZ, mus["arquivo"])]
        aud = (f"[0:a]loudnorm=I=-15:TP=-1.5[voz];[2:a]volume={mus.get('volume', 0.12)},afade=t=in:d=1,"
               f"afade=t=out:st={max(dur - 2, 0):.2f}:d=2[mus];[voz][mus]amix=inputs=2:duration=first:normalize=0[a]")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-i", arq_base, "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}",
                          "-framerate", str(FPS), "-i", "-", *ent_mus, "-filter_complex",
                          "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v];" + aud,
                          "-map", "[v]", "-map", "[a]", "-frames:v", str(n), "-c:v", "libx264", "-crf", "19", "-preset", "medium",
                          "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final], stdin=subprocess.PIPE)
    ult, buf = None, None
    for i in range(n):
        k = ov.estado(i / FPS)
        if k != ult:
            buf = ov.quadro(k).tobytes(); ult = k
        p.stdin.write(buf)
    p.stdin.close(); p.wait()
    if p.returncode: sys.exit("ffmpeg falhou")
    folha(pasta, final, None, duracao(final))
    print("pronto:", final)


def folha(pasta, video, ov, dur, n=24):
    """Folha de quadros (6x4). Com ov, desenha a sobreposição em cima da base (prévia rápida sem render)."""
    tw = 270; th = 480
    out = Image.new("RGB", (6 * tw, 4 * th), "black")
    for i in range(n):
        t = (i + 0.5) * dur / n
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-f", "image2pipe",
                            "-vcodec", "png", "-"], capture_output=True)
        import io
        q = Image.open(io.BytesIO(r.stdout)).convert("RGBA")
        if ov is not None: q.alpha_composite(ov.quadro(ov.estado(t)))
        q = q.convert("RGB").resize((tw, th))
        ImageDraw.Draw(q).text((6, 6), f"{t:.1f}s", fill="yellow")
        out.paste(q, ((i % 6) * tw, (i // 6) * th))
    dest = os.path.join(pasta, "previa.jpg"); out.save(dest, quality=82); print("folha:", dest)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    montar(a[0], "--so-base" in a, "--previa" in a)
