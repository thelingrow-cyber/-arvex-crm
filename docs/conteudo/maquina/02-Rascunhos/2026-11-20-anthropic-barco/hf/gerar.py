"""Anthropic / barco certo — composição HyperFrames no estilo do reel do Fabiano (Df7ycSQksIT):
papel creme, Vitor num quadro na metade de baixo, metade de cima com frase sans preta + destaque em
serifa itálica laranja e um cartão novo a cada ideia; legenda de uma palavra; 2 momentos em quadro cheio.
uso: python gerar.py  ->  public/index.html ; render: npx hyperframes render public -o ../final-hf.mp4
"""
import json, os, html

AQUI = os.path.dirname(os.path.abspath(__file__))
ARVEX = os.path.abspath(os.path.join(AQUI, *[".."] * 6))
PAL = os.path.join(ARVEX, "tools", "video-recut", "work", "2026-11-20-anthropic-barco", "limpeza", "palavras-editado.json")
DUR = 55.50
FPS = 30
SPLIT = dict(left=100, top=1090, width=880, height=830)
CHEIO = [(27.36, 31.22), (53.50, DUR)]  # Vitor em quadro cheio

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
    elif kind == "draw":
        js.append(f"(function(){{const el=document.querySelector('{sel}');if(el){{const L=el.getTotalLength();"
                  f"tl.set('{sel}',{{strokeDasharray:L,strokeDashoffset:L}},{T(t - 0.01)});"
                  f"tl.to('{sel}',{{strokeDashoffset:0,duration:{d},ease:'power2.inOut'}},{T(t)});}}}})();")
    elif kind == "color":
        js.append(f"tl.to('{sel}',{{backgroundColor:'{k['cor']}',duration:0.25,stagger:{k.get('stagger', 0.02)}}},{T(t)});")
    elif kind == "out":
        js.append(f"tl.to('{sel}',{{opacity:0,duration:{d}}},{T(t)});")


def palavras(txt):
    return " ".join(f'<span class="w">{html.escape(p)}</span>' for p in txt.split())


CARDS = []


def card(cid, ini, fim, titulo, destaque, t_dest, miolo, rotulo=None, caixa=False):
    """miolo: html do cartão (região y 330–960); devolve o seletor base."""
    sel = f'.card-host[data-card-id="{cid}"]'
    dest_cls = "a caixa" if caixa else "a"
    h = (f'<div class="card-host clip" data-card-id="{cid}" data-start="{T(ini)}" data-duration="{T(fim - ini)}" '
         f'data-track-index="2" style="left:0;top:0;width:1080px;height:1060px;visibility:hidden;opacity:0;">'
         f'<div class="head"><div class="s" id="{cid}-s">{palavras(titulo)}</div>'
         f'<div class="{dest_cls}" id="{cid}-a">{html.escape(destaque)}</div></div>'
         f'{miolo}'
         + (f'<div class="rot" id="{cid}-rot">• {html.escape(rotulo)}</div>' if rotulo else "") +
         '<div class="fio fio-e"></div><div class="fio fio-d"></div></div>')
    corpo.append(h)
    js.append(f"tl.set('{sel}',{{visibility:'visible'}},{T(ini)});")
    js.append(f"tl.fromTo('{sel}',{{opacity:0}},{{opacity:1,duration:0.25,ease:'power2.out'}},{T(ini)});")
    anim(f"#{cid}-s", "words", ini + 0.05)
    anim(f"#{cid}-a", "mask", t_dest, 0.5)
    if rotulo:
        anim(f"#{cid}-rot", "up", ini + 0.5, 0.4, dist=12)
    js.append(f"tl.to('{sel}',{{opacity:0,duration:0.2,ease:'power2.in'}},{T(fim - 0.2)});")
    js.append(f"tl.set('{sel}',{{visibility:'hidden'}},{T(fim)});")
    return sel


def video_box(nome, ini, fim, x, y, w, h, extra=""):
    vid = f"v-{nome}-{int(ini * 10)}"
    corpo.append(f'<div class="vbox" id="{vid}" '
                 f'style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;">'
                 f'<video id="{vid}-v" src="media/{nome}.mp4" muted playsinline data-start="{T(ini)}" data-duration="{T(fim - ini)}" '
                 f'data-track-index="4"></video>{extra}</div>')
    anim(f"#{vid}", "up", ini + 0.15, 0.5)
    js.append(f"tl.to('#{vid}',{{opacity:0,duration:0.2}},{T(fim - 0.2)});")
    return vid


# ---------------------------------------------------------------- cartões
# 1 · pregão
card("c01", 0.0, 4.54, "Quase todo mundo na Anthropic", "virou milionário", 2.75,
     '<div class="chip laranja" id="c01-chip">de um dia pro outro</div>', "ANTHROPIC · ESTREIA NA NASDAQ")
