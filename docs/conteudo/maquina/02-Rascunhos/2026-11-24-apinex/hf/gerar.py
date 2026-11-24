"""APInex: molde "tutorial de ferramenta" (ref. Nick Saraev Df1c5H9P5HI).
Fundo verde quadriculado, manchete com marca-texto, janelas com alças de seleção + cursor, legenda grande no meio
(nomes em amarelo manuscrito), rosto num quadro embaixo que sai nas partes só de tela.
uso: python gerar.py -> public/index.html
"""
import os, html

AQUI = os.path.dirname(os.path.abspath(__file__))
DUR, FPS = 31.13, 30
CENAS = [("F", 0.0, 3.0), ("S", 3.0, 7.9), ("F", 7.9, 10.5), ("S", 10.5, 17.55), ("F", 17.55, 20.0), ("S", 20.0, 23.45), ("F", 23.45, DUR)]
LEG = [("Você não", .02), ("precisa", .30), ("mais", .62), ("pagar", .86), ("centenas", 1.12), ("de dólares", 1.62), ("em chave", 2.04),
       ("de API", 2.46), ("Em vez", 3.06), ("disso,", 3.32), ("usa o", 3.76), ("*APInex", 4.04), ("que dá", 4.70), ("acesso", 5.08),
       ("grátis", 5.30), ("à API", 5.60), ("de mais de", 5.94), ("15", 6.42), ("dos melhores", 6.64), ("modelos", 7.02), ("de IA", 7.50),
       ("com 3", 8.04), ("milhões", 8.50), ("de tokens", 8.74), ("pra gastar", 9.20), ("todo dia", 9.82), ("Nessa", 10.66), ("lista", 10.90),
       ("grátis", 11.18), ("tem modelos", 11.50), ("como o", 12.00), ("*GPT-6 Luna", 12.30), ("*DeepSeek V4", 13.46), ("*GLM", 14.80),
       ("*Kimi K3", 15.68), ("e muito", 16.42), ("mais", 17.08), ("É só", 17.68), ("cadastrar", 17.88), ("pegar", 18.54), ("a tua chave", 18.74),
       ("de API", 19.22), ("e colocar", 19.52), ("direto", 20.32), ("no", 20.68), ("*Claude", 20.84), ("*Codex", 21.48), ("ou o que", 21.93),
       ("você estiver", 22.27), ("usando", 22.59), ("pra agentes", 23.53), ("de IA", 24.09), ("projetos", 24.43), ("paralelos", 24.87),
       ("ou só", 25.45), ("pra testar", 25.93), ("as coisas", 26.35), ("sem gastar", 26.69), ("dinheiro", 27.27), ("Se você", 27.81),
       ("quiser", 28.05), ("o link", 28.33), ("comenta", 28.81), ("*API", 29.05), ("aqui", 29.43), ("embaixo", 29.69), ("que eu", 29.95),
       ("te mando", 30.19), ("direto", 30.45)]

js, corpo = [], []
SEL = '<div class="sel">' + "<b></b>" * 8 + "</div>"
CURSOR = ('<svg viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15.5 L12.5 22 L15.5 20.6 L12.2 14.2 L19 14 Z" fill="#fff" stroke="#111" '
          'stroke-width="1.4" stroke-linejoin="round"/></svg>')


def T(t):
    return f"{round(t * FPS) / FPS:.4f}"


def a(sel, de, para, t, d=0.4, ease="power3.out"):
    js.append(f"tl.fromTo('{sel}',{de},{{...{para},duration:{d},ease:'{ease}'}},{T(t)});")


def up(sel, t, d=0.4, dist=40):
    a(sel, f"{{opacity:0,y:{dist}}}", "{opacity:1,y:0}", t, d)


def pop(sel, t, d=0.35):
    a(sel, "{opacity:0,scale:0.8}", "{opacity:1,scale:1}", t, d, "back.out(1.8)")


def to(sel, props, t, d=0.3, ease="power2.out"):
    js.append(f"tl.to('{sel}',{{...{props},duration:{d},ease:'{ease}'}},{T(t)});")


def conta(sel, ate, t, d, pre="", suf=""):
    js.append(f"(function(){{const o={{v:0}};tl.to(o,{{v:{ate},duration:{d},ease:'power2.out',onUpdate:function(){{"
              f"document.querySelector('{sel}').textContent='{pre}'+__fmt(o.v)+'{suf}';}}}},{T(t)});}})();")


