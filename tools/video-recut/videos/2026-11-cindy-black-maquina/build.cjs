// Black Máquina Óptica (Cindy, nov/2026) — v2: camada de motion (HyperFrames) + mix de som.
// v2 (17/11, pedido do Vitor): sem a foto da Cindy; gancho "DONO DE ÓTICA"; cenas de motion nos trechos de fundo
// (engrenagens girando, carimbos, rolo 2026→2027, estouro da marca); fim "clique no link e entre no grupo" mais curto.
// Tratamento: docs/lancamento-black-maquina-optica/video-maquina/TRATAMENTO.md
// Fluxo: tts.cjs → (voz-v2.wav) → preparar.py → node build.cjs → hyperframes render → node build.cjs --mix
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const NOME = path.basename(__dirname);
const work = path.join(__dirname, "../../work", NOME);
const DUR = JSON.parse(fs.readFileSync(path.join(work, "meta.json"), "utf8")).duracao;
const q = (t) => (Math.round(t * 30) / 30).toFixed(4);
const O = 0.9;

// ── tempos (voz-v2.wav) ──
const T = {
  gancho: 0.12, imperio: O + 1.15, maq1: O + 3.05, guerra: O + 4.75, maq2: O + 6.15, industria: O + 7.35, maq3: O + 7.95,
  fimArq: O + 10.8, otica: O + 10.8, silencio: O + 13.0, maquinaOptica: O + 14.2, cindy: O + 15.1,
  pos: O + 16.9, venda: O + 18.1, recompra: O + 18.7, ia: O + 19.95, junto: O + 21.75,
  imbativel: O + 23.7, ano: O + 24.8, inedita: O + 27.25, fimIne: O + 28.4, fimCindy2: O + 29.9,
  data: O + 30.15, black: O + 31.35, optica: O + 31.7, prepare: 33.68, porque: 35.06, clique: 36.29, entre: 37.35,
};
const SFX_DIR = path.join(__dirname, "../../assets/sfx");
const SFX = [
  ["impact-bass-1.mp3", T.gancho + 0.18, 0.6], ["whoosh-cinematic.mp3", O - 0.25, 0.3],
  ["impact-bass-1.mp3", T.maq1, 0.55], ["impact-bass-1.mp3", T.maq2, 0.55], ["impact-bass-1.mp3", T.maq3, 0.6],
  ["whoosh-short.mp3", T.imperio - 0.1, 0.18], ["whoosh-short.mp3", T.guerra - 0.1, 0.18], ["whoosh-short.mp3", T.industria - 0.1, 0.18],
  ["impact-bass-2.mp3", T.otica, 0.55], ["sparkle.mp3", T.otica + 0.05, 0.22],
  ["whoosh.mp3", T.silencio, 0.3],
  ["impact-bass-1.mp3", T.maquinaOptica, 0.75],
  ["click-soft.mp3", T.pos, 0.4], ["click-soft.mp3", T.venda, 0.4], ["click-soft.mp3", T.recompra, 0.4], ["click-soft.mp3", T.ia, 0.3],
  ["whoosh.mp3", T.junto - 0.2, 0.3],
  ["impact-bass-2.mp3", T.ano, 0.75],
  ["click-soft.mp3", T.data, 0.35], ["click-soft.mp3", T.data + 0.18, 0.35], ["click-soft.mp3", T.data + 0.36, 0.35],
  ["impact-bass-1.mp3", T.black, 0.5], ["impact-bass-1.mp3", T.optica, 0.7],
  ["impact-bass-2.mp3", T.porque, 0.45],
  ["pop.mp3", T.clique + 0.15, 0.35], ["click-soft.mp3", T.entre, 0.35],
];
const RISER = { arq: "riser.mp3", fimEm: T.ano, dur: 2.6, vol: 0.3 };
const SILENCIO = [T.silencio - 0.05, T.maquinaOptica - 0.05];
const SECO = [T.prepare - 0.1, T.clique - 0.1];

