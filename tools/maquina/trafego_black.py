"""Aviso ao grupo "Tráfego mentoria Cindy" de que a página da Black Máquina Óptica foi atualizada.

Pedido do Vitor (19/11/2026): às 8h30 acordar o PC, mandar a mensagem no grupo e deixar o PC ligado.
Não responde nada no grupo. Se alguém responder em cima da mensagem ou marcar o Vitor, repassa para ele na conversa "Você".
O PC fica acordado até 23h59 e o script termina. A tarefa do Windows "ARVEX - Trafego Black 8h30" tem WakeToRun.

uso:  python tools/maquina/trafego_black.py            # manda (uma vez só) e vigia
      python tools/maquina/trafego_black.py --simular  # só imprime, não manda
"""
import ctypes, json, os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zap

GRUPO = "120363423528116211@g.us"   # Tráfego mentoria Cindy
MSGS = ["Fala, pessoal! A página já está atualizada. Vamos ver se melhora agora.",   # 3 balões, não um bloco só
        "Ainda pela manhã vamos mandar mais 5 criativos aqui.",
        "Hoje temos que ir com tudo. Máximo de criativos possíveis. Bora pra cima!"]
AQUI = os.path.dirname(os.path.abspath(__file__))
ESTADO = os.path.join(AQUI, ".trafego-black.json")
LOG = os.path.join(AQUI, "trafego-black.log")
SIMULAR = "--simular" in sys.argv
FIM = time.mktime(time.strptime(time.strftime("%Y-%m-%d") + " 23:59", "%Y-%m-%d %H:%M"))


def log(t):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(time.strftime("%d/%m %H:%M:%S · ") + t + "\n")


def manter_acordado():
    # ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED: não dorme enquanto o processo vive
    ctypes.windll.kernel32.SetThreadExecutionState(0x80000000 | 0x00000001 | 0x00000002)


def main():
    e = json.load(open(ESTADO, encoding="utf-8")) if os.path.exists(ESTADO) else {}
    if SIMULAR:
        print(GRUPO, *MSGS, sep="\n--\n")
        return
    manter_acordado()
    if not e.get("ids"):
        e = {"ids": [], "ts": int(time.time()), "repassadas": []}
        for i, msg in enumerate(MSGS):
            if i:
                time.sleep(6)
            r = zap._api(f"/message/sendText/{zap.INST}", {"number": GRUPO, "text": msg, "delay": 1500 + 40 * len(msg)})
            e["ids"].append(r["key"]["id"])
        json.dump(e, open(ESTADO, "w", encoding="utf-8"))
        log("3 mensagens enviadas no grupo de tráfego")
    eu = zap.meu_numero()
    while time.time() < FIM:
        manter_acordado()
        try:
            recs = zap._api(f"/chat/findMessages/{zap.INST}", {"where": {"key": {"remoteJid": GRUPO}}, "page": 1,
                                                               "offset": 40}, timeout=45)["messages"]["records"]
            for m in recs:
                k, msg = m.get("key", {}), m.get("message", {}) or {}
                if k.get("fromMe") or m.get("messageTimestamp", 0) <= e["ts"] or k.get("id") in e["repassadas"]:
                    continue
                txt = zap._texto_de(msg) or ""
                ctx = next((v.get("contextInfo") for v in msg.values() if isinstance(v, dict) and v.get("contextInfo")),
                           None) or m.get("contextInfo") or {}
                direto = ctx.get("stanzaId") in e["ids"] or eu in " ".join(ctx.get("mentionedJid") or []) or eu in txt
                if direto:
                    nome = m.get("pushName") or "alguém"
                    zap.texto(f"[Tráfego mentoria Cindy] {nome} falou com você:\n{txt or '(mídia/áudio)'}")
                    e["repassadas"].append(k["id"])
                    json.dump(e, open(ESTADO, "w", encoding="utf-8"))
                    log(f"repassada ao Vitor: {nome}")
        except Exception as x:
            log(f"erro na leitura: {x}")
        time.sleep(120)
    log("fim do dia, liberando o PC")


if __name__ == "__main__":
    main()
