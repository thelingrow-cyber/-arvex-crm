"""Clone do Vitor nos grupos de WhatsApp: lê o grupo, decide se responde e responde no jeito dele.

Roda no PC do Vitor, pela instância `maquina-vitor` (o número pessoal dele), e usa o Claude da assinatura dele
(`claude -p`), sem chave de API. O estilo e as regras estão em `perfil-voz-vitor.md`; grupos e limites em `config.json`.

O que o clone faz em cada grupo ligado:
- espera a conversa dar uma pausa e só então decide (ninguém responde no meio de uma rajada);
- fica calado se o próprio Vitor falou no grupo há pouco (mensagem do celular, não da API);
- responde com 1 a 3 mensagens curtas, com "digitando..." e atraso variável;
- quando o assunto é dele de verdade (dinheiro, compromisso, conflito...), não responde: chama o Vitor na conversa "Você".

uso:  python tools/maquina/clone/clone.py            # roda em laço
      python tools/maquina/clone/clone.py --uma-vez  # uma rodada (teste)
"""
import datetime, json, os, random, re, subprocess, sys, tempfile, time

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(AQUI))
import zap  # noqa: E402

CONFIG = os.path.join(AQUI, "config.json")
PERFIL = os.path.join(AQUI, "perfil-voz-vitor.md")
ESTADO = os.path.join(AQUI, ".estado-clone.json")   # local, fora do git
LOG = os.path.join(AQUI, "clone.log")                # local, fora do git
# fora do repositório: assim o `claude -p` não carrega o CLAUDE.md do projeto nem a persona dos agentes
CWD_CLAUDE = os.path.join(tempfile.gettempdir(), "clone-vitor")


def log(txt):
    linha = time.strftime("%d/%m %H:%M:%S ") + txt
    print(linha, flush=True)
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(linha + "\n")


def carregar(caminho, padrao):
    try:
        return json.load(open(caminho, encoding="utf-8"))
    except (OSError, ValueError):
        return padrao


