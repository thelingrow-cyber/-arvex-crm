"""Pipeline automática do CRM, parte da CONVERSA (com IA): põe cada lead na etapa que a conversa mostra.

Pedido do Vitor (08/12/2026): "tem que ir colocando onde cada lead está de acordo com o estado da conversa".
A parte dos FATOS (venda, call marcada, data de reabordar) roda sozinha no banco, de hora em hora (pipeline_fatos).

Como funciona:
  1. pipeline_para_ler (com o crachá do Follow-up): leads com mensagem nova desde a última leitura.
  2. O Claude (plano do Vitor, `claude -p`, Sonnet) lê a conversa em lotes e diz a etapa, o próximo passo e o porquê.
  3. pipeline_decidir confere as travas e aplica: não mexe no que uma pessoa moveu em 24 h; fechado só com venda;
     perdido e call sem data vão para a fila do OK; quente e fups exigem próximo passo; confiança < 0,7 → não mexe.

uso:
  python tools/maquina/pipeline.py                 # PRÉVIA: mostra o que faria, não muda nada
  python tools/maquina/pipeline.py --aplicar       # aplica
  python tools/maquina/pipeline.py --limite 40     # quantos leads por rodada (máx. 50)
  python tools/maquina/pipeline.py --teste         # confere o script sem rede e sem IA
"""
from __future__ import annotations

import datetime
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
sys.path.insert(0, os.path.join(RAIZ, "tools", "sede"))
try:
    from registrar import registrar_em_fundo as sede_evento, token_de  # noqa: E402
except Exception:  # noqa: BLE001
    def sede_evento(*_a, **_k):
        return None

    def token_de(_slug):
        return None

URL = os.environ.get("SEDE_SUPABASE_URL", "https://sgeoikzyahhdrncesbpn.supabase.co")
CHAVE_PUBLICAVEL = "sb_publishable_awL7tcTl7HMzkvHqYihHKA_JZwO_CKI"   # a mesma do app e do CRM (pública por natureza)
LOTE = 6
ETAPAS = ("novo", "contato", "call", "quente", "fup1", "fup2", "fup3", "fechado", "volta_depois", "perdido")

REGRAS = """Você organiza a pipeline comercial (WhatsApp) da operação da Cindy, no CRM da ARVEX. Para cada lead, leia a conversa e diga
em que etapa ele está DE VERDADE agora. Etapas (ids do banco):
- novo: chegou e ninguém conversou ainda.
- contato (Conversando): o SDR está conversando; não há call marcada.
- call (Agendado): a call está marcada com dia e hora.
- quente (Call feita, negociação): a call aconteceu e o closer está negociando.
- fup1 / fup2 / fup3: DEPOIS da call, quantos follow-ups o closer já mandou sem fechar (conte as mensagens da equipe depois da call
  que puxam a decisão). É contagem de toques, não de dias.
- fechado: comprou.
- volta_depois (Abordar no futuro): pediu para falar depois, OU fez a call, passou pelos follow-ups e sumiu. Silêncio não é recusa.
  Exige reabordar_em (AAAA-MM-DD): a data que o lead disse; se não disse, hoje + 30 dias.
- perdido: só um NÃO de verdade (sem dinheiro, comprou de outro, não é o perfil) ou lixo (número errado, duplicado, spam).
Regras:
- Decida pela conversa e pelas datas. Se a informação não basta, mantenha a etapa atual com confiança baixa (< 0,7).
- quente e fups exigem proximo_passo concreto e curto (até 120 caracteres), no tom de quem vai executar.
- Não invente nada que não está na conversa. "fechado" só se o lead disse que pagou ou comprou.
Responda SÓ com um array JSON, um objeto por lead, nesta forma:
[{"id": "...", "etapa": "...", "proximo_passo": "..." ou null, "reabordar_em": "AAAA-MM-DD" ou null, "motivo": "uma frase", "confianca": 0.0 a 1.0}]"""


