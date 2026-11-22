"""10 dias mais malucos da IA — mecanismo "cartão por ideia" (o do Anthropic/barco) com pele própria do Vitor:
grafite + creme + dourado, só Inter, cantoneiras douradas, barra de progresso das 3 notícias, foto/vídeo real em cada notícia.
uso: python gerar.py -> public/index.html ; render em pedaços (pouca RAM): npx hyperframes render public --workers 1 --start A --end B
"""
import json, os, html

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 6))
PAL = os.path.join(ARVEX, "tools", "video-recut", "work", "2026-11-22-video-drive", "limpeza", "palavras-editado.json")
DUR = 51.50
FPS = 30
CHEIO = [(0.0, 4.92), (31.40, 33.20), (46.72, DUR)]  # Vitor em quadro cheio
FORTES = {"33", "80", "bilhões", "hackeado", "teu.", "Nvidia", "Anthropic", "SpaceX", "regras."}

js, corpo = [], []


def T(t):
    return f"{round(t * FPS) / FPS:.4f}"


def anim(sel, kind, t, d=0.45, **k):
    if kind == "up":
        js.append(f"tl.fromTo('{sel}',{{opacity:0,y:{k.get('dist', 40)}}},{{opacity:1,y:0,duration:{d},ease:'power3.out'}},{T(t)});")
    elif kind == "pop":
        js.append(f"tl.fromTo('{sel}',{{opacity:0,scale:0.7}},{{opacity:1,scale:1,duration:{d},ease:'back.out(1.7)'}},{T(t)});")
    elif kind == "words":
        js.append(f"tl.fromTo('{sel} .w',{{opacity:0,y:22}},{{opacity:1,y:0,duration:0.35,ease:'power2.out',stagger:0.06}},{T(t)});")
    elif kind == "mask":
        js.append(f"tl.fromTo('{sel}',{{clipPath:'inset(0 100% 0 0)'}},{{clipPath:'inset(0 0% 0 0)',duration:{d},ease:'power2.inOut'}},{T(t)});")
    elif kind == "growx":
        js.append(f"tl.fromTo('{sel}',{{width:0}},{{width:{k['w']},duration:{d},ease:'power2.out'}},{T(t)});")
    elif kind == "count":
        fr, to = k.get("de", 0), k["ate"]
        js.append(f"(function(){{const o={{v:{fr}}};tl.to(o,{{v:{to},duration:{d},ease:'power2.out',onUpdate:function(){{"
                  f"const el=document.querySelector('{sel}');if(el)el.textContent=__fmt(o.v);}}}},{T(t)});}})();")
    elif kind == "out":
        js.append(f"tl.to('{sel}',{{opacity:0,duration:{d}}},{T(t)});")
    elif kind == "zoom":  # Ken Burns leve na foto
        js.append(f"tl.fromTo('{sel}',{{scale:1.0}},{{scale:{k.get('s', 1.08)},duration:{d},ease:'none'}},{T(t)});")


def palavras(txt):
    return " ".join(f'<span class="w">{html.escape(p)}</span>' for p in txt.split())


def card(cid, ini, fim, titulo, destaque, t_dest, miolo):
    sel = f'.card-host[data-card-id="{cid}"]'
    corpo.append(f'<div class="card-host clip" data-card-id="{cid}" data-start="{T(ini)}" data-duration="{T(fim - ini)}" '
                 f'data-track-index="2" style="left:0;top:0;width:1080px;height:1060px;visibility:hidden;opacity:0;">'
                 f'<div class="head"><div class="s" id="{cid}-s">{palavras(titulo)}</div>'
                 f'<div class="a" id="{cid}-a">{html.escape(destaque)}</div></div>{miolo}</div>')
    js.append(f"tl.set('{sel}',{{visibility:'visible'}},{T(ini)});")
    js.append(f"tl.fromTo('{sel}',{{opacity:0}},{{opacity:1,duration:0.25,ease:'power2.out'}},{T(ini)});")
    anim(f"#{cid}-s", "words", ini + 0.05)
    anim(f"#{cid}-a", "mask", t_dest, 0.5)
    js.append(f"tl.to('{sel}',{{opacity:0,duration:0.2,ease:'power2.in'}},{T(fim - 0.2)});")
    js.append(f"tl.set('{sel}',{{visibility:'hidden'}},{T(fim)});")


