"""Instagram/Burbn (02/11/2026) — tela dividida com cenas reais em cima e o Vitor embaixo.

Pedido do Vitor: começar com ele + headline (fundador em cima), depois cenas passando em cima em tela dividida,
alternando com o rosto inteiro; nada em tela cheia. Título fino e legenda palavra por palavra do molde da casa
(tools/maquina/montar.py). Divisão sem linha, como na receita aprovada do "três livros" (28/09).

uso: python tools/video-recut/videos/2026-11-instagram/montar.py
"""
import math, os, subprocess, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(RAIZ, "tools", "maquina"))
import montar as M  # noqa: E402

VIDEO = os.path.join(os.path.expanduser("~"), "Downloads", "2026-11-02-instagram-limpo.mp4")
PALAVRAS = os.path.join(RAIZ, "tools", "video-recut", "work", "2026-11-02-instagram", "limpeza", "palavras-editado.json")
RASC = os.path.join(RAIZ, "docs", "conteudo", "maquina", "02-Rascunhos", "2026-11-02-instagram")
WORK = os.path.join(RAIZ, "tools", "video-recut", "work", "2026-11-02-instagram")
TITULO = "O Facebook pagou 1 bilhão por 13 pessoas."   # 03/11: headline nova (padrão Fabiano: número + contraste)
A, Y0, FX = 860, 640, 280
ABERT = 5.26                       # 03/11: abertura no molde da casa (rosto inteiro + foto em cima + título embaixo); divisão só depois
TL, TA, TY = 540, 400, 110          # foto do topo na abertura (mesmas medidas do tools/maquina/montar.py)
MUSICA = os.path.join(RAIZ, "docs", "conteudo", "maquina", "02-Rascunhos", "2026-11-02-ligacao-deus", "final-v3.mp4")
VOL_MUS = 0.45          # altura da cena em cima · de onde o take entra embaixo · faixa de fusão
Y_LEG = 1600

# [arquivo, início no arquivo, entra em (s do vídeo limpo), duração, crop opcional]
CENAS = [
    ["yt-p92W6hxo9fQ.mp4", 357.0, 5.26, 2.60, ""],                       # BURBN
    ["yt-wrInToGwiZQ.mp4", 4.0, 7.86, 2.20, ""],                         # check-ins
    ["yt-rcGgPoGDTOY.mp4", 7.0, 10.06, 1.45, ""],                        # "postar foto": Instagram no iPhone
    ["yt-uJXOJ6oro_s.mp4", 13.5, 13.19, 2.20, "crop=300:239:151:8"],     # Systrom (fundadores perceberam)
    ["yt-F3sqED-RrRE.mp4", 50.3, 15.39, 2.80, ""],                       # gente fotografando
    ["yt--HqB_bQKRnk.mp4", 0.3, 18.19, 2.85, ""],                        # filtros do Instagram de 2010
    ["yt--HqB_bQKRnk.mp4", 18.3, 21.04, 1.30, ""],                       # foto com comentário
    ["yt-rcGgPoGDTOY.mp4", 28.0, 22.34, 2.20, "crop=600:478:254:0"],     # sede do Facebook
    ["yt-F3sqED-RrRE.mp4", 0.2, 24.54, 1.55, ""],                        # "mega deal" (1 bilhão)
    ["yt-F3sqED-RrRE.mp4", 45.0, 26.09, 1.38, ""],                       # logo do Instagram
    ["digitando.webm", 0.0, 27.47, 3.10, "crop=2900:2148:600:0"],        # hoje com IA, time pequeno
    ["yt-F3sqED-RrRE.mp4", 21.3, 30.57, 0.95, ""],                       # "aqueles três"
]


