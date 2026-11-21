"""Anthropic / "o barco certo" — edição estilo CNN (ref-cnn Df8sRHKBP3Y):
B-roll do pregão cheio na abertura com título, cartões de número (barra vermelha + número grande),
legenda pequena em frases curtas, tela dividida nas comparações (Anthropic x outra empresa,
remador x barco) e punch-ins no rosto para dar ritmo.
uso: python montar.py
"""
import os, json, re, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 5))
VIDEO = os.path.join(AQUI, "bruto", "limpo.mp4")
CNN = os.path.join(AQUI, "ref", "cnn.mp4")
IMG = lambda n: os.path.join(AQUI, "img", n)
PALAVRAS = os.path.join(ARVEX, "tools", "video-recut", "work", "anthropic-barco", "limpeza", "palavras-editado.json")
FONTE = os.path.join(ARVEX, "tools", "video-recut", "assets", "fontes", "TikTokSans.ttf")
SEG = os.path.join(AQUI, "seg"); os.makedirs(SEG, exist_ok=True)
SAIDA = os.path.join(AQUI, "final.mp4")
W, H, FPS = 1080, 1920, 30
OFF = 0.45  # silêncio no começo do limpo
VERMELHO = (204, 0, 0)

# centro do rosto no quadro cheio (para punch-in)
ROSTO_X, ROSTO_Y = 516, 900
# no split o rosto vai pra metade de baixo: recorte 1080x960 a partir deste y
ROSTO_SPLIT_Y = 360

# ---------- cenas (tempos no limpo) ----------
# ("rosto", t0, t1, zoom) | ("cnn", t0, t1, src, lento, escuro, blur) | ("split", t0, t1, cima, baixo)
# cima/baixo: ("cnn", src, lento) | ("img", arquivo, pan) | ("rosto",)
CENAS = [
    ("cnn", 0.45, 4.94, 25.0, 1.0, 0.0, 0),        # aplausos no pregão + título
    ("cnn", 4.94, 6.16, 10.0, 1.0, 0.0, 0),        # torre da Nasdaq: abriu capital
    ("cnn", 6.16, 10.94, 31.85, 1.2, -0.28, 10),   # fundo escuro dos cartões 5.300 / 5.100
    ("cnn", 10.94, 13.18, 56.15, 1.0, -0.22, 0),   # notas de dólar: 600 > US$100 mi
    ("rosto", 13.18, 18.04, 1.0),
    ("split", 18.04, 24.26, ("cnn", 25.0, 1.3), ("img", "escritorio.jpg", 1)),
    ("rosto", 24.26, 26.54, 1.0),
    ("rosto", 26.54, 27.76, 1.16),                 # "e quando ele subiu"
    ("rosto", 27.76, 30.46, 1.1),                  # "tá, mas..."
    ("rosto", 30.46, 31.68, 1.0),
    ("split", 31.68, 34.24, ("img", "remadores.jpg", 1), ("rosto",)),
    ("split", 34.24, 36.60, ("img", "veleiro.jpg", -1), ("rosto",)),
    ("rosto", 36.60, 38.86, 1.0),
    ("rosto", 38.86, 39.68, 1.1),                  # em que empresa
    ("rosto", 39.68, 40.18, 1.2),                  # em que mercado
    ("rosto", 40.18, 41.22, 1.3),                  # em qual área
    ("rosto", 41.22, 44.83, 1.0),
    ("rosto", 44.83, 47.99, 1.0),
    ("rosto", 47.99, 50.89, 1.12),                 # "e mais pra onde..."
    ("split", 50.89, 53.93, ("img", "veleiro.jpg", 1), ("rosto",)),
    ("rosto", 53.93, None, 1.1),                   # CTA
]

# cartões e rótulos: (t0, t1, tipo, dados)
GRAFICOS = [
    (0.45, 4.94, "titulo", "Quase toda a Anthropic virou milionária"),
    (6.16, 7.96, "numero", ("funcionários da Anthropic", "5.300", "fonte: CNN")),
    (7.96, 10.94, "numero", ("com mais de US$ 1 milhão em ações", "5.100", "fonte: CNN")),
    (10.94, 13.18, "numero", ("passaram de US$ 100 milhões", "600", "fonte: CNN")),
    (18.04, 24.26, "rotulos", ("Na Anthropic", "Em outra empresa")),
    (31.68, 34.24, "rotulos", ("O melhor remador", None)),
    (34.24, 36.60, "rotulos", ("Pra onde o barco vai", None)),
]

CORRIGE = {"Antrópica": "Anthropic"}


def q(t):  # tempo do limpo -> quadro da saída
    return round((t - OFF) * FPS)


