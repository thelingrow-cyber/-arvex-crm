// Black Máquina Óptica — criativo 3 ("essa Black Friday é pra você"), 18/11/2026.
// Pedido do Vitor: só takes reais, legenda MAIS PROFISSIONAL, imagem com mais qualidade.
// Legenda nova: caixa baixa (frase), Montserrat 800, até 2 linhas, palavras revelando conforme a fala (sem pulo/escala),
// palavra-chave em vermelho, faixa escura suave no rodapé no lugar da sombra pesada.
// Push de câmera por take vem de meta.json ("moves") e é animado aqui (subpixel, sem perda de nitidez).
// Fluxo: tts.cjs → preparar.py → node build.cjs → hyperframes render → node build.cjs --mix
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const NOME = path.basename(__dirname);
const work = path.join(__dirname, "../../work", NOME);
const META = JSON.parse(fs.readFileSync(path.join(work, "meta.json"), "utf8"));
const DUR = META.duracao, EV1 = META.ev1, EV1_FIM = META.ev1_fim, EV2 = META.ev2;
const WORDS = JSON.parse(fs.readFileSync(path.join(work, "transcricao.json"), "utf8")).words;
const q = (t) => (Math.round(t * 30) / 30).toFixed(4);
const lim = (w) => w.toLowerCase().replace(/\.\.\./g, "").replace(/[.,:…]/g, "");
const at = (w, n = 1) => { let k = 0; for (const x of WORDS) if (lim(x.word) === w) { if (++k === n) return x.start; } throw new Error("sem " + w + " #" + n); };

const T = { quarta: at("quarta"), dia: at("25"), hora: at("20h"), black: at("black", 3), maq: at("máquina", 2), nunca: at("nunca"),
  clique: at("clique"), link: at("link"), entre: at("entre"), grupo: at("grupo"), so: at("só", 2), mercado: at("mercado") };

const SFX_DIR = path.join(__dirname, "../../assets/sfx");
const SFX = [
  ["whoosh-cinematic.mp3", EV1 - 0.15, 0.32],
  ["click-soft.mp3", T.quarta, 0.35], ["impact-bass-2.mp3", T.dia, 0.55], ["click-soft.mp3", T.hora, 0.35],
  ["whoosh.mp3", EV1_FIM - 0.15, 0.25],
  ["whoosh-cinematic.mp3", EV2 - 0.15, 0.32], ["impact-bass-1.mp3", T.maq, 0.7], ["sparkle.mp3", T.maq + 0.1, 0.2],
  ["pop.mp3", T.clique + 0.1, 0.35], ["click-soft.mp3", T.entre + 0.05, 0.5],
];
const RISER = { arq: "riser.mp3", fimEm: T.maq, dur: 2.2, vol: 0.26 };

if (process.argv.includes("--mix")) { mix(); return; }

let layers = "", js = "";
const add = (s) => (js += "  " + s + "\n");
const layer = (id, ini, fim, html, z = 2, cls = "") =>
  (layers += `    <div class="clip lay ${cls}" id="${id}" style="z-index:${z}" data-start="${q(ini)}" data-duration="${q(fim - ini)}" data-track-index="2">${html}</div>\n`);

// ── push de câmera por take (cortes secos; o zoom reinicia a cada corte) ──
META.moves.forEach(([a, b, z0, z1]) => {
  if (z0 === z1) add(`tl.set('#bg-video', { scale: ${z0} }, ${q(a)});`);
  else add(`tl.fromTo('#bg-video', { scale: ${z0} }, { scale: ${z1}, duration: ${(b - a).toFixed(3)}, ease: 'none', immediateRender: false }, ${q(a)});`);
});
add(`tl.set('#bg-video', { scale: 1 }, 0);`);

// ── etiqueta da campanha ──
layer("tag", 0, EV1, `<div class="tag"><span class="dot"></span>BLACK MÁQUINA ÓPTICA · 25/11</div>`, 3);
add(`tl.fromTo('#tag .tag', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }, 0.3);`);
layer("tag2", EV1_FIM, EV2, `<div class="tag"><span class="dot"></span>BLACK MÁQUINA ÓPTICA · 25/11</div>`, 3);
add(`tl.fromTo('#tag2 .tag', { opacity: 0 }, { opacity: 1, duration: 0.4 }, ${q(EV1_FIM + 0.2)});`);

