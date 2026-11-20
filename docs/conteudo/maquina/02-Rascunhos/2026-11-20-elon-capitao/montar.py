"""Elon/destroços + Capitão dublado — molde Kam (ver 2026-11-19-discussao-burros/montar.py):
imagem pequena no topo trocando por ideia, frase em minúsculas TikTok Sans embaixo, rosto livre.
Cena do Capitão (Civil War, "I could do this all day") no lugar da imagem, com a boca dele
sincronizada na fala do Vitor ("eu posso fazer isso o dia inteiro"); som do filme mudo.
uso: python montar.py
"""
import os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 5))
VIDEO = os.path.join(AQUI, "bruto", "limpo.mp4")
CAP = os.path.join(AQUI, "cap", "169DO7fISxU.mp4")
FONTE = os.path.join(ARVEX, "tools", "video-recut", "assets", "fontes", "TikTokSans.ttf")
SAIDA = os.path.join(AQUI, "final.mp4")
W, H = 1080, 1920
IMG_TOPO, IMG_ALT, IMG_LARG = 120, 390, 600
TXT_Y, TXT_TAM, TXT_LARG, TXT_PASSO, TXT_PESO = IMG_TOPO + IMG_ALT + 18, 56, 720, 54, 500

# Capitão: aparece em "o capitão américa"; a fala dele (2,75–3,75 s no clipe) cai em 30,02–31,42 s
CAP_INI, CAP_FALA, CAP_FIM = 28.14, 29.82, 31.26  # tempos do bruto2 (reenviado sem o salto de volume)
SRC_FALA_INI, SRC_FALA_FIM = 2.75, 3.75
CAP_CROP = "crop=760:544:210:88"  # tira as tarjas pretas e a legenda do filme, fecha no rosto

# (início s, imagem ou None = Capitão, frase)
FALAS = [
    (0.0, "destrocos", "não existe esse lance de fim da linha"),
    (1.68, "destrocos", "pra quem tá construindo algo que realmente quer"),
    (3.98, "destrocos", "essa imagem aqui não é de um cara triste"),
    (5.42, "destrocos", "olhando pro destroço não"),
    (7.04, "destrocos", "é de um cara coletando informação"),
    (8.8, "destrocos", "logo depois de ver o foguete dele explodir"),
    (10.94, "foguete", "no quarto lançamento deu certo"),
    (12.36, "foguete", "e hoje eles pegam o foguete no ar"),
    (13.98, "foguete", "com o braço mecânico"),
    (14.88, "juntas", "e eu não tô aqui pra fazer mais um vídeo motivacional não"),
    (18.02, "juntas", "eu não acredito que o cara seja feito de outro material"),
    (20.16, "juntas", "também não acredito que o mundo foi construído"),
    (21.74, "juntas", "por gente tão mais inteligente assim"),
    (23.38, "destrocos", "todo mundo é capaz de errar o cálculo"),
    (24.7, "destrocos", "como ele errou aqui"),
    (25.6, "destrocos", "de levantar e de reconstruir"),
    (26.86, "destrocos", "quantas vezes foi necessário"),
    (CAP_INI, None, "o capitão américa vive repetindo nos filmes"),
    (CAP_FALA, None, "eu posso fazer isso o dia inteiro"),
    (CAP_FIM, "juntas", "e é verdade"),
    (31.86, "juntas", "então você tem o total direito"),
    (32.98, "destrocos", "de ficar triste com o foguete que caiu aí"),
    (34.76, "destrocos", "um minuto vai"),
    (36.0, "destrocos", "depois vai pegar cada destroço"),
    (37.3, "destrocos", "e perguntar o que ele tá tentando te dizer"),
]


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
    if img:
        im = Image.open(os.path.join(AQUI, "img", img + ".jpg")).convert("RGB")
        esc = min(IMG_LARG / im.width, IMG_ALT / im.height)
        im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
        tela.paste(im, ((W - im.width) // 2, IMG_TOPO + (IMG_ALT - im.height) // 2))
    fonte = ImageFont.truetype(FONTE, TXT_TAM)
    fonte.set_variation_by_axes([36, 100, TXT_PESO, 0])
    d = ImageDraw.Draw(tela)
    linhas = quebra(frase, fonte, d)
    sombra = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sombra)
    y = TXT_Y
    for ln in linhas:
        ds.text(((W - d.textlength(ln, font=fonte)) / 2, y + 3), ln, font=fonte, fill=(0, 0, 0, 170))
        y += TXT_PASSO
    tela = Image.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(3)), tela)
    d = ImageDraw.Draw(tela)
    y = TXT_Y
    for ln in linhas:
        d.text(((W - d.textlength(ln, font=fonte)) / 2, y), ln, font=fonte, fill="white")
        y += TXT_PASSO
    tela.save(destino)


VIRADA = None  # bruto1: até 4,65 s o mic gravou ~4 dB mais baixo e abafado; o bruto2 veio parelho


def audio():
    """Ganho fixo só no trecho inicial (sem nivelador dinâmico: ele 'bombeava' o volume nos 5 s iniciais)
    e um ganho único no vídeo todo até -14 LUFS, com limitador só para picos."""
    corr = "anull" if VIRADA is None else (f"asplit[a][b];[a]atrim=0:{VIRADA},asetpts=PTS-STARTPTS,volume=4dB,"
            f"equalizer=f=1800:t=q:w=0.8:g=3[a1];[b]atrim={VIRADA},asetpts=PTS-STARTPTS[b1];"
            "[a1][b1]acrossfade=d=0.03:c1=tri:c2=tri")
    import json, re
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", VIDEO, "-filter_complex",
                        corr + ",loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    medido = float(json.loads(re.search(r"\{[^{}]*\}", r.stderr[r.stderr.rfind("{") - 1:]).group(0))["input_i"])
    return corr + f",volume={-14 - medido:.2f}dB,alimiter=limit=0.89:level=0"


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

    # clipe do Capitão: trecho antes da fala em 1x, a fala esticada até caber na do Vitor
    antes = CAP_FALA - CAP_INI
    src_ini = SRC_FALA_INI - antes
    fator = (CAP_FIM - CAP_FALA) / (SRC_FALA_FIM - SRC_FALA_INI)
    alt = IMG_ALT
    larg = round(760 / 544 * alt / 2) * 2
    cap = (f"[2:v]trim={src_ini}:{SRC_FALA_INI},setpts=PTS-STARTPTS[ca];"
           f"[2:v]trim={SRC_FALA_INI}:{SRC_FALA_FIM},setpts=(PTS-STARTPTS)*{fator:.4f}[cb];"
           f"[ca][cb]concat=n=2:v=1:a=0,{CAP_CROP},scale={larg}:{alt},fps=30,setpts=PTS+{CAP_INI}/TB[cap];")
    filtro = (cap + "[1:v]fps=30,format=rgba[o];[0:v]scale=1080:1920,setsar=1[b];"
              "[b][o]overlay=0:0:shortest=1:format=auto[bo];"
              f"[bo][cap]overlay=(W-w)/2:{IMG_TOPO}:eof_action=pass:enable='between(t,{CAP_INI},{CAP_FIM})',"
              "format=yuv420p[v]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-f", "concat", "-safe", "0", "-i", lst,
                    "-i", CAP, "-filter_complex", filtro,
                    "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                    "-af", audio(), "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA], check=True)
    print("ok ->", SAIDA)


if __name__ == "__main__":
    main()
