"""Sem voz no estúdio (04/11): caixa branca por cima do texto antigo do take 8AE6, frase escolhida pelo Vitor."""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(RAIZ, "tools", "maquina"))
import montar as M  # noqa: E402
TAKES = os.path.join(AQUI, "..", "2026-11-03-takes")
MUSICA = os.path.join(TAKES, "8AE6E9A5-E7DA-4E61-9F49-A38181F489DB.mp4")    # som do take do estúdio (o Vitor aprovou)
TAKE = os.path.join(TAKES, "7E35A9C7-1305-4776-9A72-CFF8E47DD973.mp4")      # 04/11: imagem trocada pro 7E35 (4K HLG, P&B)
HLG = "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,"
LINHAS = ["E no fim, a parte mais difícil", "sempre vira a parte mais engraçada."]   # 04/11: frase do Vitor
TAM, LH, PADX, PADY, CY = 52, 66, 40, 34, 1203     # 04/11: letra da ligação (Times New Roman)     # CY = centro do texto antigo (y 1120–1285)

# 04/11 v5: sem caixa branca — mesma letra da ligação (placa_ref.py: Times 54, branco quente, sombra leve, centro 1345)
from PIL import ImageFilter
TAM, LH, CY = 54, int(54 * 1.2), 1345
ft = ImageFont.truetype("C:/Windows/Fonts/times.ttf", TAM)
L = Image.new("L", (1080, 1920), 0)
d = ImageDraw.Draw(L)
y = CY - len(LINHAS) * LH // 2
for l in LINHAS:
    d.text(((1080 - d.textlength(l, font=ft)) / 2, y), l, font=ft, fill=255)
    y += LH
img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
img.paste((0, 0, 0, 255), (0, 2), L.filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * 0.3)))
img.paste((243, 236, 224, 255), (0, 0), L)
png = os.path.join(AQUI, "frase.png")
img.save(png)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", TAKE],
                           capture_output=True, text=True).stdout)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TAKE, "-i", png, "-i", MUSICA, "-filter_complex",
                f"[0:v]{HLG}scale=1080:1920:flags=lanczos,format=yuv420p[b];[b][1:v]overlay=0:0,format=yuv420p[v];"
                f"[2:a]atrim=0:{dur:.3f},afade=t=out:st={dur - 0.8:.3f}:d=0.8[a]",
                "-map", "[v]", "-map", "[a]", "-t", f"{dur:.3f}", "-c:v", "libx264", "-crf", "16", "-preset", "slow",
                "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart", os.path.join(AQUI, "final.mp4")], check=True)
