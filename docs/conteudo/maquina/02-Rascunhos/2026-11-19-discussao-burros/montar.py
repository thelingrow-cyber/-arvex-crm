"""Molde Kam (ref-kamjam84 Df3saLFzn4R): imagem pequena centralizada no topo trocando por ideia +
frase inteira em minúsculas, fina, embaixo dela. Rosto livre, sem música, sem animação.
uso: python montar.py
"""
import os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 5))
VIDEO = os.path.join(AQUI, "bruto", "limpo.mp4")
FONTE = os.path.join(ARVEX, "tools", "video-recut", "assets", "fontes", "TikTokSans.ttf")  # fonte do Kam (TikTok Sans, OFL)
SAIDA = os.path.join(AQUI, "final.mp4")
W, H = 1080, 1920
IMG_TOPO, IMG_ALT, IMG_LARG = 120, 390, 600
TXT_Y, TXT_TAM, TXT_LARG, TXT_PASSO = IMG_TOPO + IMG_ALT + 18, 56, 720, 54  # medido na ref: 683 px p/ "evidence that they're wrong"
TXT_PESO = 500

# (início s, imagem, frase)
FALAS = [
    (0.0, "briga", "os mais burros nunca perdem uma discussão"),
    (1.954, "briga", "e não é porque eles sempre têm razão"),
    (3.154, "vexed", "é porque não importa o quão estejam errados"),
    (5.254, "vexed", "eles nunca vão admitir"),
    (6.974, "pensador", "é só você pensar"),
    (7.774, "pensador", "quando você discute com alguém"),
    (8.594, "pensador", "que é inteligente de verdade"),
    (9.794, "aperto", "e mostra provas de que ele está errado"),
    (12.094, "aperto", "ele pode mesmo rever a opinião dele"),
    (14.203, "aperto", "pra ele mudar de ideia"),
    (15.203, "aperto", "significa que ele aprendeu alguma coisa"),
    (16.883, "sorri", "mas quando você discute com alguém"),
    (18.283, "sorri", "que só quer ter razão"),
    (19.583, "sorri", "você pode mostrar 100 estudos"),
    (21.163, "sorri", "1000 estudos"),
    (22.063, "confissao", "uma confissão assinada"),
    (23.183, "video4k", "um vídeo em 4K"),
    (24.343, "cabeca27", "e ele ainda vai dar um jeito"),
    (25.423, "cabeca27", "de dizer que você está errado"),
    (26.763, "cabeca27", "porque nessa altura"),
    (27.783, "cabeca27", "ele não tá mais nem aí"),
    (28.743, "cabeca27", "tentando descobrir o que é verdade ou não"),
    (30.397, "ganhar", "ele só quer ganhar"),
    (31.337, "vangogh", "e a ironia disso"),
    (32.277, "vangogh", "é que a pessoa que aprendeu alguma coisa"),
    (34.037, "vangogh", "sai achando que perdeu a discussão"),
    (35.957, "bobo", "enquanto isso a pessoa que não aprendeu"),
    (37.317, "bobo", "absolutamente nada"),
    (38.437, "bobo", "acha que ganhou"),
]
# recortes (fração x0,y0,x1,y1) para fechar no assunto
RECORTE = {"aperto": (0.2, 0.0, 0.85, 0.6), "ganhar": (0.0, 0.0, 0.75, 1.0)}


def duracao(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", p]).decode().strip())


def quebra(txt, fonte, d):
    linhas, atual = [], ""
    for p in txt.split():
        t = (atual + " " + p).strip()
        if d.textlength(t, font=fonte) <= TXT_LARG or not atual:
            atual = t
        else:
            linhas.append(atual); atual = p
    return linhas + [atual]


def quadro(img, frase, destino):
    tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    im = Image.open(os.path.join(AQUI, "img", img + ".jpg")).convert("RGB")
    if img in RECORTE:
        a, b, c, e = RECORTE[img]
        im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(e * im.height)))
    esc = min(IMG_LARG / im.width, IMG_ALT / im.height)
    im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
    tela.paste(im, ((W - im.width) // 2, IMG_TOPO + (IMG_ALT - im.height) // 2))

    fonte = ImageFont.truetype(FONTE, TXT_TAM)
    fonte.set_variation_by_axes([36, 100, TXT_PESO, 0])  # opsz, wdth, wght, slnt
    d = ImageDraw.Draw(tela)
    linhas = quebra(frase, fonte, d)
    sombra = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sombra)
    y = TXT_Y
    for ln in linhas:
        x = (W - d.textlength(ln, font=fonte)) / 2
        ds.text((x, y + 3), ln, font=fonte, fill=(0, 0, 0, 170))
        y += TXT_PASSO
    sombra = sombra.filter(ImageFilter.GaussianBlur(3))
    tela = Image.alpha_composite(sombra, tela)
    d = ImageDraw.Draw(tela)
    y = TXT_Y
    for ln in linhas:
        x = (W - d.textlength(ln, font=fonte)) / 2
        d.text((x, y), ln, font=fonte, fill="white")
        y += TXT_PASSO
    tela.save(destino)


def main():
    q = os.path.join(AQUI, "quadros"); os.makedirs(q, exist_ok=True)
    fim = duracao(VIDEO)
    lista = []
    for i, (t, img, frase) in enumerate(FALAS):
        p = os.path.join(q, f"{i:02d}.png").replace("\\", "/")
        quadro(img, frase, p)
        prox = FALAS[i + 1][0] if i + 1 < len(FALAS) else fim
        lista.append(f"file '{p}'\nduration {prox - t:.3f}")
    lista.append(f"file '{p}'")
    lst = os.path.join(q, "lista.txt")
    open(lst, "w", encoding="utf-8").write("\n".join(lista))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-f", "concat", "-safe", "0", "-i", lst,
                    "-filter_complex", "[1:v]fps=30,format=rgba[o];[0:v]scale=1080:1920,setsar=1[b];"
                    "[b][o]overlay=0:0:shortest=1:format=auto,format=yuv420p[v]",
                    "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA], check=True)
    print("ok ->", SAIDA)


if __name__ == "__main__":
    main()