// faixa escura no rodapé (legibilidade da legenda sem sombra pesada)
const faixa = (id, a, b) => { layer(id, a, b, `<div class="faixa"></div>`, 3); };
faixa("fx1", 0, EV1); faixa("fx2", EV1_FIM, EV2);

// ── legenda: frases de até ~2 linhas, palavras revelando no tempo da fala ──
const DEST = ["ótica", "black", "friday", "promoção", "margem", "igual", "inverter", "você", "máquina", "2027", "imbatível",
  "posicionamento", "venda", "recompra", "balcão", "ano", "novembro"];
const DEST_FIXO = { "você": [17.9, 18.6], "ano": [32.0, 32.6] }; // janelas onde essas palavras comuns ficam vermelhas
const ehDest = (w) => {
  const l = lim(w.word);
  if (DEST_FIXO[l]) return w.start >= DEST_FIXO[l][0] && w.start <= DEST_FIXO[l][1];
  if (l === "ótica") return w.start < 1;
  return DEST.includes(l);
};
const fala = WORDS.filter((w) => (w.start < EV1 - 0.05) || (w.start >= EV1_FIM - 0.05 && w.start < EV2 - 0.05));
// quebras definidas à mão (leitura natural, nunca termina linha em palavra de ligação)
const QUEBRAS = [3, 6, 4, 6, 5, 2, 2, 5, 4, 6, 6, 4, 3, 6, 6, 1, 1, 2, 5, 6, 5, 5];
if (QUEBRAS.reduce((a, b) => a + b) !== fala.length) throw new Error(`quebras ${QUEBRAS.reduce((a, b) => a + b)} ≠ palavras ${fala.length}`);
const grupos = []; let k = 0;
QUEBRAS.forEach((n) => { grupos.push(fala.slice(k, k + n)); k += n; });
grupos.forEach((gr, i) => {
  const ini = gr[0].start - 0.06;
  const ultimo = gr[gr.length - 1];
  const prox = grupos[i + 1];
  const limite = ultimo.start < EV1 ? EV1 : EV2;
  const fim = Math.min(prox ? prox[0].start - 0.06 : limite, ultimo.end + 0.6, limite);
  const id = `lg${i}`;
  const html = gr.map((w, j) => {
    let t = w.word.replace(/\.\.\.$/, "").replace(/[,:]$/, "").replace(/\.$/, "");
    if (j === 0 && (i === 0 || (gr[0].start >= EV1_FIM - 0.1 && grupos[i - 1][0].start < EV1))) t = t[0].toUpperCase() + t.slice(1);
    return `<span class="w${ehDest(w) ? " d" : ""}" id="${id}w${j}">${t}</span>`;
  }).join(" ");
  layer(id, ini, fim, `<div class="leg">${html}</div>`, 4);
  add(`tl.fromTo('#${id} .leg', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: 'power3.out' }, ${q(ini)});`);
  gr.forEach((w, j) => {
    add(`tl.fromTo('#${id}w${j}', { opacity: 0.28 }, { opacity: 1, duration: 0.12, ease: 'power1.out', immediateRender: true }, ${q(Math.max(ini, w.start - 0.04))});`);
  });
});

// ── EV1: QUARTA · 25/11 · 20H ──
layer("ev1", EV1, EV1_FIM + 0.25, `
      <div class="frame" id="fr1"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i></div>
      <div class="ev-top"><div class="m"><div class="mi evk" id="evk">QUARTA-FEIRA</div></div></div>
      <div class="ev-data" id="evd"><span class="sheen" id="evd-sh"></span>25/11</div>
      <div class="ev-hora"><span class="chip" id="evh">20H · AO VIVO</span></div>`, 5);