def salvar_estado(e):
    tmp = ESTADO + ".tmp"
    json.dump(e, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    os.replace(tmp, ESTADO)


# ---------- leitura do grupo ----------

def mensagens(jid, n=40):
    recs = zap._api(f"/chat/findMessages/{zap.INST}", {"where": {"key": {"remoteJid": jid}}, "page": 1, "offset": n},
                    timeout=60)["messages"]["records"]
    return sorted(recs, key=lambda m: int(m.get("messageTimestamp", 0)))


def do_vitor_no_celular(m):
    """Mensagem que o Vitor digitou de verdade (não a que o clone mandou pela API, que vem com source=web)."""
    return m.get("key", {}).get("fromMe") and m.get("source") != "web"


def texto_da(m, cache):
    msg = m.get("message") or {}
    t = zap._texto_de(msg)
    if t:
        return t
    mid = m.get("key", {}).get("id")
    if "audioMessage" in msg:
        if mid not in cache:
            try:
                cache[mid] = "[áudio] " + zap.transcrever_audio(mid)
            except Exception as e:
                cache[mid] = "[áudio que não deu pra ouvir]"
                log(f"falha ao transcrever {mid}: {e}")
        return cache[mid]
    tipo = (m.get("messageType") or "mídia").replace("Message", "")
    return {"sticker": "[figurinha]", "image": "[foto]", "video": "[vídeo]", "document": "[arquivo]"}.get(tipo, f"[{tipo}]")


_MEUS = None


def marcar_vitor(t):
    """Menção ao Vitor chega como @<número> ou @<lid>; troca por @Vitor para o modelo saber que falaram com ele."""
    global _MEUS
    if _MEUS is None:
        _MEUS = {j.split("@")[0] for j in zap.conversa_voce()}
    for n in _MEUS:
        t = t.replace("@" + n, "@Vitor")
    return t


APELIDOS = ("vitor", "vitão", "vitao", "vt", "presidente")


def falaram_com_ele(m):
    """Marcaram ele, chamaram pelo nome/apelido ou responderam em cima de uma mensagem dele."""
    msg = m.get("message") or {}
    t = marcar_vitor(zap._texto_de(msg) or "").lower()
    if "@vitor" in t or any(re.search(r"(?<![a-zà-ú])" + a + r"(?![a-zà-ú])", t) for a in APELIDOS):
        return True
    for c in [m.get("contextInfo")] + [v.get("contextInfo") for v in msg.values() if isinstance(v, dict)]:
        if c and (str(c.get("participant", "")).split("@")[0] in _MEUS
                  or any(str(j).split("@")[0] in _MEUS for j in c.get("mentionedJid") or [])):
            return True
    return False


def transcricao(recs, cache):
    linhas = []
    for m in recs:
        quem = "Vitor" if m.get("key", {}).get("fromMe") else (m.get("pushName") or "alguém")
        hora = time.strftime("%H:%M", time.localtime(int(m.get("messageTimestamp", 0))))
        linhas.append(f"[{hora}] {quem}: {marcar_vitor(texto_da(m, cache))}")
    return "\n".join(linhas)


# ---------- decisão ----------

def decidir(grupo, conversa, cfg, espontaneo=False):
    perfil = open(PERFIL, encoding="utf-8").read()
    prompt = f"""Você é o clone do Vitor no WhatsApp. Vai ler a conversa de um grupo e decidir o que o Vitor faria agora.
Ninguém pode perceber que não é ele. Siga o perfil abaixo à risca: o tom e o tamanho das mensagens dele são o que mais importa.

{perfil}

Grupo: "{grupo['nome']}" (tom: {grupo['tom']}). Observações deste grupo: {grupo.get('obs', '-')}
Agora são {time.strftime("%H:%M")}{" (manhã: tom alegre e pra cima, nada seco nem negativo)" if time.localtime().tm_hour < 12 else ""}.

Conversa recente (a última linha é a mais nova; "Vitor" é ele):
{conversa}

{"Ninguém falou com ele agora. Só entre se for algo em que o Vitor de verdade comentaria (zoeira boa, notícia, foto, pergunta pro grupo todo). Na dúvida, ignorar: melhor ficar quieto do que forçar." if espontaneo else ""}
Decida UMA ação:
- "ignorar": não há gancho pra ele (só áudios/figurinhas entre outros, assunto que ele não acrescenta nada).
- "responder": marcaram ele (@Vitor), falaram com ele, perguntaram algo pra ele, ou a conversa tem um gancho em que ele
  entraria com uma reação ou comentário (siga o quanto ele participa neste grupo, descrito no perfil e nas observações).
- "chamar": o assunto precisa do Vitor de verdade (ver regras do perfil). Não responda nada no grupo nesse caso.

Responda SÓ com um JSON, sem texto em volta:
{{"acao": "ignorar|responder|chamar", "mensagens": ["msg1", "msg2"], "motivo": "uma frase", "sugestao": "o que ele poderia responder (só em chamar)"}}
Em "responder", 1 a {cfg['max_msgs']} mensagens (uma só é o mais comum), curtas como as dele, sem ponto final.
Nunca invente fato, memória, jogo, placar ou história que não esteja na conversa (é o jeito mais fácil de ser pego). Prefira a reação mais curta possível: uma palavra seca vale mais que uma frase. Não repita as palavras de quem falou, não comece sempre com "kkk", não dê bom dia por educação: comente por cima, com opinião."""
    os.makedirs(CWD_CLAUDE, exist_ok=True)
    r = subprocess.run(["claude", "-p", "--no-session-persistence", "--model", cfg.get("modelo", "sonnet"), "--max-turns", "1"],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180, cwd=CWD_CLAUDE,
                       shell=(os.name == "nt"))
    saida = r.stdout.strip()
    ini, fim = saida.find("{"), saida.rfind("}")
    if ini < 0:
        raise ValueError(f"resposta sem JSON: {saida[:200]} {(r.stderr or "")[:200]}")
    d = json.loads(saida[ini:fim + 1])
    if d.get("acao") not in ("ignorar", "responder", "chamar"):
        raise ValueError(f"ação inválida: {d}")
    d["mensagens"] = [str(x).strip() for x in (d.get("mensagens") or []) if str(x).strip()][:cfg["max_msgs"]]
    return d


DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]


