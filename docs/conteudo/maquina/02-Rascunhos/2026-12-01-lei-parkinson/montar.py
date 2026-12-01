"""Lei de Parkinson — molde Anton (ref @itsantonrbk DgSyPLdhZpX): imagem 4:3 pequena centralizada no topo trocando
por ideia (pinturas/fotos antigas) + legenda curta (2–5 palavras) logo embaixo; rosto livre; corte seco nos silêncios;
música do take da ligação (02-Rascunhos/2026-11-07-ambicao-brincadeira/musica-ligacao.flac) baixinha de fundo.
uso: python montar.py            -> final.mp4 (+ final-previa.mp4 leve e folha.jpg)
"""
import json, os, re, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 5))
BRUTO = os.path.join(AQUI, "bruto", "7D9AA188-8525-4512-B2B8-4F8EB3A75D2E.mp4")
TRANSC = os.path.join(ARVEX, "tools", "video-recut", "work", "2026-12-01-lei-parkinson", "limpeza", "transcricao.json")
MUSICA = os.path.join(AQUI, "..", "2026-11-07-ambicao-brincadeira", "musica-ligacao.flac")
FONTE = os.path.join(ARVEX, "tools", "video-recut", "assets", "fontes", "TikTokSans.ttf")
CAND = os.path.join(AQUI, "cand")
SAIDA = os.path.join(AQUI, "final.mp4")
W, H = 1080, 1920
IMG_W, IMG_H, IMG_Y = 480, 360, 100          # medido na ref: 483x362 (4:3); aqui sobe pq o boné começa em ~585
TXT_Y, TXT_TAM, TXT_PESO, TXT_MAX = IMG_Y + IMG_H + 16, 42, 500, 24
VOZ_LUFS, MUS_LUFS = -15, -33               # mesmo nível da "ambição" (aprovado)

# trechos que ficam do bruto (silêncio > 0,3 s sai; respiro antes de "E", "Quando", "o trabalho", "então", "talvez")
KEEP = [(0.30, 3.84), (4.10, 6.42), (6.48, 7.58), (7.80, 11.65), (11.85, 21.77), (21.95, 27.12),
        (27.55, 30.91), (31.82, 36.27), (36.50, 38.70)]

# (início no BRUTO, imagem, recorte x0,y0,x1,y1 em fração ou None)
IMAGENS = [
    (0.0, "vazio-2", None),            # te dá uma semana… (Hammershøi, sala parada)
    (4.10, "relogio-0", (0.15, 0.0, 0.85, 0.75)),   # um dia… pronta em um dia (homenagem a Harold Lloyd)
    (9.70, "parkinson-3", None),       # isso tem nome, lei de Parkinson (C. Northcote Parkinson)
    (13.00, "ampulheta-3", None),      # o trabalho cresce até ocupar todo o tempo
    (17.10, "pensador-2", (0.15, 0.0, 0.95, 0.8)),  # prazo longo, pensa demais
    (19.30, "enfeita-0", (0.0, 0.2, 1.0, 0.7)),     # enfeita demais
    (20.35, "depois-3", None),         # revisa o que nem precisa e deixa para depois (Van Gogh, a sesta)
    (23.40, "escultor-0", (0.0, 0.0, 1.0, 0.45)),   # prazo aperta, corta o que não importa (Michelangelo, inacabado)
    (27.55, "vazio-1", None),          # o trabalho era o mesmo, mudou o espaço
    (31.82, "sisifo-1", (0.0, 0.0, 1.0, 0.55)),     # coisa travada há meses (Stuck, Sísifo)
    (36.50, "ampulheta-0", (0.0, 0.25, 1.0, 0.85)), # tempo demais pra ocupar
]
# correções de texto da transcrição (palavra original -> legenda)
CORRIGE = {"o[27.64]": "O", "mesmo[28.56]": "mesmo.", "o[28.34]": "O", "ele[30.70]": "ele.",
           "então[31.96]": "Então,", "ocupar[38.16]": "ocupar."}


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def remap(t):
    """tempo do bruto -> tempo no vídeo cortado (None se cair num corte)."""
    acc = 0.0
    for a, b in KEEP:
        if t < a:
            return acc
        if t <= b:
            return acc + t - a
        acc += b - a
    return acc


def palavras():
    d = json.load(open(TRANSC, encoding="utf-8"))
    ws = d.get("words") or [w for s in d["segments"] for w in s.get("words", [])]
    out = []
    for w in ws:
        txt = w["word"].strip()
        txt = CORRIGE.get(f"{txt}[{w['start']:.2f}]", txt)
        out.append((w["start"], txt))
    return out


