"""Guarda a chave da Marketing API (token do usuário do sistema da ARVEX) e testa o acesso.

Rodar numa janela do PowerShell (a chave não aparece na tela e nunca vai para o chat):
    python "C:\\Users\\Vitor Simões\\Desktop\\ARVEX\\tools\\gestor-trafego\\conectar_meta.py"

Fica em %LOCALAPPDATA%\\ARVEX\\gestor-trafego\\meta-ads.json (fora do repo).
"""
import datetime, getpass, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import meta_ads as m  # noqa: E402

token = getpass.getpass("Cole o token do usuário do sistema (não aparece nada) e Enter: ").strip()
if len(token) < 50:
    sys.exit("Isso não parece um token. Gere de novo no Gerenciador de Negócios e rode outra vez.")

try:
    eu = m.get("me", token=token, fields="id,name")
    lista = m.contas(token=token)
except RuntimeError as e:
    sys.exit(f"A Meta recusou a chave: {e}")

os.makedirs(m.PASTA, exist_ok=True)
json.dump({"token": token, "usuario": eu.get("name"), "salvo_em": datetime.date.today().isoformat()},
          open(m.ARQ, "w", encoding="utf-8"))
STATUS = {1: "ativa", 2: "desativada", 3: "pagamento pendente", 7: "em análise", 9: "em período de carência",
          100: "fechamento pendente", 101: "fechada"}
print(f"Pronto: conectado como '{eu.get('name')}'. Contas de anúncio que a chave enxerga: {len(lista)}")
for c in lista:
    dono = (c.get("business") or {}).get("name", "sem gerenciador")
    print(f"  {c['id']}  {c.get('name')}  ·  {STATUS.get(c.get('account_status'), c.get('account_status'))}  ·  {dono}")
print("Pode avisar no chat (sem colar a chave).")
