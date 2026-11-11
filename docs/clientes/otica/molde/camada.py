"""Anúncio Refletto v2: mesmos pontos do molde da Cindy (logo, Ofertas exclusivas, armações, preço, prazo, vídeo), acabamento melhor."""
import random, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
W, H = 1080, 1920
BASE = "c:/Users/Vitor Simões/Desktop/ARVEX/tools/video-recut"
F = BASE + "/assets/fontes/"
OT = BASE + "/work/2026-11-11-otica/"
VID = (500, 470, 1020, 1394)          # 520x924 (9:16)
R = 30
prazo = sys.argv[1] if len(sys.argv) > 1 else "ATÉ SÁBADO, 21/11"
saida = sys.argv[2] if len(sys.argv) > 2 else OT + "anuncios/camada2.png"
OURO, OURO2, BRANCO = (226, 186, 112, 255), (190, 146, 78, 255), (255, 255, 255, 255)
fnt = lambda n, s: ImageFont.truetype(F + n, s)

# fundo: preto com brilho azul da marca no topo e estrelinhas
img = Image.new("RGBA", (W, H), (6, 8, 12, 255))
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(glow).ellipse((-200, -420, 1280, 760), fill=(44, 86, 114, 150))
img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(160)))
d = ImageDraw.Draw(img)
random.seed(7)
for _ in range(220):
    d.point((random.randrange(W), random.randrange(H)), fill=(255, 255, 255, random.randint(30, 120)))

# logo branca
logo = Image.open(OT + "nay/img1.jpg").convert("L")
logo = logo.crop(logo.point(lambda v: 255 if v < 200 else 0).getbbox())
alfa = ImageOps.invert(logo).point(lambda v: min(255, v * 2))
lw = 270; lh = int(alfa.height * lw / alfa.width)
alfa = alfa.resize((lw, lh), Image.LANCZOS)
br = Image.new("RGBA", (lw, lh), BRANCO); br.putalpha(alfa)
img.alpha_composite(br, ((W - lw) // 2, 150))

# coluna esquerda
d.text((60, 462), "Ofertas", font=fnt("Poppins-SemiBold.ttf", 100), fill=OURO)
d.text((64, 580), "exclusivas", font=fnt("Poppins-Medium.ttf", 60), fill=BRANCO)
d.line((66, 680, 200, 680), fill=OURO2, width=3)

fotos = [OT + "crus/prev/IMG_6363.jpg", OT + "crus/prev/IMG_6368.JPG.jpg",
         OT + "crus/prev/IMG_6365.jpg", OT + "crus/prev/1889735f-6b5a-435c-8a37-de8f54e0b49e.jpg.jpg"]
gx, gy, tw, th, gap = 60, 715, 200, 220, 14
for i, f in enumerate(fotos):
    t = ImageOps.fit(Image.open(f).convert("RGB"), (tw, th), Image.LANCZOS, centering=(0.5, 0.45))
    m = Image.new("L", (tw, th), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, tw, th), 18, fill=255)
    x, y = gx + (i % 2) * (tw + gap), gy + (i // 2) * (th + gap)
    img.paste(t, (x, y), m)
    d.rounded_rectangle((x, y, x + tw, y + th), 18, outline=(255, 255, 255, 60), width=2)

d.text((62, 1200), "Armações a partir de", font=fnt("Poppins-Medium.ttf", 38), fill=BRANCO)
d.text((60, 1248), "R$", font=fnt("Poppins-SemiBold.ttf", 52), fill=OURO)
d.text((138, 1232), "139,90", font=fnt("Poppins-SemiBold.ttf", 100), fill=OURO)

# selo do prazo
fz = fnt("Poppins-SemiBold.ttf", 46)
tw_ = d.textlength(prazo, font=fz); px0 = (W - tw_) / 2 - 50
d.rounded_rectangle((px0, 1460, W - px0, 1550), 45, fill=OURO)
d.text((W / 2, 1505), prazo, font=fz, fill=(10, 10, 12, 255), anchor="mm")
d.text((W / 2, 1610), "Rua 13 de Maio, 808 · Setor Oeste · Paraíso do Tocantins",
       font=fnt("Poppins-Medium.ttf", 30), fill=(255, 255, 255, 170), anchor="mm")

# moldura e buraco do vídeo (cantos arredondados)
x0, y0, x1, y1 = VID
d.rounded_rectangle((x0 - 4, y0 - 4, x1 + 4, y1 + 4), R + 4, fill=OURO2)
buraco = Image.new("L", (W, H), 255)
ImageDraw.Draw(buraco).rounded_rectangle(VID, R, fill=0)
a = img.getchannel("A"); img.putalpha(Image.composite(a, buraco, buraco))
img.save(saida); print(saida)
