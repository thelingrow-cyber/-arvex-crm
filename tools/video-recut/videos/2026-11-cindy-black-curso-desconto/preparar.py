# Black Máquina Óptica — criativo 2 ("só mais um curso com desconto"), 17/11/2026.
# Pedido do Vitor: narração com a voz da Cindy, SÓ takes reais (loja + Cindy), motion só no trecho do evento.
# Takes: cortes limpos da loja (videos/cindy-black-b2/assets/shot-*.mp4) + a Cindy falando no B19 (faixa sem texto
# queimado, sobre fundo do próprio take desfocado). uso: python preparar.py → work/<nome>/public/input-video.mp4
import os, subprocess, json, shutil

NOME = "2026-11-cindy-black-curso-desconto"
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
QUENTE = "hqdn3d=1.2:1.2:4:4,eq=contrast=1.07:saturation=1.08:gamma=0.98,colorbalance=rs=0.03:gs=0.0:bs=-0.03:rm=0.02,curves=all='0/0.02 0.5/0.5 1/0.98',unsharp=5:5:0.4"
ENC = ["-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-g", "30", "-an"]

def take(out, shot, ss, d, z0=1.0, z1=1.08, ax=0.5, ay=0.5, escuro=0.0):
    """take da loja em tela cheia com push lento de z0 → z1 (centro ax, ay)"""
    n = int(round(d * 30)); src = os.path.join(SHOTS, shot)
    livre = dur(src) - ss - 0.05
    lento = f"setpts=PTS*{d / livre:.4f}," if livre < d else ""  # take curto: câmera lenta suave em vez de cortar
    esc = f",eq=brightness={-escuro}:saturation={1 - escuro * 0.8}" if escuro else ""
    ff(["-ss", f"{ss}", "-i", src, "-vf",
        f"{lento}fps=30,scale={W * 2}:{H * 2},zoompan=z='{z0}+({z1}-{z0})*on/{max(n - 1, 1)}':x='(iw-iw/zoom)*{ax}':y='(ih-ih/zoom)*{ay}':d=1:s={W}x{H}:fps=30,"
        f"setsar=1,{QUENTE}{esc}", "-frames:v", f"{n}", *ENC, out])

def cindy(out, ss, d):
    """a Cindy falando (B19, faixa y 330–1170 sem texto) sobre o próprio take desfocado e escurecido"""
    ff(["-ss", f"{ss}", "-t", f"{d}", "-i", B19, "-filter_complex",
        f"[0:v]fps=30,split[a][b];[a]crop=1080:840:0:330,scale=-2:1920,crop=1080:1920,boxblur=40:3,eq=brightness=-0.22:saturation=0.8[bg];"
        f"[b]crop=1080:840:0:330,setsar=1,{QUENTE}[fg];[bg][fg]overlay=0:520,setsar=1",
        *ENC, "-t", f"{d}", out])

def fundo(out, shot, ss, d):
    """fundo do evento: take da loja muito desfocado e escuro, com deriva lenta"""
    n = int(round(d * 30))
    ff(["-stream_loop", "-1", "-ss", f"{ss}", "-i", os.path.join(SHOTS, shot), "-vf",
        f"fps=30,scale={W}:{H},boxblur=30:3,eq=brightness=-0.30:saturation=0.55,"
        f"zoompan=z='1.1+0.06*on/{max(n - 1, 1)}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s={W}x{H}:fps=30,setsar=1",
        "-frames:v", f"{n}", *ENC, out])

D_VOZ = dur(VOZ)
# cortes ancorados na fala (transcricao.json da voz final) — assim a edição acompanha qualquer regravação
WORDS = json.load(open(os.path.join(WORK, "transcricao.json"), encoding="utf-8"))["words"]
def norm(w): return w.lower().strip(".,:…").replace("...", "")
def at(p, n=1):
    k = 0
    for x in WORDS:
        if norm(x["word"]) == p:
            k += 1
            if k == n: return x["start"]
    raise SystemExit(f"palavra não achada: {p} #{n}")
def depois(p, n=1):  # início da palavra seguinte a p
    alvo = at(p, n); i = next(i for i, x in enumerate(WORDS) if x["start"] == alvo)
    return WORDS[i + 1]["start"]
c = lambda t: round(t - 0.08, 2)
EV = c(at("na", 2))
K = [0, c(at("vai")), c(at("você", 2))]
K += [min(K[-1] + 1.7, c(at("eu"))) if False else round(K[-1] + 1.7, 2)]   # a Cindy no B19 dura ~1,7 s limpo
K += [c(at("reduzir")), c(at("black", 2) - 0.12), c(at("mas")), c(at("pra")), c(at("com", 2)), c(at("uma", 3)),
      c(at("posicionamento")), c(at("vendas")), c(at("recompra")), c(depois("recompra")), c(depois("balcão")),
      c(at("desconto", 2)), c(at("por")), c(at("na", 1)), EV, D_VOZ]