anim("#c01-chip", "pop", 3.3)
video_box("pregao", 0.0, 4.54, 160, 340, 760, 510)

# 2 · abriu capital
card("c02", 4.54, 5.86, "A empresa", "abriu capital", 4.95,
     '<div class="tick" id="c02-t"><b>ANT</b> NASDAQ <i>▲ IPO</i></div>', "BOLSA DE NOVA YORK")
anim("#c02-t", "pop", 5.1)
video_box("nasdaq", 4.54, 5.86, 210, 340, 660, 520)

# 3 · 5.300 → 5.100
pontos = "".join(f'<i class="pt" id="c03-p{k}"></i>' for k in range(53))
card("c03", 5.86, 10.50, "Dos funcionários da Anthropic,", "5.100 com +US$ 1 milhão", 7.6,
     f'<div class="caixa-num" style="top:340px"><div class="num" id="c03-n">0</div>'
     f'<div class="leg" id="c03-l1">funcionários</div><div class="leg laranja-t" id="c03-l2">com mais de US$ 1 milhão em ações</div>'
     f'<div class="grade">{pontos}</div><div class="nota">cada ponto = 100 pessoas</div></div>', "FONTE: CNN")
anim("#c03-n", "count", 5.9, 0.9, ate=5300)
anim("#c03-l1", "up", 6.3, 0.35, dist=14)
js.append(f"tl.fromTo('.card-host[data-card-id=\"c03\"] .pt',{{opacity:0,scale:0.4}},{{opacity:1,scale:1,duration:0.25,stagger:0.012}},{T(6.0)});")
anim("#c03-n", "count", 7.56, 0.7, de=5300, ate=5100)
js.append(f"tl.to('#c03-n',{{color:'#EE5A1B',duration:0.3}},{T(7.56)});")
anim("#c03-l1", "out", 7.5, 0.2)
anim("#c03-l2", "up", 7.7, 0.35, dist=14)
js.append(f"tl.to('.card-host[data-card-id=\"c03\"] .pt:nth-child(-n+51)',{{backgroundColor:'#EE5A1B',duration:0.2,stagger:0.02}},{T(8.3)});")

# 4 · 600 > US$ 100 mi
card("c04", 10.50, 12.74, "E uns 600 passaram de", "US$ 100 milhões", 11.9,
     '<div class="selo" id="c04-s"><div class="num-p" id="c04-n">0</div><div>pessoas</div></div>', "CADA UM, EM AÇÕES")
video_box("dolares", 10.50, 12.74, 160, 360, 760, 520)
anim("#c04-s", "pop", 10.9)
anim("#c04-n", "count", 10.82, 0.7, ate=600)

# 5 · leitura fácil
card("c05", 12.74, 17.60, "A leitura fácil:", "“é tudo gênio”", 14.6,
     '<div class="nota-papel" style="top:370px">'
     '<div class="linha" id="c05-1"><span class="ck">✓</span> ninguém entra lá por acaso</div>'
     '<div class="linha" id="c05-2"><span class="ck">✓</span> tem muita gente boa</div>'
     '<div class="linha cinza" id="c05-3">mas é só isso?</div></div>', "O QUE TODO MUNDO PENSA")
anim("#c05-1", "up", 15.5, 0.4, dist=20)
anim("#c05-2", "up", 16.7, 0.4, dist=20)
anim("#c05-3", "up", 17.2, 0.3, dist=10)

# 6 · mesmo engenheiro, outra empresa
card("c06", 17.60, 23.80, "O mesmo engenheiro,", "o mesmo trabalho", 18.95,
     '<div class="dupla">'
     '<div class="lado" id="c06-e"><img src="media/pregao-foto.jpg"><div class="et">ANTHROPIC</div>'
     '<div class="res laranja-t" id="c06-r1">US$ 1 mi+ em ações</div></div>'
     '<div class="ponte" id="c06-p"></div>'
     '<div class="lado" id="c06-d"><img src="media/escritorio.jpg"><div class="et">OUTRA EMPRESA</div>'
     '<div class="res" id="c06-r2">o salário do mês</div></div></div>'
     '<div class="carimbo" id="c06-c">e pronto.</div>', "MESMO CARGO, OUTRO RESULTADO")
anim("#c06-e", "up", 17.8, 0.5)
anim("#c06-p", "growx", 19.2, 0.4, w=60)
anim("#c06-d", "up", 19.55, 0.5)
anim("#c06-r2", "up", 22.1, 0.35, dist=12)
anim("#c06-r1", "up", 21.0, 0.35, dist=12)
anim("#c06-c", "pop", 23.25, 0.35)