def duracao(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", p]).decode().strip())


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


ENC = ["-an", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", "-r", str(FPS)]


# ---------- trechos de vídeo ----------
def f_rosto(z, w=W, h=H, y0=None):
    if y0 is not None:  # metade de baixo do split
        return f"crop={w}:{h}:0:{y0}"
    cw, ch = round(W / z / 2) * 2, round(H / z / 2) * 2
    x = min(max(ROSTO_X - cw // 2, 0), W - cw); y = min(max(ROSTO_Y - ch // 2, 0), H - ch)
    return f"crop={cw}:{ch}:{x}:{y},scale={w}:{h}"


def f_cnn(lento, escuro, blur, w=W, h=H):
    # tira a legenda gravada da CNN (y~1390): recorta só a parte de cima e amplia
    corte = "crop=720:1280:180:0" if h == H else "crop=1080:960:0:250"
    f = f"setpts=(PTS-STARTPTS)*{lento},{corte},scale={w}:{h}"
    if blur: f += f",boxblur={blur}"
    if escuro: f += f",eq=brightness={escuro}"
    return f


def f_img(pan, n, w, h):
    # cobre w x h com 12% de folga e anda devagar na horizontal
    return (f"scale={int(w*1.12)}:{int(h*1.12)}:force_original_aspect_ratio=increase,"
            f"crop={w}:{h}:x='(iw-{w})/2+{pan}*((iw-{w})/2)*(n/{n}-0.5)':y='(ih-{h})/2',setsar=1")


def render_cenas(fim):
    arqs = []
    for i, c in enumerate(CENAS):
        t0, t1 = c[1], (c[2] if c[2] is not None else fim)
        n = q(t1) - q(t0); ss = OFF + q(t0) / FPS
        out = os.path.join(SEG, f"{i:02d}.mp4")
        if c[0] == "rosto":
            ff(["-ss", f"{ss:.4f}", "-i", VIDEO, "-vf", f_rosto(c[3]) + ",setsar=1", "-frames:v", str(n)] + ENC + [out])
        elif c[0] == "cnn":
            _, _, _, src, lento, escuro, blur = c
            ff(["-ss", f"{src}", "-i", CNN, "-vf", f_cnn(lento, escuro, blur) + ",fps=30,setsar=1", "-frames:v", str(n)] + ENC + [out])
        else:
            ins, parts = [], []
            for k, lado in enumerate(c[3:5]):
                if lado[0] == "rosto":
                    ins += ["-ss", f"{ss:.4f}", "-i", VIDEO]; f = f_rosto(1, W, 960, ROSTO_SPLIT_Y)
                elif lado[0] == "cnn":
                    ins += ["-ss", f"{lado[1]}", "-i", CNN]; f = f_cnn(lado[2], 0, 0, W, 960)
                else:
                    ins += ["-loop", "1", "-framerate", "30", "-i", IMG(lado[1])]; f = f_img(lado[2], n, W, 960)
                parts.append(f"[{k}:v]{f},fps=30,setsar=1,trim=end_frame={n}[p{k}]")
            fc = ";".join(parts) + ";[p0][p1]vstack,drawbox=x=0:y=957:w=1080:h=6:color=black:t=fill[v]"
            ff(ins + ["-filter_complex", fc, "-map", "[v]", "-frames:v", str(n)] + ENC + [out])
        arqs.append(out)
    lst = os.path.join(SEG, "lista.txt")
    open(lst, "w", encoding="utf-8").write("\n".join(f"file '{a.replace(os.sep, '/')}'" for a in arqs))
    fundo = os.path.join(SEG, "fundo.mp4")
    ff(["-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", fundo])
    return fundo


# ---------- legendas ----------
def blocos():
    w = json.load(open(PALAVRAS, encoding="utf-8"))
    w = w if isinstance(w, list) else w.get("palavras", w)
    pal = [(CORRIGE.get(x["word"].strip().rstrip(".,?"), None), x) for x in w]
    toks = []
    for fix, x in pal:
        p = x["word"].strip()
        if fix: p = fix + p[len(p.rstrip(".,?")):]
        toks.append([p, x["start"]])
    # "A empresa é Brocapital" -> "A empresa abriu capital"
    for i, (p, _) in enumerate(toks):
        if p.startswith("Brocapital"):
            toks[i - 1][0] = "abriu"; toks[i][0] = "capital"
    out, atual, ini = [], [], None
    for i, (p, t) in enumerate(toks):
        if not atual: ini = t
        atual.append(p)
        txt = " ".join(atual)
        fim_frase = p[-1] in ".,?" or len(txt) >= 20 or i == len(toks) - 1
        if fim_frase:
            out.append([ini, txt]); atual = []
    for i in range(len(out)):
        out[i].append(out[i + 1][0] if i + 1 < len(out) else 99)
    return out  # [ini, texto, fim]


def fonte(tam, peso):
    f = ImageFont.truetype(FONTE, tam); f.set_variation_by_axes([36, 100, peso, 0]); return f


def texto_sombra(tela, xy, txt, f, ancora="la", cor="white"):
    sombra = Image.new("RGBA", tela.size, (0, 0, 0, 0))
    ImageDraw.Draw(sombra).text((xy[0], xy[1] + 3), txt, font=f, fill=(0, 0, 0, 190), anchor=ancora)
    tela.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(4)))
    ImageDraw.Draw(tela).text(xy, txt, font=f, fill=cor, anchor=ancora)


def em_split(t):
    return any(c[0] == "split" and c[1] <= t < c[2] for c in CENAS)


def quadro(t, legenda, graf, destino):
    tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(tela)
    for (_, _, tipo, dados) in graf:
        if tipo == "titulo":
            f = fonte(76, 700); x, y = 80, 1060
            d.rectangle([x, y - 34, x + 90, y - 24], fill=VERMELHO)
            linhas, atual = [], ""
            for p in dados.split():
                s = (atual + " " + p).strip()
                if d.textlength(s, font=f) <= 900 or not atual: atual = s
                else: linhas.append(atual); atual = p
            for ln in linhas + [atual]:
                texto_sombra(tela, (x, y), ln, f); y += 84
        elif tipo == "numero":
            rot, num, fonte_txt = dados; x, y = 80, 640
            d.rectangle([x, y, x + 90, y + 10], fill=VERMELHO)
            texto_sombra(tela, (x, y + 34), rot, fonte(44, 500))
            texto_sombra(tela, (x, y + 92), num, fonte(190, 700))
            texto_sombra(tela, (x, y + 300), fonte_txt.upper(), fonte(28, 600), cor=(220, 220, 220))
        elif tipo == "rotulos":
            for k, r in enumerate(dados):
                if not r: continue
                f = fonte(40, 700); y = 60 + k * 960; x = 60
                larg = d.textlength(r.upper(), font=f)
                caixa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                ImageDraw.Draw(caixa).rectangle([x, y, x + larg + 52, y + 64], fill=(0, 0, 0, 170))
                tela.alpha_composite(caixa)
                d = ImageDraw.Draw(tela)
                d.rectangle([x, y, x + 10, y + 64], fill=VERMELHO)
                d.text((x + 30, y + 32), r.upper(), font=f, fill="white", anchor="lm")
    if legenda:
        y = 945 if em_split(t) else 1480
        texto_sombra(tela, (W / 2, y), legenda, fonte(52, 600), ancora="mm")
    tela.save(destino)


def render_camada(fim):
    leg = [b for b in blocos() if b[0] >= 4.9]  # no gancho fica só o título
    marcas = sorted({OFF, fim} | {b[0] for b in leg} | {b[2] for b in leg if b[2] < fim}
                    | {g[0] for g in GRAFICOS} | {g[1] for g in GRAFICOS} | {c[1] for c in CENAS})
    marcas = [m for m in marcas if OFF <= m <= fim]
    qd = os.path.join(AQUI, "quadros"); os.makedirs(qd, exist_ok=True)
    linhas = []
    for i in range(len(marcas) - 1):
        a, b = marcas[i], marcas[i + 1]
        nq = q(b) - q(a)
        if nq <= 0: continue
        meio = (a + b) / 2
        txt = next((l[1] for l in leg if l[0] <= meio < l[2]), None)
        gs = [g for g in GRAFICOS if g[0] <= meio < g[1]]
        p = os.path.join(qd, f"{i:03d}.png").replace("\\", "/")
        quadro(meio, txt, gs, p)
        linhas.append(f"file '{p}'\nduration {nq / FPS:.5f}")
    linhas.append(f"file '{p}'")
    lst = os.path.join(qd, "lista.txt"); open(lst, "w", encoding="utf-8").write("\n".join(linhas))
    return lst


def ganho():
    r = subprocess.run(["ffmpeg", "-hide_banner", "-ss", str(OFF), "-i", VIDEO, "-af", "loudnorm=print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    medido = float(json.loads(re.search(r"\{[^{}]*\}", r.stderr[r.stderr.rfind("{") - 1:]).group(0))["input_i"])
    return f"volume={-14 - medido:.2f}dB,alimiter=limit=0.89:level=0"


def main():
    fim = duracao(VIDEO)
    fundo = render_cenas(fim)
    lst = render_camada(fim)
    ff(["-i", fundo, "-f", "concat", "-safe", "0", "-i", lst, "-ss", str(OFF), "-i", VIDEO,
        "-filter_complex", "[1:v]fps=30,format=rgba[o];[0:v][o]overlay=0:0:shortest=1:format=auto,format=yuv420p[v]",
        "-map", "[v]", "-map", "2:a", "-af", ganho(), "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
        "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-shortest", "-movflags", "+faststart", SAIDA])
    print("ok ->", SAIDA)


if __name__ == "__main__":
    main()
