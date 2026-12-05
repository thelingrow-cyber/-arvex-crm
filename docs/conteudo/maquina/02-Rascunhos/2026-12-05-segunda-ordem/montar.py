"""Pensamento de segunda ordem — molde Miranda (ref @mirandadoesbrands DgNytQqoahc) + estrategistas pedidos pelo Vitor.
Abertura: título atravessando o topo (caixa alta fina + serifada em negrito) e recortes P&B dos lados (Sun Tzu,
Napoleão, Alexandre); depois inserções em TELA CHEIA, corte seco, 1,5–3 s, casadas com a fala; no fim os três voltam.
Legenda: 1 palavra na serifada do título (pedido do Vitor 05/12). Sem trilha.
uso: python montar.py   -> final.mp4 (+ final-previa.mp4, folha.jpg)
"""
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 5))
BRUTO = os.path.join(AQUI, "bruto", "4CD7E913-0134-4F8F-8CE3-F2C6341AA033.mp4")
TRANSC = os.path.join(ARVEX, "tools", "video-recut", "work", "2026-12-05-segunda-ordem", "limpeza", "transcricao.json")
FONTES = os.path.join(ARVEX, "tools", "video-recut", "assets", "fontes")
SERIF_B = "C:/Windows/Fonts/georgiab.ttf"
SANS = os.path.join(FONTES, "Inter-400.ttf")
SAIDA = os.path.join(AQUI, "final.mp4")
W, H = 1080, 1920
DUR = 62.366

TITULO_ATE = 6.80                       # "...consequência desse presente."
VOLTA_DE = 59.60                        # "e é aí que nasce a vantagem…" -> os três voltam
LEG_Y, LEG_TAM = 1500, 60               # baseline da legenda (peito)

# (de, até, imagem, centro x do recorte 0–1, centro y 0–1, cor da legenda)
INSERCOES = [
    (6.84, 9.30, "diagrama", .5, .5, "escura"),       # isso se chama pensamento de segunda ordem
    (9.90, 11.45, "hd/bolsa-0", .5, .5, None),        # mercado financeiro
    (17.00, 18.95, "hd/buffett-1", .52, .5, None),    # os grandes investidores
    (19.40, 21.70, "hd/xadrez-0", .62, .5, None),     # se isso acontecer, o que vem depois?
    (22.55, 24.30, "hd/domino-0", .45, .5, None),     # cadeia de pensamento
    (27.06, 29.70, "hd/multidao-1", .55, .5, None),   # todo mundo tem acesso às mesmas informações
    (31.08, 33.35, "hd/ovelhas-0", .42, .5, None),    # todo mundo chega às mesmas conclusões
    (34.66, 36.80, "hd/linha-0", .38, .5, None),      # empresários repetirem a mesma coisa
    (47.10, 48.55, "hd/alexandre2-2", .5, .45, None), # como essa reação vai mudar o cenário
    (51.60, 54.40, "hd/pensador-2@0,0,1,.5", .64, .5, None),  # a primeira ordem observa (só a parte de cima: é nu)
    (55.96, 58.70, "hd/austerlitz-1", .5, .45, None), # a segunda ordem antecipa (Napoleão em Austerlitz)
]
# recortes P&B: (arquivo, altura, x, y)
RECORTES = [("recortes/suntzu-0.png", 560, -20, 560),
            ("recortes/napoleao-3.png", 340, 770, 530),
            ("recortes/alexandre-0.png", 320, 880, 900)]
CORRIGE = {}


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def fonte(caminho, tam):
    return ImageFont.truetype(caminho, tam)


def cobrir(caminho, cx, cy):
    caminho, _, rec = caminho.partition("@")
    im = Image.open(os.path.join(AQUI, caminho + ".jpg")).convert("RGB")
    if rec:
        a, b, c, e = map(float, rec.split(","))
        im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(e * im.height)))
    esc = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
    x = min(max(int(im.width * cx - W / 2), 0), im.width - W)
    y = min(max(int(im.height * cy - H / 2), 0), im.height - H)
    return im.crop((x, y, x + W, y + H)).convert("RGBA")