# 7 · o barco, e quando
card("c07", 23.80, 27.36, "O que fez a diferença foi", "o barco", 25.0,
     '<div class="foto" id="c07-f" style="left:190px;top:340px;width:700px;height:400px"><img src="media/veleiro2.jpg"></div>'
     '<div class="linha-tempo" id="c07-lt"><div class="trilho"><div class="enche" id="c07-en"></div></div>'
     '<span class="m m1">2021 · fundação</span><span class="m m2">2026 · IPO</span>'
     '<div class="ponto" id="c07-pt">ele subiu aqui</div></div>', "E QUANDO ELE SUBIU")
anim("#c07-f", "up", 24.0, 0.5)
anim("#c07-lt", "up", 26.0, 0.35, dist=14)
anim("#c07-en", "growx", 26.15, 0.6, w=230)
anim("#c07-pt", "pop", 26.6, 0.3)

# 8 · remador
card("c08", 31.24, 33.84, "A gente tenta ser", "o melhor remador", 32.9,
     '<div class="foto" id="c08-f" style="left:160px;top:340px;width:760px;height:500px"><img src="media/remadores.jpg">'
     '<div class="tag" id="c08-t">esforço ↑</div></div>', "ONDE A GENTE GASTA ENERGIA")
anim("#c08-f", "up", 31.35, 0.5)
anim("#c08-t", "pop", 33.0, 0.3)

# 9 · pra onde o barco vai
card("c09", 33.84, 36.20, "e quase nunca olha", "pra onde o barco vai", 35.3,
     '<div class="foto" id="c09-f" style="left:160px;top:340px;width:760px;height:500px"><img src="media/veleiro.jpg" style="filter:sepia(.25)">'
     '<svg class="rota" viewBox="0 0 760 500"><path id="c09-r" d="M300 330 C 420 300, 520 200, 690 110" fill="none" stroke="#EE5A1B" stroke-width="6" stroke-dasharray="1"/></svg>'
     '<div class="pino" id="c09-pn">?</div></div>', "DIREÇÃO")
anim("#c09-f", "up", 33.95, 0.5)
anim("#c09-r", "draw", 34.6, 1.0)
anim("#c09-pn", "pop", 35.6, 0.3)

# 10 · onde você coloca o tempo
itens = [("01", "em que empresa", 38.75), ("02", "em que mercado", 39.38), ("03", "em qual área", 40.1)]
card("c10", 36.20, 40.80, "A pergunta é onde você coloca", "o seu tempo", 37.9,
     '<div class="lista" style="top:350px">' + "".join(
         f'<div class="item" id="c10-i{k}"><b>{n}</b>{html.escape(t)}</div>' for k, (n, t, _) in enumerate(itens)) + "</div>",
     "TRÊS ESCOLHAS QUE PESAM")
for k, (_, _, t) in enumerate(itens):
    anim(f"#c10-i{k}", "up", t, 0.35, dist=26)

# 11 · pesa mais que o esforço
card("c11", 40.80, 44.40, "Isso muitas vezes pesa", "mais que o esforço", 41.6,
     '<div class="barras" style="top:390px">'
     '<div class="br"><span>onde você está</span><div class="bar laranja-b" id="c11-b1"></div></div>'
     '<div class="br"><span>quanto você se esforça</span><div class="bar cinza-b" id="c11-b2"></div></div></div>',
     "O QUE DECIDE O RESULTADO")
anim("#c11-b1", "growx", 41.4, 0.8, w=760)
anim("#c11-b2", "growx", 42.8, 0.7, w=300)

# 12 · menos o quanto, mais o onde
card("c12", 44.40, 50.45, "Essa notícia me fez olhar", "menos o quanto, mais o onde", 46.2,
     '<div class="troca" style="top:400px">'
     '<div class="tr cinza" id="c12-1"><span class="seta">↓</span><s>o peso do trabalho</s></div>'
     '<div class="tr" id="c12-2"><span class="seta laranja-t">↑</span>onde o trabalho é feito</div></div>', "MINHA LEITURA")
anim("#c12-1", "up", 46.7, 0.4, dist=20)
anim("#c12-2", "up", 48.1, 0.4, dist=20)

