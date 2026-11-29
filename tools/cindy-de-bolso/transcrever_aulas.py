"""Baixa só o áudio das aulas da Kiwify (HLS sem DRM, conteúdo da própria Cindy) e transcreve com Groq.

Uma aula por vez: áudio temporário no scratch -> partes de 20 min -> Groq whisper -> texto em base/ -> apaga o áudio.
Pula aula já transcrita. Uso:
  python transcrever_aulas.py --dur        # só soma a duração de cada aula (não baixa nada)
  python transcrever_aulas.py [ids...]     # transcreve (todas, ou só os números da 1a coluna do aulas.tsv)
A chave do Groq vem da variável de ambiente GROQ_API_KEY do usuário (nunca gravada em arquivo).
"""
import io, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.request, urllib.error, uuid

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, "base")
CDN = "https://d3pjuhbfoxhm7c.cloudfront.net/r6pznayAbBVxX20"
CURSO = {"E": "Formação Estrategista Óptico", "R": "Restart Óptico"}
PARTE_S = 20 * 60


def chave():
    k = os.environ.get("GROQ_API_KEY")
    if not k:
        k = subprocess.run(["powershell", "-NoProfile", "-c", "[Environment]::GetEnvironmentVariable('GROQ_API_KEY','User')"],
                           capture_output=True, text=True).stdout.strip()
    return k


def aulas():
    for linha in io.open(os.path.join(AQUI, "aulas.tsv"), encoding="utf-8"):
        if linha.strip():
            n, c, data, vid, tipo, modulo, titulo = linha.rstrip("\n").split("|")
            yield {"n": int(n), "curso": CURSO[c], "data": data, "id": vid, "tipo": tipo, "modulo": modulo.strip(), "titulo": titulo.strip()}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read().decode()


def variante(a):
    d = f"{a['data'][:4]}/{a['data'][4:6]}/{a['data'][6:]}"
    master = f"{CDN}/{d}/{a['id']}/{a['id']}-{'master' if a['tipo'] == 'm' else 'master-v3'}.m3u8"
    txt = get(master)
    linhas = [l for l in txt.splitlines() if l and not l.startswith("#")]
    bw = [int(m) for m in re.findall(r"BANDWIDTH=(\d+)", txt)]
    v = linhas[bw.index(min(bw))] if bw and len(bw) == len(linhas) else linhas[0]
    url = v if v.startswith("http") else f"{CDN}/{d}/{a['id']}/{v}"
    dur = sum(float(x) for x in re.findall(r"#EXTINF:([\d.]+)", get(url)))
    return url, dur


def transcrever(arq, k):
    b = uuid.uuid4().hex
    corpo = b"".join(f"--{b}\r\nContent-Disposition: form-data; name=\"{n}\"\r\n\r\n{v}\r\n".encode()
                     for n, v in [("model", "whisper-large-v3"), ("language", "pt"), ("response_format", "json")])
    corpo += f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n".encode()
    corpo += open(arq, "rb").read() + f"\r\n--{b}--\r\n".encode()
    for tentativa in range(8):
        try:
            r = urllib.request.Request("https://api.groq.com/openai/v1/audio/transcriptions", data=corpo,
                                       headers={"Authorization": "Bearer " + k, "Content-Type": "multipart/form-data; boundary=" + b,
                                                "User-Agent": "curl/8.4.0"})
            return json.load(urllib.request.urlopen(r, timeout=600))["text"].strip()
        except urllib.error.HTTPError as e:
            if e.code == 429:
                espera = int(e.headers.get("retry-after") or 60) + 5
                print(f"   limite do Groq, esperando {espera}s", flush=True)
                time.sleep(min(espera, 900))
                continue
            raise
    raise RuntimeError("Groq não liberou depois de várias tentativas")


def nome(a):
    seguro = re.sub(r'[\\/:*?"<>|]', "-", f"{a['n']:02d} - {a['curso'][:9]} - {a['modulo']} - {a['titulo']}")
    return os.path.join(BASE, seguro[:150] + ".md")


def main():
    os.makedirs(BASE, exist_ok=True)
    so_dur = "--dur" in sys.argv
    filtro = {int(x) for x in sys.argv[1:] if x.isdigit()}
    k = None if so_dur else chave()
    total = 0
    for a in aulas():
        if filtro and a["n"] not in filtro:
            continue
        saida = nome(a)
        if not so_dur and os.path.exists(saida):
            continue
        try:
            url, dur = variante(a)
        except Exception as e:
            print(f"{a['n']:02d} FALHOU ao abrir o vídeo: {e}", flush=True)
            continue
        total += dur
        if so_dur:
            print(f"{a['n']:02d} {dur/60:6.1f} min  {a['curso'][:9]} | {a['modulo']} | {a['titulo']}", flush=True)
            continue
        tmp = tempfile.mkdtemp(prefix="aula-")
        try:
            t0 = time.time()
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", url, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "libmp3lame",
                            "-b:a", "32k", "-f", "segment", "-segment_time", str(PARTE_S), os.path.join(tmp, "p%03d.mp3")], check=True)
            partes = sorted(f for f in os.listdir(tmp) if f.endswith(".mp3"))
            texto = "\n\n".join(transcrever(os.path.join(tmp, p), k) for p in partes)
            cab = (f"# {a['titulo']}\n\n- Curso: {a['curso']}\n- Módulo: {a['modulo']}\n- Publicada em: {a['data'][6:]}/{a['data'][4:6]}/{a['data'][:4]}\n"
                   f"- Duração: {dur/60:.0f} min\n- Fonte: Kiwify (vídeo {a['id']})\n\n---\n\n")
            io.open(saida, "w", encoding="utf-8").write(cab + texto + "\n")
            print(f"{a['n']:02d} ok  {dur/60:5.1f} min em {time.time()-t0:4.0f}s  {a['titulo']}", flush=True)
        except Exception as e:
            print(f"{a['n']:02d} FALHOU: {e}", flush=True)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    print(f"total: {total/3600:.1f} h de aula", flush=True)


if __name__ == "__main__":
    main()
