"""5 variações do molde da Cindy ("Ofertas exclusivas") para a Refletto.
Mesmos pontos: logo no topo, Ofertas exclusivas, armações, preço, prazo, vídeo vertical.
Gera camada-vN.png e caixas.json (onde o vídeo entra em cada uma)."""
import json, random
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter

W, H = 1080, 1920
BASE = "c:/Users/Vitor Simões/Desktop/ARVEX/tools/video-recut"
F = BASE + "/assets/fontes/"
OT = BASE + "/work/2026-11-11-otica/"
SB, MD = "Poppins-SemiBold.ttf", "Poppins-Medium.ttf"
FOTOS = [OT + "nay/arm2.jpg", OT + "nay/arm1.jpg", OT + "nay/arm5.jpg", OT + "nay/arm3.jpg"]
PRAZO = "ATÉ SÁBADO, 21/11"
END = "Rua 13 de Maio, 808 · Setor Oeste · Paraíso do Tocantins"
MARROM = (138, 90, 60, 255)
BRANCO = (255, 255, 255, 255)


def fnt(nome, tam):
    return ImageFont.truetype(F + nome, tam)


def logo(cor, lw):
    l = Image.open(OT + "nay/img1.jpg").convert("L")
    l = l.crop(l.point(lambda v: 255 if v < 200 else 0).getbbox())
    a = ImageOps.invert(l).point(lambda v: min(255, v * 2))
    a = a.resize((lw, int(a.height * lw / a.width)), Image.LANCZOS)
    im = Image.new("RGBA", a.size, cor)
    im.putalpha(a)
    return im


def marca(img, cor, cor_black=None, y=170):
    """Assinatura de campanha no molde da Cindy ("BLACK" sobre o nome da loja, entre filetes)."""
    cor_black = cor_black or cor
    d = ImageDraw.Draw(img)
    l = Image.open(OT + "nay/img1.jpg").convert("L")
    l = l.crop(l.point(lambda v: 255 if v < 200 else 0).getbbox())
    wm = l.crop((0, 478, l.width, l.height))                       # só a palavra "Refletto"
    wm = wm.crop(wm.point(lambda v: 255 if v < 200 else 0).getbbox())
    a = ImageOps.invert(wm).point(lambda v: min(255, v * 2))
    ww = 300; a = a.resize((ww, int(a.height * ww / a.width)), Image.LANCZOS)
    f = fnt(MD, 104); tb = d.textlength("BLACK", font=f)
    d.line(((W - 230) / 2, y, (W + 230) / 2, y), fill=cor, width=3)
    d.text((W / 2, y + 18), "BLACK", font=f, fill=cor_black, anchor="mt")
    yw = y + 140
    im = Image.new("RGBA", a.size, cor); im.putalpha(a); img.alpha_composite(im, ((W - ww) // 2, yw))
    d.line(((W - 230) / 2, yw + a.height + 22, (W + 230) / 2, yw + a.height + 22), fill=cor, width=3)


def fundo(base, brilho=None, estrelas=True, pos=(-200, -420, 1280, 760)):
    img = Image.new("RGBA", (W, H), base)
    if brilho:
        g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse(pos, fill=brilho)
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(170)))
    if estrelas:
        d = ImageDraw.Draw(img)
        random.seed(7)
        for _ in range(220):
            d.point((random.randrange(W), random.randrange(H)), fill=(255, 255, 255, random.randint(30, 120)))
    return img


