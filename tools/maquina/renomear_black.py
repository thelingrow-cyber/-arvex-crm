"""Renomeia os grupos 'AULA: OS NOVOS DONOS' (lançamentos antigos) para o nome da Black Máquina Óptica. Pedido do Vitor, 23/11/2026.
Lista em docs/lancamento-black-maquina-optica/grupos-novos-donos.json; pula o grupo OFICIAL; 5 s entre grupos."""
import json, os, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zap
NOME = "🔒 A MÁQUINA ABRE QUARTA · 20H"
LISTA = os.path.join(os.path.dirname(__file__), "../../docs/lancamento-black-maquina-optica/grupos-novos-donos.json")
ok = falha = 0
for g in json.load(open(LISTA, encoding="utf-8")):
    if "OFICIAL" in g["nome"].upper() or g["id"] == "120363337552972943@g.us":
        continue
    try:
        zap._api(f"/group/updateGroupSubject/{zap.INST}?groupJid={urllib.parse.quote(g['id'])}", {"subject": NOME}); ok += 1
    except Exception as e:
        falha += 1; print("falhou", g["nome"], e, flush=True)
    time.sleep(5)
print(f"renomeados {ok + 1} (com o teste), falhas {falha}", flush=True)
