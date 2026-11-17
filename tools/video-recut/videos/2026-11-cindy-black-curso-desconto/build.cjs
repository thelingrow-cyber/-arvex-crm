// Black Máquina Óptica — criativo 2 ("só mais um curso com desconto"), 17/11/2026.
// Só takes reais com legenda dinâmica; motion (mais profissional que o criativo 1) SÓ no evento e no CTA.
// Fluxo: tts.cjs → preparar.py → node build.cjs → hyperframes render → node build.cjs --mix
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const NOME = path.basename(__dirname);
const work = path.join(__dirname, "../../work", NOME);
const DUR = JSON.parse(fs.readFileSync(path.join(work, "meta.json"), "utf8")).duracao;
const WORDS = JSON.parse(fs.readFileSync(path.join(work, "transcricao.json"), "utf8")).words;
const q = (t) => (Math.round(t * 30) / 30).toFixed(4);
const at = (w, n = 1) => { let k = 0; for (const x of WORDS) if (x.word.toLowerCase().replace(/[.,:…]/g, "").startsWith(w)) { if (++k === n) return x.start; } throw new Error("sem " + w); };

const EV = at("na", 2) - 0.08;           // "Na quarta…"
const T = { quarta: at("quarta"), dia: at("25"), hora: at("20h"), apres: at("apresentar"), black: at("black", 4), maq: at("máquina", 2),
  clique: at("clique"), link: at("link"), entre: at("entre"), grupo: at("grupo"), so: at("só", 2), live: at("live") };

const SFX_DIR = path.join(__dirname, "../../assets/sfx");
const SFX = [
  ["whoosh-cinematic.mp3", EV - 0.15, 0.35],
  ["click-soft.mp3", T.quarta, 0.35], ["impact-bass-2.mp3", T.dia, 0.6], ["click-soft.mp3", T.hora, 0.35],
  ["whoosh.mp3", T.black - 0.2, 0.3], ["impact-bass-1.mp3", T.maq, 0.7], ["sparkle.mp3", T.maq + 0.1, 0.2],
  ["pop.mp3", T.clique + 0.1, 0.35], ["click-soft.mp3", T.entre + 0.05, 0.5],
];
const RISER = { arq: "riser.mp3", fimEm: T.maq, dur: 2.4, vol: 0.28 };

if (process.argv.includes("--mix")) { mix(); return; }

let layers = "", js = "";
const add = (s) => (js += "  " + s + "\n");
const layer = (id, ini, fim, html, z = 2, cls = "") =>
  (layers += `    <div class="clip lay ${cls}" id="${id}" style="z-index:${z}" data-start="${q(ini)}" data-duration="${q(fim - ini)}" data-track-index="2">${html}</div>\n`);

// ── etiqueta discreta da campanha (estática) ──
layer("tag", 0, EV, `<div class="tag"><span class="dot"></span>BLACK MÁQUINA ÓPTICA · 25/11</div>`, 3);
add(`tl.fromTo('#tag .tag', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.3);`);

// ── legenda dinâmica: grupos curtos, palavra falada acende em vermelho ──
const DEST = ["ótica", "desconto", "curso", "ideia", "fácil", "novo", "2027", "forte", "máquina", "completa", "posicionamento", "vendas", "recompra", "balcão", "histórica", "tudo", "decisão", "preparei", "preparando"];
const ws = WORDS.filter((w) => w.start < EV - 0.05);
const grupos = []; let g = [];
ws.forEach((w, i) => {
  g.push(w);
  const fimFrase = /[.,:…]$/.test(w.word) || w.word.endsWith("...");
  const chars = g.map((x) => x.word).join(" ").length;
  const prox = ws[i + 1];
  if (fimFrase || g.length >= 3 || chars > 16 || (prox && prox.start - w.end > 0.35)) { grupos.push(g); g = []; }
});
if (g.length) grupos.push(g);
grupos.forEach((gr, i) => {
  const ini = gr[0].start - 0.04, fim = i < grupos.length - 1 ? Math.min(grupos[i + 1][0].start - 0.04, gr[gr.length - 1].end + 0.7) : Math.min(EV, gr[gr.length - 1].end + 0.5);
  const id = `lg${i}`;
  const html = gr.map((w, j) => {
    const limpo = w.word.replace(/\.\.\.$/, "").replace(/[,:]$/, "");
    const d = DEST.includes(limpo.toLowerCase().replace(/[.,]/g, "")) ? " d" : "";
    return `<span class="w${d}" id="${id}w${j}">${limpo.toUpperCase()}</span>`;
  }).join(" ");
  layer(id, ini, fim, `<div class="leg">${html}</div>`, 4);
  add(`tl.fromTo('#${id} .leg', { y: 22, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.18, ease: 'power3.out' }, ${q(ini)});`);
  gr.forEach((w, j) => {
    add(`tl.fromTo('#${id}w${j}', { color: '#F1EFEA', scale: 1 }, { color: '#${"E0564B"}', scale: 1.08, duration: 0.08, ease: 'power2.out', immediateRender: false }, ${q(w.start)});`);
    add(`tl.to('#${id}w${j}', { scale: 1, duration: 0.18, ease: 'power2.out', immediateRender: false }, ${q(w.start + 0.1)});`);
    if (!/ d/.test(` ${""}`) && j < gr.length) add(`tl.to('#${id}w${j}', { color: '${DEST.includes(w.word.toLowerCase().replace(/[.,:]|\.\.\./g, "")) ? "#E0564B" : "#F1EFEA"}', duration: 0.12, immediateRender: false }, ${q(Math.max(w.start + 0.12, w.end))});`);
  });
});