def cena(cid, ini, fim, dentro):
    corpo.append(f'<div class="cena" id="{cid}">{dentro}</div>')
    js.append(f"tl.set('#{cid}',{{visibility:'visible'}},{T(ini)});")
    if fim < DUR:
        js.append(f"tl.set('#{cid}',{{visibility:'hidden'}},{T(fim)});")


def caixa(cls, x, y, w, h, dentro, url=None, cid=""):
    barra = (f'<div class="barra"><i></i><i></i><i></i><div class="url">🔒 {url}</div></div><div class="corpo">' if url else "")
    fim = "</div>" if url else ""
    return (f'<div class="{cls}" id="{cid}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">'
            f'{SEL}{barra}{dentro}{fim}</div>')


def cursor(cid, x, y):
    return f'<div class="cursor" id="{cid}" style="left:{x}px;top:{y}px;opacity:0">{CURSOR}</div>'


def clique(cid, t):
    js.append(f"tl.to('#{cid}',{{scale:0.8,duration:0.08,yoyo:true,repeat:1}},{T(t)});")


FC = (120, 440, 840, 540)   # cartão no modo com rosto
SJ = (110, 390, 860, 920)   # janela no modo só tela

# ---------------------------------------------------------------- 1 · pare de pagar (rosto)
precos = [("Claude", "#D97757", "✱", 140), ("ChatGPT", "#10A37F", "◎", 100), ("Gemini", "#4C8DF6", "✦", 60)]
cena("s1", 0, 3.0,
     '<div class="manchete" id="s1-m">Pare de pagar por<br><span class="hl" id="s1-hl">chave de API</span></div>'
     + caixa("card", *FC, '<div class="precos">' + "".join(
         f'<div class="preco" id="s1-p{k}"><div class="ic" style="background:{c}">{i}</div><div class="nm">{n}</div>'
         f'<div class="sub">chave de API · por mês</div><div class="nao" id="s1-na{k}">não mais</div>'
         f'<div class="v" id="s1-v{k}">$0</div><div class="zero" id="s1-z{k}">$0</div><div class="risco" id="s1-r{k}"></div></div>'
         for k, (n, c, i, _) in enumerate(precos)) + '</div>', cid="s1-c"))
up("#s1-m", 0.0, 0.4, 30)
a("#s1-hl", "{clipPath:'inset(0 100% 0 0)'}", "{clipPath:'inset(0 0% 0 0)'}", 0.5, 0.4, "power2.inOut")
up("#s1-c", 0.15, 0.45)
for k, (_, _, _, v) in enumerate(precos):
    conta(f"#s1-v{k}", v, 1.1 + k * 0.12, 0.7, pre="$")
    a(f"#s1-r{k}", "{width:0}", "{width:200}", 2.2 + k * 0.08, 0.25, "power2.out")
    to(f"#s1-v{k}", "{opacity:0}", 2.55 + k * 0.08, 0.15)
    a(f"#s1-z{k}", "{opacity:0,y:20}", "{opacity:1,y:0}", 2.6 + k * 0.08, 0.25)
    to(f"#s1-na{k}", "{opacity:1}", 2.6 + k * 0.08, 0.2)
    to(f"#s1-r{k}", "{opacity:0}", 2.55 + k * 0.08, 0.1)

# ---------------------------------------------------------------- 2 · usa o APInex (só tela)
cena("s2", 3.0, 7.9,
     '<div class="logo" id="s2-l"><i>✕</i>APInex</div>'
     '<div class="pill" id="s2-p" style="opacity:0"><div class="n">15+</div><div class="t">modelos de IA<span>de graça</span></div></div>'
     + caixa("jan", *SJ,
             '<div class="marca">APInex</div><div class="lead">Uma API para todos os modelos.</div>'
             '<div class="linha"><small>PREÇO A PARTIR DE</small><b>$0</b><small>/ 1M tokens</small></div>'
             '<div class="btns"><div class="btn or" id="s2-b">Criar conta grátis</div><div class="btn">Ver modelos</div></div>'
             '<div class="chips">' + "".join(f'<div class="chip">{c}</div>' for c in
                                             ["GPT", "Claude", "Gemini", "Kimi", "DeepSeek", "GLM", "Grok", "Qwen", "Mistral", "MiniMax", "Llama"])
             + '</div>', url="apinex.bond", cid="s2-j")
     + cursor("s2-cur", 760, 1240))