def titulo(texto, dest, tam=56):
    """titulo_fino da casa, mas quebrando só no espaço comum (NBSP segura "1 bilhão" junto)."""
    from PIL import ImageDraw, ImageFilter, ImageFont
    lh = tam + 8
    ft = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", "C:\Windows"), "Fonts", "arial.ttf"), tam)
    med = ImageDraw.Draw(Image.new("RGB", (1, 1))).textlength
    texto, p = texto.upper(), texto.upper().split(" ")
    meio = min(range(1, len(p)), key=lambda m: max(med(" ".join(p[:m]), font=ft), med(" ".join(p[m:]), font=ft)))
    linhas = [" ".join(p[:meio]), " ".join(p[meio:])]
    out = Image.new("RGBA", (1080, lh * len(linhas) + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    for i, ln in enumerate(linhas):
        ImageDraw.Draw(sh).text(((1080 - med(ln, font=ft)) / 2, 22 + i * lh), ln, font=ft, fill=(0, 0, 0, 235),
                                stroke_width=5, stroke_fill=(0, 0, 0, 235))
    out = Image.alpha_composite(out, sh.filter(ImageFilter.GaussianBlur(5)))
    for i, ln in enumerate(linhas):
        ImageDraw.Draw(out).text(((1080 - med(ln, font=ft)) / 2, 20 + i * lh), ln, font=ft, fill=(255, 255, 255))
    out.save(dest)


def faixa(dest):
    col = Image.new("RGBA", (1, FX), (0, 0, 0, 0))
    for y in range(FX):
        a = int(255 * 0.9 * (0.5 + 0.5 * math.cos(math.pi * (y - FX / 2) / (FX / 2))))
        col.putpixel((0, y), (6, 6, 9, a))
    col.resize((1080, FX)).save(dest)


def main():
    os.makedirs(WORK, exist_ok=True)
    dur = M.dur(VIDEO) if hasattr(M, "dur") else float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", VIDEO],
        capture_output=True, text=True).stdout)
    tit = os.path.join(WORK, "titulo.png")
    titulo(TITULO, tit, tam=56)
    topo = os.path.join(WORK, "topo-abertura.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-t", f"{ABERT:.3f}", "-i", os.path.join(AQUI, "systrom.png"),
                    "-vf", f"scale={TL * 2}:{TA * 2}:force_original_aspect_ratio=increase,crop={TL * 2}:{TA * 2},"
                    f"zoompan=z='1+0.04*on/({ABERT * 30:.0f})':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={TL}x{TA}:fps=30",
                    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", topo], check=True)
    faixa(os.path.join(WORK, "faixa.png"))
    M.legenda_mov(M.palavras(PALAVRAS, dur), dur, WORK, y_leg=Y_LEG)

    janelas = "+".join(f"between(t,{e:.3f},{e + d - 0.02:.3f})" for _, _, e, d, _ in CENAS)
    ins = ["-i", VIDEO, "-i", os.path.join(WORK, "legenda.mov"),
           "-loop", "1", "-framerate", "30", "-t", f"{dur:.3f}", "-i", os.path.join(WORK, "faixa.png"),
           "-loop", "1", "-framerate", "30", "-t", f"{dur:.3f}", "-i", tit,
           "-i", topo,
           "-stream_loop", "-1", "-i", MUSICA]
    fc = ["[0:v]fps=30,scale=1080:1920,setsar=1,format=yuv420p,split[b0][bx]",
          f"[bx]crop=1080:{1920 - A}:0:{Y0}[baixo]",
          f"[b0][baixo]overlay=0:{A}:enable='{janelas}'[c]"]
    ult, n = "c", 6
    for i, (arq, ini, em, d, crop) in enumerate(CENAS):
        if crop == "ZOOM":   # foto parada com aproximação lenta
            ins += ["-loop", "1", "-framerate", "30", "-t", f"{d:.3f}", "-i", os.path.join(AQUI, arq)]
            fc.append(f"[{n}:v]scale=w='1200+110*t/{d}':h=-2:eval=frame:flags=lanczos,crop=1080:{A}:(iw-1080)/2:(ih-{A})/3,"
                      f"setsar=1,format=yuv420p,setpts=PTS-STARTPTS+{em}/TB[s{i}]")
        else:
            ins += ["-ss", str(ini), "-t", f"{d:.3f}", "-i", os.path.join(AQUI, arq)]
            fc.append(f"[{n}:v]fps=30,{crop + ',' if crop else ''}scale=1080:{A}:force_original_aspect_ratio=increase:flags=lanczos,"
                      f"crop=1080:{A},setsar=1,format=yuv420p,setpts=PTS-STARTPTS+{em}/TB[s{i}]")
        fc.append(f"[{ult}][s{i}]overlay=0:0:enable='between(t,{em:.3f},{em + d - 0.02:.3f})':eof_action=pass[o{i}]")
        ult, n = f"o{i}", n + 1
    ab = f"enable='between(t,0,{ABERT - 0.02:.3f})'"
    fc.append(f"[{ult}][2:v]overlay=0:{A - FX // 2}:enable='{janelas}'[fx]")
    fc.append(f"[fx][4:v]overlay={(1080 - TL) // 2}:{TY}:eof_action=pass[tp]")
    fc.append(f"[tp][3:v]overlay=0:{TY + TA + 14}:{ab}[t]")
    fc.append("[t][1:v]overlay=format=auto,format=yuv420p[v]")
    fc.append("[0:a]loudnorm=I=-15:TP=-1.5[voz]")
    fc.append(f"[5:a]atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,volume={VOL_MUS},afade=t=out:st={dur - 1.2:.3f}:d=1.2[mus]")
    fc.append("[voz][mus]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a]")
    saida = os.path.join(RASC, "final.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "2"] + ins +
                   ["-filter_complex", ";".join(fc), "-filter_threads", "2", "-map", "[v]", "-map", "[a]",
                    "-t", f"{dur:.3f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida], check=True)
    print(saida)


if __name__ == "__main__":
    main()