// ── EVENTO (motion) ──
const V = `<svg class="vh" viewBox="0 0 1080 1920" width="1080" height="1920"><g id="linhas">
  <line id="l1" x1="90" y1="640" x2="990" y2="640"/><line id="l2" x1="90" y1="1250" x2="990" y2="1250"/>
  <line id="l3" x1="90" y1="640" x2="90" y2="1250"/><line id="l4" x1="990" y1="640" x2="990" y2="1250"/></g></svg>`;
layer("ev", EV, DUR, `${V}
      <div class="ev-top"><div class="m"><div class="mi evk" id="evk">QUARTA-FEIRA</div></div></div>
      <div class="ev-data" id="evd"><span class="sheen" id="evd-sh"></span>25/11</div>
      <div class="ev-hora"><span class="chip" id="evh">20H · AO VIVO</span></div>
      <div class="ev-lk" id="evlk"><div class="wipe" id="lk1"><div class="lk1">BLACK</div></div><div class="wipe" id="lk2"><div class="lk2"><span class="sheen" id="lk-sh"></span>MÁQUINA ÓPTICA</div></div></div>`, 5);
add(`tl.fromTo('#ev .vh', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${q(EV)});`);
[["#l1", "scaleX", "0% 50%"], ["#l2", "scaleX", "100% 50%"], ["#l3", "scaleY", "50% 0%"], ["#l4", "scaleY", "50% 100%"]].forEach(([s, p, o], i) =>
  add(`tl.fromTo('${s}', { ${p}: 0, transformOrigin: '${o}' }, { ${p}: 1, duration: 0.7, ease: 'expo.inOut' }, ${q(EV + 0.05 + i * 0.08)});`));
add(`tl.set('#evk', { yPercent: 110 }, ${q(EV)});`);
add(`tl.to('#evk', { yPercent: 0, duration: 0.55, ease: 'expo.out', immediateRender: false }, ${q(T.quarta - 0.05)});`);
add(`tl.fromTo('#evd', { scale: 1.35, opacity: 0, filter: 'blur(26px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out', immediateRender: false }, ${q(T.dia - 0.05)});`);
add(`tl.fromTo('#evd-sh', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 0.9, ease: 'power2.inOut', immediateRender: false }, ${q(T.dia + 0.35)});`);
add(`tl.fromTo('#evh', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out', immediateRender: false }, ${q(T.hora - 0.05)});`);
// sobe o bloco da data e abre espaço para a marca
add(`tl.to('#ev .ev-top, #evd, #ev .ev-hora', { y: -150, scale: 0.82, duration: 0.6, ease: 'expo.inOut', immediateRender: false }, ${q(T.apres - 0.1)});`);
add(`tl.to('#l2', { attr: { y1: 1400, y2: 1400 }, duration: 0.6, ease: 'expo.inOut', immediateRender: false }, ${q(T.apres - 0.1)});`);
add(`tl.to('#l3, #l4', { attr: { y2: 1400 }, duration: 0.6, ease: 'expo.inOut', immediateRender: false }, ${q(T.apres - 0.1)});`);
add(`tl.fromTo('#lk1', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'expo.out', immediateRender: false }, ${q(T.black - 0.05)});`);
add(`tl.fromTo('#lk2', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'expo.out', immediateRender: false }, ${q(T.maq - 0.05)});`);
add(`tl.fromTo('#lk-sh', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 1.0, ease: 'power2.inOut', immediateRender: false }, ${q(T.maq + 0.45)});`);
add(`tl.set('#lk1, #lk2', { clipPath: 'inset(0 100% 0 0)' }, ${q(EV)});`);
add(`tl.fromTo('#stage-inner', { scale: 1.015 }, { scale: 1, duration: 0.35, ease: 'power3.out', immediateRender: false }, ${q(T.maq)});`);