def blocos(ws):
    """legenda em pedaços curtos como a ref: cada frase (até a pontuação) é dividida em partes EQUILIBRADAS de até
    TXT_MAX caracteres (nada de palavra solta pendurada no fim)."""
    frases, atual = [], []
    for w in ws:
        atual.append(w)
        if re.search(r"[.,!?]$", w[1]):
            frases.append(atual); atual = []
    if atual:
        frases.append(atual)
    res = []
    for fr in frases:
        n = -(-len(" ".join(p for _, p in fr)) // TXT_MAX)
        alvo = len(" ".join(p for _, p in fr)) / n
        parte, tam = [], 0
        for i, (t, p) in enumerate(fr):
            parte.append((t, p)); tam += len(p) + 1
            resta = len(fr) - i - 1
            if n > 1 and tam >= alvo and resta >= 2:
                res.append((parte[0][0], " ".join(x for _, x in parte))); parte, tam = [], 0; n -= 1
                alvo = len(" ".join(x for _, x in fr[i + 1:])) / n if n else alvo
        if parte:
            res.append((parte[0][0], " ".join(x for _, x in parte)))
    for i in range(1, len(res)):                                 # o Whisper às vezes devolve início fora de ordem
        if res[i][0] <= res[i - 1][0]:
            res[i] = (res[i - 1][0] + 0.25, res[i][1])
    return res


def imagem(nome, rec):
    im = Image.open(os.path.join(CAND, nome + ".jpg")).convert("RGB")
    if rec:
        a, b, c, e = rec
        im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(e * im.height)))
    esc = max(IMG_W / im.width, IMG_H / im.height)              # preenche o 4:3 (como a ref), corta a sobra
    im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
    x, y = (im.width - IMG_W) // 2, (im.height - IMG_H) // 2
    return im.crop((x, y, x + IMG_W, y + IMG_H))


def quadro(img, frase, destino):
    tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    tela.paste(img, ((W - IMG_W) // 2, IMG_Y))
    if frase:
        fonte = ImageFont.truetype(FONTE, TXT_TAM)
        fonte.set_variation_by_axes([36, 100, TXT_PESO, 0])
        d = ImageDraw.Draw(tela)
        x = (W - d.textlength(frase, font=fonte)) / 2
        sombra = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sombra).text((x, TXT_Y + 3), frase, font=fonte, fill=(0, 0, 0, 200))
        tela = Image.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(3)), tela)
        ImageDraw.Draw(tela).text((x, TXT_Y), frase, font=fonte, fill="white")
    tela.save(destino)


def main():
    q = os.path.join(AQUI, "quadros"); os.makedirs(q, exist_ok=True)
    total = sum(b - a for a, b in KEEP)
    # eventos = cada troca de legenda ou de imagem (tempos já no vídeo cortado)
    leg = [(remap(t), f) for t, f in blocos(palavras())]
    imgs = [(remap(t), n, r) for t, n, r in IMAGENS]
    marcas = sorted({0.0, *[t for t, _ in leg], *[t for t, _, _ in imgs]})
    cache, lista = {}, []
    for i, t in enumerate(marcas):
        _, n, r = [x for x in imgs if x[0] <= t + 1e-6][-1]
        frase = [f for tt, f in leg if tt <= t + 1e-6]
        frase = frase[-1] if frase else ""
        p = os.path.join(q, f"{i:03d}.png").replace("\\", "/")
        if n not in cache:
            cache[n] = imagem(n, r)
        quadro(cache[n], frase, p)
        fim = marcas[i + 1] if i + 1 < len(marcas) else total
        lista.append(f"file '{p}'\nduration {fim - t:.3f}")
    lista.append(f"file '{p}'")
    lst = os.path.join(q, "lista.txt")
    open(lst, "w", encoding="utf-8").write("\n".join(lista))

    sel = "+".join(f"between(t,{a},{b})" for a, b in KEEP)
    fc = (f"[0:v]select='{sel}',setpts=N/FRAME_RATE/TB,scale=1080:1920,setsar=1[b];"
          f"[0:a]aselect='{sel}',asetpts=N/SR/TB,loudnorm=I={VOZ_LUFS}:TP=-1.5:LRA=11,aresample=48000[voz];"
          f"[2:a]atrim=0:{total:.3f},loudnorm=I={MUS_LUFS}:TP=-9:LRA=11,aresample=48000,"
          f"afade=t=out:st={total - 1.2:.3f}:d=1.2[mus];"
          f"[voz][mus]amix=inputs=2:duration=first:normalize=0[a];"
          f"[1:v]fps=30,format=rgba[o];[b][o]overlay=0:0:shortest=1:format=auto,format=yuv420p[v]")
    ff("-i", BRUTO, "-f", "concat", "-safe", "0", "-i", lst, "-stream_loop", "-1", "-i", MUSICA,
       "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-t", f"{total:.3f}",
       "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-threads", "2",
       "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA)
    ff("-i", SAIDA, "-vf", "scale=540:960", "-c:v", "libx264", "-crf", "28", "-c:a", "aac", "-b:a", "96k",
       os.path.join(AQUI, "final-previa.mp4"))
    ff("-i", SAIDA, "-vf", "fps=1/2.5,scale=270:-1,tile=5x3", "-frames:v", "1", os.path.join(AQUI, "folha.jpg"))
    print("ok ->", SAIDA, f"{total:.1f}s")
    for t, f in leg:
        print(f"{t:6.2f}  {f}")


if __name__ == "__main__":
    main()
