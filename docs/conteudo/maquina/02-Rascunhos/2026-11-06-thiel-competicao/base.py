"""Thiel × competição (06/11): monta a BASE do vídeo = take limpo + 2 falas do Thiel (cartões) no meio.

Os cartões seguem a referência (fundo preto, 16:9 menor no centro, rótulo em cima) no nosso visual:
letra da ligação (Times, branco quente) e legenda em português embaixo.
Depois rode: python tools/maquina/montar.py 2026-11-06-thiel-competicao
"""
import json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", "..", ".."))
NOME = "2026-11-06-thiel-competicao"
DL = os.path.join(os.path.expanduser("~"), "Downloads")
TAKE = os.path.join(DL, f"{NOME}-limpo-take.mp4")          # o take limpo (sem os cartões)
BASE = os.path.join(DL, f"{NOME}-limpo.mp4")               # o que o montar.py lê
LIMP = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "limpeza")
VID = os.path.join(RAIZ, "tools", "video-recut", "videos", "2026-11-thiel")
REF = os.path.join(VID, "ref-dd4uoRXBo0_.mp4")             # a referência (o Thiel vem dela: 1080x608 em y 656)
COR = (243, 236, 224)
TIMES = "C:/Windows/Fonts/times.ttf"

# [entra depois do segundo X do take, início na referência, fim, rótulo, legendas (de, até, texto) relativas]
CARTOES = [
    [11.86, 17.30, 25.90, "Peter Thiel sobre René Girard", [
        (0.10, 2.20, "Eu desconfio que, quando"),
        (2.20, 4.20, "a história do século 20 for escrita,"),
        (4.20, 5.60, "lá por 2100,"),
        (5.60, 8.60, "ele vai ser visto como um dos grandes intelectuais.")]],
    [39.84, 121.95, 130.15, "Peter Thiel", [
        (0.05, 3.10, "Como investidor, eu sempre tentei ser do contra,"),
        (3.10, 4.20, "ir contra a multidão,"),
        (4.20, 8.20, "achar oportunidades onde ninguém estava olhando.")]],
]
CW, CY = 960, 690            # largura do vídeo do Thiel no cartão (menor que a tela) e topo dele


def texto_png(linhas_txt, tam, dest, larg=900, cy=None, cor=COR):
    ft = ImageFont.truetype(TIMES, tam)
    L = Image.new("L", (1080, 1920), 0)
    d = ImageDraw.Draw(L)
    linhas, at = [], ""
    for p in linhas_txt.split(" "):
        t = (at + " " + p).strip()
        if d.textlength(t, font=ft) <= larg:
            at = t
        else:
            linhas.append(at); at = p
    linhas.append(at)
    lh = int(tam * 1.2)
    y = cy - len(linhas) * lh // 2
    for t in linhas:
        d.text(((1080 - d.textlength(t, font=ft)) / 2, y), t, font=ft, fill=255); y += lh
    img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    img.paste((0, 0, 0, 255), (0, 2), L.filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * 0.3)))
    img.paste(cor + (255,), (0, 0), L)
    img.save(dest)


def cartao(i, ini, fim, rotulo, legs):
    d = fim - ini
    pasta = os.path.join(VID, f"cartao{i}")
    os.makedirs(pasta, exist_ok=True)
    ch = round(CW * 608 / 1080 / 2) * 2
    texto_png(rotulo, 46, os.path.join(pasta, "rotulo.png"), cy=CY - 70)
    ins = ["-ss", f"{ini}", "-t", f"{d:.3f}", "-i", REF, "-i", os.path.join(pasta, "rotulo.png")]
    fc = [f"color=c=black:s=1080x1920:r=30:d={d:.3f}[bg]",
          f"[0:v]crop=1080:608:0:656,scale={CW}:{ch}:flags=lanczos,setsar=1[t]",
          f"[bg][t]overlay=(W-w)/2:{CY}[c0]", f"[c0][1:v]overlay=0:0[c1]"]
    ult = "c1"
    for k, (a, b, txt) in enumerate(legs):
        png = os.path.join(pasta, f"leg{k}.png")
        texto_png(txt, 50, png, larg=860, cy=CY + ch + 120)
        ins += ["-i", png]
        fc.append(f"[{ult}][{k + 2}:v]overlay=0:0:enable='between(t,{a},{b})'[l{k}]")
        ult = f"l{k}"
    fc.append(f"[{ult}]fade=t=in:d=0.2,fade=t=out:st={d - 0.2:.3f}:d=0.2,format=yuv420p[v]")
    fc.append(f"[0:a]loudnorm=I=-16:TP=-1.5,aresample=48000,afade=t=in:d=0.08,afade=t=out:st={d - 0.12:.3f}:d=0.12[a]")
    dest = os.path.join(VID, f"cartao{i}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                    "-r", "30", "-c:v", "libx264", "-crf", "16", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", dest],
                   check=True)
    return dest, d


def main():
    if not os.path.exists(TAKE):
        shutil.copy(BASE, TAKE)
    if not os.path.exists(os.path.join(LIMP, "palavras-take.json")):
        shutil.copy(os.path.join(LIMP, "palavras-editado.json"), os.path.join(LIMP, "palavras-take.json"))
    pal = json.load(open(os.path.join(LIMP, "palavras-take.json"), encoding="utf-8"))
    durt = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", TAKE],
                                capture_output=True, text=True).stdout)
    pedacos, cortes, ant = [], [], 0.0
    for i, (em, ini, fim, rot, legs) in enumerate(CARTOES, 1):
        arq, d = cartao(i, ini, fim, rot, legs)
        pedacos.append(("take", ant, em)); pedacos.append(("cartao", arq, d)); cortes.append((em, d)); ant = em
    pedacos.append(("take", ant, durt))
    ins, fc, cat, n = ["-i", TAKE], [], "", 1
    for k, p in enumerate(pedacos):
        if p[0] == "take":
            fc.append(f"[0:v]trim={p[1]:.3f}:{p[2]:.3f},setpts=PTS-STARTPTS,fps=30,format=yuv420p[v{k}];"
                      f"[0:a]atrim={p[1]:.3f}:{p[2]:.3f},asetpts=PTS-STARTPTS,aresample=48000[a{k}]")
        else:
            ins += ["-i", p[1]]
            fc.append(f"[{n}:v]fps=30,format=yuv420p,setsar=1[v{k}];[{n}:a]aresample=48000[a{k}]"); n += 1
        cat += f"[v{k}][a{k}]"
    fc.append(f"{cat}concat=n={len(pedacos)}:v=1:a=1[v][a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                    "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", "30",
                    "-c:a", "aac", "-b:a", "192k", BASE], check=True)
    # palavras: empurra para depois de cada cartão
    for w in pal:
        w["start"] = round(w["start"] + sum(d for em, d in cortes if w["start"] >= em), 3)
    json.dump(pal, open(os.path.join(LIMP, "palavras-editado.json"), "w", encoding="utf-8"), ensure_ascii=False)
    acum = 0
    for em, d in cortes:
        print(f"cartão: {em + acum:.2f} -> {em + acum + d:.2f}"); acum += d
    print(BASE)


if __name__ == "__main__":
    main()
