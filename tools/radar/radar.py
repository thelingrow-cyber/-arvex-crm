"""Radar de referências — roda todo dia depois do coletar.py (story docs/stories/radar-referencias.story.md).

1. Junta todas as coletas de 05-Concorrentes/coletas (histórico de views por reel).
2. Score de viral = views ÷ mediana do próprio perfil (🔥 ≥ 3× · subindo ≥ 1,5× com até 3 dias) + velocidade.
3. Transcreve os virais que a coleta não transcreveu e classifica (claude -p, em lotes):
   linha editorial, assunto, gancho em português, por que funcionou, ângulo para o Vitor.
4. Frescor: americano inédito no BR × já chegou; notícia quente × batida (4+ perfis BR no mesmo assunto).
5. Fila das referências que o Vitor manda no WhatsApp (07-Radar/fila.json, escrita pelo maestro): estuda e responde.
6. Alerta de notícia quente no WhatsApp (máx. 2/dia). 7. Gera tools/radar/site/data.json e publica no Vercel.

uso:  python tools/radar/radar.py                  # tudo, sem publicar nem avisar
      python tools/radar/radar.py --publicar --avisar
      python tools/radar/radar.py --so-fila --avisar  # só estuda os links que o Vitor mandou
"""
import argparse, datetime, glob, json, os, re, shutil, statistics, subprocess, sys, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
sys.path.insert(0, os.path.join(RAIZ, "tools", "roteiros"))
from estudo_player import env, transcrever  # noqa: E402

MAQ = os.path.join(RAIZ, "docs", "conteudo", "maquina")
CONC = os.path.join(MAQ, "05-Concorrentes")
RADAR = os.path.join(MAQ, "07-Radar")
SITE = os.path.join(AQUI, "site")
CACHE = os.path.join(RAIZ, "tools", "roteiros", "work", "maquina")
CLASSIF, TRANSC = os.path.join(RADAR, "classificados.json"), os.path.join(RADAR, "transcricoes.json")
FILA, MINHAS, ALERTAS = os.path.join(RADAR, "fila.json"), os.path.join(RADAR, "minhas.json"), os.path.join(RADAR, "alertas.json")
LOG = os.path.join(RADAR, "radar.log")
HOJE = datetime.date.today()
LINHAS = ["identidade", "ia", "negocio", "filosofia", "noticia", "outro"]


# eventos na sede (SA-6 · 4.6): nunca derruba nem atrasa este script; sem token na máquina, só anota no log local
try:
    sys.path.insert(0, os.path.join(RAIZ, "tools", "sede"))
    from registrar import registrar_em_fundo as sede_evento  # noqa: E402
except Exception:  # noqa: BLE001
    def sede_evento(*_a, **_k):
        return None

def log(txt):
    linha = f"{datetime.datetime.now():%d/%m %H:%M} {txt}"
    print(linha, flush=True)
    os.makedirs(RADAR, exist_ok=True)
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(linha + "\n")


def ler(arq, padrao):
    try:
        return json.load(open(arq, encoding="utf-8"))
    except (OSError, ValueError):
        return padrao


