// Trailer de antecipação — Black Máquina Óptica (Cindy + VIZIOM), 23/11/2026.
// Estilo trailer de cinema (Marvel): preto + só luz dourada, faixas de cinema, grão; amarelo #FFD000 guardado para o título.
// Voz: "Audio Cindy cinema .m4a" (Drive) recortada em 8 falas e reposicionada (V abaixo) para abrir as pausas do trailer.
// Planos de IA (Higgsfield) entram sozinhos quando o arquivo existir em public/media; sem ele, entra o provisório
// (tomada da loja ou foto da Cindy animada). Trilha sintetizada aqui (drone, pulso, braam, tique-taque) + sfx da casa.
// Fluxo (pasta work/2026-11-cindy-black-trailer):
//   node <este>            → public/index.html
//   npx hyperframes render public --workers 1 (em pedaços) → output.mp4
//   node <este> --mix      → trilha.wav + mix final em Downloads
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const NOME = path.basename(__dirname);
const work = path.join(__dirname, "../../work", NOME);
const PUB = path.join(work, "public");
const tem = (f) => fs.existsSync(path.join(PUB, "media", f));
// recorta o começo de um plano de IA (o fim é o melhor pedaço) → <nome>-c.mp4
const corte = (f, ini) => { const o = path.join(PUB, "media", f.replace(".mp4", "-c.mp4")); if (!fs.existsSync(o)) execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(ini), "-i", path.join(PUB, "media", f), "-an", "-c:v", "libx264", "-crf", "14", "-preset", "fast", o]); };
const q = (t) => (Math.round(t * 30) / 30).toFixed(4);
const DUR = 50.5;

// ── falas: [início no áudio original, fim no original, onde entra no trailer]
const V = [
  [1.60, 6.20, 1.80],   // Existe uma razão para algumas óticas venderem o ano inteiro.
  [6.95, 10.40, 6.80],  // E a maioria dos donos nunca vai descobrir qual é.
  [10.80, 11.50, 10.95],// Até agora.
  [11.98, 14.80, 12.95],// Nesta quarta-feira eu vou abrir essa máquina.
  [15.10, 15.85, 21.35],// Completa.
  [16.25, 17.25, 23.30],// Pela primeira vez.
  [17.70, 21.30, 25.25],// Uma Black nunca antes vista no mercado.
  [21.50, 23.80, 30.45],// E que você nunca mais vai ver.
];

// ── planos [id, início, fim]
const P = {
  p1: [0, 1.5], p2: [1.5, 6.54], p4: [6.54, 10.6], p5: [10.6, 12.7], p7: [12.7, 16.0], p8: [16.0, 18.0],
  p9a: [18.0, 19.0], p9b: [19.0, 20.0], p9c: [20.0, 21.0], p10: [21.0, 23.0], p11: [23.0, 25.0],
  p12: [25.0, 29.2], p13: [29.2, 30.2], p14: [30.2, 33.6], p15: [33.6, 38.6], p16: [38.6, DUR],
};
const HITS = [18.0, 19.0, 20.0];
const TITULO = P.p15[0], FLASH = 24.8;
const C0 = P.p16[0];
const TICKS = [0, 1, 2, 3, 4, 5, 6].map((k) => C0 + 1.0 + k);   // 1 tique por segundo no relógio (tac no meio)
const SLAM = C0 + 8.6;                                    // ENTRE NO GRUPO VIP

if (process.argv.includes("--mix")) { mix(); return; }

let layers = "", js = "", trk = 1;
const add = (s) => (js += "  " + s + "\n");
const clip = (id, [a, b], inner, z = 2, extra = "") =>
  (layers += `    <div class="clip lay" id="${id}" style="z-index:${z}" data-start="${q(a)}" data-duration="${q(b - a)}" data-track-index="${trk++}" ${extra}>${inner}</div>\n`);
const video = (id, [a, b], src, cls = "grade") =>
  (layers += `    <video class="vid ${cls}" id="${id}" src="media/${src}" muted playsinline data-start="${q(a)}" data-duration="${q(b - a)}" data-track-index="${trk++}"></video>\n`);
const push = (sel, [a, b], s0, s1, ease = "none") =>
  add(`tl.fromTo('${sel}', { scale: ${s0} }, { scale: ${s1}, duration: ${(b - a).toFixed(3)}, ease: '${ease}', immediateRender: false }, ${q(a)});`);
const sweep = (sel, t, d = 1.6) =>
  add(`tl.fromTo('${sel}', { xPercent: -120, opacity: 1 }, { xPercent: 120, duration: ${d}, ease: 'power1.inOut', immediateRender: false }, ${q(t)});`);
const SWEEP = (id) => `<div class="sweep" id="${id}"></div>`;

// P2 — IA 1 lente
video("v2", P.p2, "ia1-lente.mp4", "grade-leve");
push("#v2", P.p2, 1.0, 1.08);

// P4 — Cindy surge do escuro (C1)
if (tem("c1-rosto.mp4")) { video("v4", P.p4, "c1-rosto.mp4"); push("#v4", P.p4, 1.0, 1.06); }
else {
  clip("v4", P.p4, `<img class="foto" id="f4" src="media/cindy-1.jpg"><div class="breu" id="b4"></div>${SWEEP("s4")}`, 2);
  add(`tl.fromTo('#f4', { scale: 1.55 }, { scale: 1.75, duration: ${(P.p4[1] - P.p4[0]).toFixed(2)}, ease: 'none', immediateRender: false }, ${q(P.p4[0])});`);
  add(`tl.fromTo('#b4', { '--x': '-10%', '--r': '8%' }, { '--x': '52%', '--r': '34%', duration: 3.2, ease: 'power2.out', immediateRender: false }, ${q(P.p4[0])});`);
  sweep("#s4", P.p4[0] + 1.6, 2.2);
}

