"""Renomeia os grupos 'AULA: OS NOVOS DONOS' (lançamentos antigos) para o nome da Black Máquina Óptica. Pedido do Vitor, 23/11/2026.
Lista em docs/lancamento-black-maquina-optica/grupos-novos-donos.json; pula o grupo OFICIAL; 5 s entre grupos.
"{n}" no nome vira o número do grupo na ordem da lista (maior primeiro): "Novo Mercado Óptico #{n}" (15/12/2026)."""
import json, os, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zap
NOME = sys.argv[1] if len(sys.argv) > 1 else "🔒 A MÁQUINA ABRE QUARTA · 20H"
LISTA = os.path.join(os.path.dirname(__file__), "../../docs/lancamento-black-maquina-optica/grupos-novos-donos.json")
ok = falha = 0
grupos = [g for g in json.load(open(LISTA, encoding="utf-8")) if "OFICIAL" not in g["nome"].upper()]
for n, g in enumerate(grupos, 1):
    nome = NOME.replace("{n}", str(n))
    try:
        zap._api(f"/group/updateGroupSubject/{zap.INST}?groupJid={urllib.parse.quote(g['id'])}", {"subject": nome}); ok += 1
    except Exception as e:
        falha += 1; print("falhou", g["nome"], e, flush=True)
    time.sleep(5)
print(f"renomeados {ok}, falhas {falha}", flush=True)
