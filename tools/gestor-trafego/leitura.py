"""Leitura do gestor de tráfego: puxa os números da Meta, monta a entrada e chama o agente.

uso:
  python tools/gestor-trafego/leitura.py                 # leitura do dia de todas as óticas (vigilância)
  python tools/gestor-trafego/leitura.py --semanal       # leitura de segunda (decisões de otimização)
  python tools/gestor-trafego/leitura.py --otica <chave> # só uma ótica
  python tools/gestor-trafego/leitura.py --dados         # só mostra a entrada montada, sem chamar o agente
  python tools/gestor-trafego/leitura.py --enviar        # manda o resultado no WhatsApp "Você"

Óticas: %LOCALAPPDATA%\\ARVEX\\gestor-trafego\\clientes.json (fora do repo), lista de objetos com:
  chave, nome, conta ("act_..."), cidade, populacao, raio_km, verba_mensal, oferta, regulamento (sim/não), seguidores
Saída: %LOCALAPPDATA%\\ARVEX\\gestor-trafego\\leituras\\AAAA-MM-DD-<chave>[-semanal].md
"""
import datetime, json, os, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import meta_ads as m  # noqa: E402

CLIENTES = os.path.join(m.PASTA, "clientes.json")
SAIDA = os.path.join(m.PASTA, "leituras")
CONHECIMENTO = ["decisoes", "metodo", "criativos", "conflitos-revisados", "complemento-mercado", "lacunas"]
STATUS_CONTA = {1: "ativa", 2: "DESATIVADA", 3: "PAGAMENTO PENDENTE", 7: "em análise", 9: "carência",
                100: "fechamento pendente", 101: "fechada"}


def reais(v):
    return f"R$ {float(v or 0):,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def dados_da_otica(o, semanal):
    act = o["conta"]
    c = m.conta(act)
    hoje = datetime.date.today()
    linhas = [f"Ótica {o['nome']} · {o.get('cidade', '?')} (~{o.get('populacao', '?')} hab.) · raio {o.get('raio_km', '?')} km · "
              f"verba {reais(o.get('verba_mensal', 0))}/mês · Instagram {o.get('seguidores', '?')} seguidores",
              f"Oferta: {o.get('oferta', 'sem dado')} · regulamento: {o.get('regulamento', 'sem dado')}",
              f"Conta {act}: {STATUS_CONTA.get(c.get('account_status'), c.get('account_status'))}"
              + (f" (motivo {c.get('disable_reason')})" if c.get("disable_reason") else "")
              + f" · gerenciador: {(c.get('business') or {}).get('name', 'sem')} "
              f"(verificação: {(c.get('business') or {}).get('verification_status', 'sem dado')})"]

    camp = {x["id"]: x for x in m.campanhas(act)}
    conj = {x["id"]: x for x in m.conjuntos(act)}
    ads = {x["id"]: x for x in m.anuncios(act)}

    linhas.append("\nCampanhas e conjuntos ativos:")
    for s in conj.values():
        if s.get("effective_status") != "ACTIVE":
            continue
        cp = camp.get(s["campaign_id"], {})
        orc = s.get("daily_budget") or cp.get("daily_budget")
        apr = (s.get("learning_stage_info") or {}).get("status", "sem dado")
        t = s.get("targeting") or {}
        linhas.append(f"- {cp.get('name', '?')} [{cp.get('objective', '?')}] › {s['name']} · {reais(int(orc) / 100) if orc else '?'}/dia · "
                      f"aprendizado: {apr} · idade {t.get('age_min', '?')}-{t.get('age_max', '?')} · "
                      f"posicionamento: {','.join(t.get('publisher_platforms') or ['automático'])}")

    ontem = m.insights(act, nivel="account", periodo="yesterday")
    linhas.append(f"\nGasto de ontem: {reais(ontem[0]['spend']) if ontem else 'R$ 0,00'} · conversas ontem: {m.conversas(ontem[0]) if ontem else 0}")
    mes = m.insights(act, nivel="account", periodo="this_month")
    linhas.append(f"Gasto no mês: {reais(mes[0]['spend']) if mes else 'R$ 0,00'} (sem imposto)")

    periodo = "last_7d"
    linhas.append(f"\nPor anúncio, {periodo} (gasto · alcance · impressões · freq · CPM · CTR link · conversas · custo/conversa · "
                  f"idade do criativo · status):")
    tot_g = tot_c = 0
    for r in m.insights(act, nivel="ad", periodo=periodo):
        a = ads.get(r["ad_id"], {})
        conv = m.conversas(r)
        g = float(r.get("spend", 0))
        tot_g += g
        tot_c += conv
        idade = ""
        if a.get("created_time"):
            idade = f"{(hoje - datetime.date.fromisoformat(a['created_time'][:10])).days} dias"
        rev = " · REPROVADO: " + json.dumps(a["ad_review_feedback"], ensure_ascii=False) if a.get("ad_review_feedback") else ""
        linhas.append(f"- {r.get('ad_name')} [{r.get('adset_name')}]  {reais(g)} · {r.get('reach')} · {r.get('impressions')} · "
                      f"{float(r.get('frequency', 0)):.2f} · {reais(r.get('cpm'))} · {float(r.get('inline_link_click_ctr') or 0):.2f}% · "
                      f"{conv} · {reais(g / conv) if conv else '—'} · {idade} · {a.get('effective_status', '?')}{rev}")
    linhas.append(f"Total 7 dias: {reais(tot_g)} · {tot_c} conversas · {reais(tot_g / tot_c) if tot_c else '—'}/conversa")
    linhas.append("\nViziom: sem dado (integração com a Viziom ainda não ligada a esta leitura).")
    return "\n".join(linhas)


