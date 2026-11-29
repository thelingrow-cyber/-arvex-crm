"""Guarda a chave da API oficial do Instagram (Meta) para o radar. Rodar numa janela do PowerShell:
    python "C:\\Users\\Vitor Simões\\Desktop\\ARVEX\\tools\\maquina\\meta_sessao.py"
Pede o App ID, a Chave Secreta do app e o token do Graph API Explorer sem mostrar na tela, troca o token por um
de 60 dias, acha a conta @vitorsimoesb e testa. Fica em %LOCALAPPDATA%\\ARVEX\\meta.json (fora do repo). Nunca colar no chat.
"""
import datetime, getpass, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ig_oficial as g  # noqa: E402

app_id = input("ID do app (aparece no topo do painel, só números): ").strip()
segredo = getpass.getpass("Chave secreta do app (não aparece nada) e Enter: ").strip()
curto = getpass.getpass("Token do Graph API Explorer (não aparece nada) e Enter: ").strip()
if not (app_id.isdigit() and segredo and curto):
    sys.exit("Faltou algum dos três. Rode de novo.")

troca = g.get("oauth/access_token", grant_type="fb_exchange_token", client_id=app_id,
              client_secret=segredo, fb_exchange_token=curto, access_token=curto)
token = troca["access_token"]
paginas = g.get("me/accounts", fields="name,instagram_business_account{id,username}", access_token=token)["data"]
contas = [p["instagram_business_account"] for p in paginas if p.get("instagram_business_account")]
if not contas:
    sys.exit("Nenhuma conta do Instagram ligada às suas Páginas apareceu. No Explorer, marque a Página ao autorizar.")
conta = next((c for c in contas if c.get("username") == "vitorsimoesb"), contas[0])

os.makedirs(os.path.dirname(g.ARQ), exist_ok=True)
expira = datetime.date.today() + datetime.timedelta(seconds=int(troca.get("expires_in", 60 * 86400)))
json.dump({"token": token, "ig_id": conta["id"], "conta": conta.get("username"), "app_id": app_id,
           "expira": expira.isoformat()}, open(g.ARQ, "w", encoding="utf-8"))
import tempfile  # noqa: E402
teste = g.listar_oficial("hormozi", 3, tempfile.mkdtemp())
print(f"Pronto: conectado como @{conta.get('username')}, chave válida até {expira:%d/%m/%Y}. "
      f"Teste ok ({len(teste)} reels do @hormozi). Pode avisar no chat.")
