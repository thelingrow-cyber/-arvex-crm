# Black Máquina Óptica (Cindy, nov/2026) — base de vídeo 1080x1920 a partir de TRATAMENTO.md
# (docs/lancamento-black-maquina-optica/video-maquina/). Ato 1: cinejornal P&B numa janela de película;
# virada em "ótica" para a loja dela em cor; Cindy (foto + trecho do B19); pilares; mosaico; fecho.
# uso: python preparar.py   → work/<nome>/public/input-video.mp4 (com a voz-final.wav como áudio)
import os, subprocess, json, shutil
from PIL import Image, ImageDraw, ImageFilter

NOME = "2026-11-cindy-black-maquina"
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
WORK = os.path.join(RAIZ, "work", NOME)
PUB = os.path.join(WORK, "public")
SEG = os.path.join(WORK, "seg")
ARQ = os.path.join(WORK, "arquivo")
SHOTS = os.path.abspath(os.path.join(RAIZ, "..", "..", "videos", "cindy-black-b2", "assets"))
B19 = os.path.join(WORK, "fontes", "B19.mp4")
FOTO = os.path.abspath(os.path.join(RAIZ, "..", "..", "docs", "lancamento-black-maquina-optica", "pagina", "cindy-black.jpg"))
VOZ = os.path.join(WORK, "voz-v2.wav")
for d in (PUB, SEG): os.makedirs(d, exist_ok=True)

def ff(args): subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())

W, H = 1080, 1920
WIN = (60, 600, 960, 720)  # janela de película: x, y, w, h