// ── CTA: a moldura e a marca sobem, botão entra, cursor toca no "entre" ──
add(`tl.to('#ev .vh, #ev .ev-top, #evd, #ev .ev-hora', { opacity: 0, y: '-=60', duration: 0.4, ease: 'power2.in', immediateRender: false }, ${q(T.clique - 0.25)});`);
add(`tl.to('#evlk', { y: -330, scale: 0.78, duration: 0.6, ease: 'expo.inOut', immediateRender: false }, ${q(T.clique - 0.25)});`);
layer("cta", T.clique - 0.1, DUR, `<div class="cta">
      <div class="btn" id="btn"><span class="sheen" id="btn-sh"></span><svg viewBox="0 0 24 24" width="62" height="62" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-1.7-.8-2.8-1.5-3.9-3.4-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4z"/><path d="M12 2A10 10 0 0 0 3.5 17.2L2 22l4.9-1.5A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .9.9-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>ENTRAR NO GRUPO VIP</div>
      <div class="ripple" id="rip"></div>
      <div class="m"><div class="mi micro" id="micro">O ACESSO À LIVE SAI SÓ NO GRUPO</div></div>
      <svg class="cursor" id="cur" viewBox="0 0 24 24" width="96" height="96"><path d="M5 2l14 9-6 1.5L10 19z" fill="#F1EFEA" stroke="#0D0D0D" stroke-width="1.2"/></svg></div>`, 6);