def moldura(mid, x, y, w, h, dentro, cred=""):
    return (f'<div class="moldura cant" id="{mid}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"><i></i>'
            f'<div class="in" id="{mid}-in">{dentro}</div>'
            + (f'<div class="cred">{html.escape(cred)}</div>' if cred else "") + '</div>')


def video_box(nome, ini, fim, x, y, w, h, extra="", cred=""):
    vid = f"v-{nome}-{int(ini * 10)}"
    corpo.append(f'<div class="vbox" id="{vid}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;">'
                 + moldura(f"{vid}-m", 0, 0, w, h,
                           f'<video id="{vid}-v" src="media/{nome}.mp4" muted playsinline data-start="{T(ini)}" '
                           f'data-duration="{T(fim - ini)}" data-track-index="4"></video>', cred)
                 + f'{extra}</div>')
    anim(f"#{vid}", "up", ini + 0.15, 0.5)
    js.append(f"tl.to('#{vid}',{{opacity:0,duration:0.2}},{T(fim - 0.2)});")
    return vid


# ---------------------------------------------------------------- abertura (quadro cheio + título)
corpo.append(f'<div class="veu clip" id="veu" data-start="0" data-duration="{T(4.92)}" data-track-index="3"></div>')
corpo.append(f'<div class="titulo clip" id="tit" data-start="0" data-duration="{T(4.92)}" data-track-index="5">'
             '<div class="k" id="tit-k">3 NOTÍCIAS · 1 MINUTO</div>'
             '<div class="t" id="tit-t">OS 10 DIAS MAIS <em>MALUCOS</em> DA IA</div></div>')
anim("#tit-t", "up", 0.1, 0.5, dist=30)
anim("#tit-k", "pop", 3.3, 0.35)
anim("#tit", "out", 4.7, 0.2)
anim("#veu", "out", 4.7, 0.2)

# ---------------------------------------------------------------- 01 · Nvidia
card("c01", 4.92, 11.22, "O fundador da Nvidia,", "saiu de repente", 8.4,
     moldura("c01-f", 110, 380, 430, 560, '<img id="c01-img" src="media/jensen.jpg" style="object-position:50% 20%">', "JENSEN HUANG")
     + '<div class="stat" style="left:600px;top:470px"><div class="num" id="c01-n">0</div>'
       '<div class="leg">anos <b>no comando</b></div></div>'
     + '<div class="chip red" id="c01-c" style="top:880px;left:470px;right:auto;margin:0">no meio de uma investigação</div>')
anim("#c01-f", "up", 5.1, 0.5)
anim("#c01-img", "zoom", 5.1, 6.0)
anim("#c01-n", "count", 7.4, 0.8, ate=33)
anim("#c01-c", "pop", 10.1, 0.35)

# ---------------------------------------------------------------- dossiê
card("c02", 11.22, 15.52, "O motivo, muito provavelmente:", "uma suspeita", 12.1,
     '<div class="dossie" id="c02-d" style="top:400px"><div class="tt">ARQUIVO · INVESTIGAÇÃO</div>'
     '<div class="ln">caso com uma mulher<span class="tarja" id="c02-t1"></span></div>'
     '<div class="ln">suspeita de ser<span class="tarja" id="c02-t2"></span></div>'
     '<div class="ln" style="color:#E5484D">espiã chinesa<span class="tarja" id="c02-t3"></span></div></div>'
     '<div class="carimbo" id="c02-c" style="left:560px;top:800px">SUSPEITA</div>')
anim("#c02-d", "up", 11.35, 0.45)
for k, t in enumerate((12.8, 13.3, 14.35)):
    js.append(f"tl.fromTo('#c02-t{k + 1}',{{scaleX:1}},{{scaleX:0,duration:0.35,ease:'power2.inOut'}},{T(t)});")
anim("#c02-c", "pop", 14.8, 0.3)

# ---------------------------------------------------------------- sem fundador
card("c03", 15.52, 21.72, "A empresa que mais lucrou com IA", "ficou sem fundador", 17.75,
     moldura("c03-f", 110, 400, 860, 470, '<img id="c03-img" src="media/nvidia-sede.jpg">', "SEDE DA NVIDIA · SANTA CLARA")
     + '<div class="chip" id="c03-c" style="top:830px">de um dia pro outro</div>'
     + '<div class="carimbo au" id="c03-s" style="left:440px;top:340px">só pra começar</div>')