# ── fundos: preto com brilho vermelho (igual à página) + versão com a janela e as perfurações ──
def fundo(path, janela):
    im = Image.new("RGB", (W, H), (13, 13, 13))
    glow = Image.new("RGB", (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse((W * 0.5 - 760, -620, W * 0.5 + 760, 520), fill=(120, 30, 24))
    g.ellipse((W * 0.5 - 520, H - 260, W * 0.5 + 520, H + 380), fill=(60, 15, 12))
    glow = glow.filter(ImageFilter.GaussianBlur(170))
    im = Image.composite(glow, im, Image.new("L", (W, H), 150))
    if janela:
        d = ImageDraw.Draw(im); x, y, w, h = WIN
        d.rectangle((x - 46, y - 40, x + w + 46, y + h + 40), fill=(8, 8, 8))
        for cx in (x - 24, x + w + 24):
            for yy in range(y - 30, y + h + 30, 46):
                d.rounded_rectangle((cx - 11, yy, cx + 11, yy + 26), 5, fill=(36, 34, 32))
    im.save(path)
fundo(os.path.join(SEG, "bg.png"), False)
fundo(os.path.join(SEG, "bg-film.png"), True)

PB = "hue=s=0,eq=contrast=1.28:brightness=-0.02:eval=frame,eq=brightness='0.03*sin(n*1.9)+0.02*sin(n*5.3)':eval=frame,noise=alls=16:allf=t,vignette=PI/4.2"
QUENTE = "hqdn3d=1.2:1.2:4:4,eq=contrast=1.07:saturation=1.08:gamma=0.98,colorbalance=rs=0.03:gs=0.0:bs=-0.03:rm=0.02,curves=all='0/0.02 0.5/0.5 1/0.98',unsharp=5:5:0.4"
ENC = ["-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-g", "30", "-an"]

def arq(out, src, ss, d):
    x, y, w, h = WIN
    ff(["-loop", "1", "-t", f"{d}", "-i", os.path.join(SEG, "bg-film.png"), "-ss", f"{ss}", "-t", f"{d}", "-i", os.path.join(ARQ, src),
        "-filter_complex", f"[1:v]fps=30,scale={w}:{h},setsar=1,{PB}[a];[0:v]fps=30[b];[b][a]overlay={x}:{y}:shortest=1", *ENC, "-t", f"{d}", out])

def loja(out, shot, ss, d, zoom=1.0, topo=False):
    sw, sh = int(W * zoom) // 2 * 2, int(H * zoom) // 2 * 2
    cy = 0 if topo else (sh - H) // 2
    ff(["-ss", f"{ss}", "-t", f"{d}", "-i", os.path.join(SHOTS, shot), "-vf",
        f"fps=30,scale={sw}:{sh},crop={W}:{H}:{(sw - W) // 2}:{cy},setsar=1,{QUENTE}", *ENC, "-t", f"{d}", out])

def foto(out, d, z0, z1, fx=0.45, fy=0.30, escuro=0.0):
    # foto 1015x1280 → preenche 9:16; push de z0 a z1 (zoompan em 2x para não serrilhar)
    n = int(round(d * 30))
    esc = f",eq=brightness={-escuro}:saturation={1 - escuro}" if escuro else ""
    ff(["-loop", "1", "-i", FOTO, "-vf",
        f"scale=-2:{H * 2},crop={W * 2}:{H * 2}:(iw-{W * 2})*{fx}:0,"
        f"zoompan=z='{z0}+({z1}-{z0})*on/{max(n - 1, 1)}':x='(iw-iw/zoom)*{fx}':y='(ih-ih/zoom)*{fy}':d={n}:s={W}x{H}:fps=30,"
        f"setsar=1,{QUENTE}{esc}", "-frames:v", f"{n}", *ENC, out])

def cindy(out, ss, d):
    # trecho do B19 sem texto queimado (faixa y 250–1240) numa janela sobre o fundo
    ff(["-loop", "1", "-t", f"{d}", "-i", os.path.join(SEG, "bg.png"), "-ss", f"{ss}", "-t", f"{d}", "-i", B19,
        "-filter_complex", f"[1:v]fps=30,crop=1080:840:0:330,setsar=1,{QUENTE}[a];[0:v]fps=30[b];[b][a]overlay=0:540:shortest=1", *ENC, "-t", f"{d}", out])

def mosaico(out, d, fontes):
    ins, fc = [], ""
    for i, (shot, ss) in enumerate(fontes):
        src = B19 if shot == "B19" else os.path.join(SHOTS, shot)
        ins += ["-ss", f"{ss}", "-t", f"{d}", "-i", src]
        crop = "crop=1080:840:0:330," if shot == "B19" else ""
        fc += f"[{i}:v]fps=30,{crop}scale=540:960:force_original_aspect_ratio=increase,crop=540:960,setsar=1,{QUENTE}[v{i}];"
    fc += "[v0][v1]hstack[t];[v2][v3]hstack[u];[t][u]vstack,scale=1080:1920[o]"
    ff([*ins, "-filter_complex", fc, "-map", "[o]", *ENC, "-t", f"{d}", out])

def fundo_seg(out, d):
    ff(["-loop", "1", "-t", f"{d}", "-i", os.path.join(SEG, "bg.png"), "-vf", "fps=30,format=yuv420p", *ENC, "-t", f"{d}", out])

SKY, B29 = "200465_Making_A_Skyscraper.mp4", "Birthoft1945.mp4"
D_VOZ = dur(VOZ)
# (início, fim, função, args) — cortes ancorados na fala (voz-final.wav)
# v2 (17/11): sem a foto da Cindy (o Vitor achou que aparecia "do nada"); motion nos trechos de fundo;
# gancho "DONO DE ÓTICA" em 0,9 s antes da fala; fim "clique no link e entre no grupo" mais curto (voz-v2.wav).
O = 0.9  # deslocamento da fala
PLANO = [
    (0.00, O, fundo_seg, ()),                      # GANCHO: DONO DE ÓTICA (motion)
    (O + 0.00, O + 1.00, arq, (SKY, 600.0)),       # império: guindaste e prédio subindo
    (O + 1.00, O + 1.95, arq, (SKY, 432.0)),       # estrutura de aço
    (O + 1.95, O + 3.10, arq, (SKY, 132.0)),       # máquina
    (O + 3.10, O + 4.05, arq, (SKY, 578.0)),       # rebitadores (impacto "máquinas")
    (O + 4.05, O + 5.20, arq, (B29, 862.0)),       # guerra: bombardeiro no céu
    (O + 5.20, O + 6.20, arq, (B29, 1022.0)),      # avião de frente
    (O + 6.20, O + 6.85, arq, (B29, 582.0)),       # aviões enfileirados (impacto)
    (O + 6.85, O + 7.45, arq, (B29, 402.0)),       # indústria: hangar
    (O + 7.45, O + 8.00, arq, (B29, 442.0)),
    (O + 8.00, O + 8.55, arq, (B29, 482.0)),       # motores em fila (impacto)
    (O + 8.55, O + 9.15, arq, (B29, 602.0)),
    (O + 9.15, O + 10.80, arq, (B29, 642.0)),      # operárias: "e por que, para ter uma..."
    (O + 10.80, O + 11.90, loja, ("shot-00.mp4", 0.2)),             # VIRADA: a loja em cor
    (O + 11.90, O + 13.00, loja, ("shot-11.mp4", 0.3, 1.45, True)), # teto iluminado
    (O + 13.00, O + 15.10, fundo_seg, ()),         # "também?" + MÁQUINA ÓPTICA (motion)
    (O + 15.10, O + 16.90, cindy, (26.5,)),        # a Cindy na mesa
    (O + 16.90, O + 17.35, arq, (SKY, 120.0)),     # engrenagem (match)
    (O + 17.35, O + 18.10, loja, ("shot-06.mp4", 0.5, 1.3, True)),  # posicionamento
    (O + 18.10, O + 18.70, loja, ("shot-08.mp4", 0.6)),             # venda
    (O + 18.70, O + 19.80, loja, ("shot-05.mp4", 0.4)),             # recompra
    (O + 19.80, O + 21.30, loja, ("shot-04.mp4", 1.0)),             # IA
    (O + 21.30, O + 23.70, mosaico, ([("shot-01.mp4", 0.3), ("shot-03.mp4", 0.5), ("shot-10.mp4", 0.3), ("B19", 27.0)],)),
    (O + 23.70, O + 26.10, fundo_seg, ()),         # imbatível / 2026 → 2027 (motion)
    (O + 26.10, O + 28.40, loja, ("shot-01.mp4", 0.5)),             # proposta inédita
    (O + 28.40, O + 29.90, cindy, (29.4,)),
    (O + 29.90, O + 32.70, fundo_seg, ()),         # 25/11 + lockup (motion)
    (O + 32.70, D_VOZ, fundo_seg, ()),             # prepare-se… + CTA (motion)
]

lista = []
for i, (a, b, fn, args) in enumerate(PLANO):
    out = os.path.join(SEG, f"s{i:02d}.mp4"); d = round(b - a, 3)
    if fn is arq: arq(out, args[0], args[1], d)
    elif fn is loja: loja(out, args[0], args[1], d, *args[2:])
    elif fn is foto: foto(out, d, *args)
    elif fn is cindy: cindy(out, args[0], d)
    elif fn is mosaico: mosaico(out, d, args[0])
    else: fundo_seg(out, d)
    lista.append(out); print(f"s{i:02d} {a:5.2f}-{b:5.2f} ok")

with open(os.path.join(SEG, "lista.txt"), "w", encoding="utf-8") as f:
    f.write("".join(f"file '{p.replace(os.sep, '/')}'\n" for p in lista))
ff(["-f", "concat", "-safe", "0", "-i", os.path.join(SEG, "lista.txt"), "-i", VOZ, "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-g", "30", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
    "-t", f"{D_VOZ}", os.path.join(PUB, "input-video.mp4")])
json.dump({"duracao": round(D_VOZ, 3), "cortes": [p[0] for p in PLANO[1:]]}, open(os.path.join(WORK, "meta.json"), "w"))
# fontes e gsap para a composição
os.makedirs(os.path.join(PUB, "fonts"), exist_ok=True); os.makedirs(os.path.join(PUB, "vendor"), exist_ok=True)
for fnt in ("BebasNeue-Regular.ttf", "Montserrat.ttf"):
    shutil.copy(os.path.join(RAIZ, "assets", "fontes", fnt), os.path.join(PUB, "fonts", fnt))
shutil.copy(os.path.join(RAIZ, "assets", "vendor", "gsap.min.js"), os.path.join(PUB, "vendor", "gsap.min.js"))
print("input-video.mp4 pronto:", round(D_VOZ, 2), "s")