def diagrama():
    """cartão original no espírito do da ref: decisão -> 1ª ordem (parece boa) -> 2ª ordem (o que vem depois)."""
    im = Image.new("RGBA", (W, H), (250, 250, 247, 255))
    d = ImageDraw.Draw(im)
    tinta, verde, verm = (45, 45, 45), (40, 150, 80), (200, 50, 50)
    f_t, f_s, f_b = fonte(SANS, 42), fonte(SANS, 30), fonte(SERIF_B, 34)
    t = "PENSAMENTO DE SEGUNDA ORDEM"
    tw = d.textlength(t, font=f_t)
    d.text(((W - tw) / 2, 300), t, font=f_t, fill=tinta)
    d.line(((W - tw) / 2, 358, (W + tw) / 2, 358), fill=tinta, width=3)

    def ok(x, y, s=26):
        d.line((x - s, y, x - s / 3, y + s * .8, x + s, y - s * .7), fill=verde, width=7, joint="curve")

    def no(x, y, s=22):
        d.line((x - s, y - s, x + s, y + s), fill=verm, width=7); d.line((x - s, y + s, x + s, y - s), fill=verm, width=7)

    d.rounded_rectangle((420, 450, 660, 530), radius=10, outline=tinta, width=4)
    d.text((540, 490), "DECISÃO", font=f_b, fill=tinta, anchor="mm")
    for x, letra in ((360, "A"), (720, "B")):
        d.line((540, 530, x, 640), fill=tinta, width=4)
        d.ellipse((x - 42, 640, x + 42, 724), outline=tinta, width=4)
        d.text((x, 682), letra, font=f_b, fill=tinta, anchor="mm")
        d.line((x, 724, x, 790), fill=tinta, width=4)
    ok(360, 830); no(720, 830)
    d.text((1050, 800), "1ª ORDEM", anchor="ra", font=f_s, fill=(110, 110, 110))
    for x in range(60, 1020, 34):
        d.line((x, 930, x + 18, 930), fill=(150, 150, 150), width=3)
    filhos = [(190, no), (320, no), (450, ok), (610, ok), (735, ok), (840, ok)]
    for x, marca in filhos:
        pai = 360 if x < 560 else 720
        d.line((pai, 870, x, 1010), fill=tinta, width=3)
        marca(x, 1050, 20)
        d.line((x, 1085, x - 22, 1150), fill=(170, 170, 170), width=2); d.line((x, 1085, x + 22, 1150), fill=(170, 170, 170), width=2)
        d.text((x, 1180), "?", font=f_s, fill=(150, 150, 150), anchor="mm")
    d.text((1050, 960), "2ª ORDEM", anchor="ra", font=f_s, fill=(110, 110, 110))
    return im


def recortes(tela):
    for arq, alt, x, y in RECORTES:
        r = Image.open(os.path.join(AQUI, arq)).convert("RGBA")
        r = r.resize((round(r.width * alt / r.height), alt), Image.LANCZOS)
        if "napoleao" in arq:                         # pintura cortada em reta: esfuma a base e a lateral
            a = r.split()[3]
            m = Image.new("L", r.size, 255)
            for yy in range(r.height):
                f = min(1.0, (r.height - yy) / (r.height * 0.35))
                ImageDraw.Draw(m).line((0, yy, r.width, yy), fill=int(255 * f))
            for xx in range(r.width):
                f = min(1.0, (r.width - xx) / (r.width * 0.12))
                col = m.crop((xx, 0, xx + 1, r.height)).point(lambda v, f=f: int(v * f))
                m.paste(col, (xx, 0))
            r.putalpha(Image.composite(a, Image.new("L", r.size, 0), m).point(lambda v: v) if False else
                       Image.fromarray(__import__("numpy").minimum(__import__("numpy").array(a), __import__("numpy").array(m))))
        sombra = Image.new("RGBA", tela.size, (0, 0, 0, 0))
        sombra.paste((0, 0, 0, 120), (x + 6, y + 10), r)
        tela = Image.alpha_composite(tela, sombra.filter(ImageFilter.GaussianBlur(8)))
        tela.alpha_composite(r, (max(x, 0), y), (max(-x, 0), 0))
    return tela