anim("#c03-f", "up", 15.65, 0.5)
anim("#c03-img", "zoom", 15.65, 6.0, s=1.1)
anim("#c03-c", "pop", 19.1, 0.35)
anim("#c03-s", "pop", 20.4, 0.3)

# ---------------------------------------------------------------- 02 · Anthropic
card("c04", 21.72, 26.42, "A Anthropic, dona do Claude,", "maior IPO da história", 23.8,
     moldura("c04-d", 650, 640, 300, 300, '<img src="media/dario.jpg" style="object-position:40% 30%">', "DARIO AMODEI · CEO"))
video_box("pregao", 21.72, 26.42, 110, 390, 700, 420, cred="ABERTURA DE CAPITAL")
anim("#c04-d", "up", 22.6, 0.45)

card("c05", 26.42, 31.40, "Levantou mais de", "US$ 80 bilhões", 27.3,
     '<div class="grande" style="top:370px"><small>US$</small><span id="c05-n">0</span> bi</div>'
     '<div class="barras" style="top:580px">'
     '<div class="br"><div class="lab">Anthropic <span>· novembro</span></div><div class="bar au" id="c05-b1"></div></div>'
     '<div class="br"><div class="lab"><img src="media/falcon.jpg">SpaceX <span>· recorde anterior, junho</span></div>'
     '<div class="bar cz" id="c05-b2"></div></div></div>')
anim("#c05-n", "count", 27.3, 1.0, ate=80)
anim("#c05-b1", "growx", 28.7, 0.8, w=860)
anim("#c05-b2", "growx", 29.5, 0.7, w=640)

# ---------------------------------------------------------------- 03 · bancos
bancos = [("citi", "Citi", 35.5), ("jpm", "JPMorgan", 35.84), ("bofa", "Bank of America", 36.72)]
card("c06", 33.20, 38.72, "Os maiores bancos dos EUA", "mudaram as regras", 37.55,
     '<div class="trio" style="top:700px">' + "".join(
         f'<div class="bk" id="c06-{s}"><div class="ph"><img src="media/{s}.jpg"></div><div class="nm">{n}</div></div>'
         for s, n, _ in bancos) + '</div>')
video_box("bancos", 33.20, 38.72, 110, 340, 860, 320, cred="270 PARK AVE · SEDE DO JPMORGAN")
for s, _, t in bancos:
    anim(f"#c06-{s}", "up", t, 0.35, dist=24)

card("c07", 38.72, 45.22, "Um agente de IA na sua conta", "e ele errou?", 41.8,
     '<div class="fluxo" style="top:420px">'
     '<div class="no" id="c07-a"><span class="ic">🙋</span>você</div><div class="seta" id="c07-s1"></div>'
     '<div class="no" id="c07-b"><span class="ic">🤖</span>agente de IA</div><div class="seta" id="c07-s2"></div>'
     '<div class="no" id="c07-c"><span class="ic">🏦</span>sua conta</div></div>'
     '<div class="chip red alerta" id="c07-h" style="top:660px">⚠ hackeado</div>'
     '<div class="faixa" id="c07-f" style="top:800px">o problema é todo seu</div>')
anim("#c07-a", "up", 38.9, 0.35, dist=20)
anim("#c07-s1", "growx", 39.4, 0.3, w=40)
anim("#c07-b", "up", 39.6, 0.35, dist=20)
anim("#c07-s2", "growx", 40.0, 0.3, w=40)
anim("#c07-c", "up", 40.2, 0.35, dist=20)
js.append(f"tl.to('#c07-b',{{borderColor:'#E5484D',backgroundColor:'#2A1517',duration:0.25}},{T(42.0)});")
anim("#c07-h", "pop", 43.15, 0.3)
anim("#c07-f", "up", 44.0, 0.35, dist=20)

card("c08", 45.22, 46.72, "E o banco", "não resolve mais nada", 45.6,
     '<div class="carimbo" id="c08-c" style="left:470px;top:780px">POR SUA CONTA</div>')
video_box("dolares", 45.22, 46.72, 160, 380, 760, 470)
anim("#c08-c", "pop", 45.9, 0.3)

# ---------------------------------------------------------------- CTA no quadro cheio
corpo.append(f'<div class="pilula clip" id="cta" data-start="{T(48.0)}" data-duration="{T(DUR - 48.0)}" data-track-index="5">'
             'Você deixaria uma IA mexer na conta da <em>sua empresa?</em></div>')