add(`tl.fromTo('#btn', { y: 120, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'expo.out', immediateRender: false }, ${q(T.clique + 0.05)});`);
add(`tl.fromTo('#cur', { x: 380, y: 420, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', immediateRender: false }, ${q(T.link - 0.1)});`);
add(`tl.to('#cur', { scale: 0.82, duration: 0.08, yoyo: true, repeat: 1, immediateRender: false }, ${q(T.entre)});`);
add(`tl.to('#btn', { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1, immediateRender: false }, ${q(T.entre)});`);
add(`tl.fromTo('#rip', { scale: 0.2, opacity: 0.7 }, { scale: 2.6, opacity: 0, duration: 0.7, ease: 'expo.out', immediateRender: false }, ${q(T.entre + 0.05)});`);
add(`tl.fromTo('#btn-sh', { xPercent: -260, opacity: 1 }, { xPercent: 620, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, ${q(T.grupo)});`);
add(`tl.set('#micro', { yPercent: 110 }, ${q(T.clique)});`);
add(`tl.to('#micro', { yPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, ${q(T.so - 0.05)});`);
for (let t = T.live + 0.3; t < DUR - 0.4; t += 0.8) add(`tl.fromTo('#btn', { scale: 1 }, { scale: 1.04, duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);

const css = `
@font-face { font-family: 'Bebas'; src: url('fonts/BebasNeue-Regular.ttf'); }
@font-face { font-family: 'Mont'; src: url('fonts/Montserrat.ttf'); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; background: #0D0D0D; overflow: hidden; }
#stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0D0D0D; }
#stage-inner { position: absolute; inset: 0; transform-origin: 50% 50%; }
#bg-video { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }
.lay { position: absolute; inset: 0; pointer-events: none; }
.m { overflow: hidden; display: block; padding-top: 30px; margin-top: -30px; }
.mi { display: inline-block; }
.tag { position: absolute; left: 60px; top: 262px; font-family: 'Mont'; font-weight: 800; font-size: 24px; letter-spacing: 5px; color: #F1EFEA;
  background: rgba(13,13,13,.55); padding: 12px 20px; border-left: 4px solid #C8372D; }
.tag .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #E0564B; margin-right: 12px; vertical-align: 2px; box-shadow: 0 0 10px #E0564B; }
.leg { position: absolute; left: 60px; right: 60px; top: 1400px; text-align: center; font-family: 'Mont'; font-weight: 900; font-size: 66px; line-height: 1.12;
  color: #F1EFEA; letter-spacing: -0.5px; text-shadow: 0 4px 0 rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.65); }
.leg .w { display: inline-block; }
.vh { position: absolute; inset: 0; }
.vh line { stroke: rgba(241,239,234,.55); stroke-width: 3; }
.ev-top { position: absolute; left: 0; right: 0; top: 690px; text-align: center; }
.evk { font-family: 'Mont'; font-weight: 800; font-size: 44px; letter-spacing: 14px; color: #E0564B; }
.ev-data { position: absolute; left: 0; right: 0; top: 770px; text-align: center; font-family: 'Bebas'; font-size: 360px; line-height: 1; color: #F1EFEA; overflow: hidden; }
.ev-hora { position: absolute; left: 0; right: 0; top: 1130px; text-align: center; }
.chip { display: inline-block; font-family: 'Mont'; font-weight: 800; font-size: 40px; letter-spacing: 6px; color: #0D0D0D; background: #F1EFEA; padding: 12px 24px; }
.ev-lk { position: absolute; left: 0; right: 0; top: 1120px; text-align: center; }
.wipe { display: block; }
.lk1 { font-family: 'Bebas'; font-size: 150px; line-height: .95; color: #F1EFEA; letter-spacing: 18px; padding-top: 0.1em; }
.lk2 { position: relative; overflow: hidden; display: inline-block; font-family: 'Bebas'; font-size: 148px; line-height: .95; color: #E0564B; padding-top: 0.1em;
  text-shadow: 0 0 60px rgba(200,55,45,.55); }
.sheen { opacity: 0; position: absolute; top: 0; left: 0; width: 22%; height: 100%; background: linear-gradient(105deg, transparent, rgba(255,255,255,.55), transparent); transform: skewX(-20deg); mix-blend-mode: overlay; }
.ev-data .sheen { mix-blend-mode: normal; background: linear-gradient(105deg, transparent, rgba(255,255,255,.25), transparent); }
.cta { position: absolute; left: 70px; right: 70px; top: 1290px; text-align: center; }
.btn { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 22px; background: #25D366; color: #0B2A16;
  font-family: 'Mont'; font-weight: 900; font-size: 54px; padding: 40px 20px; border-radius: 20px; box-shadow: 0 18px 70px rgba(37,211,102,.45); }
.btn .sheen { mix-blend-mode: normal; background: linear-gradient(105deg, transparent, rgba(255,255,255,.6), transparent); }
.ripple { position: absolute; left: 50%; top: 70px; width: 300px; height: 300px; margin: -150px 0 0 -150px; border-radius: 50%; border: 6px solid #25D366; opacity: 0; }
.micro { font-family: 'Mont'; font-weight: 800; font-size: 30px; letter-spacing: 5px; color: #F1EFEA; margin-top: 34px; }
.cursor { position: absolute; left: 820px; top: 30px; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }
`;

const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8" /><style>${css}</style></head>
<body>
  <div id="stage" data-composition-id="black-curso-desconto" data-start="0" data-duration="${DUR}" data-fps="30" data-width="1080" data-height="1920">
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
  window.__timelines["black-curso-desconto"] = tl;
})();
    </script>
  </div>
</body>
</html>`;
fs.writeFileSync(process.argv[2] || path.join(work, "public/index.html"), html);
console.log("index.html ok · evento em", EV.toFixed(2), "· grupos de legenda:", grupos.length);

function mix() {
  const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { cwd: work, stdio: "inherit" });
  const nota = (f) => `0.16*sin(2*PI*${f}*t)+0.16*sin(2*PI*${(f + 0.35).toFixed(2)}*t)`;
  const drone = `${nota(73.42)}+${nota(110)}+0.08*sin(2*PI*146.83*t)+0.05*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.25*t))`;
  const kick = `0.8*sin(2*PI*(48+90*exp(-28*mod(t,0.6)))*mod(t,0.6))*exp(-9*mod(t,0.6))*gt(t,${EV.toFixed(2)})`;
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