def grade(img, x, y, tw, th, gap, rad, borda=None, card=None):
    d = ImageDraw.Draw(img)
    if card:
        p = 16
        d.rounded_rectangle((x - p, y - p, x + 2 * tw + gap + p, y + 2 * th + gap + p), rad + 8, fill=card)
    for i, f in enumerate(FOTOS):
        t = ImageOps.fit(Image.open(f).convert("RGB"), (tw, th), Image.LANCZOS, centering=(0.5, 0.45))
        m = Image.new("L", (tw, th), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, tw, th), rad, fill=255)
        xx, yy = x + (i % 2) * (tw + gap), y + (i // 2) * (th + gap)
        img.paste(t, (xx, yy), m)
        if borda:
            d.rounded_rectangle((xx, yy, xx + tw, yy + th), rad, outline=borda, width=2)


def selo(d, y, texto, cor_fundo, cor, tam=46, cx=W / 2):
    f = fnt(SB, tam)
    w = d.textlength(texto, font=f)
    alt = tam + 44
    d.rounded_rectangle((cx - w / 2 - 48, y, cx + w / 2 + 48, y + alt), alt // 2, fill=cor_fundo)
    d.text((cx, y + alt / 2), texto, font=f, fill=cor, anchor="mm")


def buraco(img, box, r, moldura=None, esp=4):
    d = ImageDraw.Draw(img)
    if moldura:
        d.rounded_rectangle((box[0] - esp, box[1] - esp, box[2] + esp, box[3] + esp), r + esp, fill=moldura)
    b = Image.new("L", (W, H), 255)
    ImageDraw.Draw(b).rounded_rectangle(box, r, fill=0)
    img.putalpha(Image.composite(img.getchannel("A"), b, b))


def v1():
    """Noite azul + dourado."""
    OURO = (226, 186, 112, 255)
    img = fundo((6, 8, 12, 255), (44, 86, 114, 150))
    d = ImageDraw.Draw(img)
    marca(img, BRANCO)
    d.text((60, 482), "Ofertas", font=fnt(SB, 100), fill=OURO)
    d.text((64, 600), "exclusivas", font=fnt(MD, 60), fill=BRANCO)
    d.line((66, 700, 200, 700), fill=OURO, width=3)
    grade(img, 60, 735, 200, 210, 14, 18, borda=(255, 255, 255, 60))
    d.text((62, 1200), "Armações a partir de", font=fnt(MD, 38), fill=BRANCO)
    d.text((60, 1258), "R$", font=fnt(SB, 52), fill=OURO)
    d.text((138, 1232), "139,90", font=fnt(SB, 100), fill=OURO)
    selo(d, 1470, PRAZO, OURO, (10, 10, 12, 255))
    d.text((W / 2, 1620), END, font=fnt(MD, 30), fill=(255, 255, 255, 170), anchor="mm")
    box = (500, 490, 1020, 1414)
    buraco(img, box, 30, (190, 146, 78, 255))
    return img, box


def v2():
    """Mais fiel à Cindy (card branco, preço amarelo), com acabamento."""
    AM, OURO = (250, 204, 21, 255), (214, 170, 92, 255)
    img = fundo((0, 0, 0, 255), (40, 40, 40, 160))
    d = ImageDraw.Draw(img)
    marca(img, BRANCO)
    d.text((60, 480), "Ofertas", font=fnt(SB, 104), fill=OURO)
    d.text((62, 600), "exclusivas", font=fnt(SB, 64), fill=BRANCO)
    grade(img, 76, 730, 186, 200, 12, 14, card=BRANCO)
    d.text((60, 1210), "Armações a partir de", font=fnt(MD, 38), fill=BRANCO)
    d.text((60, 1262), "R$ 139,90", font=fnt(SB, 84), fill=AM)
    selo(d, 1490, PRAZO, AM, (0, 0, 0, 255))
    d.text((W / 2, 1640), END, font=fnt(MD, 30), fill=(255, 255, 255, 150), anchor="mm")
    box = (490, 480, 1030, 1440)
    buraco(img, box, 26, BRANCO, 3)
    return img, box


def v3():
    """BLACK em contorno gigante atrás + vermelho de urgência."""
    VERM = (225, 29, 72, 255)
    img = fundo((5, 5, 7, 255), (120, 20, 40, 110), pos=(300, 900, 1500, 2300))
    d = ImageDraw.Draw(img)
    d.text((W / 2, 1790), "BLACK", font=fnt(SB, 250), anchor="mm", fill=(0, 0, 0, 0),
           stroke_width=3, stroke_fill=(255, 255, 255, 40))
    marca(img, BRANCO)
    d.text((60, 520), "Ofertas", font=fnt(SB, 96), fill=BRANCO)
    d.text((62, 632), "exclusivas", font=fnt(MD, 58), fill=(255, 255, 255, 200))
    grade(img, 60, 745, 200, 205, 14, 16, borda=(255, 255, 255, 50))
    d.text((62, 1205), "Armações a partir de", font=fnt(MD, 38), fill=BRANCO)
    d.text((60, 1262), "R$", font=fnt(SB, 50), fill=VERM)
    d.text((132, 1236), "139,90", font=fnt(SB, 100), fill=BRANCO)
    selo(d, 1480, PRAZO, VERM, BRANCO)
    d.text((W / 2, 1600), END, font=fnt(MD, 30), fill=(255, 255, 255, 160), anchor="mm")
    box = (500, 520, 1020, 1444)
    buraco(img, box, 30, (255, 255, 255, 230), 3)
    return img, box


def v4():
    """Claro e boutique: creme + marrom da marca."""
    CREME, ESC = (245, 239, 230, 255), (40, 30, 24, 255)
    img = fundo(CREME, (226, 205, 180, 200), estrelas=False)
    d = ImageDraw.Draw(img)
    marca(img, MARROM)
    d.text((60, 480), "Ofertas", font=fnt(SB, 104), fill=MARROM)
    d.text((62, 600), "exclusivas", font=fnt(MD, 60), fill=ESC)
    d.text((62, 690), "BLACK REFLETTO", font=fnt(SB, 30), fill=(138, 90, 60, 200))
    grade(img, 60, 750, 200, 205, 14, 18)
    d.text((62, 1205), "Armações a partir de", font=fnt(MD, 38), fill=ESC)
    d.text((60, 1262), "R$", font=fnt(SB, 50), fill=MARROM)
    d.text((132, 1236), "139,90", font=fnt(SB, 100), fill=ESC)
    selo(d, 1480, PRAZO, ESC, CREME)
    d.text((W / 2, 1630), END, font=fnt(MD, 30), fill=(40, 30, 24, 170), anchor="mm")
    box = (500, 490, 1020, 1414)
    buraco(img, box, 30, BRANCO, 6)
    return img, box


def v5():
    """Azul da marca + etiqueta de preço branca (variação 'carrinho' da Cindy)."""
    AZ, AM = (22, 44, 62, 255), (250, 204, 21, 255)
    img = fundo(AZ, (63, 106, 133, 200), pos=(-300, 200, 900, 1500))
    d = ImageDraw.Draw(img)
    marca(img, BRANCO)
    d.text((60, 480), "Ofertas", font=fnt(SB, 100), fill=BRANCO)
    d.text((62, 596), "exclusivas", font=fnt(MD, 60), fill=(255, 255, 255, 210))
    f30 = fnt(SB, 30)
    selo(d, 690, PRAZO, AM, AZ, tam=30, cx=60 + d.textlength(PRAZO, font=f30) / 2 + 48)
    grade(img, 60, 790, 200, 190, 14, 16, borda=(255, 255, 255, 70))
    d.rounded_rectangle((60, 1210, 474, 1390), 26, fill=BRANCO)
    d.text((267, 1255), "Armações a partir de", font=fnt(MD, 32), fill=AZ, anchor="mm")
    d.text((267, 1330), "R$ 139,90", font=fnt(SB, 76), fill=(200, 30, 50, 255), anchor="mm")
    d.text((W / 2, 1530), "Garanta o seu na Refletto", font=fnt(SB, 44), fill=BRANCO, anchor="mm")
    d.text((W / 2, 1610), END, font=fnt(MD, 30), fill=(255, 255, 255, 170), anchor="mm")
    box = (500, 480, 1020, 1404)
    buraco(img, box, 30, BRANCO, 4)
    return img, box


if __name__ == "__main__":
    caixas = {}
    for n, fn in enumerate([v1, v2, v3, v4, v5], 1):
        im, box = fn()
        im.save(f"camada-v{n}.png")
        caixas[n] = box
    json.dump(caixas, open("caixas.json", "w"))
    print(caixas)