anim("#cta", "pop", 48.1, 0.4)
corpo.append(f'<div class="comenta clip" id="com" data-start="{T(50.6)}" data-duration="{T(DUR - 50.6)}" data-track-index="6">comenta aqui ↓</div>')
anim("#com", "pop", 50.65, 0.3)

# ---------------------------------------------------------------- progresso das 3 notícias
corpo.append('<div id="prog"><div class="seg"><b id="pg1"></b></div><div class="seg"><b id="pg2"></b></div>'
             '<div class="seg"><b id="pg3"></b></div><div class="n">' + "".join(
                 f'<span id="pgn{k}" style="position:absolute;right:0;visibility:hidden">0{k}/03</span>' for k in (1, 2, 3)) + '</div></div>')
for k, (a, b) in enumerate(((4.92, 21.72), (21.72, 31.40), (31.40, 46.72))):
    js.append(f"tl.fromTo('#pg{k + 1}',{{width:'0%'}},{{width:'100%',duration:{b - a:.2f},ease:'none'}},{T(a)});")
    js.append(f"tl.set('#pgn{k + 1}',{{autoAlpha:1}},{T(a)});tl.set('#pgn{k + 1}',{{autoAlpha:0}},{T(b)});")
js.append(f"tl.fromTo('#prog',{{opacity:0}},{{opacity:1,duration:0.3}},{T(4.7)});")

# ---------------------------------------------------------------- vídeo: dividido ↔ cheio
SX, SY, SS = 100, 771.5, 880 / 1080
CLIP_S, CLIP_C = "inset(1090px 100px 0px 100px round 10px)", "inset(0px 0px 0px 0px round 0px)"
js.append(f"gsap.set('#video-wrap',{{x:0,y:0,scale:1,transformOrigin:'0 0'}});")
for a, b in CHEIO:
    if a > 0:
        js.append(f"tl.to('#video-wrap',{{x:0,y:0,scale:1,duration:0.4,ease:'power2.inOut'}},{T(a - 0.1)});")
        js.append(f"tl.to('#clipper',{{clipPath:'{CLIP_C}',duration:0.4,ease:'power2.inOut'}},{T(a - 0.1)});")
    js.append(f"tl.to('#rosto-cant',{{opacity:0,duration:0.2}},{T(max(a - 0.1, 0))});")
    if b < DUR:
        js.append(f"tl.to('#video-wrap',{{x:{SX},y:{SY},scale:{SS:.5f},duration:0.4,ease:'power2.inOut'}},{T(b - 0.1)});")
        js.append(f"tl.to('#clipper',{{clipPath:'{CLIP_S}',duration:0.4,ease:'power2.inOut'}},{T(b - 0.1)});")
        js.append(f"tl.to('#rosto-cant',{{opacity:1,duration:0.3}},{T(b + 0.25)});")

# ---------------------------------------------------------------- legenda: uma palavra por vez
w = json.load(open(PAL, encoding="utf-8"))
leg = []
for i, x in enumerate(w):
    ini = x["start"]; fim = min(w[i + 1]["start"] if i + 1 < len(w) else DUR, ini + 0.9, DUR)
    txt = x["word"].strip().rstrip(",:")
    cheio = any(a <= ini < b for a, b in CHEIO)
    cls = "pw cheio" if cheio else "pw"
    if x["word"].strip() in FORTES or txt in FORTES:
        cls += " forte"
    leg.append(f'<span class="{cls}" id="w{i}">{html.escape(txt)}</span>')
    js.append(f"tl.set('#w{i}',{{autoAlpha:1}},{T(ini)});tl.set('#w{i}',{{autoAlpha:0}},{T(fim)});")
corpo.append('<div id="leg">' + "".join(leg) + "</div>")

CSS = open(os.path.join(AQUI, "estilo.css"), encoding="utf-8").read()
pagina = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head>
<body><div id="stage" data-composition-id="talking-head-recut" data-start="0" data-duration="{DUR}" data-fps="{FPS}" data-width="1080" data-height="1920">
<div class="luz"></div><div class="riscas"></div>
<div id="clipper" style="clip-path:{CLIP_C};"><div class="video-wrapper" id="video-wrap">
<video id="bg-video" src="input-video.mp4" muted playsinline data-start="0" data-duration="{DUR}" data-track-index="1"></video></div></div>
<div class="cant" id="rosto-cant" style="opacity:0"><i></i></div>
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