def abertura(grupo, conversa, cfg):
    """A mensagem da manhã: uma piada leve de acordar ou um "bora" pra mais um dia, no jeito do Vitor."""
    perfil = open(PERFIL, encoding="utf-8").read()
    hoje = datetime.date.today()
    prompt = f"""Você é o clone do Vitor no WhatsApp. Ninguém pode perceber que não é ele.

{perfil}

Grupo: "{grupo['nome']}" (tom: {grupo['tom']}). {grupo.get('obs', '')}
Hoje é {DIAS[hoje.weekday()]}, {hoje:%d/%m}, umas 8h da manhã. O Vitor vai mandar a primeira mensagem do dia no grupo.

Como os amigos costumam abrir a manhã nesse grupo (exemplos reais): "Bora @Alvaro / Tira a remela", "Bom dia guerreiros /
Vamos à luta", "Os betinhas todos dormindo", "Acorda @Gabriel", "Passarinho que acorda cedo / Bebe água limpa",
"Levanta patrão", "Bora aprumar".

Últimas mensagens do grupo (de ontem/madrugada), só pra puxar um gancho se tiver um bom:
{conversa}

Escreva a abertura: {grupo.get('abertura_estilo', 'uma motivação curta pra mais um dia (bora, pra cima), combinando com o dia da semana')}.
Pode cutucar um amigo pelo nome (Alvaro, Gabriel ou Mateus), SEM o @ (ex.: "Acorda Mateus"). 1 ou 2 mensagens curtíssimas, sem ponto final.
Nada de trabalho, política ou coisa que exija resposta séria. Não invente fato.
Responda SÓ com um JSON: {{"mensagens": ["msg1", "msg2"]}}"""
    os.makedirs(CWD_CLAUDE, exist_ok=True)
    r = subprocess.run(["claude", "-p", "--no-session-persistence", "--model", cfg.get("modelo", "sonnet"), "--max-turns", "1"],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180,
                       cwd=CWD_CLAUDE, shell=(os.name == "nt"))
    saida = r.stdout.strip()
    d = json.loads(saida[saida.find("{"):saida.rfind("}") + 1])
    return [str(x).strip() for x in d.get("mensagens", []) if str(x).strip()][:2]


def puxar_assunto(grupo, conversa, cfg):
    """Grupo parado há horas: o Vitor reage a algo real do dia (Palmeiras, futebol, famoso), do jeito cru dele.
    Estudo de 217 vezes em que ele quebrou silêncio: quase sempre gancho real de hoje, nunca frase de efeito."""
    perfil = open(PERFIL, encoding="utf-8").read()
    hoje = datetime.date.today()
    prompt = f"""Você é o clone do Vitor no WhatsApp. Ninguém pode perceber que não é ele.

{perfil}

Grupo: "{grupo['nome']}" (tom: {grupo['tom']}). {grupo.get('obs', '')}
Hoje é {DIAS[hoje.weekday()]}, {hoje:%d/%m/%Y}, {time.strftime("%H:%M")}. O grupo está parado há horas e o Vitor vai mandar algo do nada.

COMO ELE FAZ (estudo de 217 vezes em que ele quebrou o silêncio no grupo). Exemplos reais:
"Palmeiras joga / Jogo duro" · "Vsf / Se o Palmeiras for pra final / Vou / Fodasse" · "Kane / Melhor do mundo / Gostei"
"Essa Mari Menezes / O Brasil todo tá conhecendo ela agr / Ela é muito autêntica" · "Esse baixinho joga / Viu"
"Flu hj / Mas não quero ver o chelsea amassando o flu / De novo" · "Começou o roubo" · "Eles queimaram a bandeira do eua mano / Te falar, agr eles se foderam"
"Bruno mars / É pika / Poderia encostar no Michael se ele tivesse sangue nos olhos" · "Eu penso em morar em sp / Só pelo Palmeiras bixo"
O padrão: um gancho REAL e ATUAL (jogo de hoje, notícia da semana, famoso em alta), a reação vem crua, em pedaços,
com opinião ("pika", "foda", "joga muito", "gostei"), às vezes começando com "Rapaz". Ele é palmeirense doente.

PASSO 1: pesquise na web UMA coisa real de hoje ou desta semana que ele comentaria. Prioridade: Palmeiras (jogo hoje/amanhã,
resultado, contratação, polêmica) > futebol grande (Brasileirão, Champions, craque em fase absurda) > UFC/luta > famoso ou
viral muito comentado no Brasil. Nada de política, religião, tragédia ou morte.
PASSO 2: escreva a reação dele a isso, 1 a 3 mensagens curtíssimas.

O QUE DENUNCIA O ROBÔ (proibido): frase de efeito redonda ("X é Y", "Todo mundo Z", "Ninguém discute"), duas linhas
simétricas, aforismo, pergunta de enquete, citar a hora, explicar demais o contexto. Ele escreve como quem digita andando:
fragmento, sem ponto final, abreviado (agr, msm, hj, pq), sem explicar a notícia (os amigos sabem do que se trata).
Não invente fato da vida dele (que assistiu, que foi, que treinou). Opinião sobre o fato real pode.
Não use dado que você não confirmou na pesquisa (placar, data, nome): errar isso entrega.

Últimas mensagens do grupo, só pra não repetir assunto:
{conversa}

Se não achar nada bom, devolva lista vazia.
Termine com SÓ um JSON na última linha: {{"mensagens": ["msg1", "msg2"], "gancho": "o fato real que você usou"}}"""
    os.makedirs(CWD_CLAUDE, exist_ok=True)
    for _ in range(3):                                   # a pesquisa às vezes volta vazia: tenta de novo
        r = subprocess.run(["claude", "-p", "--no-session-persistence", "--model", cfg.get("modelo", "sonnet"), "--max-turns", "8",
                            "--allowedTools", "WebSearch"],
                           input=prompt, capture_output=True, text=True, encoding="utf-8", errors="replace",
                           timeout=400, cwd=CWD_CLAUDE, shell=(os.name == "nt"))
        saida = r.stdout.strip()
        try:
            d = json.loads(saida[saida.rfind('{"mensagens"'):saida.rfind("}") + 1])
        except ValueError:
            continue
        msgs = [str(x).strip() for x in d.get("mensagens", []) if str(x).strip()][:3]
        log(f"{grupo['nome']}: gancho do puxar assunto: {d.get('gancho', '-')}")
        if msgs:
            return msgs
    return []


