"""Jensen voltou: molde "cartão por ideia" com a pele própria (grafite + creme + dourado, só Inter, cantoneiras).
Abertura com figura forte + nome + título; gráfico da ação; Jobs e Altman; marcador dos 3 fundadores no topo.
uso: python gerar.py -> public/index.html ; render em pedaços: npx hyperframes render public --workers 1 --start A --end B
"""
import json, os, html

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 6))
PAL = os.path.join(ARVEX, "tools", "video-recut", "work", "2026-11-24-jensen-voltou", "limpeza", "palavras-editado.json")
DUR = 62.30
FPS = 30
CHEIO = [(31.50, 35.15), (57.10, DUR)]  # Vitor em quadro cheio
FORTES = {"império", "NVIDIA", "traição", "terço", "31%", "nome", "1985", "5", "dias", "direção", "gosto", "coragem", "grande", "forte?"}
TROCA = {"Jason": "Jensen", "Sando": "Sam", "em@54.06": "e"}

js, corpo = [], []


def T(t):
    return f"{round(t * FPS) / FPS:.4f}"


def anim(sel, kind, t, d=0.45, **k):
    if kind == "up":
        js.append(f"tl.fromTo('{sel}',{{opacity:0,y:{k.get('dist', 40)}}},{{opacity:1,y:0,duration:{d},ease:'power3.out'}},{T(t)});")
    elif kind == "pop":
        js.append(f"tl.fromTo('{sel}',{{opacity:0,scale:0.7}},{{opacity:1,scale:1,duration:{d},ease:'back.out(1.7)'}},{T(t)});")
    elif kind == "slam":  # carimbo batendo
        js.append(f"tl.fromTo('{sel}',{{opacity:0,scale:1.8}},{{opacity:1,scale:1,duration:{d},ease:'power4.in'}},{T(t)});")
    elif kind == "words":
        js.append(f"tl.fromTo('{sel} .w',{{opacity:0,y:22}},{{opacity:1,y:0,duration:0.35,ease:'power2.out',stagger:0.06}},{T(t)});")
    elif kind == "mask":
        js.append(f"tl.fromTo('{sel}',{{clipPath:'inset(0 100% 0 0)'}},{{clipPath:'inset(0 0% 0 0)',duration:{d},ease:'power2.inOut'}},{T(t)});")
    elif kind == "growx":
        js.append(f"tl.fromTo('{sel}',{{width:0}},{{width:{k['w']},duration:{d},ease:'power2.out'}},{T(t)});")
    elif kind == "growy":
        js.append(f"tl.fromTo('{sel}',{{height:0}},{{height:{k['h']},duration:{d},ease:'power2.out'}},{T(t)});")
    elif kind == "count":
        fr, to, pre, suf = k.get("de", 0), k["ate"], k.get("pre", ""), k.get("suf", "")
        js.append(f"(function(){{const o={{v:{fr}}};tl.to(o,{{v:{to},duration:{d},ease:'power2.out',onUpdate:function(){{"
                  f"const el=document.querySelector('{sel}');if(el)el.textContent='{pre}'+__fmt(o.v)+'{suf}';}}}},{T(t)});}})();")
    elif kind == "out":
        js.append(f"tl.to('{sel}',{{opacity:0,duration:{d}}},{T(t)});")
    elif kind == "zoom":
        js.append(f"tl.fromTo('{sel}',{{scale:{k.get('de', 1.0)}}},{{scale:{k.get('s', 1.08)},duration:{d},ease:'none'}},{T(t)});")
    elif kind == "draw":  # linha SVG com pathLength=1
        js.append(f"tl.fromTo('{sel}',{{strokeDashoffset:1.1}},{{strokeDashoffset:0,duration:{d},ease:'power1.inOut'}},{T(t)});")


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