if (process.argv.includes("--mix")) { mix(); return; }

let layers = "", js = "";
const add = (s) => (js += "  " + s + "\n");
const layer = (id, ini, fim, html, cls = "", z = 2) =>
  (layers += `    <div class="clip lay ${cls}" id="${id}" style="z-index:${z}" data-start="${q(ini)}" data-duration="${q(fim - ini)}" data-track-index="2">${html}</div>\n`);
const carimbo = (sel, t, from = 1.45) => {
  add(`tl.set('${sel}', { scale: ${from}, opacity: 0 }, ${q(Math.max(0, t - 0.2))});`);
  add(`tl.to('${sel}', { scale: 1, opacity: 1, duration: 0.16, ease: 'power4.in', immediateRender: false }, ${q(t)});`);
  add(`tl.fromTo('${sel}', { x: -7 }, { x: 0, duration: 0.3, ease: 'elastic.out(1.2, 0.3)', immediateRender: false }, ${q(t + 0.16)});`);
};
const sobe = (sel, t, d = 0.5) => {
  add(`tl.set('${sel}', { yPercent: 110 }, ${q(Math.max(0, t - 0.3))});`);
  add(`tl.to('${sel}', { yPercent: 0, duration: ${d}, ease: 'expo.out', immediateRender: false }, ${q(t)});`);
};
const flash = (t, forte = 0.85) => {
  const k = Math.round(t * 100);
  layer(`fl${k}`, t, t + 0.3, `<div class="flash" id="fli${k}"></div>`, "", 9);
  add(`tl.fromTo('#fli${k}', { opacity: ${forte} }, { opacity: 0, duration: 0.28, ease: 'power2.out' }, ${q(t)});`);
};
const anel = (t, y = 960) => {
  const k = Math.round(t * 100);
  layer(`an${k}`, t, t + 0.8, `<div class="anel" id="ani${k}" style="top:${y}px"></div>`, "", 3);
  add(`tl.fromTo('#ani${k}', { scale: 0.2, opacity: 1 }, { scale: 3.2, opacity: 0, duration: 0.75, ease: 'expo.out' }, ${q(t)});`);
};
const tremida = (t, forca = 14) =>
  add(`tl.fromTo('#stage-inner', { x: ${forca}, y: ${-forca / 2} }, { x: 0, y: 0, duration: 0.3, ease: 'elastic.out(1, 0.35)', immediateRender: false }, ${q(t)});`);

