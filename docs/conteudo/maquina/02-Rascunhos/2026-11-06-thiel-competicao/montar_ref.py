"""Thiel × competição v2 (06/11): edição no FORMATO DA REFERÊNCIA (Simposeum, IG Dd4uoRXBo0_), não no molde da casa.

Pedido do Vitor: "vamos ser mais ele do que a gente" — rosto livre a maior parte do tempo, foto retangular em cima só
nos momentos certos, legenda serifada de frase curta no peito, etiqueta de capítulo no canto, triângulo em tela
dividida (com ele BEM embaixo), falas do Thiel em cartão preto (base.py). Título em Times acima da cabeça.
Entrada: Downloads/<NOME>-limpo.mp4 (saída do base.py) + palavras-editado.json (já deslocadas pelos cartões).
uso: python montar_ref.py
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", "..", ".."))
NOME = "2026-11-06-thiel-competicao"
BASE = os.path.join(os.path.expanduser("~"), "Downloads", f"{NOME}-limpo.mp4")
PAL = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "limpeza", "palavras-editado.json")
VID = os.path.join(RAIZ, "tools", "video-recut", "videos", "2026-11-thiel")
WORK = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "ref")
sys.path.insert(0, os.path.join(RAIZ, "tools", "maquina"))
import montar as M  # noqa: E402  título e legenda do molde da casa (v4: "como os outros")
TIMES, TIMESI = "C:/Windows/Fonts/times.ttf", "C:/Windows/Fonts/timesi.ttf"
COR = (243, 236, 224)
FPS = 30

TITULO = "A teoria mais estranha sobre concorrência"
CARTOES = [(11.86, 20.46), (48.44, 56.64)]                 # falas do Thiel (base.py): sem legenda/título por cima
BW, BH, BY = 940, 620, 40                                  # v4: depois da abertura as fotos crescem
DIV_A, DIV_Y0 = 860, 560                                   # tela dividida: cena em cima; take desce (rosto bem embaixo)
Y_LEG, Y_LEG_DIV = 1290, 1600                              # legenda no peito; mais baixa quando o take desce
FOTOS = [   # (de, até, arquivo | (vídeo, início, crop))
    (0.00, 5.70, "thiel.jpg"),
    (7.16, 11.80, "girard.jpg"),
    (30.52, 32.90, ("yt-obSPMRlhW_c.mp4", 109.6, "900:614:450:52")),    # um vira o espelho do outro
    (39.38, 41.20, ("yt-psAujK1p5qw.mp4", 60.0, "1000:682:140:0")),     # Instagram copia o Snapchat (CBS)
    (41.26, 42.80, ("yt-DNcB5CkWNW8.mp4", 13.0, "1584:1080:168:0")),    # Introducing Instagram Stories
]
DIVIDIDA = [(20.46, 23.38, "diagrama1.png"), (23.38, 26.84, "diagrama2.png"), (59.84, 63.40, "diagrama2.png")]
STANFORD = (9.30, 11.80)                                    # v5: sai a etiqueta "Rivalidade mimética"


def entre(t, jan):
    return any(a <= t < b for a, b in jan)


def png_texto(txt, tam, dest, cx=540, cy=960, larg=900, fonte=TIMES, alin="c", sombra=0.55):
    ft = ImageFont.truetype(fonte, tam)
    L = Image.new("L", (1080, 1920), 0)
    d = ImageDraw.Draw(L)
    linhas, at = [], ""
    for p in txt.split(" "):
        t = (at + " " + p).strip()
        if d.textlength(t, font=ft) <= larg:
            at = t
        else:
            linhas.append(at); at = p
    linhas.append(at)
    lh = int(tam * 1.18)
    y = cy - len(linhas) * lh // 2
    for t in linhas:
        w = d.textlength(t, font=ft)
        x = cx - w / 2 if alin == "c" else cx - w
        d.text((x, y), t, font=ft, fill=255); y += lh
    img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    img.paste((0, 0, 0, 255), (0, 2), L.filter(ImageFilter.GaussianBlur(6)).point(lambda v: min(255, int(v * sombra * 1.4))))
    img.paste(COR + (255,), (0, 0), L)
    img.save(dest)


def blocos(pal, dur):
    """frases curtas (2–4 palavras), quebrando em pontuação, como a legenda da referência."""
    out, cur = [], []
    for i, w in enumerate(pal):
        cur.append(w)
        fim = w["word"][-1:] in ".?!,"
        if fim or len(cur) >= 4 or (len(cur) >= 3 and len(" ".join(x["word"] for x in cur)) > 18):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    res = []
    for k, b in enumerate(out):
        a = b[0]["start"]
        z = out[k + 1][0]["start"] if k + 1 < len(out) else dur
        z = min(max(min(z, b[-1]["start"] + 1.4), a + 0.25),
                out[k + 1][0]["start"] if k + 1 < len(out) else dur)      # nunca duas frases juntas
        if z - a < 0.3 and res:                                            # bloco colado no próximo: junta ao anterior
            pa, pz, pt = res.pop(); res.append((pa, z, pt + " " + " ".join(x["word"] for x in b))); continue
        res.append((a, z, " ".join(x["word"] for x in b)))
    return res


ABW, ABH, ABY = 720, 480, 70                               # v4: foto da abertura menor, com o título embaixo
ABERT = 5.70


def foto_mov(i, item, d, dest, BW=BW, BH=BH):
    if isinstance(item, str):
        im = ImageOps.fit(ImageOps.exif_transpose(Image.open(os.path.join(VID, item))).convert("RGB"),
                          (BW * 2, BH * 2), Image.LANCZOS, centering=(0.5, 0.3))
        src = os.path.join(WORK, f"foto{i}.png"); im.save(src)
        args = ["-loop", "1", "-framerate", str(FPS), "-t", f"{d:.3f}", "-i", src]
        vf = f"zoompan=z='1+0.035*on/({d * FPS:.0f})':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={BW}x{BH}:fps={FPS}"
    else:
        arq, ini, crop = item
        args = ["-ss", f"{ini}", "-t", f"{d:.3f}", "-i", os.path.join(VID, arq)]
        vf = f"crop={crop},scale={BW}:{BH}:force_original_aspect_ratio=increase:flags=lanczos,crop={BW}:{BH},fps={FPS}"
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args + ["-vf", vf + ",format=yuv420p", "-an",
                    "-c:v", "libx264", "-crf", "16", dest], check=True)


def main():
    os.makedirs(WORK, exist_ok=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", BASE],
                               capture_output=True, text=True).stdout)
    pal = json.load(open(PAL, encoding="utf-8"))
    div_jan = [(a, b) for a, b, _ in DIVIDIDA]
    foto_jan = [(a, b) for a, b, _ in FOTOS]

    ins = ["-i", BASE]
    fc = [f"[0:v]fps={FPS},scale=1080:1920,setsar=1,format=yuv420p,split[b0][bx]",
          f"[bx]crop=1080:{1920 - DIV_A}:0:{DIV_Y0}[baixo]",
          f"[b0][baixo]overlay=0:{DIV_A}:enable='{'+'.join(f'between(t,{a},{b})' for a, b in div_jan)}'[v0]"]
    ult, n = "v0", 1

    def por(png_ou_mov, jan, x=0, y=0, loop=False, ini=None):
        nonlocal ult, n
        if loop and len(jan) == 1:                     # imagem só durante a própria janela (leve)
            a0, b0 = jan[0]
            ins.extend(["-loop", "1", "-framerate", str(FPS), "-t", f"{b0 - a0 + 0.1:.3f}", "-i", png_ou_mov])
            fc.append(f"[{n}:v]setpts=PTS-STARTPTS+{a0}/TB[s{n}]"); src = f"[s{n}]"
        elif loop:
            ins.extend(["-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.3f}", "-i", png_ou_mov])
            src = f"[{n}:v]"
        else:
            ins.extend(["-i", png_ou_mov])
            fc.append(f"[{n}:v]setpts=PTS-STARTPTS+{ini}/TB[s{n}]"); src = f"[s{n}]"
        en = "+".join(f"gte(t,{a:.3f})*lt(t,{b:.3f})" for a, b in jan)
        fc.append(f"[{ult}]{src}overlay={x}:{y}:enable='{en}':eof_action=pass[o{n}]")
        ult, n = f"o{n}", n + 1

    # cenas da tela dividida (cena 1080x860 em cima, faixa de fusão)
    for k, (a, b, arq) in enumerate(DIVIDIDA):
        src = os.path.join(WORK, f"div{k}.png")
        ImageOps.fit(Image.open(os.path.join(VID, arq)).convert("RGB"), (1080, DIV_A), Image.LANCZOS).save(src)
        por(src, [(a, b)], loop=True)
    faixa = os.path.join(WORK, "faixa.png")
    col = Image.new("RGBA", (1080, 240), (0, 0, 0, 0))
    for yy in range(240):
        col.paste((8, 8, 10, int(255 * max(0, 1 - abs(yy - 70) / 170))), (0, yy, 1080, yy + 1))
    col.save(faixa)
    por(faixa, div_jan, y=DIV_A - 70, loop=True)

    # fotos retangulares em cima
    for k, (a, b, item) in enumerate(FOTOS):
        mov = os.path.join(WORK, f"foto{k}.mp4")
        w, h, y = (ABW, ABH, ABY) if a < 0.1 else (BW, BH, BY)
        foto_mov(k, item, b - a, mov, w, h)
        por(mov, [(a, b)], x=(1080 - w) // 2, y=y, ini=a)

    # título: o do molde da casa (titulo_fino), só na abertura, embaixo da foto
    tit = os.path.join(WORK, "titulo.png")
    M.titulo_fino(TITULO, tit, tam=48)   # v5: um pouco menor, foto maior
    por(tit, [(0, ABERT)], x=0, y=ABY + ABH + 6, loop=True)

    # selo de Stanford no canto da foto do Girard, quando ele fala "Stanford" (como a referência)
    por(os.path.join(VID, "stanford-selo.png"), [STANFORD], x=(1080 - BW) // 2 - 20, y=BY + BH - 150, loop=True)

    # legenda: a da casa (estilo "fina", palavra por palavra); na tela dividida desce junto com o rosto
    ws = M.palavras(PAL, dur)
    for nome, sel, y in (("leg-a", lambda a: not entre(a, div_jan), Y_LEG), ("leg-b", lambda a: entre(a, div_jan), Y_LEG_DIV)):
        pasta = os.path.join(WORK, nome); os.makedirs(pasta, exist_ok=True)
        por(M.legenda_mov([w for w in ws if sel(w[1])], dur, pasta, y, "fina"), [(0, dur)], ini=0)

    fc.append(f"[{ult}]format=yuv420p[v]")
    script = os.path.join(WORK, "filtro.txt")
    open(script, "w", encoding="utf-8").write(";".join(fc))
    saida = os.path.join(AQUI, "final.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex_script", script, "-map", "[v]", "-map", "0:a",
                    "-t", f"{dur:.3f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", saida], check=True)
    print(saida)


if __name__ == "__main__":
    main()
