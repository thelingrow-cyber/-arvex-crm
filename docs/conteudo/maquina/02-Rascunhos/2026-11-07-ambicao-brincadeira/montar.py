"""Ambição na brincadeira (08/11): edição no molde da referência (Jude Fredman, IG DfHmEdfzONg), em 2 versões de teste.

Gancho (0–4,5 s) igual nas duas: 3 fotos no alto + título em caixa clara + legenda com tarja verde, palavra acesa.
  A = referência pura: legenda serifada pequena acima da cabeça + figurinha quadrada acima dela a cada ideia.
  B = mistura: legenda fina da casa no peito + foto retangular grande só nos momentos-chave.
uso: python montar.py A|B
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", "..", ".."))
NOME = "2026-11-07-ambicao-brincadeira"
BASE = os.path.join(os.path.expanduser("~"), "Downloads", f"{NOME}-limpo.mp4")
PAL = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "limpeza", "transc-limpo.json")
VID = os.path.join(RAIZ, "tools", "video-recut", "videos", "2026-11-ambicao")
IMG = os.path.join(VID, "img")
sys.path.insert(0, os.path.join(RAIZ, "tools", "maquina"))
import montar as M  # noqa: E402
TIMES = "C:/Windows/Fonts/times.ttf"
COR = (243, 236, 224)
FPS = 30

GANCHO = 4.48                                   # até "jogo."
TITULO = ["Ambição obsessiva +", "leveza é raro"]
TOPO3 = ["verstappen.jpg", "musk.jpg", "ronaldinho1.jpg"]
GT3 = ("yt-NhXWYtKzNxc.mp4", 18.6)             # Verstappen de macacão AMG entrando no carro, 24h Nürburgring 2026
SIM = ("yt-GIjE-yHgyrw.mp4", 21.0)             # ele sozinho no simulador, quarto escuro

# (de, até, imagem | (vídeo, início))
FIG_A = [(5.38, 8.95, "quixote.jpg"), (9.06, 10.95, "ronaldinho1.jpg"), (11.46, 13.20, "musk.jpg"),
         (18.88, 20.95, "atlas.jpg"), (21.40, 25.40, "rede.jpg"), (25.56, 27.62, "verstappen.jpg"),
         (27.68, 30.50, "rb-carro.jpg"), (30.58, 32.84, GT3), (32.88, 36.95, SIM), (38.64, 41.40, "podio2.jpg"),
         (42.08, 44.20, "bomba.jpg"), (44.34, 45.80, "grito.jpg"), (46.76, 48.95, "sisifo.jpg")]
FIG_B = [(5.38, 8.95, "quixote.jpg"), (18.88, 20.95, "atlas.jpg"), (25.56, 27.62, "verstappen.jpg"),
         (30.58, 32.84, GT3), (32.88, 36.95, SIM), (38.64, 41.40, "podio2.jpg"), (44.34, 45.80, "grito.jpg")]
ONB = ("yt-NhXWYtKzNxc.mp4", 74.0)             # onboard dele no GT3 (24h Nürburgring 2026)
# v2 (08/11, versão C): título e legenda da casa, imagens maiores, mais inserções
TITULO_C = ["Ambição obsessiva + leveza", "é rara"]   # v5: 2 linhas, "é rara" sozinho   # v3: a headline da v1, no estilo da casa
FIG_C = [(5.38, 8.95, "quixote.jpg"), (9.06, 10.95, "ronaldinho3.jpg"), (11.46, 13.20, "musk.jpg"),
         (13.26, 14.80, "ronaldinho1.jpg"), (14.86, 17.90, "venn.png"), (18.00, 20.95, "atlas-topo.jpg"),
         (21.04, 25.50, "rede-homem-1.jpg"), (25.56, 27.62, "verstappen.jpg"),
         (27.68, 30.50, "rb-carro.jpg"), (30.58, 32.84, GT3), (32.88, 36.95, SIM), (37.10, 38.60, ONB),
         (38.64, 41.40, "podio2.jpg"), (42.08, 44.20, "bomba.jpg"), (44.34, 45.80, "grito.jpg"),
         (45.84, 46.70, "podio.jpg"), (46.76, 48.95, "sisifo.jpg")]
SQC, SQCY = 460, 150
SQ, SQY = 340, 262                              # A: figurinha quadrada acima da legenda
Y_LEG_A = 650                                   # A: legenda logo acima do boné
RW, RH, RY = 820, 540, 80                       # B: foto retangular no alto


def texto_png(txt, tam, dest, cy, cor=COR, sombra=0.6, larg=900):
    ft = ImageFont.truetype(TIMES, tam)
    L = Image.new("L", (1080, 1920), 0); d = ImageDraw.Draw(L)
    linhas, at = [], ""
    for p in txt.split(" "):
        t = (at + " " + p).strip()
        if d.textlength(t, font=ft) <= larg: at = t
        else: linhas.append(at); at = p
    linhas.append(at)
    lh = int(tam * 1.18); y = cy - len(linhas) * lh // 2
    for t in linhas:
        d.text(((1080 - d.textlength(t, font=ft)) / 2, y), t, font=ft, fill=255); y += lh
    img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    img.paste((0, 0, 0, 255), (0, 2), L.filter(ImageFilter.GaussianBlur(5)).point(lambda v: min(255, int(v * sombra * 1.5))))
    img.paste(cor + (255,), (0, 0), L)
    img.save(dest)


def topo_gancho(dest):
    """3 fotos lado a lado + título preto em caixa clara (como a referência)."""
    img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    T, G = 220, 16
    x0 = (1080 - (3 * T + 2 * G)) // 2
    for i, f in enumerate(TOPO3):
        im = ImageOps.fit(ImageOps.exif_transpose(Image.open(os.path.join(IMG, f))).convert("RGB"), (T, T),
                          Image.LANCZOS, centering=(0.4, 0.15) if "ronaldinho" in f else (0.5, 0.3))
        img.paste(im, (x0 + i * (T + G), 120))
    ft = ImageFont.truetype(TIMES, 58)
    d = ImageDraw.Draw(img)
    ws = [d.textlength(t, font=ft) for t in TITULO]
    bw, bh = int(max(ws)) + 56, len(TITULO) * 66 + 30
    bx, by = (1080 - bw) // 2, 120 + T + 22
    d.rectangle([bx, by, bx + bw, by + bh], fill=(247, 244, 236, 255))
    for i, t in enumerate(TITULO):
        d.text(((1080 - ws[i]) / 2, by + 12 + i * 66), t, font=ft, fill=(22, 26, 24, 255))
    img.save(dest)


def tarja(ws_chunk, ativo, dest, cy=1330):
    """legenda do gancho: tarja verde escura, palavras já ditas acesas."""
    ft = ImageFont.truetype(TIMES, 50)
    d0 = ImageDraw.Draw(Image.new("L", (10, 10)))
    sp = d0.textlength(" ", font=ft)
    larg = sum(d0.textlength(w, font=ft) for w in ws_chunk) + sp * (len(ws_chunk) - 1)
    img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    x = (1080 - larg) / 2
    d.rectangle([x - 22, cy - 38, x + larg + 22, cy + 36], fill=(30, 70, 60, 235))
    for i, w in enumerate(ws_chunk):
        d.text((x, cy), w, font=ft, anchor="lm", fill=(255, 255, 255, 255) if i <= ativo else (140, 178, 166, 255))
        x += d.textlength(w, font=ft) + sp
    img.save(dest)


def blocos(ws, dur, ini, fim):
    """frases curtas (2–4 palavras) quebrando na pontuação, como a referência."""
    ws = [w for w in ws if ini <= w[1] < fim]
    out, cur = [], []
    for w in ws:
        cur.append(w)
        if w[0][-1:] in ".?!," or len(cur) >= 4 or (len(cur) >= 3 and len(" ".join(x[0] for x in cur)) > 18):
            out.append(cur); cur = []
    if cur: out.append(cur)
    res = []
    for k, b in enumerate(out):
        a = b[0][1]
        z = out[k + 1][0][1] if k + 1 < len(out) else fim
        res.append((a, max(a + 0.2, z), " ".join(x[0] for x in b)))
    return res


def fig_mov(i, item, d, dest, w, h):
    if isinstance(item, str):
        im = ImageOps.fit(ImageOps.exif_transpose(Image.open(os.path.join(IMG, item))).convert("RGB"),
                          (w * 2, h * 2), Image.LANCZOS, centering=(0.4, 0.15) if "ronaldinho" in item else (0.5, 0.35))
        src = dest.replace(".mp4", ".png"); im.save(src)
        args = ["-loop", "1", "-framerate", str(FPS), "-t", f"{d:.3f}", "-i", src]
        vf = f"zoompan=z='1+0.04*on/({d * FPS:.0f})':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={w}x{h}:fps={FPS}"
    else:
        arq, ini = item
        args = ["-ss", f"{ini}", "-t", f"{d:.3f}", "-i", os.path.join(VID, arq)]
        vf = f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},fps={FPS}"
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args + ["-vf", vf + ",format=yuv420p", "-an", "-c:v", "libx264",
                    "-crf", "16", dest], check=True)


def titulo_linha(linhas, dest, larg):
    """v5 (08/11): letra do titulo_fino da casa (Arial fina, caixa alta, sombra), linhas pedidas pelo Vitor,
    a maior com a largura das 3 fotos (como o título da referência)."""
    arial = "C:/Windows/Fonts/arial.ttf"; linhas = [t.upper() for t in linhas]; tam = 70
    med = ImageDraw.Draw(Image.new("RGB", (1, 1))).textlength
    while max(med(t, font=ImageFont.truetype(arial, tam)) for t in linhas) > larg: tam -= 1
    ft = ImageFont.truetype(arial, tam); lh = tam + 10
    out = Image.new("RGBA", (1080, lh * len(linhas) + 40), (0, 0, 0, 0)); sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    for i, t in enumerate(linhas):
        ImageDraw.Draw(sh).text(((1080 - med(t, font=ft)) / 2, 22 + i * lh), t, font=ft, fill=(0, 0, 0, 235),
                                stroke_width=5, stroke_fill=(0, 0, 0, 235))
    out = Image.alpha_composite(out, sh.filter(ImageFilter.GaussianBlur(5)))
    for i, t in enumerate(linhas):
        ImageDraw.Draw(out).text(((1080 - med(t, font=ft)) / 2, 20 + i * lh), t, font=ft, fill=(255, 255, 255))
    out.save(dest)


def venn(dest):
    """as duas coisas que quase nunca andam juntas: ambição × leveza (diagrama na letra da casa)."""
    W = 920
    img = Image.new("RGB", (W, W), (14, 14, 16)); d = ImageDraw.Draw(img)
    ft = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 50); fr = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 54)
    R, cy = 250, W // 2
    for cx in (W // 2 - 150, W // 2 + 150):
        d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(243, 236, 224), width=7)
    d.text((W // 2 - 280, cy), "AMBIÇÃO", font=ft, anchor="mm", fill=(243, 236, 224))
    d.text((W // 2 + 280, cy), "LEVEZA", font=ft, anchor="mm", fill=(243, 236, 224))
    d.text((W // 2, cy), "RARO", font=fr, anchor="mm", fill=(255, 196, 92))
    img.save(dest)


def main(v):
    work = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, f"v{v}")
    os.makedirs(work, exist_ok=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", BASE],
                               capture_output=True, text=True).stdout)
    ws = M.palavras(PAL, dur)
    ins, fc = ["-i", BASE], [f"[0:v]fps={FPS},scale=1080:1920,setsar=1,format=yuv420p[v0]"]
    st = {"ult": "v0", "n": 1}

    def por(arq, a, b, x=0, y=0, video=False):
        n = st["n"]
        if video:
            ins.extend(["-i", arq])
        else:
            ins.extend(["-loop", "1", "-framerate", str(FPS), "-t", f"{b - a + 0.1:.3f}", "-i", arq])
        fc.append(f"[{n}:v]setpts=PTS-STARTPTS+{a:.3f}/TB[s{n}]")
        fc.append(f"[{st['ult']}][s{n}]overlay={x}:{y}:enable='gte(t,{a:.3f})*lt(t,{b:.3f})':eof_action=pass[o{n}]")
        st["ult"], st["n"] = f"o{n}", n + 1

    # gancho: topo + tarja palavra por palavra
    if v == "C":
        venn(os.path.join(IMG, "venn.png"))
        T, G = 280, 14
        top = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); x0 = (1080 - (3 * T + 2 * G)) // 2
        for i, f in enumerate(TOPO3):
            im = ImageOps.fit(ImageOps.exif_transpose(Image.open(os.path.join(IMG, f))).convert("RGB"), (T, T), Image.LANCZOS,
                              centering=(0.4, 0.15) if "ronaldinho" in f else (0.5, 0.3))
            top.paste(im, (x0 + i * (T + G), 110))
        tit = os.path.join(work, "titulo.png"); titulo_linha(TITULO_C, tit, 3 * T + 2 * G)
        top.alpha_composite(Image.open(tit), (0, 110 + T + 4))
        topo = os.path.join(work, "topo.png"); top.save(topo); por(topo, 0, GANCHO)
        for k, (a, b, item) in enumerate(FIG_C):
            mov = os.path.join(work, f"fig{k}.mp4")
            fig_mov(k, item, b - a, mov, SQC, SQC); por(mov, a, b, (1080 - SQC) // 2, SQCY, video=True)
        pasta = os.path.join(work, "leg"); os.makedirs(pasta, exist_ok=True)
        por(M.legenda_mov(ws, dur, pasta, M.Y_LEG, "fina"), 0, dur, video=True)
        return finalizar(v, ins, fc, st, work, dur)
    topo = os.path.join(work, "topo.png"); topo_gancho(topo); por(topo, 0, GANCHO)
    gw = [w for w in ws if w[1] < GANCHO]
    chunks, cur = [], []
    for w in gw:
        cur.append(w)
        if w[0][-1:] in ".?!," or len(cur) >= 3: chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    for c, ch in enumerate(chunks):
        fim_ch = chunks[c + 1][0][1] if c + 1 < len(chunks) else GANCHO
        for i, w in enumerate(ch):
            fim_w = ch[i + 1][1] if i + 1 < len(ch) else fim_ch
            p = os.path.join(work, f"tarja{c}_{i}.png"); tarja([x[0] for x in ch], i, p); por(p, w[1], fim_w)

    # imagens do corpo
    figs = FIG_A if v == "A" else FIG_B
    for k, (a, b, item) in enumerate(figs):
        mov = os.path.join(work, f"fig{k}.mp4")
        if v == "A":
            fig_mov(k, item, b - a, mov, SQ, SQ); por(mov, a, b, (1080 - SQ) // 2, SQY, video=True)
        else:
            fig_mov(k, item, b - a, mov, RW, RH); por(mov, a, b, (1080 - RW) // 2, RY, video=True)

    # legenda do corpo
    if v == "A":
        for k, (a, b, t) in enumerate(blocos(ws, dur, GANCHO, dur + 1)):
            p = os.path.join(work, f"leg{k}.png"); texto_png(t, 46, p, Y_LEG_A); por(p, a, min(b, dur))
    else:
        pasta = os.path.join(work, "leg"); os.makedirs(pasta, exist_ok=True)
        corpo = [w for w in ws if w[1] >= GANCHO]
        por(M.legenda_mov(corpo, dur, pasta, M.Y_LEG, "fina"), 0, dur, video=True)

    return finalizar(v, ins, fc, st, work, dur)


def finalizar(v, ins, fc, st, work, dur):
    fc.append(f"[{st['ult']}]format=yuv420p[v]")
    script = os.path.join(work, "filtro.txt")
    open(script, "w", encoding="utf-8").write(";".join(fc))
    saida = os.path.join(AQUI, f"final-{v}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex_script", script, "-map", "[v]", "-map", "0:a",
                    "-t", f"{dur:.3f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", saida], check=True)
    print(saida)


if __name__ == "__main__":
    main((sys.argv[1:] or ["A"])[0].upper())