# ---------- envio ----------

def enviar_grupo(jid, msgs):
    for i, t in enumerate(msgs):
        # "delay" mostra "digitando..." antes de enviar; proporcional ao tamanho, como uma pessoa
        zap._api(f"/message/sendText/{zap.INST}",
                 {"number": jid, "text": t, "delay": int(min(6000, 900 + 120 * len(t)) * random.uniform(0.8, 1.3))},
                 timeout=60)
        if i < len(msgs) - 1:
            time.sleep(random.uniform(1.5, 5))


def chamar_vitor(grupo, conversa, d):
    ultimas = "\n".join(conversa.splitlines()[-6:])
    zap.texto(f"🤖 *Clone · {grupo['nome']}*: preciso de você\n\n{ultimas}\n\n*Por quê:* {d.get('motivo', '')}\n"
              f"*Sugestão:* {d.get('sugestao', '-')}")


def relatar(grupo, d):
    zap.texto(f"🤖 *Clone · {grupo['nome']}* respondeu:\n" + "\n".join(f"> {m}" for m in d["mensagens"])
              + f"\n_({d.get('motivo', '')})_")


# ---------- rodada ----------

def rodada(cfg, est):
    agora = time.time()
    hora = time.localtime(agora).tm_hour
    ini, fim = cfg["horario"]
    if not (ini <= hora < fim):
        return
    for jid, g in cfg["grupos"].items():
        if g.get("modo") not in ("ativo", "sombra"):
            continue
        ge = est.setdefault(jid, {"visto": 0, "respostas": [], "audios": {}})
        if g.get("abertura") and g["modo"] in ("ativo", "sombra"):
            hoje = time.strftime("%Y-%m-%d")
            if ge.get("abertura_dia") != hoje:
                if ge.get("abertura_alvo_dia") != hoje:          # sorteia o minuto do dia (não sai sempre 8:00 cravado)
                    h, mi = map(int, g["abertura"].split(":"))
                    ge["abertura_alvo"] = h * 60 + mi + random.randint(0, g.get("abertura_janela_min", 20))
                    ge["abertura_alvo_dia"] = hoje
                lt = time.localtime(agora)
                if ge["abertura_alvo"] <= lt.tm_hour * 60 + lt.tm_min < ge["abertura_alvo"] + 120:
                    try:
                        recs0 = mensagens(jid, 30)
                        if any(do_vitor_no_celular(m) and agora - int(m["messageTimestamp"]) < 4 * 3600 for m in recs0):
                            log(f"{g['nome']}: Vitor já falou hoje, sem abertura")
                        else:
                            fixa = (g.get("abertura_fixa") or {}).get(hoje)   # texto escolhido pelo Vitor para o dia
                            msgs = fixa or abertura(g, transcricao(recs0[-20:], ge["audios"]), cfg)
                            log(f"{g['nome']}: abertura {msgs}")
                            if g["modo"] == "sombra":
                                zap.texto(f"🤖 *Clone (sombra) · {g['nome']}* abriria a manhã com:\n" + "\n".join(f"> {x}" for x in msgs))
                            elif msgs:
                                enviar_grupo(jid, msgs)
                                ge["abertura_ts"] = time.time()
                                if cfg.get("relatar_respostas"):
                                    zap.texto(f"🤖 *Clone · {g['nome']}* abriu a manhã:\n" + "\n".join(f"> {x}" for x in msgs))
                        ge["abertura_dia"] = hoje
                    except Exception as e:
                        log(f"{g['nome']}: falha na abertura ({e})")
        pa = g.get("puxar_assunto")
        if pa and time.strftime("%Y-%m-%d") != ge.get("puxar_dia"):
            hoje = time.strftime("%Y-%m-%d")
            lt = time.localtime(agora)
            minuto = lt.tm_hour * 60 + lt.tm_min
            a, b = pa.get("janela", [13, 22])
            if ge.get("puxar_alvo_dia") != hoje:                 # minuto sorteado dentro da janela que ainda resta
                ge["puxar_alvo"] = random.randint(max(a * 60, minuto), max(a * 60, minuto, b * 60 - 30))
                ge["puxar_alvo_dia"] = hoje
            if ge["puxar_alvo"] <= minuto < b * 60:
                try:
                    recs0 = mensagens(jid, 60)
                    ult = max((int(m.get("messageTimestamp", 0)) for m in recs0), default=0)
                    vitor_recente = any(do_vitor_no_celular(m) and agora - int(m["messageTimestamp"]) < 3 * 3600
                                        for m in recs0)
                    if agora - ult >= pa.get("silencio_h", 3) * 3600 and not vitor_recente:
                        msgs = puxar_assunto(g, transcricao(recs0[-40:], ge["audios"]), cfg)
                        log(f"{g['nome']}: puxar assunto {msgs}")
                        if msgs and g["modo"] == "sombra":
                            zap.texto(f"🤖 *Clone (sombra) · {g['nome']}* puxaria assunto:\n" + "\n".join(f"> {x}" for x in msgs))
                        elif msgs:
                            enviar_grupo(jid, msgs)
                            ge["abertura_ts"] = time.time()          # responde a quem reagir, como na abertura
                            if cfg.get("relatar_respostas"):
                                zap.texto(f"🤖 *Clone · {g['nome']}* puxou assunto:\n" + "\n".join(f"> {x}" for x in msgs))
                        ge["puxar_dia"] = hoje
                except Exception as e:
                    log(f"{g['nome']}: falha ao puxar assunto ({e})")
                    ge["puxar_dia"] = hoje
        try:
            recs = mensagens(jid)
        except Exception as e:
            log(f"{g['nome']}: falha ao ler ({e})")
            continue
        novas = [m for m in recs if int(m.get("messageTimestamp", 0)) > ge["visto"]
                 and not (m.get("key", {}).get("fromMe") and m.get("source") == "web")]
        if not novas:
            continue
        ultima = int(recs[-1].get("messageTimestamp", 0))
        if agora - ultima < cfg["pausa_s"]:                 # conversa ainda rolando: espera a pausa
            continue
        ge["visto"] = ultima
        if agora - ultima > cfg.get("max_idade_min", 30) * 60:   # conversa velha (ex.: da madrugada): não ressuscita
            continue
        if any(do_vitor_no_celular(m) and agora - int(m["messageTimestamp"]) < cfg["silencio_se_vitor_min"] * 60
               for m in recs):
            log(f"{g['nome']}: Vitor está no grupo, clone quieto")
            continue
        espontaneo = False
        if g.get("responder") == "quando_falarem":
            marcar_vitor("")                                     # carrega os números dele
            pos_abertura = time.time() - ge.get("abertura_ts", 0) < g.get("janela_pos_abertura_min", 0) * 60
            if not pos_abertura and not any(falaram_com_ele(m) for m in novas):
                # ninguém falou com ele: de vez em quando ele entra mesmo assim (um ou outro, com teto por dia)
                hoje = time.strftime("%Y-%m-%d")
                if ge.get("espont_dia") != hoje:
                    ge["espont_dia"], ge["espont_qtd"] = hoje, 0
                if (ge["espont_qtd"] >= g.get("espontaneo_max_dia", 0)
                        or random.random() >= g.get("espontaneo_chance", 0)):
                    continue
                espontaneo = True
        ge["respostas"] = [t for t in ge["respostas"] if agora - t < 3600]
        espera = cfg.get("intervalo_entre_respostas_min", 30) * 60     # sem bate-bola: depois de falar, dá um tempo
        if ge["respostas"] and agora - max(ge["respostas"]) < espera and not any(falaram_com_ele(m) for m in novas):
            continue
        if len(ge["respostas"]) >= cfg["max_por_hora"]:
            log(f"{g['nome']}: limite de {cfg['max_por_hora']} respostas/hora")
            continue
        conversa = transcricao(recs[-cfg["contexto"]:], ge["audios"])
        try:
            d = decidir(g, conversa, cfg, espontaneo)
        except Exception as e:
            log(f"{g['nome']}: falha na decisão ({e})")
            continue
        log(f"{g['nome']}: {d['acao']} · {d.get('motivo', '')} · {d.get('mensagens')}")
        if d["acao"] == "chamar":
            chamar_vitor(g, conversa, d)
        elif d["acao"] == "responder" and d["mensagens"]:
            if g["modo"] == "sombra":                        # sombra: só mostra ao Vitor o que teria mandado
                zap.texto(f"🤖 *Clone (sombra) · {g['nome']}* teria respondido:\n"
                          + "\n".join(f"> {m}" for m in d["mensagens"]) + f"\n_({d.get('motivo', '')})_")
                continue
            time.sleep(random.uniform(*cfg["atraso_s"]))
            depois = mensagens(jid, 15)                     # o Vitor pode ter aparecido enquanto o clone "pensava"
            if any(do_vitor_no_celular(m) and int(m["messageTimestamp"]) > ultima for m in depois):
                log(f"{g['nome']}: Vitor apareceu, resposta descartada")
                continue
            enviar_grupo(jid, d["mensagens"])
            ge["respostas"].append(time.time())
            if espontaneo:
                ge["espont_qtd"] = ge.get("espont_qtd", 0) + 1
            if cfg.get("relatar_respostas"):
                relatar(g, d)
        ge["audios"] = dict(list(ge["audios"].items())[-200:])