// P5 — ATÉ AGORA.
clip("t5", P.p5, `<div class="ate" id="ate">ATÉ AGORA.</div>`, 5);
add(`tl.set('#ate', { opacity: 0 }, ${q(P.p5[0])});`);
add(`tl.fromTo('#ate', { opacity: 0, scale: 1.18, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', immediateRender: false }, ${q(V[2][2] + 0.02)});`);
add(`tl.to('#ate', { opacity: 0, duration: 0.35, ease: 'power2.in', immediateRender: false }, ${q(P.p5[1] - 0.4)});`);

// P7 — ótica acendendo (IA 2)
if (tem("ia2-otica.mp4")) { corte("ia2-otica.mp4", 1.7); video("v7", P.p7, "ia2-otica-c.mp4"); push("#v7", P.p7, 1.0, 1.06); }
else {
  video("v7", P.p7, "loja-luzes.mp4");
  push("#v7", P.p7, 1.12, 1.0);
  // luzes acendendo no pulso: brilho sobe em degraus
  [0.05, 0.3, 0.55, 0.8, 1.05].forEach((b, i) => add(`tl.set('#v7', { filter: 'brightness(${b * 0.62}) contrast(1.35) saturate(.5) sepia(.4)' }, ${q(P.p7[0] + i * 0.5)});`));
}

// P8 — porta de aço subindo (IA 3)
if (tem("ia3-porta.mp4")) { corte("ia3-porta.mp4", 2.6); video("v8", P.p8, "ia3-porta-c.mp4"); push("#v8", P.p8, 1.0, 1.05); }
else {
  clip("v8", P.p8, `<div class="porta-luz" id="pl"></div><div class="porta" id="pt"></div><div class="fumaca" id="fm"></div>`, 2);
  add(`tl.fromTo('#pt', { yPercent: 0 }, { yPercent: -62, duration: 2.0, ease: 'power1.in', immediateRender: false }, ${q(P.p8[0])});`);
  add(`tl.fromTo('#pl', { opacity: 0.2, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 2.0, ease: 'power1.in', immediateRender: false }, ${q(P.p8[0])});`);
  add(`tl.fromTo('#fm', { opacity: 0, y: 60 }, { opacity: 0.7, y: -80, duration: 2.0, ease: 'none', immediateRender: false }, ${q(P.p8[0])});`);
}

// P9 — 3 cortes da loja + cartelas dos pilares
[["p9a", "loja-fachada.mp4", "POSICIONAMENTO"], ["p9b", "loja-mao.mp4", "VENDA"], ["p9c", "loja-cheia.mp4", "RECOMPRA"]].forEach(([p, src, txt], i) => {
  video("v" + p, P[p], src, "grade-escuro");
  push("#v" + p, P[p], 1.18, 1.08, "power2.out");
  clip("t" + p, P[p], `<div class="pilar" id="c${p}">${txt}</div>`, 5);
  add(`tl.fromTo('#c${p}', { scale: 1.35, opacity: 0, filter: 'blur(14px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.28, ease: 'expo.out', immediateRender: false }, ${q(P[p][0])});`);
  add(`tl.fromTo('#stage-inner', { x: ${i % 2 ? -10 : 10}, y: 6 }, { x: 0, y: 0, duration: 0.25, ease: 'power3.out', immediateRender: false }, ${q(P[p][0])});`);
});

// P10 — close nos olhos (C2)
if (tem("c2-olhos.mp4")) { corte("c2-olhos.mp4", 3.05); video("v10", P.p10, "c2-olhos-c.mp4"); push("#v10", P.p10, 1.0, 1.05); }
else {
  clip("v10", P.p10, `<img class="foto olhos" id="f10" src="media/cindy-2.jpg"><div class="vinh-forte"></div>${SWEEP("s10")}`, 2);
  add(`tl.fromTo('#f10', { scale: 2.5 }, { scale: 2.75, duration: 2.0, ease: 'none', immediateRender: false }, ${q(P.p10[0])});`);
  sweep("#s10", P.p10[0] + 0.3, 1.5);
}

// P11 — mão acendendo a luz (C3) + estouro de luz
if (tem("c3-mao.mp4")) { corte("c3-mao.mp4", 2.2); video("v11", P.p11, "c3-mao-c.mp4"); push("#v11", P.p11, 1.0, 1.05); }
else { video("v11", P.p11, "loja-mao2.mp4", "grade-escuro"); push("#v11", P.p11, 1.1, 1.22); }
clip("fl11", [FLASH - 0.05, P.p11[1] + 0.12], `<div class="flash" id="flash"></div>`, 8);
add(`tl.fromTo('#flash', { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'power2.in', immediateRender: false }, ${q(FLASH)});`);
add(`tl.to('#flash', { opacity: 0, duration: 0.12, ease: 'power2.out', immediateRender: false }, ${q(P.p11[1])});`);

// P12 — armações flutuando (IA 5) + tremida no fim
if (tem("ia5-armacoes.mp4")) { corte("ia5-armacoes.mp4", 0.7); video("v12", P.p12, "ia5-armacoes-c.mp4"); push("#v12", P.p12, 1.0, 1.1); }
else {
  clip("v12w", P.p12, `${SWEEP("s12")}`, 3);
  video("v12", P.p12, "loja-armacoes.mp4", "grade-escuro");
  push("#v12", P.p12, 1.05, 1.3);
  sweep("#s12", P.p12[0] + 0.6, 2.4);
}
for (let k = 0; k < 6; k++) add(`tl.set('#stage-inner', { x: ${k % 2 ? -8 : 8}, y: ${k % 3 ? 5 : -5} }, ${q(P.p12[1] - 0.2 + k * 0.033)});`);
add(`tl.set('#stage-inner', { x: 0, y: 0 }, ${q(P.p12[1])});`);