// ── engrenagens (SVG gerado, determinístico) girando nas cenas de motion ──
function engrenagem(r, dentes, furo) {
  const pts = [];
  for (let i = 0; i < dentes * 4; i++) {
    const a = (i / (dentes * 4)) * Math.PI * 2, rr = i % 4 < 2 ? r : r * 0.86;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" /><circle r="${furo}" />` +
    [0, 60, 120].map((g) => `<line x1="${-r * 0.7}" y1="0" x2="${r * 0.7}" y2="0" transform="rotate(${g})" />`).join("");
}
const GEARS = [[-80, 360, 300, 18, 70, 1], [980, 1500, 360, 22, 90, -0.85], [900, 210, 170, 12, 40, -1.6], [120, 1680, 210, 14, 50, 1.3]];
const cenaMotion = (id, ini, fim, rapido = null) => {
  layer(`${id}-gears`, ini, fim, `<svg class="gears" viewBox="0 0 1080 1920" width="1080" height="1920">${GEARS.map(([x, y, r, d, f], i) =>
    `<g transform="translate(${x} ${y})"><g class="gr" id="${id}-g${i}">${engrenagem(r, d, f)}</g></g>`).join("")}</svg><div class="varre" id="${id}-varre"></div>`, "", 1);
  GEARS.forEach(([, , , , , v], i) => {
    if (rapido && rapido > ini && rapido < fim) {
      const a1 = v * 40 * (rapido - ini), a2 = a1 + v * 160 * (fim - rapido);
      add(`tl.fromTo('#${id}-g${i}', { rotation: 0 }, { rotation: ${a1.toFixed(1)}, duration: ${(rapido - ini).toFixed(2)}, ease: 'none', svgOrigin: '0 0' }, ${q(ini)});`);
      add(`tl.to('#${id}-g${i}', { rotation: ${a2.toFixed(1)}, duration: ${(fim - rapido).toFixed(2)}, ease: 'power2.out', svgOrigin: '0 0', immediateRender: false }, ${q(rapido)});`);
    } else add(`tl.fromTo('#${id}-g${i}', { rotation: 0 }, { rotation: ${(v * 40 * (fim - ini)).toFixed(1)}, duration: ${(fim - ini).toFixed(2)}, ease: 'none', svgOrigin: '0 0' }, ${q(ini)});`);
  });
  add(`tl.fromTo('#${id}-gears svg', { opacity: 0 }, { opacity: 1, duration: 0.35 }, ${q(ini)});`);
  add(`tl.fromTo('#${id}-varre', { xPercent: -160 }, { xPercent: 160, duration: ${(fim - ini).toFixed(2)}, ease: 'none' }, ${q(ini)});`);
};

// ── GANCHO: DONO DE ÓTICA (letras se montam e batem) → vira etiqueta no topo durante o cinejornal ──
const letras = (txt, cls) => [...txt].map((c, i) => `<span class="lt ${cls}">${c === " " ? "&nbsp;" : c}</span>`).join("");
cenaMotion("mg0", 0, O);
layer("gch", 0, T.fimArq, `<div class="gancho" id="gch-box"><div class="g1">${letras("DONO DE", "a")}</div><div class="g2 red">${letras("ÓTICA,", "b")}</div><i class="gbar" id="gch-bar"></i></div>`, "", 4);
add(`tl.set('#gch .lt', { opacity: 0 }, 0);`);
add(`tl.fromTo('#gch .lt.a', { y: (i) => [-260, 220, -180, 300, -240, 160, -300][i % 7], x: (i) => [-140, 90, -60, 150, -110, 70, -30][i % 7], rotation: (i) => [-40, 30, -20, 45, -35, 25, -15][i % 7], opacity: 0 }, { y: 0, x: 0, rotation: 0, opacity: 1, duration: 0.3, ease: 'back.out(1.6)', stagger: 0.025, immediateRender: false }, 0.02);`);
add(`tl.fromTo('#gch .lt.b', { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: 'power4.in', stagger: 0.02, immediateRender: false }, ${q(T.gancho + 0.16)});`);
add(`tl.fromTo('#gch-bar', { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'expo.out' }, ${q(T.gancho + 0.36)});`);
add(`tl.to('#gch-box', { y: -560, scale: 0.36, duration: 0.45, ease: 'expo.inOut', immediateRender: false }, ${q(O - 0.3)});`);
add(`tl.to('#gch-box', { opacity: 0, y: -620, duration: 0.25, ease: 'power2.in', immediateRender: false }, ${q(T.imperio - 0.3)});`);
flash(T.gancho + 0.3, 0.5); tremida(T.gancho + 0.3, 18);

// ── ATO 1 · cinejornal ──
const ARQ = [["imp", T.imperio, T.maq1, "IMPÉRIO", ""], ["mq1", T.maq1, T.guerra, "MÁQUINAS", "red"], ["gue", T.guerra, T.maq2, "GUERRA", ""],
  ["mq2", T.maq2, T.industria, "MÁQUINAS", "red"], ["ind", T.industria, T.maq3, "INDÚSTRIA", ""], ["mq3", T.maq3, T.fimArq, "MÁQUINAS", "red"]];
ARQ.forEach(([id, a, b, txt, cls]) => { layer(id, a, b, `<div class="arqword ${cls}" id="${id}-w">${txt}</div>`); carimbo(`#${id}-w`, a, cls ? 1.6 : 1.3); });
[["cap1", O, T.guerra, "EMPIRE STATE BUILDING · 1930"], ["cap2", T.guerra, T.industria, "BOEING B-29 · 1944"], ["cap3", T.industria, T.fimArq, "LINHA DE MONTAGEM · 1944"]]
  .forEach(([id, a, b, txt]) => { layer(id, a, b, `<div class="arqcap"><span class="rec"></span>${txt}</div>`); add(`tl.fromTo('#${id} .arqcap', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${q(a + 0.05)});`); });
[T.maq1, T.maq2, T.maq3].forEach((t) => { flash(t, 0.35); tremida(t, 10); });

// ── virada: a luz acende na loja ──
flash(T.otica, 1);
layer("otc", T.otica + 0.05, T.silencio, `<div class="low"><div class="m"><div class="mi big">ÓTICA <span class="red">FORTE</span></div></div></div>`, "scrim");
sobe("#otc .mi", T.otica + 0.15, 0.6);

// ── "também?" (silêncio) → MÁQUINA ÓPTICA, com as engrenagens acelerando ──
cenaMotion("mg1", T.silencio, T.cindy, T.maquinaOptica);
layer("per", T.silencio, T.maquinaOptica, `<div class="meio"><div class="pq" id="pq1">E A SUA</div><div class="pq red" id="pq2">ÓTICA?</div></div>`, "", 3);
carimbo("#pq1", T.silencio + 0.05, 1.3); carimbo("#pq2", T.silencio + 0.3, 1.6);
flash(T.maquinaOptica, 0.9); tremida(T.maquinaOptica, 20); anel(T.maquinaOptica, 900);
layer("mo", T.maquinaOptica, T.cindy, `<div class="meio" id="mo-box"><div class="mo1" id="mo1">MÁQUINA</div><div class="mo2 red" id="mo2">ÓPTICA</div></div>`, "", 3);
carimbo("#mo1", T.maquinaOptica, 1.8); carimbo("#mo2", T.maquinaOptica + 0.2, 2);
add(`tl.fromTo('#mo-box', { scale: 1 }, { scale: 1.06, duration: ${(T.cindy - T.maquinaOptica - 0.4).toFixed(2)}, ease: 'none', immediateRender: false }, ${q(T.maquinaOptica + 0.4)});`);

// ── pilares ──
const PIL = [["p1", "POSICIONAMENTO", T.pos], ["p2", "VENDA", T.venda], ["p3", "RECOMPRA", T.recompra], ["p4", "+ INTELIGÊNCIA ARTIFICIAL", T.ia, "small"]];
layer("pil", T.pos, T.junto - 0.1, `<div class="pilares">${PIL.map(([id, txt, , c]) => `<div class="m"><div class="mi pil ${c || ""}" id="${id}"><i></i>${txt}</div></div>`).join("")}</div>`, "scrim");
PIL.forEach(([id, , t], i) => {
  add(`tl.set('#${id}', { xPercent: -105, opacity: 0 }, ${q(T.pos - 0.05)});`);
  add(`tl.to('#${id}', { xPercent: 0, opacity: 1, duration: 0.38, ease: 'expo.out', immediateRender: false }, ${q(t)});`);
  if (i > 0) add(`tl.to('#${PIL[i - 1][0]}', { opacity: 0.45, duration: 0.25, immediateRender: false }, ${q(t)});`);
});

// ── tudo junto (mosaico) ──
layer("tj", T.junto - 0.1, T.imbativel, `<div class="faixa"><div class="m"><div class="mi big">TUDO <span class="red">JUNTO</span></div></div></div>`);
sobe("#tj .mi", T.junto, 0.5);

// ── imbatível + rolo 2026 → 2027 ──
cenaMotion("mg2", T.imbativel, T.inedita - 0.15, T.ano);
layer("imb", T.imbativel, T.inedita - 0.15, `<div class="meio2"><div class="m"><div class="mi kick2">PRA SUA LOJA SER</div></div><div class="m"><div class="mi big">IMBATÍVEL EM</div></div>
      <div class="rolo" id="rolo"><span class="fixo">202</span><span class="janela"><span class="col" id="rolo-col">${[0, 1, 2, 3, 4, 5, 6, 7].map((n) => `<b>${n}</b>`).join("")}</span></span></div></div>`, "", 3);
sobe("#imb .kick2", T.imbativel + 0.02, 0.45); sobe("#imb .big", T.imbativel + 0.15, 0.5);
add(`tl.set('#rolo-col', { yPercent: ${(-100 * 6) / 8} }, ${q(T.imbativel)});`);
add(`tl.fromTo('#rolo', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }, ${q(T.imbativel + 0.35)});`);
add(`tl.to('#rolo-col', { yPercent: ${(-100 * 7) / 8}, duration: 0.45, ease: 'back.out(1.4)', immediateRender: false }, ${q(T.ano - 0.08)});`);
add(`tl.fromTo('#rolo', { color: '#F1EFEA' }, { color: '#E0564B', duration: 0.15, immediateRender: false }, ${q(T.ano)});`);
add(`tl.to('#rolo', { scale: 1.1, duration: 1.4, ease: 'none', immediateRender: false }, ${q(T.ano + 0.3)});`);
flash(T.ano, 0.7); tremida(T.ano, 22); anel(T.ano, 1180);

// ── proposta inédita ──
layer("ine", T.inedita - 0.1, T.fimIne, `<div class="low"><div class="m"><div class="mi kick">A MINHA PROPOSTA</div></div><div class="m"><div class="mi big red">INÉDITA</div></div></div>`, "scrim");
sobe("#ine .kick", T.inedita - 0.05, 0.45); sobe("#ine .big", T.inedita + 0.15, 0.55);

// ── data (chips) + marca ──
cenaMotion("mg3", T.fimCindy2, DUR, T.optica);
layer("dt", T.fimCindy2, T.prepare - 0.05, `<div class="chips"><span class="chip" id="c1">QUARTA</span><span class="chip red" id="c2">25/11</span><span class="chip" id="c3">20H</span></div>`, "", 3);
["#c1", "#c2", "#c3"].forEach((s, i) => carimbo(s, T.data + i * 0.18, 1.7));
flash(T.optica, 0.8); tremida(T.optica, 16); anel(T.optica, 1020);
layer("lk", T.black - 0.05, T.prepare - 0.05, `<div class="meio3"><div class="lk1" id="lk1">BLACK</div><div class="lk2 red" id="lk2">MÁQUINA ÓPTICA</div></div>`, "", 3);
carimbo("#lk1", T.black, 1.6); carimbo("#lk2", T.optica, 1.9);

// ── prepare-se ──
layer("pr", T.prepare - 0.05, T.clique - 0.05, `<div class="meio"><div class="m"><div class="mi prep">PREPARE-SE PARA NÃO ACREDITAR.</div></div><div class="m"><div class="mi big naovai" id="nv">PORQUE VOCÊ<br><span class="red">NÃO VAI.</span></div></div></div>`, "", 3);
sobe("#pr .prep", T.prepare + 0.05, 0.55);
sobe("#nv", T.porque, 0.45);
add(`tl.to('#pr .prep', { opacity: 0.4, duration: 0.3, immediateRender: false }, ${q(T.porque)});`);

// ── CTA ──
layer("cta", T.clique - 0.05, DUR, `<div class="ctabox">
      <div class="m"><div class="mi lkmini">BLACK <span class="red">MÁQUINA ÓPTICA</span></div></div>
      <div class="m"><div class="mi selo">QUARTA · 25/11 · 20H</div></div>
      <div class="btn" id="btn"><span class="sh" id="btn-sh"></span>ENTRAR NO GRUPO VIP</div>
      <div class="seta" id="seta">▼</div></div>`, "", 3);
sobe("#cta .lkmini", T.clique, 0.45); sobe("#cta .selo", T.clique + 0.1, 0.45);
add(`tl.set('#btn', { scale: 0.6, opacity: 0 }, ${q(T.clique - 0.05)});`);
add(`tl.to('#btn', { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.2)', immediateRender: false }, ${q(T.clique + 0.15)});`);
for (let t = T.entre; t < DUR - 0.5; t += 0.8) add(`tl.fromTo('#btn', { scale: 1 }, { scale: 1.06, duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);
add(`tl.fromTo('#btn-sh', { xPercent: -160 }, { xPercent: 420, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, ${q(T.entre)});`);
add(`tl.set('#seta', { y: -20, opacity: 0 }, ${q(T.clique)});`);
add(`tl.to('#seta', { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', immediateRender: false }, ${q(T.entre)});`);
for (let t = T.entre + 0.4; t < DUR - 0.4; t += 0.6) add(`tl.fromTo('#seta', { y: 0 }, { y: 14, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);

const css = `
@font-face { font-family: 'Bebas'; src: url('fonts/BebasNeue-Regular.ttf'); }
@font-face { font-family: 'Mont'; src: url('fonts/Montserrat.ttf'); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; background: #0D0D0D; overflow: hidden; }
#stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0D0D0D; }
#stage-inner { position: absolute; inset: 0; }
#bg-video { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }
.lay { position: absolute; inset: 0; pointer-events: none; }
.lay.scrim::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1000px;
  background: linear-gradient(180deg, rgba(13,13,13,0) 0%, rgba(13,13,13,.55) 45%, rgba(13,13,13,.88) 100%); }
.m { overflow: hidden; display: block; padding-top: 44px; margin-top: -44px; }
.mi { display: inline-block; }
.red { color: #E0564B; }
.flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
.anel { position: absolute; left: 540px; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%; border: 10px solid #E0564B; box-shadow: 0 0 60px rgba(200,55,45,.8); opacity: 0; }
.gears { position: absolute; inset: 0; opacity: 0; }
.gears polygon, .gears circle, .gears line { fill: none; stroke: rgba(224,86,75,.24); stroke-width: 6; }
.varre { position: absolute; top: 0; bottom: 0; width: 520px; left: 280px; background: linear-gradient(90deg, transparent, rgba(224,86,75,.10), transparent); }
.gancho { position: absolute; left: 0; right: 0; top: 700px; text-align: center; transform-origin: 50% 50%; }
.gancho .lt { display: inline-block; font-family: 'Bebas'; }
.g1 { font-size: 230px; line-height: .9; color: #F1EFEA; letter-spacing: 6px; padding-top: 0.1em; }
.g2 { font-size: 300px; line-height: .9; letter-spacing: 6px; text-shadow: 0 0 80px rgba(200,55,45,.6); padding-top: 0.1em; }
.gbar { display: block; width: 520px; height: 16px; background: #C8372D; margin: 24px auto 0; transform-origin: left center; }
.arqword { position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-family: 'Bebas'; font-size: 210px; line-height: 1;
  color: #F1EFEA; letter-spacing: 6px; text-shadow: 0 0 60px rgba(200,55,45,.45); padding-top: 0.1em; }
.arqcap { position: absolute; left: 0; right: 0; top: 1390px; text-align: center; font-family: 'Mont'; font-weight: 700; font-size: 26px; letter-spacing: 7px; color: #A3A09A; }
.arqcap .rec { display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: #E0564B; margin-right: 14px; vertical-align: 3px; box-shadow: 0 0 12px #E0564B; }
.low { position: absolute; left: 70px; right: 70px; bottom: 300px; }
.meio { position: absolute; left: 60px; right: 60px; top: 640px; text-align: center; }
.meio2 { position: absolute; left: 60px; right: 60px; top: 520px; text-align: center; }
.meio3 { position: absolute; left: 40px; right: 40px; top: 860px; text-align: center; }
.big { font-family: 'Bebas'; font-size: 190px; line-height: .95; color: #F1EFEA; letter-spacing: 2px; }
.kick { font-family: 'Mont'; font-weight: 800; font-size: 44px; letter-spacing: 5px; color: #F1EFEA; margin-bottom: 8px; }
.kick2 { font-family: 'Mont'; font-weight: 800; font-size: 46px; letter-spacing: 6px; color: #A3A09A; margin-bottom: 6px; }
.pq { font-family: 'Bebas'; font-size: 230px; line-height: .92; color: #F1EFEA; padding-top: 0.1em; }
.pq.red { font-size: 300px; text-shadow: 0 0 80px rgba(200,55,45,.6); }
.mo1 { font-family: 'Bebas'; font-size: 250px; line-height: .9; color: #F1EFEA; padding-top: 0.1em; }
.mo2 { font-family: 'Bebas'; font-size: 300px; line-height: .9; padding-top: 0.1em; text-shadow: 0 0 90px rgba(200,55,45,.7); }
.pilares { position: absolute; left: 70px; right: 40px; bottom: 300px; }
.pil { font-family: 'Bebas'; font-size: 132px; line-height: 1.02; color: #F1EFEA; letter-spacing: 2px; }
.pil i { display: inline-block; width: 18px; height: 92px; background: #C8372D; margin-right: 22px; vertical-align: -8px; }
.pil.small { font-size: 74px; color: #E0564B; } .pil.small i { height: 52px; width: 12px; vertical-align: -4px; }
.faixa { position: absolute; left: 0; right: 0; top: 860px; text-align: center; background: #0D0D0D; padding: 26px 0 14px; }
.rolo { display: inline-flex; font-family: 'Bebas'; font-size: 470px; line-height: 1; color: #F1EFEA; margin-top: 20px; }
.rolo .janela { display: inline-block; height: 1em; overflow: hidden; }
.rolo .col { display: flex; flex-direction: column; }
.rolo .col b { font-weight: 400; height: 1em; display: block; }
.chips { position: absolute; left: 40px; right: 40px; top: 560px; text-align: center; }
.chip { display: inline-block; font-family: 'Bebas'; font-size: 120px; line-height: 1; color: #F1EFEA; border: 6px solid #F1EFEA; padding: 16px 26px 4px; margin: 0 8px; }
.chip.red { background: #C8372D; border-color: #C8372D; }
.lk1 { font-family: 'Bebas'; font-size: 230px; line-height: .9; color: #F1EFEA; padding-top: 0.1em; }
.lk2 { font-family: 'Bebas'; font-size: 172px; line-height: .9; padding-top: 0.1em; text-shadow: 0 0 80px rgba(200,55,45,.65); }
.selo { font-family: 'Bebas'; font-size: 74px; letter-spacing: 4px; color: #F1EFEA; background: #C8372D; padding: 12px 30px 4px; }
.prep { font-family: 'Mont'; font-weight: 800; font-size: 50px; letter-spacing: 3px; color: #F1EFEA; margin-bottom: 30px; }
.naovai { font-size: 170px; }
.ctabox { position: absolute; left: 70px; right: 70px; top: 640px; text-align: center; }
.lkmini { font-family: 'Bebas'; font-size: 120px; color: #F1EFEA; line-height: 1; }
.ctabox .selo { margin: 18px 0 50px; }
.btn { position: relative; overflow: hidden; display: block; background: #25D366; color: #0B2A16; font-family: 'Mont'; font-weight: 900; font-size: 60px;
  padding: 42px 20px; border-radius: 22px; box-shadow: 0 18px 70px rgba(37,211,102,.45); }
.btn .sh { position: absolute; top: 0; left: 0; width: 26%; height: 100%; background: linear-gradient(105deg, transparent, rgba(255,255,255,.6), transparent); transform: skewX(-20deg); }
.seta { font-size: 72px; color: #25D366; margin-top: 26px; }
`;

const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8" /><style>${css}</style></head>
<body>
  <div id="stage" data-composition-id="black-maquina-optica" data-start="0" data-duration="${DUR}" data-fps="30" data-width="1080" data-height="1920">
   <div id="stage-inner">
    <video id="bg-video" src="input-video.mp4" muted playsinline data-start="0" data-duration="${DUR}" data-track-index="1"></video>
${layers}
   </div>
    <audio id="source-audio" src="input-video.mp4" data-start="0" data-duration="${DUR}" data-track-index="10" data-volume="1"></audio>
    <script src="vendor/gsap.min.js"></script>
    <script>
(function () {
  const tl = window.gsap.timeline({ paused: true });
${js}
  window.__timelines = window.__timelines || {};
  window.__timelines["black-maquina-optica"] = tl;
})();
    </script>
  </div>
</body>
</html>`;
const out = process.argv[2] || path.join(work, "public/index.html");
fs.writeFileSync(out, html);
console.log("index.html:", out);

function mix() {
  const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { cwd: work, stdio: "inherit" });
  const nota = (f) => `0.16*sin(2*PI*${f}*t)+0.16*sin(2*PI*${(f + 0.35).toFixed(2)}*t)`;
  const drone = `${nota(73.42)}+${nota(110)}+0.08*sin(2*PI*146.83*t)+0.05*sin(2*PI*174.61*t)*(0.5+0.5*sin(2*PI*0.25*t))`;
  const kick = `0.9*sin(2*PI*(48+90*exp(-28*mod(t,0.6)))*mod(t,0.6))*exp(-9*mod(t,0.6))`;
  ff(["-f", "lavfi", "-i", `aevalsrc='${drone}+${kick}':s=48000:d=${(DUR + 1).toFixed(2)}`, "-af", "lowpass=2400,aecho=0.8:0.6:180:0.25,volume=0.55", "-ac", "2", "trilha.wav"]);
  const riserDur = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(SFX_DIR, RISER.arq)]).toString());
  const env = `(1-0.85*between(t,${SILENCIO[0]},${SILENCIO[1]}))*(1-0.8*between(t,${SECO[0]},${SECO[1]}))`;
  const ins = ["-i", "output.mp4", "-i", "trilha.wav"];
  let fc = "[0:a]asplit[vk][vsc];" +
    `[1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,aresample=48000,volume=0.16,volume='${env}':eval=frame,afade=t=in:d=0.3,afade=t=out:st=${(DUR - 1.2).toFixed(2)}:d=1.2[mu];` +
    "[mu][vsc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=450[md];";
  const fx = [];
  const addFx = (file, t, vol, extra = "") => {
    ins.push("-i", path.join(SFX_DIR, file));
    const i = ins.filter((x) => x === "-i").length - 1, ms = Math.max(0, Math.round(t * 1000)), k = `f${i}`;
    fc += `[${i}:a]aresample=48000,${extra}volume=${vol},adelay=${ms}|${ms}[${k}];`; fx.push(`[${k}]`);
  };
  SFX.forEach(([f, t, v]) => addFx(f, t, v));
  addFx(RISER.arq, RISER.fimEm - RISER.dur, RISER.vol, `atrim=${(riserDur - RISER.dur).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.8,`);
  fc += `[vk][md]${fx.join("")}amix=inputs=${2 + fx.length}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9[a]`;
  fs.writeFileSync(path.join(work, "mix-filtro.txt"), fc);
  const saida = path.join(process.env.USERPROFILE, "Downloads", `${NOME}-v2.mp4`);
  ff([...ins, "-filter_complex_script", "mix-filtro.txt", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida]);
  console.log("final:", saida);
}
