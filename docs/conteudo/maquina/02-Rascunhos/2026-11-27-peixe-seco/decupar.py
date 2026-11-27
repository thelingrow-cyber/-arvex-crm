"""Decupagem do peixe seco (27/11): keep do limpar.cjs (silêncio) menos a 1ª versão das frases repetidas.
Gera Downloads/2026-11-27-peixe-seco-limpo.mp4 e work/2026-11-27-peixe-seco/limpeza/palavras-editado.json (molde montar.py)."""
import json, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", "..", ".."))
NOME = "2026-11-27-peixe-seco"
BRUTO = os.path.join(AQUI, "bruto", "bruto.mp4")
V3 = os.path.join(RAIZ, "tools", "video-recut", "work", "novo-2711", "v3.json")
KEEP = json.load(open(os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "limpeza", "cortes.json")))["keep"]

FORA = [(44.08, 44.70)]   # "Então, então só não se apaixona" → fica o 2º "então"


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


keep = menos(KEEP, FORA)
fil = "".join(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[a{i}];"
              for i, (a, b) in enumerate(keep))
fil += "".join(f"[v{i}][a{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=1[v][a]"
saida = os.path.join(os.path.expanduser("~"), "Downloads", NOME + "-limpo.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", BRUTO, "-filter_complex", fil, "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-g", "30", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", saida], check=True)

words = [w for w in json.load(open(V3, encoding="utf-8"))["words"] if not (44.0 < w["start"] < 44.5)]
pal, off = [], 0.0
for a, b in keep:
    for w in words:
        if a - 0.15 <= w["start"] < b:
            pal.append({"word": w["word"].strip(), "start": round(off + max(0.0, w["start"] - a), 3)})
    off += b - a
for k in range(1, len(pal)):   # o whisper às vezes dá início fora de ordem
    pal[k]["start"] = max(pal[k]["start"], pal[k - 1]["start"] + 0.06)
dest = os.path.join(RAIZ, "tools", "video-recut", "work", NOME, "limpeza")
json.dump(pal, open(os.path.join(dest, "palavras-editado.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(f"{len(keep)} trechos, {off:.2f} s → {saida}")
print(" ".join(f'{p["word"]}[{p["start"]:.1f}]' for p in pal))
