"""Ester (assistente do Vitor) conduz a integração da Viziom com a Cindy e a equipe dela pelo WhatsApp do Vitor.

Pedido do Vitor (17/11/2026): às 9h perguntar à Cindy quem cria a conta; depois "fazer varredura da conversa para
prosseguir sempre". A cada 90 s o script lê as conversas abertas (Cindy + quem ela indicar). Mensagem nova do outro lado →
uma rodada de `claude -p` decide o próximo passo como Ester (responder, esperar, chamar o Vitor ou dar por concluído).
Número que aparecer (texto, áudio transcrito ou cartão) vira conversa nova. Tudo é repassado ao Vitor na conversa "Você".
Roda pela tarefa do Windows "ARVEX - Cindy Viziom" (pythonw), também ao logar; para sozinho quando concluir ou em 7 dias.

uso:  python tools/maquina/cindy_viziom.py              # vigia e conduz
      python tools/maquina/cindy_viziom.py --simular    # decide sobre as conversas atuais e imprime, sem enviar nada
"""
import json, os, random, re, subprocess, sys, tempfile, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zap

AQUI = os.path.dirname(os.path.abspath(__file__))
ESTADO = os.path.join(AQUI, ".cindy-viziom.json")
LOG = os.path.join(AQUI, "cindy-viziom.log")
TRAVA = os.path.join(AQUI, ".cindy-viziom.lock")
CWD_CLAUDE = os.path.join(tempfile.gettempdir(), "ester-viziom")
SIMULAR = "--simular" in sys.argv

CINDY = "559285605353"
PARA_CINDY = [
    "Oi, Cindy! Aqui é a Ester, assistente do Vitor.",
    "Ele me passou para fazer a integração da Viziom na sua loja.",
    "Vai ser você mesma ou alguma atendente para criar a conta aqui?",
]
PARA_INDICADA = [
    "Oi, tudo bem? Aqui é a Ester, assistente do Vitor.",
    "A Cindy me passou seu contato para fazermos a integração da Viziom na loja.",
    "Me passa seu nome e o melhor e-mail para eu criar a sua conta?",
]
OBJETIVO = """Objetivo: criar a conta da loja da Cindy (ótica) na Viziom, o sistema de atendimento/CRM com IA do Vitor.
1. Com a Cindy: descobrir quem vai operar a conta (ela ou uma atendente) e pegar o número dessa pessoa.
2. Com a pessoa indicada: pegar nome e e-mail para o Vitor criar o acesso. Com isso em mãos, agradecer, dizer que o acesso
   chega em breve e dar por concluído.
Você NÃO cria a conta, não marca horário, não fala de preço, plano, prazo, contrato, nem explica funcionalidade técnica:
qualquer pergunta assim → "chamar" o Vitor (e, se fizer sentido, responder algo curto como "Vou confirmar com o Vitor e já te falo")."""


def log(txt):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(time.strftime("%d/%m %H:%M:%S · ") + txt + "\n")