pop("#s2-l", 3.0)
up("#s2-j", 3.05, 0.45)
js.append(f"tl.fromTo('#s2-j',{{scale:1}},{{scale:1.04,duration:4.8,ease:'none'}},{T(3.1)});")
a("#s2-cur", "{opacity:0,x:120,y:120}", "{opacity:1,x:0,y:0}", 4.0, 0.3)
to("#s2-cur", "{left:310,top:780}", 4.3, 0.7, "power2.inOut")
clique("s2-cur", 5.05)
to("#s2-b", "{scale:0.96}", 5.05, 0.08)
to("#s2-b", "{scale:1}", 5.15, 0.1)
to("#s2-l", "{opacity:0}", 6.25, 0.15)
pop("#s2-p", 6.35)

# ---------------------------------------------------------------- 3 · 3 milhões de tokens (rosto)
cena("s3", 7.9, 10.5,
     '<div class="pill" id="s3-p"><div class="n">15+</div><div class="t">modelos de IA<span>de graça</span></div></div>'
     + caixa("card tok", *FC,
             '<span class="rot">GRÁTIS</span> <span style="font-weight:700;font-size:24px;margin-left:8px">tokens todo dia</span>'
             '<span class="rot2" id="s3-r">↻ renova todo dia</span>'
             '<div class="big" id="s3-n">0</div><div class="trilho"><div id="s3-t"></div></div>'
             '<div class="ics">' + "".join(f"<span>{c}</span>" for c in ["GPT", "✱", "✦", "DS", "Z", "K"]) + "</div>", cid="s3-c"))
up("#s3-c", 7.95, 0.4)
conta("#s3-n", 3000000, 8.2, 1.4)
a("#s3-t", "{width:'0%'}", "{width:'100%'}", 8.2, 1.4, "power2.out")
to("#s3-r", "{opacity:1}", 9.8, 0.3)

# ---------------------------------------------------------------- 4 · lista de modelos (só tela)
MODS = [("GPT-6 Luna", "free/gpt-6-luna", "◎", 12.30), ("DeepSeek V4", "free/deepseek-v4", "DS", 13.60), ("GLM 5.3", "free/glm-5.3", "Z", 14.92),
        ("Kimi K3", "free/kimi-k3", "K", 15.86), ("MiniMax M3.1", "free/minimax-m3.1", "M", 99), ("Mimo V2.6", "free/mimo-v2.6", "X", 99)]
cena("s4", 10.5, 17.55,
     '<div class="manchete" id="s4-m" style="top:262px">Modelos <span class="hl">grátis</span></div>'
     + caixa("jan", *SJ, '<div class="tit">Modelos grátis <small>no APInex</small></div>' + "".join(
         f'<div class="mod" id="s4-m{k}"><div class="ic">{i}</div><div class="nm">{n}<small>{s}</small></div><div class="free">FREE</div></div>'
         for k, (n, s, i, _) in enumerate(MODS)) + '<div class="chips" id="s4-mais" style="opacity:0">' + "".join(
         f'<div class="chip">{c} <span style="color:#3BD671">FREE</span></div>' for c in ["Gemini 3.8 Flash", "Claude Sonnet", "Qwen 4", "Llama 5"]) + "</div>",
         url="apinex.bond/models", cid="s4-j"))
up("#s4-m", 10.5, 0.35, 24)
up("#s4-j", 10.55, 0.45)
for k in range(len(MODS)):
    up(f"#s4-m{k}", 10.9 + k * 0.12, 0.3, 20)
for k, (_, _, _, t) in enumerate(MODS):
    if t < 99:
        js.append(f"tl.set('#s4-m{k}',{{borderColor:'#FFD43B',backgroundColor:'#24221A'}},{T(t)});")
        if k:
            js.append(f"tl.set('#s4-m{k - 1}',{{borderColor:'rgba(0,0,0,0)',backgroundColor:'#1A1B1E'}},{T(t)});")
js.append(f"tl.set('#s4-m3',{{borderColor:'rgba(0,0,0,0)',backgroundColor:'#1A1B1E'}},{T(16.6)});")
up("#s4-mais", 16.6, 0.35, 20)