// P14 — Cindy vindo para a câmera (C4)
if (tem("c4-andando.mp4")) { video("v14", P.p14, "c4-andando.mp4"); push("#v14", P.p14, 1.0, 1.04); }
else if (tem("c2-olhos.mp4")) { video("v14", P.p14, "c2-olhos.mp4"); push("#v14", P.p14, 1.0, 1.1, "power1.in"); } // começo do IA 6: ela no corredor vindo para perto
else {
  clip("v14", P.p14, `<img class="foto" id="f14" src="media/cindy-1.jpg"><div class="contraluz"></div><div class="vinh-forte"></div>`, 2);
  add(`tl.fromTo('#f14', { scale: 1.0, filter: 'brightness(.25) contrast(1.4) saturate(.45) sepia(.4)' }, { scale: 1.7, filter: 'brightness(.62) contrast(1.3) saturate(.5) sepia(.35)', duration: ${(P.p14[1] - P.p14[0]).toFixed(2)}, ease: 'power2.in', immediateRender: false }, ${q(P.p14[0])});`);
}

// P15 — título: letras convergem do escuro (tracking-in), risco de luz anamórfico, brilho percorrendo as letras, poeira dourada
const shake = (t, n = 8, a = 12) => { for (let k = 0; k < n; k++) add(`tl.set('#stage-inner', { x: ${k % 2 ? -a : a}, y: ${k % 3 ? a * 0.6 : -a * 0.6} }, ${q(t + k * 0.033)});`); add(`tl.set('#stage-inner', { x: 0, y: 0 }, ${q(t + n * 0.033)});`); };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const PO = Array.from({ length: 28 }, (_, i) => ({ i, x: Math.round(rnd() * 1040), y: Math.round(300 + rnd() * 1350), s: (2 + rnd() * 4).toFixed(1), d: rnd() }));
clip("t15", [TITULO, DUR], `
      <div class="bloom" id="bloom"></div>
      ${PO.map((p) => `<i class="po" id="po${p.i}" style="left:${p.x}px;top:${p.y}px;width:${p.s}px;height:${p.s}px"></i>`).join("")}
      <div class="lockup" id="lk">
        <div class="fio" id="fio1"></div>
        <div class="b1" id="b1">${[..."BLACK"].map((c, i) => `<span class="ch" id="ch${i}">${c}</span>`).join("")}</div>
        <div class="b2" id="b2">MÁQUINA ÓPTICA</div>
        <div class="fio" id="fio2"></div>
      </div>
      <div class="flare" id="flare"></div>`, 6);
[..."BLACK"].forEach((_, i) => add(`tl.fromTo('#ch${i}', { x: ${(i - 2) * 150}, opacity: 0, filter: 'blur(14px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', immediateRender: false }, ${q(TITULO)});`));
add(`tl.fromTo('#b1', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power2.out', immediateRender: false }, ${q(TITULO)});`);
add(`tl.fromTo('#flare', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.3, ease: 'expo.out', immediateRender: false }, ${q(TITULO)});`);
add(`tl.to('#flare', { opacity: 0, duration: 1.4, ease: 'power2.out', immediateRender: false }, ${q(TITULO + 0.3)});`);
add(`tl.fromTo('#bloom', { opacity: 1, scale: 0.6 }, { opacity: 0.35, scale: 1.1, duration: 1.6, ease: 'power2.out', immediateRender: false }, ${q(TITULO)});`);
add(`tl.fromTo('#b2', { opacity: 0, y: 24, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', immediateRender: false }, ${q(TITULO + 0.7)});`);
add(`tl.fromTo('#fio1, #fio2', { scaleX: 0 }, { scaleX: 1, duration: 1.0, ease: 'expo.out', immediateRender: false }, ${q(TITULO + 0.5)});`);
[..."BLACK"].forEach((_, i) => add(`tl.fromTo('#ch${i}', { filter: 'brightness(1) blur(0px)' }, { filter: 'brightness(1.15) blur(0px)', duration: 0.22, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, ${q(TITULO + 1.8 + i * 0.09)});`));
PO.forEach((p) => {
  add(`tl.fromTo('#po${p.i}', { y: 0 }, { y: ${-(80 + Math.round(p.d * 160))}, duration: ${(DUR - TITULO).toFixed(2)}, ease: 'none', immediateRender: false }, ${q(TITULO)});`);
  add(`tl.fromTo('#po${p.i}', { opacity: 0 }, { opacity: ${(0.35 + p.d * 0.5).toFixed(2)}, duration: 1.2, ease: 'sine.out', immediateRender: false }, ${q(TITULO + 0.3 + p.d)});`);
});
shake(TITULO);
add(`tl.fromTo('#lk', { y: 0 }, { y: -12, duration: 4.4, ease: 'none', immediateRender: false }, ${q(TITULO + 0.5)});`);