def estado():
    try:
        return json.load(open(ESTADO, encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def salvar(e):
    json.dump(e, open(ESTADO, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def enviar(numero, msg):
    """Manda com o 'digitando…' proporcional ao tamanho, como gente."""
    if SIMULAR:
        print(f"  → [{numero}] {msg}")
        return
    zap._api(f"/message/sendText/{zap.INST}", {"number": numero, "text": msg, "delay": min(8000, 1500 + 45 * len(msg))})
    log(f"enviado a {numero}: {msg}")


def sequencia(numero, msgs):
    for i, m in enumerate(msgs):
        if i:
            time.sleep(1 if SIMULAR else random.uniform(30, 90))
        enviar(numero, m)


def numeros_em(texto):
    """Telefones citados num texto livre ou vCard, já no formato 55DDDNÚMERO."""
    texto = texto or ""
    brutos = re.findall(r"waid=(\d+)", texto) or re.findall(r"\+?\d[\d\s().-]{8,}\d", texto)   # vCard: só o waid
    achados = []
    for b in brutos:
        n = re.sub(r"\D", "", b)
        if len(n) in (10, 11):
            n = "55" + n
        # mesmo telefone com ou sem o 9 = mesmo contato (compara os 8 últimos dígitos)
        if len(n) in (12, 13) and n.startswith("55") and all(n[-8:] != a[-8:] for a in achados):
            achados.append(n)
    return achados


def jids_de(numero, conv):
    """JIDs da conversa: o do número e o @lid (respostas chegam no @lid). O @lid é achado na lista de chats e guardado."""
    if not conv.get("lid"):
        for c in zap._api(f"/chat/findChats/{zap.INST}", {}, timeout=60):
            k = (c.get("lastMessage") or {}).get("key") or {}
            alt = str(k.get("remoteJidAlt") or "").split("@")[0]
            if str(c.get("remoteJid", "")).endswith("@lid") and alt and alt[-8:] == numero[-8:]:
                conv["lid"] = c["remoteJid"]
                break
    return [f"{numero}@s.whatsapp.net"] + ([conv["lid"]] if conv.get("lid") else [])


def ler(numero, conv, cache):
    """Mensagens da conversa, da mais antiga à mais nova: (ts, id, quem, texto)."""
    out, vistos = [], set()
    for j in jids_de(numero, conv):
        recs = zap._api(f"/chat/findMessages/{zap.INST}", {"where": {"key": {"remoteJid": j}}, "page": 1, "offset": 30},
                        timeout=45)["messages"]["records"]
        for m in recs:
            k, msg = m.get("key", {}), m.get("message", {}) or {}
            if k.get("id") in vistos or "call" in msg or m.get("messageTimestamp", 0) < conv["desde"] - 60:
                continue
            vistos.add(k["id"])
            txt = cache.get(k["id"]) or zap._texto_de(msg)
            if not txt and "audioMessage" in msg:
                try:
                    txt = "(áudio) " + zap.transcrever_audio(k["id"])
                except Exception as e:
                    txt = f"(áudio que não deu pra ouvir: {e})"
            for c in [msg.get("contactMessage")] + (msg.get("contactsArrayMessage", {}).get("contacts") or []):
                if c:
                    txt = f"{txt or ''} (cartão de contato: {c.get('displayName')}) {c.get('vcard', '')}".strip()
            txt = txt or f"({m.get('messageType')})"
            cache[k["id"]] = txt
            out.append((m["messageTimestamp"], k["id"], "Ester" if k.get("fromMe") else conv["nome"], txt))
    return sorted(out)


def decidir(numero, conv, historico, contexto):
    linhas = "\n".join(f"[{time.strftime('%d/%m %H:%M', time.localtime(ts))}] {quem}: {t.split(' BEGIN:VCARD')[0]}"
                       for ts, _, quem, t in historico)
    prompt = f"""Você é a Ester, assistente do Vitor, conversando pelo WhatsApp dele. Se apresenta como Ester, nunca finge ser o Vitor.
Tom: simpática, educada, curta, natural de WhatsApp brasileiro. Sem emoji em excesso (no máximo um, raramente), sem formalidade de e-mail.

{OBJETIVO}

Situação geral: {contexto}
Conversa com: {conv['nome']} ({conv['papel']}). Agora são {time.strftime('%d/%m %H:%M')}.

Conversa (a última linha é a mais nova):
{linhas}

Decida UMA ação para a última mensagem do outro lado:
- "responder": 1 a 3 mensagens curtas que levam ao objetivo (ou respondem o que foi perguntado, dentro dos limites).
- "aguardar": nada a dizer agora (ex.: "ok", "já mando", figurinha, ou a pessoa ainda vai responder).
- "chamar": precisa do Vitor (fora dos limites, reclamação, assunto pessoal, dúvida que você não sabe). Pode vir junto com
  mensagens tipo "Vou confirmar com o Vitor e já te falo".
- "concluido": conseguiu nome e e-mail de quem vai usar a conta; mande o agradecimento final em "mensagens".
Nunca invente informação (preço, prazo, funcionalidade, horário). Não repita pergunta já respondida. Não peça o mesmo dado duas vezes.

Responda SÓ com um JSON, sem texto em volta:
{{"acao": "responder|aguardar|chamar|concluido", "mensagens": ["..."], "para_vitor": "uma frase resumindo o que ele precisa saber/fazer (sempre)", "dados": {{"nome": "", "email": ""}}}}"""
    os.makedirs(CWD_CLAUDE, exist_ok=True)
    r = subprocess.run(["claude", "-p", "--no-session-persistence", "--model", "sonnet", "--max-turns", "1"],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180,
                       cwd=CWD_CLAUDE, shell=(os.name == "nt"))
    s = r.stdout.strip()
    d = json.loads(s[s.find("{"):s.rfind("}") + 1])
    if d.get("acao") not in ("responder", "aguardar", "chamar", "concluido"):
        raise ValueError(f"ação inválida: {d}")
    d["mensagens"] = [str(x).strip() for x in (d.get("mensagens") or []) if str(x).strip()][:3]
    return d


def contexto_geral(e):
    partes = []
    for n, c in e["conversas"].items():
        partes.append(f"{c['nome']} ({n}): {'concluída' if c.get('concluida') else 'em andamento'}")
    return "; ".join(partes)


def nova_conversa(e, numero, nome, papel):
    e["conversas"][numero] = {"nome": nome, "papel": papel, "desde": int(time.time()), "respondido_ate": int(time.time())}


def rodada(e, cache):
    for numero, conv in list(e["conversas"].items()):
        if conv.get("concluida"):
            continue
        hist = ler(numero, conv, cache)
        do_outro = [h for h in hist if h[2] != "Ester" and h[0] > conv["respondido_ate"]]
        if not do_outro:
            continue
        ultimo_ts = max(h[0] for h in do_outro)
        if time.time() - ultimo_ts < 45 and not SIMULAR:      # a pessoa pode estar mandando em partes
            continue
        for _, _, _, t in do_outro:
            log(f"{conv['nome']}: {t[:300]}")
        # número indicado → conversa nova (só na conversa com a Cindy)
        novos = []
        if numero == CINDY:
            for _, _, _, t in do_outro:
                for n in numeros_em(t):
                    if n[-8:] != CINDY[-8:] and all(n[-8:] != k[-8:] for k in e["conversas"]):
                        novos.append(n)
        if novos:
            d = {"acao": "responder", "mensagens": ["Obrigada, Cindy! Já vou falar com ela."],
                 "para_vitor": f"Cindy passou o contato {', '.join(novos)}; a Ester vai chamar."}
        else:
            d = decidir(numero, conv, hist, contexto_geral(e))
        if SIMULAR:
            print(f"{conv['nome']}: {json.dumps(d, ensure_ascii=False)}")
            continue
        conv["respondido_ate"] = ultimo_ts
        log(f"decisão ({conv['nome']}): {json.dumps(d, ensure_ascii=False)}")
        ultimas = " / ".join(t.split(" BEGIN:VCARD")[0] for _, _, _, t in do_outro)
        aviso = f"{conv['nome']}: \"{ultimas}\""
        if d["mensagens"]:
            time.sleep(random.uniform(40, 150))
            sequencia(numero, d["mensagens"])
            aviso += "\nEster: " + " / ".join(d["mensagens"])
        if d["acao"] == "chamar":
            aviso = "⚠️ Precisa de você. " + aviso
        if d["acao"] == "concluido":
            conv["concluida"] = True
            dados = d.get("dados") or {}
            aviso = f"✅ Dados para criar a conta Viziom: {dados.get('nome')} · {dados.get('email')} ({numero}).\n" + aviso
        zap.texto(aviso + (f"\n→ {d['para_vitor']}" if d.get("para_vitor") else ""))
        for n in novos:
            time.sleep(random.uniform(90, 240))
            nova_conversa(e, n, "atendente indicada pela Cindy", "atendente da loja que vai usar a conta")
            sequencia(n, PARA_INDICADA)
            zap.texto(f"Ester já escreveu para {n}. Sigo a conversa com ela daqui.")
        salvar(e)


def uma_instancia():
    try:
        pid = int(open(TRAVA).read())
        if subprocess.run(["tasklist", "/FI", f"PID eq {pid}"], capture_output=True, text=True).stdout.count(str(pid)):
            sys.exit(0)
    except (OSError, ValueError):
        pass
    open(TRAVA, "w").write(str(os.getpid()))


def main():
    if not SIMULAR:
        uma_instancia()
    e = estado()
    if not e.get("enviado_ts") and not SIMULAR:
        time.sleep(random.uniform(0, 180))
        e["enviado_ts"] = int(time.time())
        sequencia(CINDY, PARA_CINDY)
        zap.texto("Ester mandou para a Cindy a pergunta da conta da Viziom. Te aviso quando ela responder.")
    if "conversas" not in e:                                     # migra o estado da 1ª versão
        e["conversas"] = {}
        nova_conversa(e, CINDY, "Cindy", "dona da ótica, cliente")
        # o que a Cindy disse até agora já foi tratado (pedido do número enviado às 10h54)
        e["conversas"][CINDY].update(desde=e["enviado_ts"], respondido_ate=int(time.time()))
    if not SIMULAR:
        salvar(e)
    cache, fim = {}, e["enviado_ts"] + 7 * 86400
    if SIMULAR:
        for c in e["conversas"].values():
            c["respondido_ate"] = c["desde"]                     # simula decidir sobre tudo o que já chegou
        return rodada(e, cache)
    while time.time() < fim and not all(c.get("concluida") for c in e["conversas"].values()):
        try:
            rodada(e, cache)
        except Exception as erro:
            log(f"falha na volta: {erro}")
        time.sleep(90)
    log("fim da vigia")


if __name__ == "__main__":
    main()
