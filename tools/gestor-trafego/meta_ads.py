"""Cliente da Marketing API da Meta para o gestor de tráfego da Arvex Growth.

Leitura: contas, campanhas, conjuntos (com estado do aprendizado), anúncios e insights.
Escrita (pausar, ativar, orçamento): SÓ chamada depois do "pode N" do diretor; tem trava de
mudanças de orçamento por hora (a Meta bloqueia 1 h acima de 4 por conjunto).

Chave: python tools/gestor-trafego/conectar_meta.py (pede sem mostrar; fica fora do repo em
%LOCALAPPDATA%\\ARVEX\\gestor-trafego\\meta-ads.json). Versão da API: variável META_API_VERSAO ou v24.0.
"""
import json, os, time, urllib.error, urllib.parse, urllib.request

PASTA = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "ARVEX", "gestor-trafego")
ARQ = os.path.join(PASTA, "meta-ads.json")
LOG_ESCRITA = os.path.join(PASTA, "escritas.jsonl")
VERSAO = os.environ.get("META_API_VERSAO", "v24.0")
API = f"https://graph.facebook.com/{VERSAO}"
CONVERSA = "onsite_conversion.messaging_conversation_started_7d"
MAX_ORCAMENTO_HORA = 3  # a Meta aceita 4 por conjunto/hora; deixamos folga


def disponivel():
    return os.path.exists(ARQ)


def _token():
    return json.load(open(ARQ, encoding="utf-8"))["token"]


def _chamar(metodo, caminho, params, token=None):
    params = dict(params)
    params["access_token"] = token or _token()
    dados = urllib.parse.urlencode(params)
    if metodo == "GET":
        req = urllib.request.Request(f"{API}/{caminho}?{dados}")
    else:
        req = urllib.request.Request(f"{API}/{caminho}", data=dados.encode(), method="POST")
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                uso = r.headers.get("X-Ad-Account-Usage") or r.headers.get("X-Business-Use-Case")
                corpo = json.load(r)
                if uso:
                    corpo.setdefault("_uso", uso)
                return corpo
        except urllib.error.HTTPError as e:
            texto = e.read().decode("utf-8", "replace")
            try:
                err = json.loads(texto)["error"]
            except (ValueError, KeyError):
                err = {"message": texto[:300]}
            codigo = err.get("code")
            if codigo in (4, 17, 32, 613, 80000, 80004) and tentativa < 3:  # limite de uso: espera e tenta
                time.sleep(60 * (tentativa + 1))
                continue
            raise RuntimeError(f"Meta API {e.code} (código {codigo}/{err.get('error_subcode')}): {err.get('message')}") from None
    raise RuntimeError("Meta API: limite de uso persistente")


def get(caminho, token=None, **params):
    return _chamar("GET", caminho, params, token)


def todos(caminho, **params):
    """GET paginado: devolve a lista inteira de 'data'."""
    params.setdefault("limit", 200)
    saida, depois = [], None
    while True:
        if depois:
            params["after"] = depois
        r = get(caminho, **params)
        saida.extend(r.get("data", []))
        depois = (r.get("paging") or {}).get("cursors", {}).get("after")
        if not depois or not (r.get("paging") or {}).get("next"):
            return saida


# ---------- leitura ----------

def contas(token=None):
    return get("me/adaccounts", token=token, limit=200,
               fields="id,name,account_status,disable_reason,currency,timezone_name,business{id,name},amount_spent,spend_cap")["data"]


def conta(act):
    return get(act, fields="id,name,account_status,disable_reason,currency,timezone_name,business{id,name,verification_status},"
                            "amount_spent,spend_cap,balance,owner")


def campanhas(act):
    return todos(f"{act}/campaigns", fields="id,name,objective,status,effective_status,daily_budget,lifetime_budget,start_time")


def conjuntos(act):
    return todos(f"{act}/adsets", fields="id,name,campaign_id,status,effective_status,daily_budget,lifetime_budget,"
                                         "optimization_goal,destination_type,learning_stage_info,"
                                         "targeting{geo_locations,age_min,age_max,publisher_platforms,instagram_positions}")


def anuncios(act):
    return todos(f"{act}/ads", fields="id,name,adset_id,campaign_id,status,effective_status,created_time,"
                                      "ad_review_feedback,creative{id,object_type,thumbnail_url}")


def insights(act, nivel="ad", periodo="last_7d", por_dia=False):
    p = dict(level=nivel, date_preset=periodo,
             fields="ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,spend,reach,impressions,frequency,"
                    "cpm,ctr,inline_link_click_ctr,inline_link_clicks,actions,cost_per_action_type")
    if por_dia:
        p["time_increment"] = 1
    return todos(f"{act}/insights", **p)


def conversas(linha):
    """Conversas iniciadas no WhatsApp/Direct de uma linha de insights."""
    for a in linha.get("actions") or []:
        if a.get("action_type") == CONVERSA:
            return int(float(a.get("value", 0)))
    return 0


# ---------- escrita (só depois do "pode N") ----------

def _registrar(acao, objeto, detalhe):
    os.makedirs(PASTA, exist_ok=True)
    with open(LOG_ESCRITA, "a", encoding="utf-8") as f:
        f.write(json.dumps({"em": time.time(), "acao": acao, "objeto": objeto, "detalhe": detalhe}, ensure_ascii=False) + "\n")


def _orcamentos_na_ultima_hora(objeto):
    if not os.path.exists(LOG_ESCRITA):
        return 0
    agora = time.time()
    n = 0
    for linha in open(LOG_ESCRITA, encoding="utf-8"):
        e = json.loads(linha)
        if e["acao"] == "orcamento" and e["objeto"] == objeto and agora - e["em"] < 3600:
            n += 1
    return n


def mudar_status(objeto, status, aprovado_por):
    """status: PAUSED ou ACTIVE. aprovado_por: texto do OK (ex.: 'pode 4 · Vitor')."""
    assert status in ("PAUSED", "ACTIVE")
    if not aprovado_por:
        raise PermissionError("escrita sem aprovação")
    r = _chamar("POST", objeto, {"status": status})
    _registrar("status", objeto, {"status": status, "aprovado_por": aprovado_por})
    return r


def orcamento_diario(objeto, reais, aprovado_por):
    """Muda o orçamento diário (conjunto ou campanha) em reais."""
    if not aprovado_por:
        raise PermissionError("escrita sem aprovação")
    if _orcamentos_na_ultima_hora(objeto) >= MAX_ORCAMENTO_HORA:
        raise RuntimeError("trava: limite de mudanças de orçamento nesta hora; tentar depois")
    r = _chamar("POST", objeto, {"daily_budget": int(round(reais * 100))})
    _registrar("orcamento", objeto, {"reais": reais, "aprovado_por": aprovado_por})
    return r