def titulo(tela):
    grad = Image.new("L", (1, 620))
    for y in range(620):
        grad.putpixel((0, y), int(120 * (1 - y / 620) ** 1.4))
    faixa = Image.new("RGBA", (W, 620), (0, 0, 0, 255)); faixa.putalpha(grad.resize((W, 620)))
    tela = Image.alpha_composite(tela, Image.new("RGBA", tela.size, (0, 0, 0, 0)))
    tela.alpha_composite(faixa, (0, 0))
    l1, l2 = "COMO SER UM ESTRATEGISTA", "Pensamento de segunda ordem"
    f1 = fonte(SANS, 44)
    tam = 90
    while ImageDraw.Draw(tela).textlength(l2, font=fonte(SERIF_B, tam)) > 990:
        tam -= 2
    f2 = fonte(SERIF_B, tam)
    camada = Image.new("RGBA", tela.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    d.text((W / 2, 300), l1, font=f1, fill="white", anchor="ms")
    d.text((W / 2, 300 + tam + 14), l2, font=f2, fill="white", anchor="ms")
    sombra = Image.new("RGBA", tela.size, (0, 0, 0, 0))
    sombra.paste((0, 0, 0, 170), (0, 3), camada)
    tela = Image.alpha_composite(tela, sombra.filter(ImageFilter.GaussianBlur(5)))
    return Image.alpha_composite(tela, camada)


def legenda(tela, palavra, escura):
    if not palavra:
        return tela
    f = fonte(SERIF_B, LEG_TAM)
    camada = Image.new("RGBA", tela.size, (0, 0, 0, 0))
    ImageDraw.Draw(camada).text((W / 2, LEG_Y), palavra, font=f, fill=(30, 30, 30) if escura else "white", anchor="ms")
    if not escura:
        sombra = Image.new("RGBA", tela.size, (0, 0, 0, 0))
        sombra.paste((0, 0, 0, 190), (0, 3), camada)
        tela = Image.alpha_composite(tela, sombra.filter(ImageFilter.GaussianBlur(6)))
    return Image.alpha_composite(tela, camada)


def palavras():
    d = json.load(open(TRANSC, encoding="utf-8"))
    ws = d.get("words") or [w for s in d["segments"] for w in s.get("words", [])]
    out = [(w["start"], CORRIGE.get(w["word"].strip(), w["word"].strip())) for w in ws]
    for i in range(1, len(out)):
        if out[i][0] <= out[i - 1][0]:
            out[i] = (out[i - 1][0] + 0.08, out[i][1])
    return out


def main():
    q = os.path.join(AQUI, "quadros"); os.makedirs(q, exist_ok=True)
    ws = palavras()
    marcas = sorted({0.0, TITULO_ATE, VOLTA_DE, *[t for t, _ in ws], *[x for a, b, *_ in INSERCOES for x in (a, b)]})
    marcas = [m for m in marcas if m < DUR]
    cache, lista = {}, []
    for i, t in enumerate(marcas):
        ins = next((x for x in INSERCOES if x[0] <= t + 1e-6 < x[1]), None)
        pal = [p for tt, p in ws if tt <= t + 1e-6]
        pal = pal[-1] if pal else ""
        if ins:
            if ins[2] not in cache:
                cache[ins[2]] = diagrama() if ins[2] == "diagrama" else cobrir(ins[2], ins[3], ins[4])
            tela = cache[ins[2]].copy()
        else:
            tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            if t < TITULO_ATE:
                tela = titulo(recortes(tela))
            elif t >= VOLTA_DE:
                tela = recortes(tela)
        if t >= TITULO_ATE - 1e-6:                     # na abertura o título é o texto da tela (como na ref)
            tela = legenda(tela, pal, bool(ins and ins[5] == "escura"))
        p = os.path.join(q, f"{i:03d}.png").replace("\\", "/")
        tela.save(p)
        fim = marcas[i + 1] if i + 1 < len(marcas) else DUR
        lista.append(f"file '{p}'\nduration {fim - t:.3f}")
    lista.append(f"file '{p}'")
    lst = os.path.join(q, "lista.txt")
    open(lst, "w", encoding="utf-8").write("\n".join(lista))

    fc = ("[0:v]scale=1080:1920,setsar=1,fps=30[b];[0:a]loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a];"
          "[1:v]fps=30,format=rgba[o];[b][o]overlay=0:0:format=auto,format=yuv420p[v]")
    ff("-i", BRUTO, "-f", "concat", "-safe", "0", "-i", lst, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
       "-t", f"{DUR:.3f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-threads", "2",
       "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA)
    ff("-i", SAIDA, "-vf", "scale=540:960", "-c:v", "libx264", "-crf", "28", "-c:a", "aac", "-b:a", "96k",
       os.path.join(AQUI, "final-previa.mp4"))
    ff("-i", SAIDA, "-vf", "fps=1,scale=180:-1,tile=10x7", "-frames:v", "1", os.path.join(AQUI, "folha.jpg"))
    print("ok ->", SAIDA, len(marcas), "quadros")


if __name__ == "__main__":
    main()
