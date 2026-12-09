"""Gera o edicao.json do molde Martell a partir da transcrição whisper-large-v3 (work-transcricao-v3.json)."""
import json
d = json.load(open("work-transcricao-v3.json", encoding="utf8"))["words"]
CORTE = (6.62, 7.50)  # tropeço "o RAP de já..." entre programar e programador (tempo do vídeo limpo)
def fin(t): return t if t < CORTE[0] else t - (CORTE[1] - CORTE[0])
TROCA = {2: "dá", 3: "trabalho", 4: "pra", 68: "pra", 128: "pra", 161: "pra", 29: "o programador", 83: "aptidão.", 132: "o"}
OURO = {12, 13, 23, 29, 34, 48, 49, 57, 92, 101, 109, 110, 120, 122, 151, 152, 153, 186, 198, 209}
PROPRIOS = {"Silvio", "Santos,", "TV."}
ws = []
for i, w in enumerate(d):
    if CORTE[0] <= w["start"] < CORTE[1]: continue
    txt = TROCA.get(i, w["word"].strip())
    if txt not in PROPRIOS: txt = txt.lower()
    ws.append({"i": i, "t": txt, "de": fin(w["start"]), "ate": fin(w["end"])})
JUNTAR = {110}  # "Silvio Santos" não quebra
for k in range(len(ws) - 1, 0, -1):
    if ws[k]["i"] in JUNTAR:
        ws[k - 1]["t"] += " " + ws[k]["t"]; ws[k - 1]["ate"] = ws[k]["ate"]; del ws[k]
OURO |= {109}
# blocos de até 3 palavras / 17 letras, quebrando depois de pontuação
blocos, cur = [], []
for w in ws:
    if cur and (len(cur) >= 3 or len(" ".join(x["t"] for x in cur + [w])) > 19):
        blocos.append(cur); cur = []
    cur.append(w)
    if w["t"][-1] in ",.?!":
        blocos.append(cur); cur = []
if cur: blocos.append(cur)
leg = []
for k, b in enumerate(blocos):
    de = b[0]["de"]
    ate = blocos[k + 1][0]["de"] if k + 1 < len(blocos) else b[-1]["ate"] + 0.6
    ate = min(ate, b[-1]["ate"] + 0.5)
    texto = " ".join(x["t"] for x in b).rstrip(".,")
    texto = texto.replace(",", "")
    leg.append({"de": round(de, 2), "ate": round(ate, 2), "texto": texto,
                "ouro": [x["t"].strip(",.") for x in b if x["i"] in OURO]})
keep = [[0.327007, 0.327007 + CORTE[0]], [8.114127 + (CORTE[1] - 7.489), 10.285034], [10.655374, 14.095986], [14.259615, 24.635147],
        [24.931088, 33.068662], [33.458277, 36.41381], [36.603719, 37.988776], [38.165442, 42.457302], [43.161746, 48.681497],
        [48.847415, 51.037982], [51.288549, 53.332381], [53.713855, 55.668753], [56.167596, 58.3]]
fotos = {
    "vendedor": {"arquivo": "fotos/vendedor.jpg", "foco": [0.5, 0.5], "zoom": 1.08},
    "codigo": {"arquivo": "fotos/codigo.jpg", "foco": [0.55, 0.45]},
    "programador": {"arquivo": "fotos/programador.jpg", "foco": [0.5, 0.5]},
    "cliente": {"arquivo": "fotos/cliente.jpg", "foco": [0.62, 0.4]},
    "dono": {"arquivo": "fotos/dono.jpg", "foco": [0.62, 0.6], "zoom": 1.3},
    "camera": {"arquivo": "fotos/camera.jpg", "foco": [0.45, 0.55]},
    "fila": {"arquivo": "fotos/fila.jpg", "foco": [0.38, 0.6]},
    "artesao": {"arquivo": "fotos/artesao.jpg", "foco": [0.6, 0.5]},
    "sozinho": {"arquivo": "fotos/sozinho.jpg", "foco": [0.5, 0.42]},
    "silvio_pb": {"arquivo": "fotos/silvio_pb.jpg", "foco": [0.8, 0.45], "zoom": 1.25},
    "silvio_cor": {"arquivo": "fotos/silvio_cor.jpg", "foco": [0.5, 0.36]},
    "bau": {"arquivo": "fotos/bau.jpg", "conter": "#ffffff"},
    "palco": {"arquivo": "fotos/palco.jpg", "foco": [0.5, 0.45]},
    "apresentador": {"arquivo": "fotos/apresentador.jpg", "foco": [0.62, 0.55], "zoom": 1.3},
    "relogio": {"arquivo": "fotos/relogio.jpg", "foco": [0.45, 0.58]},
}
def g(de, ate, tipo, itens, **k): return dict(de=de, ate=ate, tipo=tipo, itens=itens, **k)
grade0 = ["vendedor", "codigo", "programador", "camera", "silvio_pb", "bau"]
grupos = [
    g(0.0, 2.92, "grade", [[c, 0.0 + 0.07 * i] for i, c in enumerate(grade0)]),
    g(5.38, 6.76, "dupla", [["vendedor", 5.38], ["codigo", 6.02]]),
    g(6.76, 8.84, "dupla", [["programador", 6.76], ["cliente", 7.58]]),
    g(8.94, 12.28, "dupla", [["dono", 9.06], ["camera", 11.58]]),
    g(14.08, 15.92, "uma", [["fila", 14.08]]),
    g(17.40, 19.86, "uma", [["artesao", 17.40]]),
    g(20.48, 21.82, "dupla", [["vendedor", 20.48], ["codigo", 20.74]]),
    g(21.96, 22.55, "uma", [["fila", 21.96]], sai=22.22),
    g(22.78, 25.24, "uma", [["sozinho", 22.78]]),
    g(26.32, 33.74, "dupla", [["silvio_pb", 26.32], ["bau", 29.50]]),
    g(33.92, 35.30, "uma", [["apresentador", 33.92]]),
    g(35.30, 37.52, "uma", [["dono", 35.30]]),
    g(37.64, 38.72, "dupla", [["apresentador", 37.64], ["dono", 37.64]]),
    g(38.72, 39.52, "uma", [["silvio_cor", 38.72]], tam=440),
    g(40.48, 42.84, "uma", [["relogio", 40.48]]),
    g(49.84, 60.0, "grade", [[c, 49.84 + 0.07 * i] for i, c in enumerate(["silvio_cor", "bau", "vendedor", "codigo", "programador", "camera"])]),
]
spec = {"bruto": "bruto/96DBCBA9-37C4-4F11-BE39-F34388570D2C.mp4", "keep": keep,
        "zoom": [1.10, 1.17, 1.10, 1.17, 1.10, 1.17, 1.10, 1.17, 1.10, 1.17, 1.10, 1.17, 1.10],
        "ancora": [540, 1000, 908], "titulo": ["AS PESSOAS MAIS PERIGOSAS", "De qualquer mercado"], "titulo_estilo": "estrategista",
        "musica": {"arquivo": "tools/video-recut/assets/musica/andante-c-minor.mp3", "inicio": 0, "volume": 0.13},
        "legenda": leg, "fotos": fotos, "grupos": grupos}
json.dump(spec, open("edicao.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(leg), "blocos de legenda"); print(" | ".join(c["texto"] for c in leg))
