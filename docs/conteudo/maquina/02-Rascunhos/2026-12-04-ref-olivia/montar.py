"""Grande demais — molde Olivia (ref @olivianiemann Df75plhxE5S): na 1ª frase, cartão estilo Notas (data cinza +
frase em negrito, fundo branco) sobre o peito; depois legenda de UMA palavra em serifada fina branca (Instrument
Serif) na mesma altura. Sem trilha, sem imagem. Corte seco nos silêncios (limpar.cjs), mas o gancho do início FICA.
uso: python montar.py            -> final.mp4 (+ final-previa.mp4 e folha.jpg)
"""
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 5))
BRUTO = os.path.join(AQUI, "bruto", "B32FFF6E-B4B4-48F3-8E7D-542EFF2DEB16.mp4")
LIMPA = os.path.join(ARVEX, "tools", "video-recut", "work", "2026-12-04-ref-olivia", "limpeza")
FONTES = os.path.join(ARVEX, "tools", "video-recut", "assets", "fontes")
SAIDA = os.path.join(AQUI, "final.mp4")
W, H = 1080, 1920
VOZ_LUFS = -15

# --- medidas tiradas da ref (720x1280 -> x1,5) ---
CARD_X, CARD_Y, CARD_W = 163, 1382, 754          # cartão: 109-611 x 921 na ref
LEG_Y, LEG_TAM = 1492, 86                         # palavra centrada em ~78% da altura

DATA = "4 de dezembro de 2026 às 10:12"
FRASE_CARD = "Se você não está fazendo, você transformou isso em algo grande demais"
FIM_CARD = 3.15                                   # fim da 1ª frase no bruto ("demais." termina em 3,04)

# o limpar.cjs marcou o gancho como repetição; regra do Hokusai: gancho de abertura FICA
KEEP = [(0.0, FIM_CARD)] + [tuple(k) for k in json.load(open(os.path.join(LIMPA, "cortes.json"), encoding="utf-8"))["keep"]]
CORRIGE = {"eu[27.32]": "Eu"}


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def remap(t):
    acc = 0.0
    for a, b in KEEP:
        if t < a:
            return acc
        if t <= b:
            return acc + t - a
        acc += b - a
    return acc


def palavras():
    d = json.load(open(os.path.join(LIMPA, "transcricao.json"), encoding="utf-8"))
    ws = d.get("words") or [w for s in d["segments"] for w in s.get("words", [])]
    out = []
    for w in ws:
        if w["start"] < FIM_CARD:                 # 1ª frase está no cartão
            continue
        txt = w["word"].strip()
        out.append((remap(w["start"]), CORRIGE.get(f"{txt}[{w['start']:.2f}]", txt)))
    for i in range(1, len(out)):                  # Whisper às vezes devolve início fora de ordem
        if out[i][0] <= out[i - 1][0]:
            out[i] = (out[i - 1][0] + 0.08, out[i][1])
    return out


def cartao(destino):
    tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    f_data = ImageFont.truetype(os.path.join(FONTES, "Inter-400.ttf"), 27)
    f_txt = ImageFont.truetype(os.path.join(FONTES, "Inter-700.ttf"), 46)
    pad = 38
    # quebra a frase em linhas que cabem no cartão
    d0 = ImageDraw.Draw(tela)
    linhas, atual = [], ""
    for p in FRASE_CARD.split():
        t = (atual + " " + p).strip()
        if d0.textlength(t, font=f_txt) > CARD_W - 2 * pad and atual:
            linhas.append(atual); atual = p
        else:
            atual = t
    linhas.append(atual)
    alt = 26 + 34 + 20 + len(linhas) * 58 + 30
    card = Image.new("RGBA", (CARD_W, alt), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, CARD_W - 1, alt - 1), radius=6, fill=(255, 255, 255, 255))
    d.text(((CARD_W - d.textlength(DATA, font=f_data)) / 2, 26), DATA, font=f_data, fill=(142, 142, 147))
    for i, l in enumerate(linhas):
        d.text((pad, 26 + 34 + 20 + i * 58), l, font=f_txt, fill=(28, 28, 30))
    tela.paste(card, (CARD_X, CARD_Y), card)
    tela.save(destino)


def legenda(palavra, destino):
    tela = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    f = ImageFont.truetype(os.path.join(FONTES, "InstrumentSerif-Regular.ttf"), LEG_TAM)
    d = ImageDraw.Draw(tela)
    x = (W - d.textlength(palavra, font=f)) / 2
    sombra = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).text((x, LEG_Y + 2), palavra, font=f, fill=(0, 0, 0, 150), anchor="ls")
    tela = Image.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(4)), tela)
    ImageDraw.Draw(tela).text((x, LEG_Y), palavra, font=f, fill="white", anchor="ls")
    tela.save(destino)


def main():
    q = os.path.join(AQUI, "quadros"); os.makedirs(q, exist_ok=True)
    total = sum(b - a for a, b in KEEP)
    lista = []
    p = os.path.join(q, "000.png").replace("\\", "/")
    cartao(p)
    lista.append(f"file '{p}'\nduration {FIM_CARD:.3f}")
    ws = palavras()
    for i, (t, w) in enumerate(ws):
        p = os.path.join(q, f"{i + 1:03d}.png").replace("\\", "/")
        legenda(w, p)
        fim = ws[i + 1][0] if i + 1 < len(ws) else total
        if i == 0 and t > FIM_CARD:               # buraco entre cartão e 1ª palavra
            lista[-1] = f"file '{os.path.join(q, '000.png').replace(chr(92), '/')}'\nduration {t:.3f}"
        lista.append(f"file '{p}'\nduration {fim - t:.3f}")
    lista.append(f"file '{p}'")
    lst = os.path.join(q, "lista.txt")
    open(lst, "w", encoding="utf-8").write("\n".join(lista))

    sel = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in KEEP)
    fc = (f"[0:v]select='{sel}',setpts=N/FRAME_RATE/TB,scale=1080:1920,setsar=1[b];"
          f"[0:a]aselect='{sel}',asetpts=N/SR/TB,loudnorm=I={VOZ_LUFS}:TP=-1.5:LRA=11,aresample=48000[a];"
          f"[1:v]fps=30,format=rgba[o];[b][o]overlay=0:0:shortest=1:format=auto,format=yuv420p[v]")
    ff("-i", BRUTO, "-f", "concat", "-safe", "0", "-i", lst, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
       "-t", f"{total:.3f}", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-threads", "2",
       "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA)
    ff("-i", SAIDA, "-vf", "scale=540:960", "-c:v", "libx264", "-crf", "28", "-c:a", "aac", "-b:a", "96k",
       os.path.join(AQUI, "final-previa.mp4"))
    ff("-i", SAIDA, "-vf", "fps=1/3,scale=270:-1,tile=5x3", "-frames:v", "1", os.path.join(AQUI, "folha.jpg"))
    print("ok ->", SAIDA, f"{total:.1f}s", len(ws), "palavras")


if __name__ == "__main__":
    main()
