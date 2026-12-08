"""Gerente: junta o que está esperando o Vitor em todas as frentes e escreve UMA mensagem (a "fila do seu OK").

Molde do Alan (docs/aprendizados-ia/engenharia-reversa-organizacao-alan.md). A ficha que o Claude obedece está em
docs/organizacao/gerente/ficha.md.

Fontes (lidas aqui, em Python, e entregues ao Claude num dossiê):
  1. estado do maestro (tools/maquina/.estado.json): roteiros e vídeos mandados no WhatsApp ainda sem resposta
  2. docs/sessions/CURRENT.md: as atualizações mais recentes ("próximo passo: revisão do Vitor" etc.)
  3. ações abertas ("- [ ]") das aulas em docs/aprendizados-ia/aulas/
  4. docs/organizacao/pendencias/*.md: o que cada frente anotou
  5. pastas de output/ mexidas nos últimos 10 dias (peças prontas que podem estar paradas)

uso:
  python tools/maquina/gerente.py            # PRÉVIA: escreve a fila em docs/organizacao/gerente/filas/ e mostra no terminal
  python tools/maquina/gerente.py --dossie   # mostra só o dossiê (sem chamar o Claude)

Ainda NÃO envia pelo WhatsApp: antes, o maestro precisa reconhecer a resposta "pode A" como resposta ao gerente, para
ela não cair no único vídeo ou roteiro esperando resposta (regra de ligação do maestro).
"""
import datetime, glob, json, os, re, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
FICHA = os.path.join(RAIZ, "docs", "organizacao", "gerente", "ficha.md")
FILAS = os.path.join(RAIZ, "docs", "organizacao", "gerente", "filas")
PENDENCIAS = os.path.join(RAIZ, "docs", "organizacao", "pendencias")
ESPERANDO = {"enviado", "previa"}           # status do maestro que ainda dependem de resposta do Vitor

# eventos na sede (SA-6 · 4.5): nunca derruba nem atrasa este script; sem token na máquina, só anota no log local
try:
    sys.path.insert(0, os.path.join(RAIZ, "tools", "sede"))
    from registrar import registrar_em_fundo as sede_evento, pedir_ok  # noqa: E402
except Exception:  # noqa: BLE001
    def sede_evento(*_a, **_k):
        return None

    def pedir_ok(*_a, **_k):
        return False


def itens_da_fila(msg):
    """Separa a mensagem do gerente (formato fixo da ficha) em itens da fila do OK, sem IA (SA-7 · 5.3).
    "Só você decide": linhas "1. *Nome:* resto" → so_voce. "Eu resolvo, com o seu ok": linhas "A. ação" → ia_resolve."""
    itens, bloco = [], None
    for linha in msg.splitlines():
        s = linha.strip()
        low = s.lower().replace("*", "")
        if low.startswith("só você decide") or low.startswith("so voce decide"):
            bloco = "so_voce"; continue
        if low.startswith("eu resolvo"):
            bloco = "ia_resolve"; continue
        if low.startswith("ressalvas") or low.startswith("responda"):
            bloco = None; continue
        m = re.match(r"^(\d{1,2}|[A-Z])[.)]\s+(.+)$", s)
        if not bloco or not m:
            continue
        corpo = m.group(2).strip()
        n = re.match(r"^\*([^*]{1,80}?):?\*:?\s*(.*)$", corpo)       # "*Nome curto:* o que falta"
        titulo, detalhe = (n.group(1).strip(" :"), n.group(2).strip()) if n else (corpo.replace("*", ""), "")
        c = re.search(r"\b([A-Z]{2,4}-\d{1,4})\b", corpo)
        itens.append({"decide": bloco, "titulo": titulo[:200], "detalhe": detalhe[:1000] or None, "tarefa": c.group(1) if c else None})
    return itens[:12]


def _maestro():
    try:
        itens = json.load(open(os.path.join(AQUI, ".estado.json"), encoding="utf-8")).get("itens", {})
    except (OSError, ValueError):
        return "(estado do maestro indisponível)"
    linhas = []
    for v in itens.values():
        if v.get("status") in ESPERANDO:
            pasta = (v.get("pasta") or "").replace("\\", "/").rsplit("/", 1)[-1]
            linhas.append(f"- {v.get('tipo')} {v.get('codigo')} · dia {v.get('dia')} · status {v.get('status')} · {pasta}")
    return "\n".join(linhas) or "(nada esperando resposta no WhatsApp)"