# ---------------------------------------------------------------- 5 · cadastra e pega a chave (rosto)
cena("s5", 17.55, 20.0,
     '<div class="manchete" id="s5-m">É só <span class="hl">cadastrar</span></div>'
     + caixa("card login", *FC, '<div class="marca" style="font-size:34px">APInex</div><div class="lead">Continuar com Google</div>'
             '<div class="mini">UMA CONTA, SEM SENHA PRA DECORAR</div><div class="g" id="s5-g">G  Continuar com Google</div>', cid="s5-a")
     + caixa("card chave", *FC, '<div class="lead" style="margin-top:0">Chaves de API</div><div class="base">BASE URL</div>'
             '<div class="campo">https://api.apinex.bond/v1</div><div class="base">API KEY</div>'
             '<div class="campo">sk-apx-••••••••••••7f3c<span class="cp" id="s5-cp">Copiar</span><span class="cp" id="s5-ok" style="background:#3BD671;display:none">Copiado ✓</span></div>', cid="s5-b")
     + cursor("s5-cur", 560, 900))
up("#s5-a", 17.6, 0.35)
a("#s5-cur", "{opacity:0}", "{opacity:1}", 17.7, 0.2)
to("#s5-cur", "{left:520,top:830}", 17.75, 0.3)
clique("s5-cur", 18.1)
to("#s5-a", "{opacity:0,y:-30}", 18.45, 0.2)
js.append(f"gsap.set('#s5-b',{{opacity:0}});")
up("#s5-b", 18.55, 0.3)
to("#s5-cur", "{left:830,top:880}", 18.7, 0.4, "power2.inOut")
clique("s5-cur", 19.35)
js.append(f"tl.set('#s5-cp',{{display:'none'}},{T(19.4)});tl.set('#s5-ok',{{display:'inline'}},{T(19.4)});")
to("#s5-m", "{opacity:0}", 18.5, 0.15)

# ---------------------------------------------------------------- 6 · coloca no Claude Code / Codex (só tela)
INT = [("Como conectar o APInex no Claude Code em 60 segundos", 20.84), ("Como conectar o APInex no Codex CLI em 60 segundos", 21.48),
       ("Como conectar o APInex no Cursor em 60 segundos", 99), ("Como conectar o APInex no VS Code em 60 segundos", 99)]
cena("s6", 20.0, 23.45,
     '<div class="manchete" id="s6-m" style="top:262px">Cola <span class="hl">onde você usa</span></div>'
     + caixa("jan", *SJ, '<div class="tit">Integrações <small>IDE e agentes</small></div>' + "".join(
         f'<div class="mod" id="s6-i{k}"><div class="ic" style="font-size:22px">{"⌘" if k % 2 else "›_"}</div>'
         f'<div class="nm" style="font-size:30px">{html.escape(n)}<small>guia rápido · ler</small></div></div>' for k, (n, _) in enumerate(INT)),
         url="apinex.bond/integrations", cid="s6-j"))
up("#s6-m", 20.0, 0.3, 24)
up("#s6-j", 20.05, 0.4)
for k, (_, t) in enumerate(INT):
    up(f"#s6-i{k}", 20.3 + k * 0.1, 0.3, 20)
    if t < 99:
        js.append(f"tl.set('#s6-i{k}',{{borderColor:'#FFD43B',backgroundColor:'#24221A'}},{T(t)});")
        if k:
            js.append(f"tl.set('#s6-i{k - 1}',{{borderColor:'rgba(0,0,0,0)',backgroundColor:'#1A1B1E'}},{T(t)});")

# ---------------------------------------------------------------- 7 · pra que serve (rosto)
USOS = [("🤖", "Agentes de IA", 23.6), ("🧪", "Projetos paralelos", 24.45), ("🧭", "Testar sem gastar", 25.95)]
cena("s7", 23.45, 27.75,
     '<div class="manchete" id="s7-m">Perfeito <span class="hl">pra</span></div>'
     + caixa("card", *FC, '<div class="uso">' + "".join(
         f'<div class="u" id="s7-u{k}"><span>{i}</span>{n}<em>$0</em></div>' for k, (i, n, _) in enumerate(USOS)) + "</div>", cid="s7-c"))
up("#s7-c", 23.5, 0.35)
for k, (_, _, t) in enumerate(USOS):
    up(f"#s7-u{k}", t, 0.35, 24)

