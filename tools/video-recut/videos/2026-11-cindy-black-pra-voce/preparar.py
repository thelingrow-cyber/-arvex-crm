# Black Máquina Óptica — criativo 3 ("essa Black Friday é pra você"), 18/11/2026.
# Pedido do Vitor: só takes reais, legenda mais profissional, imagem com mais qualidade.
# Qualidade: cada take sai na resolução NATIVA (1080x1920, sem zoompan/upscale no ffmpeg); o push de câmera é feito
# no render (GSAP, subpixel) a partir de meta.json → "moves". Grade leve + nitidez + grão fino contra a compressão.
# uso: python preparar.py → work/<nome>/public/input-video.mp4 + meta.json
import os, subprocess, json, shutil

NOME = "2026-11-cindy-black-pra-voce"
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
WORK = os.path.join(RAIZ, "work", NOME)
PUB, SEG = os.path.join(WORK, "public"), os.path.join(WORK, "seg")
SHOTS = os.path.abspath(os.path.join(RAIZ, "..", "..", "videos", "cindy-black-b2", "assets"))
B19 = os.path.join(RAIZ, "work", "2026-11-cindy-black-maquina", "fontes", "B19.mp4")
VOZ = os.path.join(WORK, "voz.wav")
for d in (PUB, SEG): os.makedirs(d, exist_ok=True)

def ff(args): subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
W, H = 1080, 1920
# grade: denoise leve (temporal), contraste/saturação contidos, quente, pretos levantados de leve, nitidez fina, grão
GRADE = ("hqdn3d=0.8:0.8:3:3,eq=contrast=1.06:saturation=1.06:gamma=0.99,colorbalance=rs=0.025:bs=-0.025:rm=0.015,"
         "curves=all='0/0.025 0.5/0.5 1/0.975',unsharp=5:5:0.55:5:5:0,noise=c0s=4:c0f=t")
ENC = ["-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-g", "30", "-an"]

def take(out, shot, ss, d):
    src = os.path.join(SHOTS, shot)
    livre = dur(src) - ss - 0.05
    if livre < d - 0.02: raise SystemExit(f"{shot} curto: {livre:.2f}s < {d:.2f}s")
    ff(["-ss", f"{ss}", "-i", src, "-t", f"{d}", "-vf", f"fps=30,scale={W}:{H}:flags=lanczos,setsar=1,{GRADE}", *ENC, out])

def cindy(out, ss, d):
    """a Cindy falando (B19, faixa y 330–1170 sem texto) sobre o próprio take desfocado e escurecido"""
    ff(["-ss", f"{ss}", "-t", f"{d}", "-i", B19, "-filter_complex",
        f"[0:v]fps=30,split[a][b];[a]crop=1080:840:0:330,scale=-2:1920,crop=1080:1920,boxblur=60:4,eq=brightness=-0.42:saturation=0.6,vignette=PI/3.2[bg];"
        f"[b]crop=1080:840:0:330,setsar=1,{GRADE},format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(min(Y,H-1-Y)/110,0,1)'[fg];"
        f"[bg][fg]overlay=0:540:format=auto,format=yuv420p,setsar=1",
        *ENC, "-t", f"{d}", out])

def fundo(out, shot, ss, d):
    """fundo dos blocos de motion: take da loja muito desfocado e escuro"""
    ff(["-stream_loop", "-1", "-ss", f"{ss}", "-i", os.path.join(SHOTS, shot), "-t", f"{d}", "-vf",
        f"fps=30,scale={W}:{H},boxblur=34:3,eq=brightness=-0.32:saturation=0.5,noise=c0s=5:c0f=t,setsar=1", *ENC, out])

D_VOZ = dur(VOZ)
WORDS = json.load(open(os.path.join(WORK, "transcricao.json"), encoding="utf-8"))["words"]
def norm(w): return w.lower().replace("...", "").strip(".,:…")
def at(p, n=1):
    k = 0
    for x in WORDS:
        if norm(x["word"]) == p:
            k += 1
            if k == n: return x["start"]
    raise SystemExit(f"palavra não achada: {p} #{n}")
c = lambda t: round(t - 0.08, 2)