def rpc(nome: str, corpo: dict, timeout: float = 30):
    req = urllib.request.Request(f"{URL}/rest/v1/rpc/{nome}", data=json.dumps(corpo).encode("utf-8"), method="POST",
                                 headers={"apikey": CHAVE_PUBLICAVEL, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def montar_prompt(leads: list[dict], hoje: datetime.date) -> str:
    enxuto = [{k: l.get(k) for k in ("id", "etapa", "proximo_passo", "data_call", "call_em", "tem_venda", "na_etapa_desde",
                                     "reabordar_em", "msgs_do_lead", "conversa")} for l in leads]
    return f"{REGRAS}\n\nHoje é {hoje.isoformat()}.\n\nLeads:\n{json.dumps(enxuto, ensure_ascii=False, default=str)}"


def ler_resposta(texto: str) -> list[dict]:
    """Pega o array JSON da resposta (mesmo com texto em volta) e descarta o que vier torto."""
    m = re.search(r"\[.*\]", texto, re.S)
    if not m:
        return []
    try:
        itens = json.loads(m.group(0))
    except json.JSONDecodeError:
        return []
    bons = []
    for i in itens if isinstance(itens, list) else []:
        if not isinstance(i, dict) or i.get("etapa") not in ETAPAS or not i.get("id"):
            continue
        data = i.get("reabordar_em")
        if data and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(data)):
            data = None
        try:
            conf = max(0.0, min(1.0, float(i.get("confianca", 0))))
        except (TypeError, ValueError):
            conf = 0.0
        bons.append({"id": str(i["id"]), "etapa": i["etapa"], "proximo_passo": (i.get("proximo_passo") or "")[:120] or None,
                     "reabordar_em": data, "motivo": str(i.get("motivo") or "")[:300], "confianca": conf})
    return bons


def perguntar_claude(prompt: str) -> str:
    r = subprocess.run(["claude.cmd" if os.name == "nt" else "claude", "-p", "--no-session-persistence", "--model", "sonnet"],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=RAIZ, timeout=600)
    if r.returncode:
        raise RuntimeError(f"claude falhou: {r.stderr[-300:]}")
    return r.stdout


def rodada(aplicar: bool, limite: int) -> list[tuple]:
    token = token_de("follow-up")
    if not token:
        raise SystemExit("falta o token do Follow-up: node supabase/aplicar/token.mjs gerar follow-up --rotulo 'máquina do Vitor' --gravar")
    leads = rpc("pipeline_para_ler", {"p_token": token, "p_limite": limite})
    if aplicar:
        sede_evento("follow-up", "comecou", f"pipeline: lendo {len(leads)} conversas")
    por_id = {l["id"]: l for l in leads}
    saida = []
    for i in range(0, len(leads), LOTE):
        lote = leads[i:i + LOTE]
        for d in ler_resposta(perguntar_claude(montar_prompt(lote, datetime.date.today()))):
            if d["id"] not in por_id:
                continue
            res = rpc("pipeline_decidir", {"p_token": token, "p_lead": d["id"], "p_para": d["etapa"], "p_proximo": d["proximo_passo"],
                                           "p_reabordar": d["reabordar_em"], "p_motivo": d["motivo"], "p_confianca": d["confianca"],
                                           "p_aplicar": aplicar})
            saida.append((por_id[d["id"]].get("nome", "?"), por_id[d["id"]].get("etapa"), d["etapa"], res, d["motivo"]))
    if aplicar:
        movidos = sum(1 for s in saida if str(s[3]).startswith("movido"))
        ok = sum(1 for s in saida if "OK" in str(s[3]) or "avisado" in str(s[3]))
        sede_evento("follow-up", "terminou", f"pipeline: {len(saida)} lidos, {movidos} movidos, {ok} na fila do OK")
    return saida


def _teste() -> int:
    falhas = 0

    def ok(c: bool, m: str) -> None:
        nonlocal falhas
        print(("ok     " if c else "FALHOU ") + m)
        falhas += 0 if c else 1

    r = ler_resposta('Segue:\n[{"id": "a", "etapa": "fup2", "proximo_passo": "mandar o case", "reabordar_em": null, "motivo": "2º toque", "confianca": 0.9},'
                     ' {"id": "b", "etapa": "inventada", "confianca": 1}, {"id": "c", "etapa": "volta_depois", "reabordar_em": "janeiro", "confianca": "x"}]')
    ok(len(r) == 2, "descarta etapa que não existe")
    ok(r[0]["etapa"] == "fup2" and r[0]["confianca"] == 0.9, "lê etapa e confiança")
    ok(r[1]["reabordar_em"] is None and r[1]["confianca"] == 0.0, "data torta vira null; confiança torta vira 0 (não mexe)")
    ok(ler_resposta("não sei") == [] and ler_resposta("[quebrado") == [], "resposta sem JSON não quebra")
    p = montar_prompt([{"id": "a", "etapa": "fup1", "conversa": [{"de": "lead", "texto": "oi"}], "tel": "nao-vai"}], datetime.date(2026, 12, 8))
    ok("Hoje é 2026-12-08" in p and "Silêncio não é recusa" in p, "prompt leva a data de hoje e a regra do silêncio")
    ok('"tel"' not in p, "prompt não leva o telefone do lead")
    print("\ntudo verde" if not falhas else f"\n{falhas} FALHA(S)")
    return 1 if falhas else 0


def main(argv: list[str]) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    if "--teste" in argv:
        return _teste()
    aplicar = "--aplicar" in argv
    limite = int(argv[argv.index("--limite") + 1]) if "--limite" in argv else 20
    try:
        saida = rodada(aplicar, limite)
    except urllib.error.HTTPError as e:
        print(f"a sede recusou ({e.code}): {e.read().decode('utf-8', 'replace')[:300]}")
        return 1
    for nome, de, para, res, motivo in saida:
        print(f"{nome[:28]:28} {de:>12} → {para:<12} {res}  · {motivo}")
    print(f"\n{len(saida)} leads lidos · {'APLICADO' if aplicar else 'prévia: nada mudou (use --aplicar)'}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
