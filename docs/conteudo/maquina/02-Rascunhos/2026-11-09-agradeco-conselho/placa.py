"""Sem voz (09/11): take 8AE6 (estúdio) com faixa branca por cima do texto antigo e a frase nova.
Frase: mecanismo do "desculpa não escutar teu conselho" (@viniciusareb, DfSgu7_RpuX), na voz do Vitor."""
import os, subprocess
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__))
TAKE = os.path.join(AQUI, "..", "2026-11-03-takes", "8AE6E9A5-E7DA-4E61-9F49-A38181F489DB.mp4")
LINHAS = ["Agradeço o conselho,", "mas eu vi aonde ele te levou."]
TAM, LH, CY = 50, 62, 1203                  # CY = centro do texto antigo (y 1120–1285)
X0, X1, Y0, Y1 = 120, 960, 1100, 1306       # faixa branca cobre o texto antigo inteiro
img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
ft = ImageFont.truetype("C:/Windows/Fonts/times.ttf", TAM)
# v2 (09/11): faixa justa no texto (ele achou muito espaço dos lados), sem descobrir o texto antigo (x ~235–865)
larg = max(d.textlength(l, font=ft) for l in LINHAS)
X0, X1 = min(int(540 - larg / 2 - 44), 222), max(int(540 + larg / 2 + 44), 858)
d.rectangle([X0, Y0, X1, Y1], fill=(250, 248, 244, 255))
y = CY - len(LINHAS) * LH // 2
for l in LINHAS:
    d.text(((1080 - d.textlength(l, font=ft)) / 2, y), l, font=ft, fill=(20, 20, 20, 255)); y += LH
png = os.path.join(AQUI, "faixa.png"); img.save(png)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TAKE, "-i", png, "-filter_complex",
                "[0:v][1:v]overlay=0:0,format=yuv420p[v]", "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "16",
                "-preset", "slow", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                os.path.join(AQUI, "final.mp4")], check=True)
