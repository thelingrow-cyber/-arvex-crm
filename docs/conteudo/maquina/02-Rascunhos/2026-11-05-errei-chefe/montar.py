"""Errei, meu chefe (05/11): áudio que o Vitor recebeu de fundo + player de áudio + frase na letra da ligação.

Take 1FE6 (notebook + xícara, 5,9 s, SDR) em câmera lenta, ida e volta, cobrindo os 23 s do áudio.
uso: python montar.py
"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "2026-11-02-ligacao-deus"))
import placa_ref; from placa_ref import placa  # noqa: E402  letra da ligação (Times 54, branco quente, sombra leve)

TAKE = os.path.join(AQUI, "..", "2026-10-30-zappos-pagar-pra-sair", "take-sdr.mp4")   # 05/11: notebook + xícara (1FE6 já em SDR)
AUDIO = os.path.join(AQUI, "audio.m4a")
FRASE = "Errei, é que é tanta coisa, meu chefe."
HLG = "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv"
COR = (243, 236, 224)
FPS = 30
PW, PH, PY = 640, 80, 1340          # player: largura, altura, topo
NB = 42                             # barras da onda
WORK = os.path.join(AQUI, "player")


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


def onda(d):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", AUDIO, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                         capture_output=True).stdout
    a = np.abs(np.frombuffer(raw, np.int16).astype(np.float32))
    v = np.array([np.sqrt(np.mean(c ** 2)) for c in np.array_split(a, NB)])
    return 0.18 + 0.82 * (v / v.max())


def player(d):
    os.makedirs(WORK, exist_ok=True)
    alt = onda(d)
    ft = ImageFont.truetype("C:/Windows/Fonts/times.ttf", 38)
    x0, x1 = 70, PW - 100            # onda entre o play e o tempo
    passo = (x1 - x0) / NB
    n = int(round(d * FPS))
    for i in range(n):
        t = i / FPS
        L = Image.new("L", (PW, PH), 0)
        dd = ImageDraw.Draw(L)
        dd.polygon([(14, 20), (14, 60), (50, 40)], fill=255)                     # play
        for b in range(NB):
            h = max(6, alt[b] * (PH - 20))
            x = x0 + b * passo
            tocado = (b + 0.5) / NB <= t / d
            dd.rounded_rectangle([x, PH / 2 - h / 2, x + passo * 0.5, PH / 2 + h / 2], radius=2,
                                 fill=255 if tocado else 95)
        s = int(t)
        dd.text((x1 + 18, PH / 2), f"0:{s:02d}", font=ft, fill=255, anchor="lm")
        img = Image.new("RGBA", (PW, PH), (0, 0, 0, 0))
        img.paste((0, 0, 0, 255), (0, 2), L.filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * 0.3)))
        img.paste(COR + (255,), (0, 0), L)
        img.save(os.path.join(WORK, f"{i:04d}.png"))


def main():
    d = dur(AUDIO)
    td = 170 / 30                              # 05/11: só os quadros bons (o 174 é um quadro solto = o tranco da virada)
    lento = d / (2 * td)                       # ida + volta = duração do áudio
    player(d)
    placa_ref.LARG = 600   # quebra depois de "coisa,"
    placa(FRASE, os.path.join(AQUI, "frase.png"), centro=1580)
    fc = (f"[0:v]trim=end_frame=170,decimate=cycle=5,setpts=N/24/TB,scale=1080:1920:flags=lanczos,eq=gamma=0.78:brightness=-0.03,setpts=PTS*{lento:.4f},minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p,split[f][r0];"
          f"[r0]reverse[r];[f][r]concat=n=2:v=1:a=0[b];"
          f"[b][1:v]overlay=(W-w)/2:{PY}[p];[p][2:v]overlay=0:0,format=yuv420p[v];"
          f"[3:a]afade=t=in:d=0.15,afade=t=out:st={d - 0.6:.3f}:d=0.6[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TAKE,
                    "-framerate", str(FPS), "-i", os.path.join(WORK, "%04d.png"),
                    "-i", os.path.join(AQUI, "frase.png"), "-i", AUDIO,
                    "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-t", f"{d:.3f}",
                    "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", os.path.join(AQUI, "final.mp4")], check=True)
    print(os.path.join(AQUI, "final.mp4"))


if __name__ == "__main__":
    main()