add(`tl.fromTo('#fr1 .c', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05 }, ${q(EV1)});`);
add(`tl.set('#evk', { yPercent: 115 }, ${q(EV1)});`);
add(`tl.to('#evk', { yPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, ${q(T.quarta - 0.05)});`);
add(`tl.fromTo('#evd', { scale: 1.25, opacity: 0, filter: 'blur(22px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out', immediateRender: false }, ${q(T.dia - 0.05)});`);
add(`tl.fromTo('#evd-sh', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, ${q(T.dia + 0.3)});`);
add(`tl.fromTo('#evh', { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'expo.out', immediateRender: false }, ${q(T.hora - 0.05)});`);
add(`tl.to('#ev1 > *', { opacity: 0, scale: 1.06, duration: 0.25, ease: 'power2.in', immediateRender: false }, ${q(EV1_FIM - 0.02)});`);

// ── EV2: lockup BLACK MÁQUINA ÓPTICA + linha "nunca viu" → CTA ──
layer("ev2", EV2, DUR, `
      <div class="frame" id="fr2"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i></div>
      <div class="ev-lk" id="evlk">
        <div class="m"><div class="mi kick" id="kick">QUARTA · 25/11 · 20H</div></div>
        <div class="wipe" id="lk1"><div class="lk1">BLACK</div></div>
        <div class="wipe" id="lk2"><div class="lk2"><span class="sheen" id="lk-sh"></span>MÁQUINA ÓPTICA</div></div>
        <div class="m"><div class="mi nv" id="nv">A Black Friday que o mercado óptico nunca viu</div></div>
      </div>`, 5);
add(`tl.fromTo('#fr2 .c', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05 }, ${q(EV2)});`);
add(`tl.set('#kick, #nv', { yPercent: 115 }, ${q(EV2)});`);
add(`tl.set('#lk1, #lk2', { clipPath: 'inset(0 100% 0 0)' }, ${q(EV2)});`);
add(`tl.to('#kick', { yPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, ${q(EV2 + 0.05)});`);
add(`tl.to('#lk1', { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'expo.out', immediateRender: false }, ${q(T.black - 0.05)});`);
add(`tl.to('#lk2', { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'expo.out', immediateRender: false }, ${q(T.maq - 0.05)});`);
add(`tl.fromTo('#lk-sh', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 1.0, ease: 'power2.inOut', immediateRender: false }, ${q(T.maq + 0.45)});`);
add(`tl.fromTo('#stage-inner', { scale: 1.015 }, { scale: 1, duration: 0.35, ease: 'power3.out', immediateRender: false }, ${q(T.maq)});`);
add(`tl.to('#nv', { yPercent: 0, duration: 0.55, ease: 'expo.out', immediateRender: false }, ${q(T.mercado - 0.3)});`);
// CTA
add(`tl.to('#fr2 .c, #nv', { opacity: 0, duration: 0.3, ease: 'power2.in', immediateRender: false }, ${q(T.clique - 0.3)});`);
add(`tl.to('#evlk', { y: -360, scale: 0.8, duration: 0.6, ease: 'expo.inOut', immediateRender: false }, ${q(T.clique - 0.3)});`);
layer("cta", T.clique - 0.1, DUR, `<div class="cta">
      <div class="btn" id="btn"><span class="sheen" id="btn-sh"></span><svg viewBox="0 0 24 24" width="60" height="60" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-1.7-.8-2.8-1.5-3.9-3.4-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4z"/><path d="M12 2A10 10 0 0 0 3.5 17.2L2 22l4.9-1.5A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .9.9-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>ENTRAR NO GRUPO VIP</div>
      <div class="ripple" id="rip"></div>
      <div class="m"><div class="mi micro" id="micro">O acesso à live sai só no grupo</div></div>
      <svg class="cursor" id="cur" viewBox="0 0 24 24" width="92" height="92"><path d="M5 2l14 9-6 1.5L10 19z" fill="#F1EFEA" stroke="#0D0D0D" stroke-width="1.2"/></svg></div>`, 6);