# 13 · remar menos num barco que vai
card("c13", 50.45, 53.50, "Prefiro remar um pouco menos", "num barco que tá indo", 51.9,
     '<svg class="mapa" viewBox="0 0 900 520" style="top:360px">'
     '<path id="c13-r" d="M110 420 C 300 430, 360 250, 520 260 S 760 140, 800 90" fill="none" stroke="#EE5A1B" stroke-width="7" stroke-dasharray="1"/>'
     '<g id="c13-b" transform="translate(70,370)"><path d="M0 40 L90 40 L72 62 L16 62 Z" fill="#1a1a1a"/><path d="M44 36 L44 -30 L80 34 Z" fill="#fff" stroke="#1a1a1a" stroke-width="4"/></g>'
     '<g id="c13-f" transform="translate(790,20)"><path d="M0 0 L0 80" stroke="#1a1a1a" stroke-width="6"/><path d="M0 0 L50 16 L0 32 Z" fill="#EE5A1B"/></g>'
     '</svg>', "O BARCO CERTO")
anim("#c13-b", "up", 50.6, 0.4, dist=20)
anim("#c13-r", "draw", 51.0, 1.6)
anim("#c13-f", "pop", 52.4, 0.35)

# CTA no quadro cheio
corpo.append(f'<div class="pilula clip" id="cta" data-start="{T(53.6)}" data-duration="{T(DUR - 53.6)}" data-track-index="5">'
             'Você tá no <i>barco certo?</i></div>')
anim("#cta", "pop", 53.7, 0.4)

# ---------------------------------------------------------------- vídeo: dividido ↔ cheio
SX, SY, SS = 100, 771.5, 880 / 1080
CLIP_S, CLIP_C = "inset(1090px 100px 0px 100px round 28px)", "inset(0px 0px 0px 0px round 0px)"
for a, b in CHEIO:
    js.append(f"tl.to('#video-wrap',{{x:0,y:0,scale:1,duration:0.4,ease:'power2.inOut'}},{T(a - 0.1)});")
    js.append(f"tl.to('#clipper',{{clipPath:'{CLIP_C}',duration:0.4,ease:'power2.inOut'}},{T(a - 0.1)});")
    js.append(f"tl.to('#sombra',{{opacity:0,duration:0.2}},{T(a - 0.1)});")
    if b < DUR:
        js.append(f"tl.to('#video-wrap',{{x:{SX},y:{SY},scale:{SS:.5f},duration:0.4,ease:'power2.inOut'}},{T(b - 0.1)});")
        js.append(f"tl.to('#clipper',{{clipPath:'{CLIP_S}',duration:0.4,ease:'power2.inOut'}},{T(b - 0.1)});")
        js.append(f"tl.to('#sombra',{{opacity:1,duration:0.3}},{T(b + 0.2)});")

# ---------------------------------------------------------------- legenda: uma palavra por vez
w = json.load(open(PAL, encoding="utf-8"))
leg = []
for i, x in enumerate(w):
    ini = x["start"]; fim = min(w[i + 1]["start"] if i + 1 < len(w) else DUR, ini + 0.9, DUR)
    txt = x["word"].strip().rstrip(",")
    cheio = any(a <= ini < b for a, b in CHEIO)
    cls = "pw cheio" if cheio else "pw"
    leg.append(f'<span class="{cls}" id="w{i}">{html.escape(txt)}</span>')
    js.append(f"tl.set('#w{i}',{{autoAlpha:1}},{T(ini)});tl.set('#w{i}',{{autoAlpha:0}},{T(fim)});")
corpo.append('<div id="leg">' + "".join(leg) + "</div>")

CSS = open(os.path.join(AQUI, "estilo.css"), encoding="utf-8").read()
pagina = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head>
<body><div id="stage" data-composition-id="talking-head-recut" data-start="0" data-duration="{DUR}" data-fps="{FPS}" data-width="1080" data-height="1920">
<div class="grid-bg"></div>
<div id="sombra"></div>
<div id="clipper" style="clip-path:{CLIP_S};"><div class="video-wrapper" id="video-wrap">
<video id="bg-video" src="input-video.mp4" muted playsinline data-start="0" data-duration="{DUR}" data-track-index="1"></video></div></div>
<audio id="source-audio" src="input-video.mp4" data-start="0" data-duration="{DUR}" data-track-index="10" data-volume="1"></audio>
{chr(10).join(corpo)}
<script src="vendor/gsap.min.js"></script>
<script>(function(){{
window.__fmt=function(v){{v=Math.round(v);return String(v).replace(/\\B(?=(\\d{{3}})+(?!\\d))/g,'.');}};
const tl=window.gsap.timeline({{paused:true}});
gsap.set('#video-wrap',{{x:{SX},y:{SY},scale:{SS:.5f},transformOrigin:'0 0'}});
{chr(10).join(js)}
window.__timelines=window.__timelines||{{}};window.__timelines["talking-head-recut"]=tl;
}})();</script>
</div></body></html>"""
open(os.path.join(AQUI, "public", "index.html"), "w", encoding="utf-8").write(pagina)
print("ok", len(js), "comandos")