EV1, EV1_FIM, EV2 = c(at("na")), c(at("eu", 2)), c(at("é", 3))
# (início, função, args, zoom de → para)  — zoom aplicado no render
PLANO = [
    (0,                    cindy, (26.5,),                 1.00, 1.04),  # "Dono de ótica, todo ano"
    (c(at("é")),           take, ("shot-00.mp4", 0.3),     1.00, 1.07),  # "é a mesma coisa…"
    (c(at("chega")),       take, ("shot-09.mp4", 0.1),     1.06, 1.00),  # "chega a Black Friday e você passa o mês inteiro"
    (c(at("fazendo")),     take, ("shot-02.mp4", 0.4),     1.00, 1.06),  # "fazendo promoção pro seu cliente"
    (c(at("montando")),    take, ("shot-07.mp4", 0.6),     1.05, 1.00),  # "montando vitrine"
    (c(at("baixando")),    take, ("shot-08.mp4", 0.6),     1.00, 1.05),  # "baixando preço"
    (c(at("segurando")),   take, ("shot-01.mp4", 0.4),     1.00, 1.06),  # "segurando a margem no braço"
    (c(at("e", 2)),        take, ("shot-06.mp4", 0.4),     1.00, 1.08),  # "e quando janeiro chega… exatamente igual."
    (c(at("esse")),        take, ("shot-04.mp4", 0.5),     1.07, 1.00),  # "Esse ano eu quero inverter isso, porque essa"
    (c(at("black", 2)),    cindy, (28.9,),                 1.00, 1.05),  # "Black Friday é pra você."
    (EV1,                  fundo, ("shot-03.mp4", 0.0),    1.00, 1.00),  # MOTION: quarta · 25/11 · 20h
    (EV1_FIM,              take, ("shot-05-sdr.mp4", 0.3), 1.00, 1.06),  # "eu vou liberar a máquina completa"
    (c(at("pra", 2)),      take, ("shot-11.mp4", 0.2),     1.00, 1.07),  # "pra sua ótica entrar em 2027 imbatível"
    (c(at("posicionamento")), take, ("shot-00.mp4", 0.0),  1.08, 1.02),  # posicionamento
    (c(at("venda")),       take, ("shot-10.mp4", 0.6),     1.00, 1.05),  # venda, recompra…
    (c(at("e", 3)),        take, ("shot-03.mp4", 0.3),     1.00, 1.05),  # "e você fora do balcão."
    (c(at("tudo")),        take, ("shot-06.mp4", 1.5),     1.06, 1.00),  # "Tudo o que uma ótica precisa pra vender o ano inteiro"
    (c(at("e", 4)),        take, ("shot-07.mp4", 2.5),     1.00, 1.05),  # "e não só em novembro."
    (EV2,                  fundo, ("shot-06.mp4", 0.0),    1.00, 1.00),  # MOTION: lockup + CTA
]
K = [p[0] for p in PLANO] + [round(D_VOZ, 3)]
assert all(K[i] < K[i + 1] for i in range(len(K) - 1)), K

lista, moves = [], []
for i, (a, fn, args, z0, z1) in enumerate(PLANO):
    b = K[i + 1]; d = round(b - a, 3); out = os.path.join(SEG, f"s{i:02d}.mp4")
    if fn is take: take(out, args[0], args[1], d)
    elif fn is cindy: cindy(out, args[0], d)
    else: fundo(out, args[0], args[1], d)
    lista.append(out); moves.append([a, b, z0, z1]); print(f"s{i:02d} {a:5.2f}-{b:5.2f} {fn.__name__} {args[0]}")

with open(os.path.join(SEG, "lista.txt"), "w", encoding="utf-8") as f:
    f.write("".join(f"file '{p.replace(os.sep, '/')}'\n" for p in lista))
ff(["-f", "concat", "-safe", "0", "-i", os.path.join(SEG, "lista.txt"), "-i", VOZ, "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-g", "15", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
    "-t", f"{D_VOZ}", os.path.join(PUB, "input-video.mp4")])
json.dump({"duracao": round(D_VOZ, 3), "ev1": EV1, "ev1_fim": EV1_FIM, "ev2": EV2, "moves": moves},
          open(os.path.join(WORK, "meta.json"), "w"))
os.makedirs(os.path.join(PUB, "fonts"), exist_ok=True); os.makedirs(os.path.join(PUB, "vendor"), exist_ok=True)
for fnt in ("BebasNeue-Regular.ttf", "Montserrat.ttf"):
    shutil.copy(os.path.join(RAIZ, "assets", "fontes", fnt), os.path.join(PUB, "fonts", fnt))
shutil.copy(os.path.join(RAIZ, "assets", "vendor", "gsap.min.js"), os.path.join(PUB, "vendor", "gsap.min.js"))
shutil.rmtree(SEG, ignore_errors=True)
print("input-video.mp4 pronto:", round(D_VOZ, 2), "s")