add(`tl.fromTo('#btn', { y: 110, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'expo.out', immediateRender: false }, ${q(T.clique + 0.05)});`);
add(`tl.fromTo('#cur', { x: 360, y: 400, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', immediateRender: false }, ${q(T.link - 0.1)});`);
add(`tl.to('#cur', { scale: 0.82, duration: 0.08, yoyo: true, repeat: 1, immediateRender: false }, ${q(T.entre)});`);
add(`tl.to('#btn', { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1, immediateRender: false }, ${q(T.entre)});`);
add(`tl.fromTo('#rip', { scale: 0.2, opacity: 0.7 }, { scale: 2.6, opacity: 0, duration: 0.7, ease: 'expo.out', immediateRender: false }, ${q(T.entre + 0.05)});`);
add(`tl.fromTo('#btn-sh', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, ${q(T.grupo)});`);
add(`tl.set('#micro', { yPercent: 115 }, ${q(T.clique)});`);
add(`tl.to('#micro', { yPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, ${q(T.so - 0.4)});`);
for (let t = T.so + 0.4; t < DUR - 0.4; t += 0.8) add(`tl.fromTo('#btn', { scale: 1 }, { scale: 1.04, duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);

const css = `
@font-face { font-family: 'Bebas'; src: url('fonts/BebasNeue-Regular.ttf'); }
@font-face { font-family: 'Mont'; src: url('fonts/Montserrat.ttf'); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; background: #0D0D0D; overflow: hidden; }
#stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0D0D0D; }
#stage-inner { position: absolute; inset: 0; transform-origin: 50% 50%; }
#bg-video { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; transform-origin: 50% 45%; }
.lay { position: absolute; inset: 0; pointer-events: none; }
.m { overflow: hidden; display: block; padding-top: 30px; margin-top: -30px; }
.mi { display: inline-block; }
.tag { position: absolute; left: 60px; top: 262px; font-family: 'Mont'; font-weight: 800; font-size: 23px; letter-spacing: 5px; color: #F1EFEA;
  background: rgba(13,13,13,.5); padding: 12px 20px; border-left: 4px solid #C8372D; }
.tag .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #E0564B; margin-right: 12px; vertical-align: 2px; }
.faixa { position: absolute; left: 0; right: 0; top: 1120px; height: 800px; background: linear-gradient(180deg, rgba(13,13,13,0) 0%, rgba(13,13,13,.55) 45%, rgba(13,13,13,.7) 100%); }
.leg { position: absolute; left: 80px; right: 80px; top: 1370px; text-align: center; font-family: 'Mont'; font-weight: 800; font-size: 62px; line-height: 1.18;
  color: #FFFFFF; letter-spacing: -0.6px; text-shadow: 0 2px 14px rgba(0,0,0,.45); }
.leg .w { display: inline-block; }
.leg .w.d { color: #FF5A4E; }
.frame { position: absolute; left: 90px; right: 90px; top: 600px; height: 720px; }
.frame .c { position: absolute; width: 70px; height: 70px; border-color: rgba(241,239,234,.75); border-style: solid; border-width: 0; }
.frame .tl { left: 0; top: 0; border-left-width: 4px; border-top-width: 4px; }
.frame .tr { right: 0; top: 0; border-right-width: 4px; border-top-width: 4px; }
.frame .bl { left: 0; bottom: 0; border-left-width: 4px; border-bottom-width: 4px; }
.frame .br { right: 0; bottom: 0; border-right-width: 4px; border-bottom-width: 4px; }
#fr2 { top: 560px; height: 900px; }
.ev-top { position: absolute; left: 0; right: 0; top: 680px; text-align: center; }
.evk { font-family: 'Mont'; font-weight: 800; font-size: 44px; letter-spacing: 14px; color: #FF5A4E; }
.ev-data { position: absolute; left: 0; right: 0; top: 760px; text-align: center; font-family: 'Bebas'; font-size: 360px; line-height: 1; color: #F1EFEA; overflow: hidden; }
.ev-hora { position: absolute; left: 0; right: 0; top: 1130px; text-align: center; }
.chip { display: inline-block; font-family: 'Mont'; font-weight: 800; font-size: 40px; letter-spacing: 6px; color: #0D0D0D; background: #F1EFEA; padding: 12px 24px; }
.ev-lk { position: absolute; left: 0; right: 0; top: 700px; text-align: center; }
.kick { font-family: 'Mont'; font-weight: 800; font-size: 38px; letter-spacing: 10px; color: #F1EFEA; margin-bottom: 26px; }
.wipe { display: block; }
.lk1 { font-family: 'Bebas'; font-size: 190px; line-height: .95; color: #F1EFEA; letter-spacing: 22px; padding-top: 0.1em; }
.lk2 { position: relative; overflow: hidden; display: inline-block; font-family: 'Bebas'; font-size: 172px; line-height: .95; color: #E0564B; padding-top: 0.1em;
  text-shadow: 0 0 60px rgba(200,55,45,.5); }
.nv { font-family: 'Mont'; font-weight: 700; font-size: 40px; color: #F1EFEA; margin-top: 34px; opacity: .92; }
.sheen { opacity: 0; position: absolute; top: 0; left: 0; width: 22%; height: 100%; background: linear-gradient(105deg, transparent, rgba(255,255,255,.55), transparent); transform: skewX(-20deg); mix-blend-mode: overlay; }
.ev-data .sheen { mix-blend-mode: normal; background: linear-gradient(105deg, transparent, rgba(255,255,255,.25), transparent); }
.cta { position: absolute; left: 70px; right: 70px; top: 1250px; text-align: center; }
.btn { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 22px; background: #25D366; color: #0B2A16;
  font-family: 'Mont'; font-weight: 900; font-size: 54px; padding: 40px 20px; border-radius: 20px; box-shadow: 0 18px 70px rgba(37,211,102,.4); }
.btn .sheen { mix-blend-mode: normal; background: linear-gradient(105deg, transparent, rgba(255,255,255,.6), transparent); }
.ripple { position: absolute; left: 50%; top: 70px; width: 300px; height: 300px; margin: -150px 0 0 -150px; border-radius: 50%; border: 6px solid #25D366; opacity: 0; }
.micro { font-family: 'Mont'; font-weight: 700; font-size: 34px; color: #F1EFEA; margin-top: 34px; }
.cursor { position: absolute; left: 885px; top: 88px; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }
`;

const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8" /><style>${css}</style></head>
<body>
  <div id="stage" data-composition-id="black-pra-voce" data-start="0" data-duration="${DUR}" data-fps="30" data-width="1080" data-height="1920">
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
  window.__timelines["black-pra-voce"] = tl;
})();
    </script>
  </div>
</body>
</html>`;
fs.writeFileSync(process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : path.join(work, "public/index.html"), html);
console.log("index.html ok · grupos de legenda:", grupos.length);
console.log(grupos.map((g) => g.map((w) => w.word).join(" ")).join(" | "));

function mix() {
  const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { cwd: work, stdio: "inherit" });
  const nota = (f) => `0.16*sin(2*PI*${f}*t)+0.16*sin(2*PI*${(f + 0.35).toFixed(2)}*t)`;
  const drone = `${nota(73.42)}+${nota(110)}+0.08*sin(2*PI*146.83*t)+0.05*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.25*t))`;
  const kick = `0.8*sin(2*PI*(48+90*exp(-28*mod(t,0.6)))*mod(t,0.6))*exp(-9*mod(t,0.6))*gt(t,${EV1.toFixed(2)})`;
  ff(["-f", "lavfi", "-i", `aevalsrc='${drone}+${kick}':s=48000:d=${(DUR + 1).toFixed(2)}`, "-af", "lowpass=2400,aecho=0.8:0.6:180:0.25,volume=0.55", "-ac", "2", "trilha.wav"]);
  const riserDur = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(SFX_DIR, RISER.arq)]).toString());
  const ins = ["-i", "output.mp4", "-i", "trilha.wav"];
  let fc = "[0:a]asplit[vk][vsc];" +
    `[1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,aresample=48000,volume=0.15,afade=t=in:d=0.6,afade=t=out:st=${(DUR - 1.2).toFixed(2)}:d=1.2[mu];` +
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
  const saida = path.join(process.env.USERPROFILE, "Downloads", `${NOME}.mp4`);
  ff([...ins, "-filter_complex_script", "mix-filtro.txt", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida]);
  console.log("final:", saida);
}