def gravar(arq, obj):
    os.makedirs(os.path.dirname(arq), exist_ok=True)
    tmp = arq + ".tmp"
    json.dump(obj, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    os.replace(tmp, arq)


def norm(t):
    return unicodedata.normalize("NFKD", (t or "").lower()).encode("ascii", "ignore").decode().strip()


def idade(data):
    try:
        return (HOJE - datetime.date.fromisoformat(data[:10])).days
    except (TypeError, ValueError):
        return 999


# ---------- 1-2 · histórico e score ----------
def historico(perfis):
    hist, ultimo = {}, {}
    for arq in sorted(glob.glob(os.path.join(CONC, "coletas", "*", "*.json"))):
        dia = os.path.basename(os.path.dirname(arq))
        for r in ler(arq, []):
            if r.get("perfil") not in perfis or not r.get("shortCode"):
                continue
            hist.setdefault(r["shortCode"], []).append((dia, r.get("views") or 0, r.get("curtidas") or 0))
            ultimo[r["shortCode"]] = r
    return hist, ultimo


def pontuar(perfis, hist, ultimo):
    por_perfil = {}
    for r in ultimo.values():
        por_perfil.setdefault(r["perfil"], []).append(r)
    itens = []
    for usuario, rs in por_perfil.items():
        # Perfil vindo pela API oficial (sem views) é medido por curtidas, inclusive os reels antigos dele,
        # para a mediana e o reel novo usarem a mesma régua.
        metrica = "curtidas" if any(r.get("views") is None for r in rs) else "views"
        col = 1 if metrica == "views" else 2
        val = lambda r: r.get(metrica) or 0
        # trial reels (mostrados só a não seguidores) têm views ínfimas e puxam a mediana para baixo: ficam fora da base
        teto = max([val(r) for r in rs] or [0])
        validos = [r for r in rs if val(r) > max(0.03 * teto, 0)]
        maduros = [val(r) for r in validos if idade(r["data"]) >= 3]
        base = maduros if len(maduros) >= 5 else [val(r) for r in validos]
        med = statistics.median(base) if base else 0
        p = perfis[usuario]
        for r in rs:
            v, d = val(r), idade(r["data"])
            ratio = round(v / med, 2) if med else 0
            hs = hist[r["shortCode"]]
            if len(hs) >= 2 and hs[0][0] != hs[-1][0]:
                dias = max((datetime.date.fromisoformat(hs[-1][0]) - datetime.date.fromisoformat(hs[0][0])).days, 1)
                vel = round((hs[-1][col] - hs[0][col]) / dias)
            else:
                vel = round(v / max(d, 1))
            status = "viral" if ratio >= 3 else ("subindo" if ratio >= 1.5 and d <= 3 else "")
            itens.append({
                "sc": r["shortCode"], "url": r["url"], "perfil": usuario, "nome": p["nome"], "pais": p["pais"],
                "papel": p["papel"], "linha": p["linha"], "lang": p.get("lang", "pt"), "data": r["data"], "idade": d,
                "views": v, "metrica": metrica, "mediana": round(med), "ratio": ratio, "status": status, "vel": vel,
                "curtidas": r.get("curtidas"), "comentarios": r.get("comentarios"), "duracao": r.get("duracao"),
                "legenda": (r.get("legenda") or "")[:600], "transcricao": r.get("transcricao") or "",
            })
    return itens


# ---------- 3 · transcrição dos virais + classificação ----------
def transcrever_faltantes(itens):
    """A coleta só transcreve os 3 de mais views do perfil; viral sem fala é transcrito aqui (enquanto a mídia está no cache)."""
    store = ler(TRANSC, {})
    for it in itens:
        if it["transcricao"] or it["sc"] in store or it["status"] != "viral" or it["idade"] > 14:
            continue
        for arq in sorted(glob.glob(os.path.join(CACHE, "*", it["perfil"], "apify.json")), reverse=True):
            bruto = next((i for i in ler(arq, []) if i.get("shortCode") == it["sc"]), None)
            if bruto:
                try:
                    tr = transcrever(bruto, os.path.dirname(arq), it["lang"])
                    store[it["sc"]] = " ".join(s["text"].strip() for s in (tr or {}).get("segments", []))
                except Exception as e:  # mídia expirada
                    log(f"sem transcrição de {it['sc']}: {e}")
                break
    gravar(TRANSC, store)
    for it in itens:
        it["transcricao"] = it["transcricao"] or store.get(it["sc"], "")


CONTEXTO = """Você é o Pauteiro da máquina de conteúdo do Vitor Simões (@vitorsimoesb), founder brasileiro.
Território da marca: Negócios AI Native (a tese: "sua empresa não tem que adicionar IA, tem que ser AI Native").
Público: donos de negócio e profissionais liberais brasileiros (médicos, advogados, donos de clínica, founders) que sentem
que estão sempre atrasados. O que mais funciona no perfil dele: frase histórica/filosofia aplicada a quem decide e
identidade em confronto; IA rende quando entra como ponte ou prova no meio, não como assunto solto.
Regras: nunca citar ótica, Cindy ou clientes; nunca bater em quem vendeu IA para o empresário; modelar o mecanismo do
vídeo, nunca copiar frases nem exemplos do player."""


def claude_json(prompt, modelo="sonnet"):
    r = subprocess.run(["claude.cmd", "-p", "--no-session-persistence", "--model", modelo],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=RAIZ, timeout=900)
    saida = r.stdout.strip()
    m = re.search(r"\[.*\]|\{.*\}", saida, re.S)
    if r.returncode or not m:
        raise RuntimeError(f"claude falhou: {(r.stderr or saida)[-300:]}")
    return json.loads(m.group(0))


def classificar_lote(lote):
    entrada = [{"sc": i["sc"], "perfil": i["perfil"], "pais": i["pais"], "papel": i["papel"], "views": i["views"],
                "ratio_vs_mediana": i["ratio"], "legenda": i["legenda"][:400], "fala": i["transcricao"][:1500]}
               for i in lote]
    prompt = f"""{CONTEXTO}

Classifique cada reel abaixo. Devolva SÓ um array JSON, um objeto por reel, com as chaves:
- "sc": o mesmo sc
- "linha": uma de {LINHAS}
- "assunto": o assunto em português, 3 a 7 palavras
- "chaves": 3 a 5 palavras-chave em português, minúsculas, com os nomes próprios citados (empresa, pessoa, produto)
- "gancho": a abertura do vídeo traduzida/resumida em português, até 20 palavras
- "gancho_tipo": um de paradoxo, confronto, pergunta, numero, historia, noticia, lista, demonstracao, frase
- "por_que": por que funcionou (ou por que não), 1 frase concreta
- "angulo": como o Vitor traria isso para o público dele, 1 frase concreta (não um roteiro)
- "adaptavel": true se vale virar vídeo do Vitor, false se não serve à marca

Reels:
{json.dumps(entrada, ensure_ascii=False)}"""
    return claude_json(prompt)


def classificar(itens):
    cache = ler(CLASSIF, {})
    alvo = [i for i in itens if i["sc"] not in cache and (i["idade"] <= 7 or (i["status"] == "viral" and i["idade"] <= 30))]
    lotes = [alvo[k:k + 12] for k in range(0, len(alvo), 12)]
    if lotes:
        log(f"classificando {len(alvo)} reels em {len(lotes)} lotes")

    def um(lote):
        try:
            return classificar_lote(lote)
        except Exception as e:
            log(f"lote falhou ({e}); fica para amanhã")
            return []

    with ThreadPoolExecutor(3) as ex:
        for res in ex.map(um, lotes):
            for c in res if isinstance(res, list) else []:
                if isinstance(c, dict) and c.get("sc"):
                    c["linha"] = c.get("linha") if c.get("linha") in LINHAS else "outro"
                    cache[c["sc"]] = c
            gravar(CLASSIF, cache)
    for it in itens:
        it.update({k: v for k, v in cache.get(it["sc"], {}).items() if k != "sc"})
        it["classificado"] = it["sc"] in cache


# ---------- 4 · frescor ----------
def chaves(it):
    return {norm(c) for c in it.get("chaves") or [] if len(norm(c)) > 2}


def frescor(itens):
    br = [i for i in itens if i["pais"] == "BR" and i.get("classificado") and i["idade"] <= 21]
    for it in itens:
        if not it.get("classificado"):
            continue
        ch = chaves(it)
        eh_noticia = it["papel"] == "noticia" or it.get("linha") == "noticia"
        if eh_noticia:
            perfis = {b["perfil"] for b in br if b["idade"] <= 7 and len(ch & chaves(b)) >= 2}
            if it["pais"] == "BR":
                perfis.add(it["perfil"])
            it["no_br"] = len(perfis)
            it["frescor"] = "batida" if len(perfis) >= 4 else "quente"
        elif it["pais"] == "EUA":
            ja = [b["perfil"] for b in br if len(ch & chaves(b)) >= 2]
            it["no_br"] = len(set(ja))
            it["frescor"] = "ja_no_br" if ja else "inedito"


# ---------- 5 · referências que o Vitor manda ----------
def apify_post(url):
    api = ("https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items"
           f"?token={env('APIFY_TOKEN')}&timeout=300")
    corpo = json.dumps({"directUrls": [url], "resultsType": "posts", "resultsLimit": 1}).encode()
    req = urllib.request.Request(api, corpo, {"Content-Type": "application/json"})
    itens = json.load(urllib.request.urlopen(req, timeout=360))
    return itens[0] if itens else None


def mapear_referencia(pedido):
    url = pedido["url"]
    cache = os.path.join(CACHE, "minhas", re.sub(r"\W+", "_", url)[-60:])
    os.makedirs(cache, exist_ok=True)
    bruto = apify_post(url)
    if not bruto or not bruto.get("shortCode"):
        raise RuntimeError("o Apify não devolveu o post (privado ou link errado?)")
    lang = "pt" if re.search(r"[ãõçé]| você | não ", (bruto.get("caption") or "").lower()) else "en"
    tr = transcrever(bruto, cache, lang) if (bruto.get("audioUrl") or bruto.get("videoUrl")) else None
    fala = " ".join(s["text"].strip() for s in (tr or {}).get("segments", []))
    prompt = f"""{CONTEXTO}

O Vitor mandou esta referência para mapear{(' com a nota: "' + pedido['nota'] + '"') if pedido.get('nota') else ''}.
Perfil @{bruto.get('ownerUsername')} · {bruto.get('videoPlayCount') or bruto.get('videoViewCount') or bruto.get('likesCount')} views/curtidas
Legenda: {(bruto.get('caption') or '')[:800]}
Fala: {fala[:4000]}

Devolva SÓ um objeto JSON com as chaves: "linha" (uma de {LINHAS}), "assunto", "chaves" (3-5, português, minúsculas),
"gancho" (a abertura em português), "gancho_tipo", "por_que" (por que funciona, 1-2 frases),
"estrutura" (lista de 3 a 6 blocos do vídeo, cada um "nome do bloco: o que acontece", na ordem),
"edicao" (o que a edição faz: cortes, texto na tela, imagens, música; 1-2 frases),
"angulo" (como o Vitor traz isso para o público dele, 1-2 frases), "adaptavel" (true/false)."""
    c = claude_json(prompt)
    return {"sc": bruto["shortCode"], "url": url, "perfil": bruto.get("ownerUsername") or "?",
            "nome": bruto.get("ownerFullName") or "", "data": (bruto.get("timestamp") or "")[:10],
            "views": bruto.get("videoPlayCount") or bruto.get("videoViewCount") or 0,
            "curtidas": bruto.get("likesCount"), "recebido": pedido.get("recebido"), "nota": pedido.get("nota", ""),
            "transcricao": fala, **{k: v for k, v in c.items() if k != "sc"}}


def processar_fila(avisar):
    fila, minhas = ler(FILA, []), ler(MINHAS, [])
    feitos = {m["url"] for m in minhas}
    resto = []
    for pedido in fila:
        if pedido["url"] in feitos:
            continue
        try:
            m = mapear_referencia(pedido)
            minhas.insert(0, m)
            gravar(MINHAS, minhas)
            log(f"referência mapeada: @{m['perfil']} {m['sc']}")
            if avisar:
                avisa(f"📥 *Referência mapeada* — @{m['perfil']}\n\n*Gancho:* {m.get('gancho', '')}\n"
                      f"*Por que funciona:* {m.get('por_que', '')}\n*Seu ângulo:* {m.get('angulo', '')}\n\n"
                      "Já está no radar, aba *Minhas*.", citando=pedido.get("msg_id"))
        except Exception as e:
            pedido["tentativas"] = pedido.get("tentativas", 0) + 1
            log(f"referência {pedido['url']} falhou ({e})")
            if pedido["tentativas"] < 3:
                resto.append(pedido)
            elif avisar:
                avisa(f"⚠️ Não consegui abrir essa referência: {pedido['url']}\nSe for conta privada, manda o vídeo direto.")
    gravar(FILA, resto)
    return minhas


# ---------- 6 · alerta ----------
def avisa(msg, citando=None):
    sys.path.insert(0, os.path.join(RAIZ, "tools", "maquina"))
    import zap
    zap.texto(msg, citando=citando)


def alertar(itens):
    reg = ler(ALERTAS, {})
    hoje = str(HOJE)
    feitos_hoje = sum(1 for d in reg.values() if d == hoje)
    quentes = sorted((i for i in itens if (i["papel"] == "noticia" or i.get("linha") == "noticia")
                      and i["idade"] <= 1 and i["ratio"] >= 1.5 and i.get("frescor") == "quente"
                      and i.get("adaptavel", True) and i["sc"] not in reg), key=lambda i: -i["ratio"])
    for it in quentes[:max(0, 2 - feitos_hoje)]:
        avisa(f"🔥 *Notícia quente* — @{it['perfil']} ({it['pais']}), {it['ratio']}× a mediana dele\n\n"
              f"*{it.get('assunto', '')}*\n{it.get('gancho', '')}\n\n*Nosso ângulo:* {it.get('angulo', '')}\n"
              f"{'Ainda só ' + str(it.get('no_br', 1)) + ' perfil(is) BR falando disso.' if it['pais'] == 'BR' else 'Ninguém no BR falou ainda.'}\n\n{it['url']}")
        reg[it["sc"]] = hoje
        log(f"alerta enviado: {it['sc']}")
    gravar(ALERTAS, reg)


# ---------- 7 · site ----------
def enxuto(it):
    campos = ["sc", "url", "perfil", "nome", "pais", "papel", "linha", "data", "idade", "views", "metrica", "mediana", "ratio",
              "status", "vel", "assunto", "gancho", "gancho_tipo", "por_que", "angulo", "adaptavel", "frescor", "no_br",
              "estrutura", "edicao", "nota", "recebido", "curtidas"]
    return {k: it[k] for k in campos if k in it}


def gerar_site(itens, minhas, perfis):
    cl = [i for i in itens if i.get("classificado")]
    hoje = sorted((i for i in cl if i["status"] and i["idade"] <= 14 and i["papel"] == "referencia"
                   and i.get("adaptavel") is not False), key=lambda i: (i["status"] != "viral", -i["ratio"]))
    noticias = sorted((i for i in cl if (i["papel"] == "noticia" or i.get("linha") == "noticia") and i["idade"] <= 7),
                      key=lambda i: (i.get("adaptavel") is False, i.get("frescor") == "batida", i["idade"], -i["ratio"]))
    banco = sorted((i for i in cl if i["idade"] <= 90), key=lambda i: -i["ratio"])
    dados = {"gerado": datetime.datetime.now().strftime("%d/%m/%Y %H:%M"), "perfis": len(perfis),
             "lista_perfis": [{"usuario": p["usuario"], "nome": p["nome"], "pais": p["pais"], "papel": p["papel"],
                               "linha": p["linha"]} for p in perfis.values()],
             "hoje": [enxuto(i) for i in hoje[:80]], "noticias": [enxuto(i) for i in noticias[:60]],
             "minhas": [enxuto(m) for m in minhas[:100]], "banco": [enxuto(i) for i in banco[:400]]}
    gravar(os.path.join(SITE, "data.json"), dados)
    log(f"site: {len(hoje)} virais · {len(noticias)} notícias · {len(minhas)} minhas · {len(banco)} no banco")
    try:  # demais abas do painel (Marca, Hoje, Roteiros, Ideias idiotas, Moldes, Placar): tools/radar/painel.py
        import painel
        painel.build()
    except Exception as e:  # o painel nunca derruba o radar
        log(f"painel não gerado: {e}")


def publicar():
    r = subprocess.run(["npx.cmd", "--yes", "vercel", "deploy", "--prod", "--yes"], cwd=SITE,
                       capture_output=True, text=True, encoding="utf-8", timeout=600)
    log("publicado no Vercel" if r.returncode == 0 else f"publicação falhou: {r.stderr[-300:]}")


def limpar_cache():
    """Disco C: no limite — a mídia baixada pela coleta só precisa viver 3 dias."""
    for pasta in glob.glob(os.path.join(CACHE, "20*")):
        if idade(os.path.basename(pasta)) > 3:
            shutil.rmtree(pasta, ignore_errors=True)
    for arq in glob.glob(os.path.join(CACHE, "**", "*.mp3"), recursive=True):
        if (datetime.datetime.now().timestamp() - os.path.getmtime(arq)) > 3 * 86400:
            os.remove(arq)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--publicar", action="store_true")
    ap.add_argument("--avisar", action="store_true")
    ap.add_argument("--so-fila", action="store_true")
    a = ap.parse_args()
    cfg = json.load(open(os.path.join(CONC, "concorrentes.json"), encoding="utf-8"))
    perfis = {p["usuario"]: p for p in cfg["perfis"]}
    minhas = processar_fila(a.avisar)
    if a.so_fila and not minhas:
        return
    hist, ultimo = historico(perfis)
    itens = pontuar(perfis, hist, ultimo)
    if not a.so_fila:
        transcrever_faltantes(itens)
        classificar(itens)
    else:
        cache = ler(CLASSIF, {})
        for it in itens:
            it.update({k: v for k, v in cache.get(it["sc"], {}).items() if k != "sc"})
            it["classificado"] = it["sc"] in cache
    frescor(itens)
    if a.avisar and not a.so_fila:
        alertar(itens)
    gerar_site(itens, minhas, perfis)
    if a.publicar:
        publicar()
    if not a.so_fila:
        limpar_cache()


if __name__ == "__main__":
    sede_evento("radar", "comecou", "rodada do radar")
    try:
        main()
    except Exception as _e:
        sede_evento("radar", "erro", str(_e)[:200])
        raise
    sede_evento("radar", "terminou", "radar atualizado")