def montar_entrada(bloco, semanal):
    partes = [open(os.path.join(AQUI, "agente.md"), encoding="utf-8").read()]
    for nome in CONHECIMENTO:
        p = os.path.join(AQUI, "conhecimento", nome + ".md")
        if os.path.exists(p):
            partes.append(f"\n===== conhecimento/{nome}.md =====\n" + open(p, encoding="utf-8").read())
    hoje = datetime.date.today().strftime("%d/%m/%Y")
    partes.append(f"\n===== DADOS DE HOJE ({hoje}) — números reais da API da Meta =====\n{bloco}")
    if semanal:
        tarefa = ("Leitura SEMANAL (segunda): produza a Leitura do dia, os Alertas, as Propostas para aprovar "
                  "(otimização da semana, X4) e o Pedido de criativos, no formato do agente, citando as regras.")
    else:
        tarefa = ("Leitura DIÁRIA de vigilância: produza a Leitura do dia e só os Alertas e Propostas que não podem esperar "
                  "a segunda (conta, reprovação, verba, corte do 3º dia). Seja curto. Cite as regras.")
    partes.append("\nTarefa: " + tarefa)
    return "\n".join(partes)


def chamar_agente(entrada):
    r = subprocess.run(["claude", "-p"], input=entrada, capture_output=True, text=True, encoding="utf-8",
                       cwd=tempfile.gettempdir(), timeout=900)
    if r.returncode != 0:
        raise RuntimeError("agente falhou: " + (r.stderr or "")[:500])
    return r.stdout.strip()


def main():
    args = sys.argv[1:]
    semanal = "--semanal" in args or datetime.date.today().weekday() == 0
    so = args[args.index("--otica") + 1] if "--otica" in args else None
    if not m.disponivel():
        sys.exit("Sem chave da Meta. Rode tools/gestor-trafego/conectar_meta.py primeiro.")
    if not os.path.exists(CLIENTES):
        sys.exit(f"Sem óticas cadastradas em {CLIENTES}.")
    os.makedirs(SAIDA, exist_ok=True)
    for o in json.load(open(CLIENTES, encoding="utf-8")):
        if so and o["chave"] != so:
            continue
        bloco = dados_da_otica(o, semanal)
        if "--dados" in args:
            print(bloco)
            continue
        texto = chamar_agente(montar_entrada(bloco, semanal))
        arq = os.path.join(SAIDA, f"{datetime.date.today().isoformat()}-{o['chave']}{'-semanal' if semanal else ''}.md")
        open(arq, "w", encoding="utf-8").write(texto + "\n")
        print(f"{o['nome']}: {arq}")
        if "--enviar" in args:
            sys.path.insert(0, os.path.join(AQUI, "..", "maquina"))
            import zap
            zap.texto(f"📊 Tráfego · {o['nome']}\n\n{texto[:3500]}")


if __name__ == "__main__":
    main()