def grafico(gid, top, pontos, cor, rotulo, num_id, num_cor):
    d = "M" + " L".join(f"{x},{y}" for x, y in pontos)
    grade = "".join(f'<line class="grade" x1="0" x2="860" y1="{y}" y2="{y}"/>' for y in (100, 180, 260, 340))
    return (f'<div class="graf" id="{gid}" style="top:{top}px"><div class="rt">{rotulo}</div>'
            f'<svg viewBox="0 0 860 400">{grade}<path id="{gid}-p" d="{d}" fill="none" stroke="{cor}" stroke-width="7" '
            f'stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/></svg>'
            f'<div class="num" id="{num_id}" style="color:{num_cor}">0%</div></div>')


# ---------------------------------------------------------------- abertura: figura forte + nome + título (Vitor embaixo)
A_FIM = 10.40
corpo.append(f'<div class="abre clip" id="abre" data-start="0" data-duration="{T(A_FIM)}" data-track-index="5">'
             '<div class="k" id="ab-k">O CASO NVIDIA</div>'
             + moldura("ab-f", 250, 135, 580, 545, '<img id="ab-img" src="media/jensen26.jpg" style="object-position:50% 18%;filter:grayscale(1) contrast(1.15)">',
                       "FOTO: ANDERS EIDESVIK · CC BY-SA")
             + '<div class="placa" id="ab-n">JENSEN HUANG <span>· FUNDADOR DA NVIDIA</span></div>'
             '<div class="t" id="ab-t">SAIU POR UMA TRAIÇÃO.<br><em>VOLTOU EM 10 DIAS.</em></div>'
             '<div class="carimbo" id="ab-c1" style="left:300px;top:300px">PAPO DE INTERNET</div>'
             '<div class="carimbo" id="ab-c2" style="left:420px;top:520px">TRAIÇÃO</div></div>')
anim("#ab-f", "pop", 0.0, 0.5)
anim("#ab-img", "zoom", 0.0, A_FIM, de=1.12, s=1.0)
anim("#ab-n", "up", 0.45, 0.4, dist=20)
anim("#ab-t", "up", 0.7, 0.5, dist=30)
anim("#ab-k", "pop", 1.5, 0.35)
anim("#ab-c1", "slam", 6.1, 0.22)
anim("#ab-c1", "out", 7.5, 0.2)
anim("#ab-c2", "slam", 7.7, 0.22)
js.append(f"tl.to('#ab-img',{{filter:'grayscale(0) contrast(1.05)',duration:0.6}},{T(8.6)});")
anim("#abre", "out", A_FIM - 0.25, 0.25)

# ---------------------------------------------------------------- Nvidia
card("c01", 10.44, 14.70, "O Jensen Huang admitiu", "que teve um caso", 13.1,
     '<div class="dossie" id="c01-d" style="top:380px"><div class="tt">NVIDIA · 8 DE NOVEMBRO</div>'
     '<div class="ln">admitiu um caso<span class="tarja" id="c01-t1"></span></div>'
     '<div class="ln">saiu do cargo de CEO<span class="tarja" id="c01-t2"></span></div>'
     '<div class="ln" style="color:#E5484D">investigação aberta<span class="tarja" id="c01-t3"></span></div></div>')
anim("#c01-d", "up", 10.6, 0.45)
for k, t in enumerate((12.0, 13.2, 13.9)):
    js.append(f"tl.fromTo('#c01-t{k + 1}',{{scaleX:1}},{{scaleX:0,duration:0.35,ease:'power2.inOut'}},{T(t)});")

card("c02", 14.73, 19.35, "O conselho colocou", "a diretora financeira", 15.6,
     moldura("c02-f", 110, 380, 380, 500, '<img id="c02-img" src="media/kress.png" style="object-position:50% 15%">', "COLETTE KRESS")
     + '<div class="stat" style="left:540px;top:470px"><div class="leg" style="font-size:30px;letter-spacing:4px">CEO INTERINA</div>'
       '<div class="num" style="font-size:64px;letter-spacing:-2px;margin-top:10px">Colette<br>Kress</div></div>'
     + '<div class="carimbo" id="c02-c" style="left:420px;top:780px">ELE NÃO VOLTA</div>')
anim("#c02-f", "up", 14.85, 0.5)
anim("#c02-img", "zoom", 14.85, 4.5)
anim("#c02-c", "slam", 18.4, 0.22)

