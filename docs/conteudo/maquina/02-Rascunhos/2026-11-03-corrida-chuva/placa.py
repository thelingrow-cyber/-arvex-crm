"""Mesma placa da ligação (placa_ref.py: Times New Roman, branco quente, sombra leve), em 4K vertical e no centro.
Take em HLG (HDR): a cor da letra vai a ~75% (branco de referência do HLG) pra não estourar."""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H, TAM = 2160, 3840, 96           # 04/11: menor (48 px na escala 1080), mesma letra da ligação
ESP = 0                              # 04/11: sem espaçamento extra (o Vitor quer a letra igual à da ligação)
def placa(texto, saida, centro=int(H * 0.72)):   # 04/11: embaixo, como na ligação (~70%)
    f = ImageFont.truetype("C:/Windows/Fonts/times.ttf", TAM)
    L = Image.new("L", (W, H), 0); d = ImageDraw.Draw(L)
    larg = sum(d.textlength(c, font=f) for c in texto) + ESP * (len(texto) - 1)
    x = (W - larg) / 2
    for c in texto:
        d.text((x, centro - TAM // 2), c, font=f, fill=255); x += d.textlength(c, font=f) + ESP
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    img.paste((0, 0, 0, 255), (0, 4), L.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * 0.3)))
    k = 0.78
    img.paste((int(243 * k), int(236 * k), int(224 * k), 255), (0, 0), L)
    img.save(saida)
if __name__ == "__main__": placa(sys.argv[1], sys.argv[2])