TAKES = [
    (cindy, (26.5,)),                                   # "Dono de ótica, se você acha que a minha Black Friday"
    (take, ("shot-09.mp4", 0.2, 1.05, 1.18, 0.5, 0.45)), # "vai ser só mais um curso com desconto"
    (cindy, (28.9,)),                                   # "você não faz ideia…"
    (take, ("shot-04.mp4", 0.3, 1.0, 1.14)),            # "…do que eu estou preparando. Eu poderia pegar uma das minhas formações"
    (take, ("shot-07.mp4", 0.3, 1.12, 1.0)),            # "reduzir o preço e chamar isso"
    (take, ("shot-02.mp4", 0.5, 1.0, 1.12, 0.5, 0.4)), # "de Black Friday, seria muito fácil"
    (take, ("shot-00.mp4", 0.1, 1.0, 1.1)),             # "Mas dessa vez… algo completamente novo"
    (take, ("shot-03.mp4", 0.2, 1.25, 1.1, 0.5, 0.0)),  # "pra quem quer entrar em 2027"
    (take, ("shot-11.mp4", 0.4, 1.3, 1.45, 0.5, 0.0)),  # "com uma ótica muito mais forte e estruturada"
    (take, ("shot-05.mp4", 0.2, 1.0, 1.1)),             # "Uma máquina completa, que conecta quatro pontos"
    (take, ("shot-06.mp4", 0.4, 1.3, 1.36, 0.5, 0.0)),  # posicionamento
    (take, ("shot-08.mp4", 0.6, 1.0, 1.06)),            # vendas
    (take, ("shot-10.mp4", 0.4, 1.0, 1.06)),            # recompra
    (take, ("shot-01.mp4", 0.4, 1.0, 1.08)),            # e você fora do balcão
    (take, ("shot-09.mp4", 1.0, 1.25, 1.1, 0.5, 0.6)),  # "E o que vai tornar essa Black histórica não é o"
    (take, ("shot-08.mp4", 1.6, 1.12, 1.25, 0.5, 0.45)), # "desconto, é tudo o que eu vou entregar junto"
    (take, ("shot-11.mp4", 0.5, 1.0, 1.12, 0.5, 0.2)),  # "Por isso, não tome nenhuma decisão…"
    (take, ("shot-06.mp4", 0.6, 1.0, 1.1, 0.5, 0.3)),   # "…na sua ótica em 2027 antes de conhecer o que eu preparei"
    (fundo, ("shot-03.mp4", 0.0)),                      # EVENTO + CTA (motion)
]
assert len(K) == len(TAKES) + 1 and all(K[i] < K[i + 1] for i in range(len(K) - 1)), K
PLANO = [(K[i], K[i + 1], fn, args) for i, (fn, args) in enumerate(TAKES)]

lista = []
for i, (a, b, fn, args) in enumerate(PLANO):
    out = os.path.join(SEG, f"s{i:02d}.mp4"); d = round(b - a, 3)
    if fn is take: take(out, args[0], args[1], d, *args[2:])
    elif fn is cindy: cindy(out, args[0], d)
    else: fundo(out, args[0], args[1], d)
    lista.append(out); print(f"s{i:02d} {a:5.2f}-{b:5.2f} ok")

with open(os.path.join(SEG, "lista.txt"), "w", encoding="utf-8") as f:
    f.write("".join(f"file '{p.replace(os.sep, '/')}'\n" for p in lista))
ff(["-f", "concat", "-safe", "0", "-i", os.path.join(SEG, "lista.txt"), "-i", VOZ, "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-g", "30", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
    "-t", f"{D_VOZ}", os.path.join(PUB, "input-video.mp4")])
json.dump({"duracao": round(D_VOZ, 3), "cortes": [p[0] for p in PLANO[1:]]}, open(os.path.join(WORK, "meta.json"), "w"))
os.makedirs(os.path.join(PUB, "fonts"), exist_ok=True); os.makedirs(os.path.join(PUB, "vendor"), exist_ok=True)
for fnt in ("BebasNeue-Regular.ttf", "Montserrat.ttf"):
    shutil.copy(os.path.join(RAIZ, "assets", "fontes", fnt), os.path.join(PUB, "fonts", fnt))
shutil.copy(os.path.join(RAIZ, "assets", "vendor", "gsap.min.js"), os.path.join(PUB, "vendor", "gsap.min.js"))
print("input-video.mp4 pronto:", round(D_VOZ, 2), "s")