QUEDA = [(30, 120), (110, 150), (170, 135), (240, 190), (300, 175), (370, 240), (440, 225), (520, 285), (590, 270), (660, 320), (740, 305), (830, 350)]
card("c03", 19.39, 24.44, "Só que a ação", "foi derretendo", 20.1,
     grafico("c03-g", 400, QUEDA, "#E5484D", "AÇÃO DA NVIDIA · DESDE 8/NOV", "c03-n", "#E5484D")
     + '<div class="chip red" id="c03-c" style="top:850px">quase um terço do valor</div>')
anim("#c03-g", "up", 19.5, 0.45)
anim("#c03-g-p", "draw", 19.9, 2.2)
anim("#c03-n", "count", 21.1, 1.0, ate=33, pre="−", suf="%")
anim("#c03-c", "pop", 21.9, 0.35)

SOBE = [(30, 350), (200, 345), (320, 352), (430, 340), (520, 300), (600, 230), (680, 170), (760, 120), (830, 90)]
card("c04", 24.48, 28.90, "Na segunda,", "ele estava de volta", 25.3,
     grafico("c04-g", 400, SOBE, "#C9A24B", "AÇÃO DA NVIDIA · 23/NOV", "c04-n", "#C9A24B")
     + '<div class="chip" id="c04-c" style="top:850px">num dia só</div>')
anim("#c04-g", "up", 24.6, 0.45)
anim("#c04-g-p", "draw", 26.2, 1.4)
anim("#c04-n", "count", 26.9, 0.9, ate=31, pre="+", suf="%")
anim("#c04-c", "pop", 28.3, 0.35)

card("c05", 28.90, 31.50, "Os funcionários receberam", "gritando o nome dele", 30.4,
     '<div class="chip" id="c05-c" style="top:830px;font-size:40px">🧁 “Jensen is back”</div>')
video_box("pregao", 28.90, 31.50, 110, 380, 860, 420)
anim("#c05-c", "pop", 29.7, 0.35)

# ---------------------------------------------------------------- tese
card("c06", 35.20, 40.45, "Empresa que vive sem fundador?", "quase nunca acontece", 38.9,
     '<div class="lado2" style="top:440px">'
     '<div class="lin" id="c06-l1"><span class="ic ok">✓</span>no papel: bonito</div>'
     '<div class="lin" id="c06-l2"><span class="ic nx">✕</span>na prática: raro</div></div>'
     '<div class="carimbo au" id="c06-c" style="left:280px;top:790px">PAPO DE INTERNET</div>')
anim("#c06-l1", "up", 37.5, 0.4, dist=24)
anim("#c06-l2", "up", 38.4, 0.4, dist=24)
anim("#c06-c", "slam", 39.4, 0.22)

card("c07", 40.50, 45.10, "A Apple mandou embora", "o Steve Jobs", 41.2,
     moldura("c07-f", 110, 370, 390, 560, '<img id="c07-img" src="media/jobs84.jpg" style="object-position:50% 25%">', "JOBS EM 1984 · BERNARD GOTFRYD")
     + '<div class="anos" style="left:570px;top:400px">'
       '<div class="ano" id="c07-a1">1985</div><div class="lg">mandaram embora</div>'
       '<div class="fio" id="c07-fio"></div>'
       '<div class="ano" id="c07-a2" style="color:#C9A24B">1997</div><div class="lg">chamaram de volta</div></div>'
     + '<div class="chip red" id="c07-c" style="top:880px;left:520px;right:auto;margin:0">quase quebrou</div>')
anim("#c07-f", "up", 40.6, 0.5)
anim("#c07-img", "zoom", 40.6, 4.5)
anim("#c07-a1", "up", 41.9, 0.35, dist=20)
anim("#c07-fio", "growy", 42.6, 0.8, h=80)
anim("#c07-c", "pop", 43.2, 0.3)
anim("#c07-a2", "up", 44.2, 0.35, dist=20)

