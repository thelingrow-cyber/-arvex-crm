"""Live "O Novo Mercado Óptico" (Cindy, 15/12/2026, 20h): imagem + texto nos grupos "Novo Mercado Óptico #N", marcando todos.
Texto e imagem vieram do grupo ARVEX (Gabriel, 15/12 10:48); negritos pedidos pelo Vitor.

uso:  python tools/maquina/grupos_novo_mercado.py <imagem.jpg> [--simular]
Pula o grupo OFICIAL (pode ser de alunos) e os grupos de 2 pessoas (gêmeos de comunidade, mesmo nome do grupo grande).
6–9 s entre grupos. Log em grupos-black.log."""
import base64, json, os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zap

AQUI = os.path.dirname(os.path.abspath(__file__))
LISTA = os.path.join(AQUI, "../../docs/lancamento-black-maquina-optica/grupos-novos-donos.json")
LOG = os.path.join(AQUI, "grupos-black.log")
TEXTO = """🚨 *É HOJE! O NOVO MERCADO ÓPTICO 2027!*

🔥 *Dono de ótica, sua loja está preparada para o que vem em 2027?*

Hoje, às 20h, Cindy Batista vai abrir o jogo sobre o que pode separar as óticas que crescem daquelas que continuam presas à guerra de preços!

🎯 *O QUE VOCÊ VAI DESCOBRIR:*

✅ *Como construir uma marca que desperta desejo* e atrai clientes com maior poder aquisitivo.

✅ *Como se diferenciar da concorrência* e valorizar suas armações.

✅ *As estratégias e oportunidades* para começar 2027 com um plano de crescimento.

⏰ *É HOJE, ÀS 20H!*

📲 O link da transmissão será enviado aqui no grupo.

🔥 Não espere janeiro para começar a preparar o futuro da sua ótica!"""


def log(t):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(time.strftime("%d/%m %H:%M:%S · ") + t + "\n")


def main():
    arq = sys.argv[1]
    grupos = [g for g in json.load(open(LISTA, encoding="utf-8")) if "OFICIAL" not in g["nome"].upper() and g["n"] > 2]
    if "--simular" in sys.argv:
        print(len(grupos), "grupos\n---\n" + TEXTO); return
    corpo = {"mediatype": "image", "mimetype": "image/jpeg", "caption": TEXTO, "fileName": "novo-mercado-optico.jpg",
             "media": base64.b64encode(open(arq, "rb").read()).decode(), "mentionsEveryOne": True}
    ok = 0
    for g in grupos:
        try:
            zap._api(f"/message/sendMedia/{zap.INST}", {"number": g["id"], **corpo}, timeout=180); ok += 1
        except Exception as e:
            log(f"novo-mercado falhou em {g['id']}: {e}")
        time.sleep(random.uniform(6, 9))
    log(f"novo-mercado: enviado em {ok}/{len(grupos)} grupos")
    print(f"enviado em {ok}/{len(grupos)} grupos", flush=True)
    zap.texto(f"[Novo Mercado] imagem + texto enviados em {ok} de {len(grupos)} grupos, marcando todos.")


if __name__ == "__main__":
    main()