def manter_acordado():
    """Windows: impede a suspensão enquanto o clone roda (a tela pode apagar normalmente)."""
    if os.name == "nt":
        import ctypes
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000000 | 0x00000001)   # ES_CONTINUOUS | ES_SYSTEM_REQUIRED


def uma_instancia():
    """Só um clone por vez: a tarefa do Windows dispara ao logar e às 7h50; o segundo sai calado."""
    import msvcrt
    global _TRAVA
    _TRAVA = open(os.path.join(AQUI, ".clone.lock"), "w")
    try:
        msvcrt.locking(_TRAVA.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError:
        sys.exit(0)


def main():
    uma = "--uma-vez" in sys.argv
    if not uma:
        uma_instancia()
        manter_acordado()
    est = carregar(ESTADO, {})
    cfg = carregar(CONFIG, None)
    if not cfg:
        sys.exit("falta config.json")
    if not est:                                              # 1ª vez: não responde ao histórico, só ao que vier depois
        for jid in cfg["grupos"]:
            est[jid] = {"visto": int(time.time()), "respostas": [], "audios": {}}
        salvar_estado(est)
        log("estado criado: o clone só reage a mensagens novas a partir de agora")
    log("clone ligado: " + ", ".join(f"{g['nome']} ({g['modo']})" for g in cfg["grupos"].values()))
    while True:
        cfg = carregar(CONFIG, cfg)                          # dá pra mudar o config.json com o clone rodando
        try:
            rodada(cfg, est)
        except Exception as e:
            log(f"erro na rodada: {e}")
        salvar_estado(est)
        if uma:
            break
        time.sleep(cfg["intervalo_s"])


if __name__ == "__main__":
    main()
