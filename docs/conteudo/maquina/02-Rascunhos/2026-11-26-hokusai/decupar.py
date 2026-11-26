"""Decupagem do Hokusai (26/11): keep do limpar.cjs (silêncio) menos as primeiras versões das frases repetidas.
Gera Downloads/2026-11-26-hokusai-limpo.mp4 e work/2026-11-26-hokusai/limpeza/palavras-editado.json (molde montar.py)."""
import json, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", "..", ".."))
NOME = "2026-11-26-hokusai"
BRUTO = os.path.join(AQUI, "bruto", "bruto.mp4")
V3 = os.path.join(RAIZ, "tools", "video-recut", "work", "novo-2611", "v3.json")
KEEP = json.load(open(os.path.join(RAIZ, "tools", "video-recut", "work", "novo-2611", "limpeza", "cortes.json")))["keep"]

# o Vitor repetiu: fica a 2ª, sai a 1ª
FORA = [
    (9.0, 13.0),     # 26/11 v2: o gancho "Nada antes dos 70 anos prestava para esse cara" FICA; sai a repetição dele
                     # "achava que nada do que ele tinha desenhado antes dos 70 prestava"
    (56.0, 58.75),   # "o interessante aqui é que ele não achava" → "o mais louco que eu acho aqui…"
    (77.40, 81.50),  # "porque achava que ainda tinha muito" → "porque tinha acabado de começar"
    (83.15, 999),    # "Obrigado." (alucinação no fim)
]
TROCA = {"Rokusai": "Hokusai"}


def menos(segs, fora):
    out = []
    for a, b in segs:
        partes = [(a, b)]
        for fa, fb in fora:
            novo = []
            for x, y in partes:
                if fb <= x or fa >= y:
                    novo.append((x, y))
                else:
                    if fa > x: novo.append((x, fa))
                    if fb < y: novo.append((fb, y))
            partes = novo
        out += [p for p in partes if p[1] - p[0] > 0.12]
    return out


KEEP = [[81.52, k[1]] if abs(k[0] - 81.6637) < 0.01 else k for k in KEEP]   # "porque" começa em 81,58
keep = menos(KEEP, FORA)
fil = "".join(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[a{i}];"
              for i, (a, b) in enumerate(keep))
fil += "".join(f"[v{i}][a{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=1[v][a]"
saida = os.path.join(os.path.expanduser("~"), "Downloads", NOME + "-limpo.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", BRUTO, "-filter_complex", fil, "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-g", "30", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", saida], check=True)

pal, off = [], 0.0
words = json.load(open(V3, encoding="utf-8"))["words"]
words = [w for w in words if w["start"] < 83.1 and not (57.3 < w["start"] < 58.6)]
i = next(k for k, w in enumerate(words) if w["start"] > 58.6)
words[i:i] = [{"word": "o", "start": 58.85}, {"word": "mais", "start": 59.2}]   # 2ª versão: "o mais louco" (o whisper colou na 1ª)
for a, b in keep:
    for w in words:
        if a - 0.10 <= w["start"] < b:
            t = w["word"].strip()
            pal.append({"word": TROCA.get(t.strip(",."), t) + ("," if t.endswith(",") else "") if t.strip(",.") in TROCA else t,
                        "start": round(off + max(0.0, w["start"] - a), 3)})
    off += b - a
dest = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "limpeza")
os.makedirs(dest, exist_ok=True)
# o áudio diz "nada do que" e "ia parecer" (conferido no limpo com large-v3)
for k in range(len(pal) - 1, -1, -1):
    if pal[k]["word"] == "aparecer":
        pal[k:k + 1] = [{"word": "ia", "start": pal[k]["start"]}, {"word": "parecer", "start": pal[k]["start"] + 0.12}]
    elif pal[k]["word"] == "que" and k and pal[k - 1]["word"] == "nada":
        pal[k:k + 1] = [{"word": "do", "start": pal[k]["start"]}, {"word": "que", "start": pal[k]["start"] + 0.1}]
for k in range(1, len(pal)):   # o whisper às vezes dá início fora de ordem ("de a verdade")
    pal[k]["start"] = max(pal[k]["start"], pal[k - 1]["start"] + 0.06)
json.dump(pal, open(os.path.join(dest, "palavras-editado.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(f"{len(keep)} trechos, {off:.2f} s → {saida}")
print(" ".join(p["word"] for p in pal))