# ---------------------------------------------------------------- 8 · comenta API (rosto)
cena("s8", 27.75, DUR,
     '<div class="manchete" id="s8-m">Comenta <span class="hl">API</span></div>'
     + caixa("card coment", *FC, '<div class="post"><div class="av"></div><div><div style="font-weight:700;font-size:30px">vitorsimoesb</div>'
             '<div style="color:#8E8F95;font-size:22px">quer o link? é só comentar</div></div></div>'
             '<div class="caixa">💬 <span class="tx" id="s8-t0" style="display:none">A</span><span class="tx" id="s8-t1" style="display:none">AP</span><span class="tx" id="s8-t2" style="display:none">API</span><span class="cur"></span><span class="env" id="s8-e">Publicar</span></div>'
             '<div class="bolha" id="s8-b">Te mando o link na hora <b>✓</b></div>', cid="s8-c")
     + cursor("s8-cur", 860, 1000))
up("#s8-m", 27.8, 0.3, 24)
up("#s8-c", 27.85, 0.35)
for k, t in enumerate((29.05, 29.15, 29.25)):
    js.append(f"tl.set('#s8-t{k}',{{display:'inline'}},{T(t)});")
    if k:
        js.append(f"tl.set('#s8-t{k - 1}',{{display:'none'}},{T(t)});")
a("#s8-cur", "{opacity:0}", "{opacity:1}", 29.4, 0.2)
to("#s8-cur", "{left:830,top:760}", 29.45, 0.4, "power2.inOut")
clique("s8-cur", 29.95)
up("#s8-b", 30.15, 0.3, 20)

# ---------------------------------------------------------------- rosto: entra e sai
js.append("gsap.set('#rosto',{y:0});")
for m, ini, fim in CENAS:
    if m == "S":
        to("#rosto", "{y:760}", ini - 0.05, 0.35, "power2.in")
        to("#rosto", "{y:0}", fim - 0.05, 0.4, "power3.out")

# ---------------------------------------------------------------- legenda grande
leg = []
for i, (txt, ini) in enumerate(LEG):
    fim = min(LEG[i + 1][1] if i + 1 < len(LEG) else DUR, ini + 1.1, DUR)
    nome = txt.startswith("*")
    txt = txt.lstrip("*")
    modo = next(m for m, a_, b_ in CENAS if a_ <= ini < b_)
    top = 1015 if modo == "F" else 1365
    if nome:
        top -= 12
    leg.append(f'<div class="pw{" nome" if nome else ""}" id="w{i}" style="top:{top}px">{html.escape(txt)}</div>')
    js.append(f"tl.set('#w{i}',{{autoAlpha:1}},{T(ini)});tl.set('#w{i}',{{autoAlpha:0}},{T(fim)});")
    js.append(f"tl.fromTo('#w{i}',{{scale:0.85}},{{scale:1,duration:0.15,ease:'back.out(2)'}},{T(ini)});")
corpo.append('<div id="leg">' + "".join(leg) + "</div>")

CSS = open(os.path.join(AQUI, "estilo.css"), encoding="utf-8").read()
pagina = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head>
<body><div id="stage" data-composition-id="talking-head-recut" data-start="0" data-duration="{DUR}" data-fps="{FPS}" data-width="1080" data-height="1920">
<div class="grid"></div><div class="arco"></div>
<div id="rosto"><div class="in"><video id="bg-video" src="input-video.mp4" muted playsinline data-start="0" data-duration="{DUR}" data-track-index="1"></video></div>{SEL}</div>
<audio id="source-audio" src="input-video.mp4" data-start="0" data-duration="{DUR}" data-track-index="10" data-volume="1"></audio>
{chr(10).join(corpo)}
<script src="vendor/gsap.min.js"></script>
<script>(function(){{
window.__fmt=function(v){{v=Math.round(v);return String(v).replace(/\\B(?=(\\d{{3}})+(?!\\d))/g,'.');}};
const tl=window.gsap.timeline({{paused:true}});
{chr(10).join(js)}
window.__timelines=window.__timelines||{{}};window.__timelines["talking-head-recut"]=tl;
}})();</script>
</div></body></html>"""
open(os.path.join(AQUI, "public", "index.html"), "w", encoding="utf-8").write(pagina)
print("ok", len(js), "comandos")