def _current(limite=24000):
    try:
        txt = open(os.path.join(RAIZ, "docs", "sessions", "CURRENT.md"), encoding="utf-8").read()
    except OSError:
        return "(CURRENT.md indisponível)"
    return txt[:limite]


def _aulas():
    arqs = sorted(glob.glob(os.path.join(RAIZ, "docs", "aprendizados-ia", "aulas", "*.md")))
    total, detalhe = 0, []
    for i, a in enumerate(arqs):
        abertas = [l.strip() for l in open(a, encoding="utf-8") if l.startswith("- [ ]")]
        total += len(abertas)
        if abertas and i >= len(arqs) - 2:                       # as 2 aulas mais novas vão por extenso
            detalhe.append(f"{os.path.basename(a)}:\n" + "\n".join(abertas))
    return f"{total} ações abertas em {len(arqs)} aulas. As das 2 mais novas:\n\n" + "\n\n".join(detalhe)


def _pendencias():
    partes = []
    for a in sorted(glob.glob(os.path.join(PENDENCIAS, "*.md"))):
        if os.path.basename(a).lower() == "readme.md":
            continue
        corpo = open(a, encoding="utf-8").read().strip()
        if corpo:
            partes.append(f"### {os.path.basename(a)}\n{corpo}")
    return "\n\n".join(partes) or "(nenhuma frente anotou pendência ainda)"


def _output(dias=10):
    corte = datetime.datetime.now().timestamp() - dias * 86400
    linhas = []
    for d in glob.glob(os.path.join(RAIZ, "output", "*", "*")):
        if os.path.isdir(d) and os.path.getmtime(d) >= corte:
            quando = datetime.datetime.fromtimestamp(os.path.getmtime(d)).strftime("%d/%m")
            linhas.append(f"- {os.path.relpath(d, RAIZ).replace(os.sep, '/')} (mexida em {quando})")
    return "\n".join(sorted(linhas)) or "(nada)"


def dossie():
    hoje = datetime.date.today().strftime("%d/%m/%Y")
    return (f"# Dossiê de {hoje}\n\n"
            f"## 1. Mandado no WhatsApp e sem resposta (maestro)\n{_maestro()}\n\n"
            f"## 2. Pendências anotadas pelas frentes\n{_pendencias()}\n\n"
            f"## 3. Peças em output/ mexidas nos últimos 10 dias\n{_output()}\n\n"
            f"## 4. Ações abertas das aulas\n{_aulas()}\n\n"
            f"## 5. Registro de sessões (CURRENT.md, do mais novo para o mais velho; só o começo)\n{_current()}\n")


def fila():
    prompt = (open(FICHA, encoding="utf-8").read() + "\n\n---\n\n" + dossie() +
              "\n\n---\n\nEscreva agora a mensagem de hoje, exatamente no formato da ficha. Responda só com a mensagem.")
    sede_evento("gerente", "comecou", "montando a fila do OK de hoje")
    r = subprocess.run(["claude.cmd", "-p", "--no-session-persistence", "--model", "sonnet", "--allowedTools", "Read"],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=RAIZ, timeout=900)
    saida = r.stdout.strip()
    if r.returncode or not saida:
        sede_evento("gerente", "erro", "o Claude não devolveu a fila")
        raise RuntimeError(f"claude falhou no gerente: {r.stderr[-400:]}")
    os.makedirs(FILAS, exist_ok=True)
    destino = os.path.join(FILAS, f"{datetime.date.today():%Y-%m-%d}.md")
    open(destino, "w", encoding="utf-8").write(saida + "\n")
    itens = itens_da_fila(saida)
    gravados = sum(bool(pedir_ok("gerente", "vitor", i["titulo"], i["detalhe"], i["tarefa"], i["decide"])) for i in itens)
    sede_evento("gerente", "terminou", f"fila do OK escrita: {len(itens)} itens, {gravados} na sede (WhatsApp segue desligado)")
    return saida, destino


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if "--dossie" in sys.argv:
        print(dossie())
    else:
        msg, onde = fila()
        print(msg)
        print(f"\n(salvo em {os.path.relpath(onde, RAIZ)}; nada foi enviado)")