card("c08", 45.12, 48.60, "A OpenAI demitiu", "o Sam Altman", 46.25,
     moldura("c08-f", 110, 380, 440, 480, '<img id="c08-img" src="media/altman.jpg" style="object-position:60% 30%">', "SAM ALTMAN · CEO DA OPENAI")
     + '<div class="stat" style="left:610px;top:430px"><div class="num" id="c08-n">0</div>'
       '<div class="leg">dias <b>depois</b></div></div>'
     + '<div class="chip" id="c08-c" style="top:800px;left:600px;right:auto;margin:0">estava de volta</div>')
anim("#c08-f", "up", 45.25, 0.5)
anim("#c08-img", "zoom", 45.25, 3.3)
anim("#c08-n", "count", 46.9, 0.6, ate=5)
anim("#c08-c", "pop", 47.8, 0.3)

card("c09", 48.62, 54.68, "A operação se passa pra frente.", "a direção, não", 50.7,
     '<div class="lado2" style="top:430px">'
     '<div class="lin au" id="c09-l1"><span class="ic ok">1</span>a direção</div>'
     '<div class="lin au" id="c09-l2"><span class="ic ok">2</span>o gosto</div>'
     '<div class="lin au" id="c09-l3"><span class="ic ok">3</span>a coragem de apostar</div></div>'
     '<div class="carimbo au" id="c09-c" style="left:290px;top:870px">TEM CARA E NOME</div>')
for k, t in enumerate((50.86, 51.56, 52.18)):
    anim(f"#c09-l{k + 1}", "up", t, 0.35, dist=24)
anim("#c09-c", "slam", 53.7, 0.22)

ROSTOS = [("jensen26", "Jensen Huang", "NVIDIA", "50% 18%"), ("jobs", "Steve Jobs", "APPLE", "40% 30%"), ("altman", "Sam Altman", "OPENAI", "60% 30%")]
card("c10", 54.70, 57.10, "Empresa grande precisa de", "alguém grande na frente", 55.9,
     '<div class="rostos" style="top:400px">' + "".join(
         f'<div class="r" id="c10-{k}"><div class="ph"><img src="media/{f}.jpg" style="object-position:{op}"></div>'
         f'<div class="nm">{n}</div><div class="em">{e}</div></div>' for k, (f, n, e, op) in enumerate(ROSTOS)) + '</div>')
for k in range(3):
    anim(f"#c10-{k}", "up", 54.85 + k * 0.18, 0.4, dist=30)

# ---------------------------------------------------------------- quadro cheio do meio + CTA
corpo.append(f'<div class="pilula clip" id="mf" data-start="{T(34.1)}" data-duration="{T(35.15 - 34.1)}" data-track-index="5">o mercado <em>falou.</em></div>')
anim("#mf", "pop", 34.15, 0.35)
corpo.append(f'<div class="pilula clip" id="cta" data-start="{T(57.3)}" data-duration="{T(DUR - 57.3)}" data-track-index="5">'
             'Existe empresa grande sem <em>uma cara forte?</em></div>')
anim("#cta", "pop", 57.35, 0.4)
corpo.append(f'<div class="comenta clip" id="com" data-start="{T(61.5)}" data-duration="{T(DUR - 61.5)}" data-track-index="6">comenta aqui ↓</div>')
anim("#com", "pop", 61.55, 0.3)

# ---------------------------------------------------------------- marcador dos fundadores (topo)
MARC = [("jensen26", "NVIDIA", 10.44, "50% 18%"), ("jobs", "APPLE", 40.50, "40% 30%"), ("altman", "OPENAI", 45.12, "60% 30%")]
corpo.append('<div id="marc">' + "".join(
    f'<div class="a"><div class="f" id="mk{k}"><img src="media/{f}.jpg" style="object-position:{op}"></div><small>{e}</small></div>'
    for k, (f, e, _, op) in enumerate(MARC)) + '</div>')
