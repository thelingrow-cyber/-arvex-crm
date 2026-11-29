"""Coleta pela API OFICIAL do Instagram (Graph API · Business Discovery), grátis, pela conta @vitorsimoesb.

Business Discovery mostra os posts de qualquer perfil PROFISSIONAL: curtidas, comentários, legenda, data e o
vídeo (media_url) na maioria dos reels. Não mostra views; o radar mede o viral por curtidas nesses perfis.
Limite: 200 chamadas/hora (usamos ~30/dia). Perfil pessoal ou erro → quem chama cai na Apify.

Chave: python tools/maquina/meta_sessao.py  (pede sem mostrar; fica em %LOCALAPPDATA%\\ARVEX\\meta.json, fora do repo)
"""
import json, os, re, urllib.parse, urllib.request

ARQ = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "ARVEX", "meta.json")
API = "https://graph.facebook.com/v21.0"
CAMPOS_MIDIA = "id,caption,like_count,comments_count,media_type,media_product_type,media_url,permalink,timestamp"


def disponivel():
    return os.path.exists(ARQ)


def _cfg():
    return json.load(open(ARQ, encoding="utf-8"))


def get(caminho, **params):
    params.setdefault("access_token", _cfg()["token"])
    url = f"{API}/{caminho}?{urllib.parse.urlencode(params)}"
    try:
        return json.load(urllib.request.urlopen(url, timeout=60))
    except urllib.error.HTTPError as e:
        corpo = e.read().decode("utf-8", "replace")
        try:
            msg = json.loads(corpo)["error"]["message"]
        except (ValueError, KeyError):
            msg = corpo[:200]
        raise RuntimeError(f"Graph API {e.code}: {msg}") from None


def _item(m, usuario):
    sc = re.search(r"/(?:reels?|p|tv)/([\w-]+)", m.get("permalink") or "")
    video = m.get("media_type") == "VIDEO"
    return {
        "shortCode": sc.group(1) if sc else m["id"],
        "ownerUsername": usuario,
        "timestamp": (m.get("timestamp") or "")[:19] + "Z",
        "isPinned": False,  # a API não informa fixado; o radar ignora reel muito antigo
        "videoPlayCount": None, "videoViewCount": None,  # Business Discovery não expõe views
        "likesCount": m.get("like_count"),
        "commentsCount": m.get("comments_count"),
        "videoDuration": 0,
        "caption": m.get("caption") or "",
        "videoUrl": m.get("media_url") if video else None,
        "_reel": m.get("media_product_type") == "REELS" or video,
    }


def listar_oficial(usuario, limite, cache):
    arq = os.path.join(cache, "oficial.json")
    if os.path.exists(arq):
        return json.load(open(arq, encoding="utf-8"))
    campos = f"business_discovery.username({usuario}){{media.limit({limite * 2}){{{CAMPOS_MIDIA}}}}}"
    d = get(_cfg()["ig_id"], fields=campos)
    midias = d["business_discovery"].get("media", {}).get("data", [])
    itens = [x for x in (_item(m, usuario) for m in midias) if x.pop("_reel")][:limite]
    if not itens:
        raise RuntimeError("perfil sem reels pela API")
    json.dump(itens, open(arq, "w", encoding="utf-8"), ensure_ascii=False)
    return itens