// P16 — relógio: contagem regressiva até quarta 20h (segundo a segundo) → ENTRE NO GRUPO VIP em destaque
const FALTA = [1, 22, 59, 58];           // dias, horas, min, seg no início da contagem (ajustar conforme o horário do envio)
const z2 = (n) => String(n).padStart(2, "0");
const seg = Array.from({ length: TICKS.length + 1 }, (_, k) => z2(FALTA[3] - k));
add(`tl.to('#lk', { y: -500, scale: 0.6, duration: 0.9, ease: 'expo.inOut', immediateRender: false }, ${q(C0)});`);
add(`tl.to('#bloom', { opacity: 0.18, duration: 0.9, immediateRender: false }, ${q(C0)});`);
clip("t16", P.p16, `
      <div class="relogio" id="rel">
        <div class="m"><div class="mi quando" id="quando">QUARTA-FEIRA · 25/11 · 20H</div></div>
        <div class="digs">
          <div class="g"><div class="n">${z2(FALTA[0])}</div><div class="l">DIAS</div></div><div class="sep">:</div>
          <div class="g"><div class="n">${z2(FALTA[1])}</div><div class="l">HORAS</div></div><div class="sep">:</div>
          <div class="g"><div class="n">${z2(FALTA[2])}</div><div class="l">MIN</div></div><div class="sep">:</div>
          <div class="g"><div class="n s"><span class="col"><span class="rolo" id="rs">${seg.map((s) => `<b>${s}</b>`).join("")}</span></span></div><div class="l">SEG</div></div>
        </div>
      </div>
      <div class="vipbox" id="vipbox"><div class="vip2" id="vip2"><span class="sheen" id="sh2"></span>ENTRE NO GRUPO VIP</div>
        <div class="setas" id="setas"><i class="seta" id="st0"></i><i class="seta" id="st1"></i><i class="seta" id="st2"></i></div>
        <div class="m"><div class="mi toque" id="toque">TOQUE NO LINK ABAIXO</div></div></div>`, 7);