js.append(f"tl.fromTo('#marc',{{opacity:0}},{{opacity:1,duration:0.3}},{T(10.3)});")
for k, (_, _, t, _) in enumerate(MARC):
    js.append(f"tl.to('#mk{k}',{{filter:'grayscale(0) brightness(1)',borderColor:'#C9A24B',duration:0.35}},{T(t)});")
    js.append(f"tl.fromTo('#mk{k}',{{scale:1}},{{scale:1.18,duration:0.18,yoyo:true,repeat:1}},{T(t)});")
for a, b in CHEIO:
    js.append(f"tl.to('#marc',{{opacity:0,duration:0.2}},{T(a - 0.1)});")
    if b < DUR:
        js.append(f"tl.to('#marc',{{opacity:1,duration:0.3}},{T(b + 0.2)});")

# ---------------------------------------------------------------- vídeo: dividido ↔ cheio (começa dividido)
SX, SY, SS = 100, 520, 880 / 1080
CLIP_S, CLIP_C = "inset(1090px 100px 0px 100px round 10px)", "inset(0px 0px 0px 0px round 0px)"
js.append(f"gsap.set('#video-wrap',{{x:{SX},y:{SY},scale:{SS:.5f},transformOrigin:'0 0'}});")
js.append(f"gsap.set('#clipper',{{clipPath:'{CLIP_S}'}});gsap.set('#rosto-cant',{{opacity:1}});")
for a, b in CHEIO:
    js.append(f"tl.to('#video-wrap',{{x:0,y:0,scale:1,duration:0.4,ease:'power2.inOut'}},{T(a - 0.1)});")
    js.append(f"tl.to('#clipper',{{clipPath:'{CLIP_C}',duration:0.4,ease:'power2.inOut'}},{T(a - 0.1)});")
    js.append(f"tl.to('#rosto-cant',{{opacity:0,duration:0.2}},{T(a - 0.1)});")
    if b < DUR:
        js.append(f"tl.to('#video-wrap',{{x:{SX},y:{SY},scale:{SS:.5f},duration:0.4,ease:'power2.inOut'}},{T(b - 0.1)});")
        js.append(f"tl.to('#clipper',{{clipPath:'{CLIP_S}',duration:0.4,ease:'power2.inOut'}},{T(b - 0.1)});")
        js.append(f"tl.to('#rosto-cant',{{opacity:1,duration:0.3}},{T(b + 0.25)});")

# ---------------------------------------------------------------- legenda: uma palavra por vez
w = json.load(open(PAL, encoding="utf-8"))
w.insert(next(i for i, x in enumerate(w) if x["word"] == "falar"), {"word": "Podem", "start": 4.80})
leg = []
for i, x in enumerate(w):
    ini = x["start"]; fim = min(w[i + 1]["start"] if i + 1 < len(w) else DUR, ini + 0.9, DUR)
    bruto = x["word"].strip()
    bruto = TROCA.get(f"{bruto}@{ini:.2f}", TROCA.get(bruto, bruto))
    txt = bruto.rstrip(",:")
    cheio = any(a <= ini < b for a, b in CHEIO)
    cls = "pw cheio" if cheio else "pw"
    if bruto in FORTES or txt in FORTES or txt.rstrip(".?") in FORTES:
        cls += " forte"
    leg.append(f'<span class="{cls}" id="w{i}">{html.escape(txt)}</span>')
    js.append(f"tl.set('#w{i}',{{autoAlpha:1}},{T(ini)});tl.set('#w{i}',{{autoAlpha:0}},{T(fim)});")
corpo.append('<div id="leg">' + "".join(leg) + "</div>")

CSS = open(os.path.join(AQUI, "estilo.css"), encoding="utf-8").read()
pagina = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head>
<body><div id="stage" data-composition-id="talking-head-recut" data-start="0" data-duration="{DUR}" data-fps="{FPS}" data-width="1080" data-height="1920">
<div class="luz"></div><div class="riscas"></div>
<div id="clipper" style="clip-path:{CLIP_S};"><div class="video-wrapper" id="video-wrap">
<video id="bg-video" src="input-video.mp4" muted playsinline data-start="0" data-duration="{DUR}" data-track-index="1"></video></div></div>
<div class="cant" id="rosto-cant"><i></i></div>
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