add(`tl.set('#quando', { yPercent: 120 }, ${q(C0)});`);
add(`tl.to('#quando', { yPercent: 0, duration: 0.6, ease: 'expo.out', immediateRender: false }, ${q(C0 + 0.4)});`);
add(`tl.fromTo('.digs', { opacity: 0, scale: 1.06, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out', immediateRender: false }, ${q(C0 + 0.5)});`);
TICKS.forEach((t, k) => {
  add(`tl.to('#rs', { y: ${-(k + 1) * 150}, duration: 0.16, ease: 'power3.out', immediateRender: false }, ${q(t)});`);
  add(`tl.fromTo('.sep', { opacity: 0.25 }, { opacity: 1, duration: 0.12, immediateRender: false }, ${q(t)});`);
});
add(`tl.to('#rel', { y: -150, scale: 0.82, opacity: 0.55, duration: 0.5, ease: 'expo.inOut', immediateRender: false }, ${q(SLAM - 0.35)});`);
add(`tl.fromTo('#vip2', { scale: 1.45, opacity: 0, filter: 'blur(12px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.4, ease: 'expo.out', immediateRender: false }, ${q(SLAM)});`);
shake(SLAM, 6, 10);
add(`tl.fromTo('#sh2', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 1.0, ease: 'power2.inOut', immediateRender: false }, ${q(SLAM + 0.6)});`);
add(`tl.set('#toque', { yPercent: 120 }, ${q(C0)});`);
add(`tl.to('#toque', { yPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, ${q(SLAM + 0.5)});`);
for (let t = SLAM + 0.4, k = 0; t < DUR - 0.3; t += 0.18, k++) add(`tl.fromTo('#st${k % 3}', { opacity: 0, y: -14 }, { opacity: 1, y: 6, duration: 0.3, ease: 'sine.out', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);
for (let t = SLAM + 1.0; t < DUR - 0.6; t += 0.9) add(`tl.fromTo('#vip2', { scale: 1 }, { scale: 1.035, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);

// legenda de cinema: palavra por palavra, do desfoque ao nítido, no tempo da fala; palavras-chave em dourado
const WORDS = JSON.parse(fs.readFileSync(path.join(work, "transcricao.json"), "utf8")).words;
const CHAVE = ["razão", "inteiro", "nunca", "descobrir", "quarta-feira", "máquina", "completa", "primeira", "black", "vista", "mais"];
V.forEach(([a, b, dst], i) => {
  if (i === 2) return;                                   // "Até agora." já é cartela
  const ws = WORDS.filter((w) => w.end > a + 0.05 && w.start < b);
  if (!ws.length) return;
  const T = (x) => dst + Math.max(0, x - a);
  const ini = T(ws[0].start) - 0.1, fim = Math.min(T(ws[ws.length - 1].end) + 0.55, dst + (b - a) + 0.35);
  const html = ws.map((w, j) => { const t = w.word.trim().replace(/[.,]$/, ""); const k = CHAVE.includes(t.toLowerCase().replace(/[.,]/g, ""));
    return `<span class="lw${k ? " k" : ""}" id="lg${i}w${j}">${t}</span>`; }).join(" ");
  clip("lg" + i, [ini, fim], `<div class="leg2">${html}</div>`, 9);
  ws.forEach((w, j) => add(`tl.fromTo('#lg${i}w${j}', { opacity: 0, y: 10, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.35, ease: 'power2.out', immediateRender: true }, ${q(Math.max(ini, T(w.start) - 0.06))});`));
  add(`tl.to('#lg${i} .leg2', { opacity: 0, filter: 'blur(6px)', duration: 0.3, ease: 'power2.in', immediateRender: false }, ${q(fim - 0.3)});`);
});

// grão animado (seek-safe: posição definida por quadro do timeline, 12 trocas/s)
for (let t = 0, k = 0; t < DUR; t += 1 / 12, k++) add(`tl.set('#grao', { backgroundPosition: '${(k * 137) % 512}px ${(k * 271) % 512}px' }, ${q(t)});`);

const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.2 0'/%3E%3C/filter%3E%3Crect width='512' height='512' filter='url(%23n)'/%3E%3C/svg%3E")`;

const css = `
@font-face { font-family: 'Archivo'; src: url('fonts/Archivo.ttf'); font-weight: 100 900; font-stretch: 62.5% 125%; }
@font-face { font-family: 'Inter'; src: url('fonts/Inter-800-latin.woff2'); font-weight: 800; }
@font-face { font-family: 'Inter'; src: url('fonts/Inter-900-latin.woff2'); font-weight: 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; background: #000; overflow: hidden; }
#stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
#stage-inner { position: absolute; inset: -20px; }
.lay, .vid { position: absolute; inset: 20px; width: 1080px; height: 1920px; overflow: hidden; }
.vid { object-fit: cover; transform-origin: 50% 45%; }
.grade { filter: brightness(.7) contrast(1.25) saturate(.6) sepia(.3); }
.grade-leve { filter: contrast(1.08); }
.grade-escuro { filter: brightness(.5) contrast(1.4) saturate(.45) sepia(.45); }
.foto { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; transform-origin: 50% 30%;
  filter: brightness(.6) contrast(1.35) saturate(.5) sepia(.4); }
.foto.olhos { object-position: 50% 50%; transform-origin: 51% 31%; filter: brightness(.7) contrast(1.4) saturate(.45) sepia(.45); }
.breu { position: absolute; inset: 0; --x: -10%; --r: 8%;
  background: radial-gradient(ellipse at var(--x) 28%, rgba(0,0,0,0) 0%, rgba(0,0,0,.35) var(--r), #000 calc(var(--r) + 30%)); }
.sweep { position: absolute; top: 0; left: 0; width: 60%; height: 100%; opacity: 0; mix-blend-mode: screen; transform: skewX(-14deg);
  background: linear-gradient(90deg, transparent, rgba(255,186,60,.0) 20%, rgba(255,196,80,.42) 50%, rgba(255,186,60,0) 80%, transparent); }
.vinh-forte { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 34%, rgba(0,0,0,0) 0%, rgba(0,0,0,.4) 32%, #000 72%); }
.contraluz { position: absolute; inset: 0; mix-blend-mode: screen; background: radial-gradient(ellipse at 50% 18%, rgba(255,180,60,.35), rgba(0,0,0,0) 45%); }
.ate { position: absolute; left: 0; right: 0; top: 930px; text-align: center; font-family: 'Archivo'; font-stretch: 125%; font-weight: 800;
  font-size: 58px; letter-spacing: 14px; color: #F4F1EA; }
.porta-luz { position: absolute; left: 0; right: 0; bottom: 0; height: 100%; transform-origin: 50% 100%;
  background: radial-gradient(ellipse at 50% 100%, rgba(255,200,90,.95) 0%, rgba(255,160,40,.45) 30%, rgba(0,0,0,0) 70%); }
.porta { position: absolute; left: 0; right: 0; top: 0; height: 100%;
  background: repeating-linear-gradient(180deg, #121212 0 34px, #050505 34px 40px); box-shadow: 0 30px 80px rgba(255,180,60,.6); }
.fumaca { position: absolute; left: -10%; right: -10%; bottom: 0; height: 60%; filter: blur(40px);
  background: radial-gradient(ellipse at 30% 80%, rgba(255,210,140,.35), transparent 55%), radial-gradient(ellipse at 75% 85%, rgba(255,200,120,.3), transparent 50%); }
.pilar { position: absolute; left: 0; right: 0; top: 900px; text-align: center; font-family: 'Archivo'; font-stretch: 125%; font-weight: 900;
  font-size: 78px; letter-spacing: 4px; color: #F4F1EA; text-shadow: 0 6px 40px rgba(0,0,0,.8); }
.flash { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, #FFF6DA 0%, #FFD58A 45%, #E9A93A 100%); opacity: 0; }
.flash.amarelo { background: radial-gradient(ellipse at 50% 48%, rgba(255,232,140,1) 0%, rgba(255,208,0,.7) 35%, rgba(0,0,0,0) 75%); }
.bloom { position: absolute; left: 50%; top: 820px; width: 1400px; height: 900px; margin: -450px 0 0 -700px; opacity: 0;
  background: radial-gradient(ellipse at 50% 50%, rgba(255,208,0,.32) 0%, rgba(255,170,0,.12) 35%, rgba(0,0,0,0) 70%); }
.flare { position: absolute; left: -100px; right: -100px; top: 812px; height: 6px; opacity: 0; transform-origin: 50% 50%;
  background: linear-gradient(90deg, rgba(255,208,0,0) 0%, rgba(255,214,60,.55) 30%, #FFF6CC 50%, rgba(255,214,60,.55) 70%, rgba(255,208,0,0) 100%);
  box-shadow: 0 0 24px 6px rgba(255,200,40,.55); filter: blur(1px); }
.po { position: absolute; border-radius: 50%; background: #FFD76A; opacity: 0; filter: blur(.6px); box-shadow: 0 0 8px rgba(255,208,0,.8); }
.lockup { position: absolute; left: 0; right: 0; top: 660px; text-align: center; }
.b1 { position: relative; display: inline-block; font-family: 'Archivo'; font-stretch: 125%; font-weight: 900; font-size: 196px; line-height: .95; letter-spacing: -2px; }
.ch { display: inline-block; background: linear-gradient(180deg, #FFF0A0 0%, #FFD000 38%, #F2B800 70%, #B98A00 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent; opacity: 0; }
.b2 { font-family: 'Archivo'; font-stretch: 125%; font-weight: 800; font-size: 66px; letter-spacing: 14px; color: #F4F1EA; margin-top: 18px; padding-left: 14px; opacity: 0; }
.fio { transform: scaleX(0); width: 720px; height: 2px; margin: 36px auto; background: linear-gradient(90deg, transparent, #FFD000, transparent); }
.sheen { opacity: 0; position: absolute; top: 0; left: 0; width: 22%; height: 100%; background: linear-gradient(105deg, transparent, rgba(255,255,255,.7), transparent); transform: skewX(-20deg); }
.m { overflow: hidden; display: block; padding-top: 24px; margin-top: -24px; }
.mi { display: inline-block; }
.relogio { position: absolute; left: 0; right: 0; top: 820px; text-align: center; transform-origin: 50% 0; }
.quando { font-family: 'Archivo'; font-stretch: 125%; font-weight: 800; font-size: 38px; letter-spacing: 9px; color: #F4F1EA; }
.digs { opacity: 0; display: flex; justify-content: center; align-items: flex-start; gap: 6px; margin-top: 40px; }
.g { display: flex; flex-direction: column; align-items: center; }
.n { font-family: 'Archivo'; font-stretch: 100%; font-weight: 800; font-size: 150px; line-height: 150px; height: 150px; color: #F4F1EA; font-variant-numeric: tabular-nums; width: 196px; }
.n.s { color: #FFD000; }
.col { display: inline-block; height: 150px; overflow: hidden; vertical-align: top; }
.rolo { display: block; }
.rolo b { display: block; height: 150px; font-weight: 800; }
.l { font-family: 'Inter'; font-weight: 800; font-size: 24px; letter-spacing: 6px; color: #9C988F; margin-top: 14px; }
.sep { font-family: 'Archivo'; font-weight: 700; font-size: 110px; line-height: 140px; color: #FFD000; opacity: .25; }
.leg2 { position: absolute; left: 110px; right: 110px; bottom: 250px; text-align: center; font-family: 'Archivo'; font-stretch: 112%; font-weight: 600; font-size: 50px; line-height: 1.3; letter-spacing: .5px; color: #F4F1EA; text-shadow: 0 2px 18px rgba(0,0,0,.85), 0 0 40px rgba(0,0,0,.6); }
.lw { display: inline-block; }
.lw.k { color: #F2C14E; font-weight: 800; }
.vipbox { position: absolute; left: 0; right: 0; top: 1180px; text-align: center; }
.setas { display: flex; flex-direction: column; align-items: center; margin-top: 30px; height: 150px; }
.seta { display: block; width: 46px; height: 46px; border-right: 9px solid #FFD000; border-bottom: 9px solid #FFD000; transform: rotate(45deg); margin-top: -12px; opacity: 0; border-radius: 3px; filter: drop-shadow(0 0 10px rgba(255,208,0,.6)); }
.toque { font-family: 'Archivo'; font-stretch: 125%; font-weight: 800; font-size: 34px; letter-spacing: 8px; color: #F4F1EA; margin-top: 6px; }
.vip2 { position: relative; overflow: hidden; display: inline-block; opacity: 0; font-family: 'Archivo'; font-stretch: 125%; font-weight: 900; font-size: 52px; letter-spacing: 2px; white-space: nowrap;
  color: #0A0A0A; background: #FFD000; padding: 32px 46px; border-radius: 16px; box-shadow: 0 20px 90px rgba(255,208,0,.45); }
#vinheta { position: absolute; inset: 0; z-index: 40; pointer-events: none; background: radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%); }
#grao { position: absolute; inset: 0; z-index: 41; pointer-events: none; opacity: .13; mix-blend-mode: screen; background-image: ${GRAO}; }
.faixa { position: absolute; left: 0; right: 0; height: 150px; background: #000; z-index: 60; }
.faixa.cima { top: 0; } .faixa.baixo { bottom: 0; }
`;

const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8" /><style>${css}</style></head>
<body>
  <div id="stage" data-composition-id="black-trailer" data-start="0" data-duration="${DUR}" data-fps="30" data-width="1080" data-height="1920">
   <div id="stage-inner">
${layers}
   </div>
    <div id="vinheta"></div><div id="grao"></div>
    <div class="faixa cima"></div><div class="faixa baixo"></div>
    <script src="vendor/gsap.min.js"></script>
    <script>
(function () {
  const tl = window.gsap.timeline({ paused: true });
${js}
  window.__timelines = window.__timelines || {};
  window.__timelines["black-trailer"] = tl;
})();
    </script>
  </div>
</body>
</html>`;
fs.writeFileSync(path.join(PUB, "index.html"), html);
console.log("index.html ok · IA presentes:", ["ia2-otica", "ia3-porta", "ia5-armacoes", "c1-rosto", "c2-olhos", "c3-mao", "c4-andando"].filter((f) => tem(f + ".mp4")).join(", ") || "nenhuma (provisórios)");

// ───────────────────────────── áudio ─────────────────────────────
function mix() {
  // Trilha e efeitos sintetizados em padrão de trailer (sem sfx de banco "infantil"):
  // drone grave, batida de coração, spiccato acelerando, golpes com sub que desce, braam de metais filtrado,
  // sugada reversa antes dos golpes, tique-taque mecânico do relógio; tudo com reverb de sala estéreo.
  // A trilha inteira abaixa sozinha (sidechain) quando a Cindy fala.
  const SR = 48000, N = Math.ceil((DUR + 0.5) * SR), TAU = Math.PI * 2;
  const DRY = new Float32Array(N), SEND = new Float32Array(N);
  let sd = 12345; const nz = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff - 1);
  const put = (t0, len, fn, g = 1, rev = 0.2) => {
    const a = Math.round(t0 * SR), n = Math.round(len * SR);
    for (let i = 0; i < n; i++) { const k = a + i; if (k < 0 || k >= N) continue; const v = fn(i / SR, i) * g; DRY[k] += v; SEND[k] += v * rev; }
  };
  const lp1 = (fc) => { let y = 0; const a = 1 - Math.exp(-TAU * fc / SR); return (x, f2) => { const aa = f2 ? 1 - Math.exp(-TAU * f2 / SR) : a; y += aa * (x - y); return y; }; };
  const saw = (ph) => 2 * (ph - Math.floor(ph + 0.5));

  // golpe: sub que desce + corpo + estalo de ruído grave
  const golpe = (t, g = 1, rev = 0.35) => {
    let ph = 0; const f = lp1(700);
    put(t, 2.6, (x) => { const fr = 26 + 52 * Math.exp(-x * 3.2); ph += fr / SR;
      return 0.95 * Math.sin(TAU * ph) * Math.min(1, x / 0.004) * Math.exp(-x / 0.85)
        + 0.5 * Math.sin(TAU * 96 * x) * Math.exp(-x * 14) + 0.55 * f(nz()) * Math.exp(-x * 9); }, g, rev);
  };
  // braam: serras desafinadas em E1/E2/B2, filtro que fecha, saturação
  const braam = (t, dur, g = 1) => {
    const fl = lp1(2400), fs = [41.2, 41.45, 82.4, 82.9, 123.5].map((f) => ({ f, ph: Math.random() }));
    put(t, dur, (x) => { let s = 0; for (const o of fs) { o.ph += o.f / SR; s += saw(o.ph); }
      const cut = 300 + 2200 * Math.exp(-x * 1.6); const y = fl(s / 3, cut);
      return Math.tanh(y * 2.2) * Math.min(1, x / 0.07) * Math.exp(-x / (dur * 0.45)); }, g, 0.45);
  };
  // sugada: ruído + tom subindo de volume e cortando seco no instante t
  const sugada = (t, d = 1.1, g = 0.6) => {
    const f = lp1(2500); put(t - d, d, (x) => { const e = Math.pow(x / d, 3); return (0.7 * f(nz()) + 0.4 * Math.sin(TAU * 82.4 * x)) * e; }, g, 0.5);
  };
  // tique-taque mecânico (estalo + duas ressonâncias metálicas), alterna tique/taque
  const tique = (t, alto, g = 0.5) => {
    const [a, b] = alto ? [2300, 3600] : [1650, 2700]; let prev = 0;
    put(t, 0.09, (x) => { const r = nz(); const cl = (r - prev) * Math.exp(-x * 900); prev = r;
      return cl * 0.8 + 0.55 * Math.sin(TAU * a * x) * Math.exp(-x * 60) + 0.3 * Math.sin(TAU * b * x) * Math.exp(-x * 110); }, g, 0.3);
  };
  // batida de coração abafada
  const coracao = (t, g) => { const f = lp1(160); put(t, 0.5, (x) => f(Math.sin(TAU * (40 + 50 * Math.exp(-x * 30)) * x)) * 2.2 * Math.exp(-x * 9), g, 0.15); };
  // spiccato de cordas graves (pulso)
  const spic = (t, g) => { const f = lp1(1400); let p1 = 0, p2 = 0;
    put(t, 0.32, (x) => { p1 += 82.4 / SR; p2 += 164.8 / SR; return f(0.6 * saw(p1) + 0.35 * saw(p2)) * Math.min(1, x / 0.006) * Math.exp(-x * 15); }, g, 0.2); };

  // drone grave contínuo com envelope por seção (para seco antes do "Até agora" e no silêncio)
  const env = (t) => {
    if (t < 1.5) return 0.45 * (t / 1.5);
    if (t < 10.55) return 0.45 + 0.15 * (t - 1.5) / 9;
    if (t < V[2][2]) return 0;
    if (t < P.p7[0]) return 0.2;
    if (t < P.p12[1] - 0.15) return 0.35 + 0.45 * (t - P.p7[0]) / (P.p12[1] - P.p7[0]);
    if (t < P.p14[0]) return 0;
    if (t < TITULO) return 0.2;
    if (t < C0) return 0.25 + 0.5 * Math.exp(-(t - TITULO) / 2.5);
    if (t < SLAM) return 0.3;
    return 0.38 * Math.max(0, 1 - Math.max(0, t - (DUR - 1.5)) / 1.5);
  };
  { const f = lp1(260); for (let i = 0; i < N; i++) { const t = i / SR;
    const d = 0.32 * Math.sin(TAU * 41.2 * t) + 0.22 * Math.sin(TAU * 41.45 * t) + 0.16 * Math.sin(TAU * 61.74 * t) + 0.1 * f(nz()) * 6;
    const v = d * env(t); DRY[i] += v; SEND[i] += v * 0.25; } }

  for (let t = 1.7; t < 10.3; t += 1.15) { coracao(t, 0.9); coracao(t + 0.24, 0.6); }
  for (let t = P.p7[0]; t < P.p12[1] - 0.3; ) { const ac = t >= P.p10[0]; spic(t, ac ? 0.5 + 0.3 * (t - P.p10[0]) / 8 : 0.38); t += t >= P.p12[0] + 2 ? 0.125 : ac ? 0.25 : 0.5; }
  braam(V[2][2], 3.2, 0.7); golpe(V[2][2], 0.7);
  sugada(P.p7[0], 0.9, 0.35);
  HITS.forEach((t) => { sugada(t, 0.35, 0.3); golpe(t, 0.85); });
  sugada(P.p10[0], 0.6, 0.3);
  sugada(FLASH + 0.05, 0.9, 0.45);
  sugada(P.p12[1] - 0.02, 1.6, 0.7);                 // puxa o ar antes do silêncio
  sugada(TITULO, 1.4, 0.7); braam(TITULO, 5.0, 1.0); golpe(TITULO, 1.1, 0.5);
  sugada(SLAM, 0.9, 0.55); golpe(SLAM, 1.0, 0.5);

  // reverb de sala estéreo (Schroeder: 4 pentes amortecidos + 2 passa-tudo por lado)
  const reverb = (inp, offs) => {
    const out = new Float32Array(N);
    [29.7, 37.1, 41.1, 43.7].forEach((ms) => { const d = Math.round((ms + offs) * SR / 1000), b = new Float32Array(d); let i = 0, lp = 0;
      for (let k = 0; k < N; k++) { const y = b[i]; lp = y * 0.6 + lp * 0.4; b[i] = inp[k] + lp * 0.86; i = (i + 1) % d; out[k] += y * 0.25; } });
    [5.0, 1.7].forEach((ms) => { const d = Math.round(ms * SR / 1000), b = new Float32Array(d); let i = 0;
      for (let k = 0; k < N; k++) { const x = out[k], bv = b[i], y = -0.7 * x + bv; b[i] = x + 0.7 * y; i = (i + 1) % d; out[k] = y; } });
    return out;
  };
  const RL = reverb(SEND, 0), RR = reverb(SEND, 1.9);
  const buf = Buffer.alloc(44 + N * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
  const cl = (v) => Math.max(-32767, Math.min(32767, Math.round(Math.tanh(v * 0.85) * 25000)));
  for (let i = 0; i < N; i++) { buf.writeInt16LE(cl(DRY[i] + RL[i] * 0.9), 44 + i * 4); buf.writeInt16LE(cl(DRY[i] + RR[i] * 0.9), 46 + i * 4); }
  fs.writeFileSync(path.join(work, "trilha.wav"), buf);
  // relógio: tic (no segundo, mais seco e agudo) + tac (meio segundo), do relógio aparecer até o ENTRE NO GRUPO
  DRY.fill(0); SEND.fill(0);
  for (let t = C0 + 0.5; t < SLAM - 0.1; t += 0.5) { const tic = TICKS.some((x) => Math.abs(x - t) < 0.01); tique(t, tic, tic ? 1.0 : 0.75); }
  { const RT = reverb(SEND, 0), b2 = Buffer.from(buf); for (let i = 0; i < N; i++) { b2.writeInt16LE(cl(DRY[i] * 1.6 + RT[i] * 0.8), 44 + i * 4); b2.writeInt16LE(cl(DRY[i] * 1.6 + RT[i] * 0.8), 46 + i * 4); }
    fs.writeFileSync(path.join(work, "tiques.wav"), b2); }

  const SFX = path.join(__dirname, "../../assets/sfx");
  const durDe = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(SFX, f)]).toString());
  const ins = ["-i", "output.mp4", "-i", "trilha.wav", "-i", "voz-cindy.m4a", "-i", path.join(SFX, "riser.mp3"), "-i", "tiques.wav"];
  let fc = "";
  V.forEach(([a, b, t], i) => { const ms = Math.round(t * 1000);
    fc += `[2:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=${(b - a - 0.08).toFixed(2)}:d=0.08,adelay=${ms}|${ms}[v${i}];`; });
  fc += `${V.map((_, i) => `[v${i}]`).join("")}amix=inputs=${V.length}:normalize=0,aresample=48000,highpass=f=70,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1.5:g=2,acompressor=threshold=0.08:ratio=3:attack=10:release=200,aecho=0.8:0.4:70:0.1,volume=1.7,asplit[voz][vsc];`;
  // risers (só os do banco que soam de cinema), abaixo da trilha
  const rd = durDe("riser.mp3"), RIS = [[P.p9a[0] - 0.05, 2.0, 0.22], [P.p12[1] - 0.3, 3.4, 0.28]];
  fc += `[3:a]asplit=${RIS.length}${RIS.map((_, i) => `[r${i}]`).join("")};`;
  RIS.forEach(([fim, d, vol], i) => { const ms = Math.round((fim - d) * 1000);
    fc += `[r${i}]atrim=${(rd - d).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=${(d * 0.7).toFixed(2)},aresample=48000,volume=${vol},adelay=${ms}|${ms}[ri${i}];`; });
  fc += `[1:a]aresample=48000,volume=0.5[tb];[tb]${RIS.map((_, i) => `[ri${i}]`).join("")}amix=inputs=${1 + RIS.length}:normalize=0[bed];`;
  fc += `[bed][vsc]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=400:makeup=1[bedd];`;
  fc += `[4:a]aresample=48000,volume=0.9[tq];[voz][bedd][tq]amix=inputs=3:duration=longest:normalize=0,atrim=0:${DUR},` +
    `volume='if(between(t,${P.p13[0].toFixed(2)},${(P.p14[0] - 0.02).toFixed(2)}),0,1)':eval=frame,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9[a]`;
  fs.writeFileSync(path.join(work, "mix-filtro.txt"), fc);
  const saida = path.join(process.env.USERPROFILE, "Downloads", "TRAILER-BLACK-PREVIA.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex_script", "mix-filtro.txt", "-map", "0:v", "-map", "[a]",
    "-c:v", "libx264", "-crf", "21", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida], { cwd: work, stdio: "inherit" });
  console.log("final:", saida);
}
