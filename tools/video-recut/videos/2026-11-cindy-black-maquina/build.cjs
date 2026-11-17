// Black Máquina Óptica (Cindy, nov/2026) — camada de títulos (HyperFrames) + mix de som.
// Tratamento: docs/lancamento-black-maquina-optica/video-maquina/TRATAMENTO.md (diretor criativo + motion + edição).
// Fluxo: tts.cjs → preparar.py → render.ps1 (usa este build) → node build.cjs --mix
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const NOME = path.basename(__dirname);
const work = path.join(__dirname, "../../work", NOME);
const DUR = JSON.parse(fs.readFileSync(path.join(work, "meta.json"), "utf8")).duracao;
const q = (t) => (Math.round(t * 30) / 30).toFixed(4);

// ── tempos (voz-final.wav) ──
const T = {
  imperio: 1.15, maq1: 3.05, guerra: 4.75, maq2: 6.15, industria: 7.35, maq3: 7.95, fimArq: 10.8,
  otica: 10.8, silencio: 13.0, maquinaOptica: 14.2, pos: 16.9, venda: 18.1, recompra: 18.7, ia: 19.95,
  junto: 21.75, imbativel: 23.7, ano: 24.8, inedita: 27.25, data: 30.15, black: 31.35, optica: 31.7,
  prepare: 32.78, porque: 34.16, clique: 35.75, entre: 37.2,
};
const SFX_DIR = path.join(__dirname, "../../assets/sfx");
const SFX = [
  ["whoosh-cinematic.mp3", 0.0, 0.35],
  ["impact-bass-1.mp3", T.maq1, 0.55], ["impact-bass-1.mp3", T.maq2, 0.55], ["impact-bass-1.mp3", T.maq3, 0.6],
  ["whoosh-short.mp3", T.imperio - 0.1, 0.18], ["whoosh-short.mp3", T.guerra - 0.1, 0.18], ["whoosh-short.mp3", T.industria - 0.1, 0.18],
  ["impact-bass-2.mp3", T.otica, 0.55], ["sparkle.mp3", T.otica + 0.05, 0.22],
  ["impact-bass-1.mp3", T.maquinaOptica, 0.7],
  ["click-soft.mp3", T.pos, 0.4], ["click-soft.mp3", T.venda, 0.4], ["click-soft.mp3", T.recompra, 0.4], ["click-soft.mp3", T.ia, 0.3],
  ["whoosh.mp3", T.junto - 0.2, 0.3],
  ["impact-bass-2.mp3", T.ano, 0.7],
  ["impact-bass-1.mp3", T.optica, 0.6], ["click-soft.mp3", T.data, 0.35],
  ["impact-bass-2.mp3", T.porque, 0.45],
  ["pop.mp3", T.clique, 0.35], ["click-soft.mp3", T.entre, 0.35],
];
const RISER = { arq: "riser.mp3", fimEm: T.ano, dur: 2.6, vol: 0.3 };
const SILENCIO = [T.silencio - 0.05, T.maquinaOptica - 0.05]; // a trilha some no "também?"
const SECO = [T.prepare - 0.1, T.clique - 0.1];                 // "prepare-se… porque você não vai": só voz

if (process.argv.includes("--mix")) { mix(); return; }

let layers = "", js = "";
const add = (s) => (js += "  " + s + "\n");
const layer = (id, ini, fim, html, cls = "") =>
  (layers += `    <div class="clip lay ${cls}" id="${id}" data-start="${q(ini)}" data-duration="${q(fim - ini)}" data-track-index="2">${html}</div>\n`);
// carimbo: entra grande e bate no lugar, com tremida curta
const carimbo = (sel, t, from = 1.45) => {
  add(`tl.set('${sel}', { scale: ${from}, opacity: 0 }, ${q(Math.max(0, t - 0.2))});`);
  add(`tl.to('${sel}', { scale: 1, opacity: 1, duration: 0.16, ease: 'power4.in', immediateRender: false }, ${q(t)});`);
  add(`tl.fromTo('${sel}', { x: -7 }, { x: 0, duration: 0.22, ease: 'elastic.out(1.2, 0.3)', immediateRender: false }, ${q(t + 0.16)});`);
};
const sobe = (sel, t, d = 0.5) => {
  add(`tl.set('${sel}', { yPercent: 110 }, ${q(Math.max(0, t - 0.3))});`);
  add(`tl.to('${sel}', { yPercent: 0, duration: ${d}, ease: 'expo.out', immediateRender: false }, ${q(t)});`);
};
const flash = (t, forte = 0.85) => {
  layer(`fl${Math.round(t * 100)}`, t, t + 0.3, `<div class="flash" id="fli${Math.round(t * 100)}"></div>`);
  add(`tl.fromTo('#fli${Math.round(t * 100)}', { opacity: ${forte} }, { opacity: 0, duration: 0.28, ease: 'power2.out' }, ${q(t)});`);
};
const tremida = (t, forca = 14) =>
  add(`tl.fromTo('#base', { x: ${forca}, y: ${-forca / 2} }, { x: 0, y: 0, duration: 0.3, ease: 'elastic.out(1, 0.35)', immediateRender: false }, ${q(t)});`);

// ── ATO 1 · cinejornal: palavra acima da janela, legenda de arquivo abaixo ──
const ARQ = [
  ["imp", T.imperio, T.maq1, "IMPÉRIO", "", "EMPIRE STATE BUILDING · 1930"],
  ["mq1", T.maq1, T.guerra, "MÁQUINAS", "red", "EMPIRE STATE BUILDING · 1930"],
  ["gue", T.guerra, T.maq2, "GUERRA", "", "BOEING B-29 · 1944"],
  ["mq2", T.maq2, T.industria, "MÁQUINAS", "red", "BOEING B-29 · 1944"],
  ["ind", T.industria, T.maq3, "INDÚSTRIA", "", "LINHA DE MONTAGEM · 1944"],
  ["mq3", T.maq3, T.fimArq, "MÁQUINAS", "red", "LINHA DE MONTAGEM · 1944"],
];
ARQ.forEach(([id, a, b, txt, cls]) => { layer(id, a, b, `<div class="arqword ${cls}" id="${id}-w">${txt}</div>`); carimbo(`#${id}-w`, a, cls ? 1.6 : 1.3); });
[["cap1", 0, T.guerra, "EMPIRE STATE BUILDING · 1930"], ["cap2", T.guerra, T.industria, "BOEING B-29 · 1944"], ["cap3", T.industria, T.fimArq, "LINHA DE MONTAGEM · 1944"]]
  .forEach(([id, a, b, txt]) => { layer(id, a, b, `<div class="arqcap"><span class="rec"></span>${txt}</div>`); add(`tl.fromTo('#${id} .arqcap', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${q(a + 0.05)});`); });
[T.maq1, T.maq2, T.maq3].forEach((t) => { flash(t, 0.35); tremida(t, 10); });

// ── virada: a luz acende na loja ──
flash(T.otica, 1);
layer("otc", T.otica + 0.05, T.silencio, `<div class="low"><div class="m"><div class="mi big">ÓTICA <span class="red">FORTE</span></div></div></div>`, "scrim");
sobe("#otc .mi", T.otica + 0.15, 0.6);

// ── MÁQUINA ÓPTICA ──
flash(T.maquinaOptica, 0.6); tremida(T.maquinaOptica, 16);
layer("mo", T.maquinaOptica, T.pos, `<div class="low"><div class="mo1" id="mo1">MÁQUINA</div><div class="mo2 red" id="mo2">ÓPTICA</div></div>`, "scrim");
carimbo("#mo1", T.maquinaOptica, 1.5); carimbo("#mo2", T.maquinaOptica + 0.22, 1.6);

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

// ── imbatível + 2027 ──
layer("imb", T.imbativel, T.ano - 0.05, `<div class="low"><div class="m"><div class="mi big">IMBATÍVEL EM</div></div></div>`, "scrim");
sobe("#imb .mi", T.imbativel + 0.05, 0.5);
flash(T.ano, 0.7); tremida(T.ano, 22);
layer("ano", T.ano, 26.1, `<div class="ano" id="ano-n">2027</div>`, "scrim");
add(`tl.set('#ano-n', { scale: 2.4, opacity: 0, filter: 'blur(18px)' }, ${q(T.ano - 0.1)});`);
add(`tl.to('#ano-n', { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.22, ease: 'power4.in', immediateRender: false }, ${q(T.ano)});`);
add(`tl.to('#ano-n', { scale: 1.08, duration: 1.0, ease: 'none', immediateRender: false }, ${q(T.ano + 0.25)});`);

// ── proposta inédita ──
layer("ine", T.inedita - 0.1, 29.9, `<div class="low"><div class="m"><div class="mi kick">A MINHA PROPOSTA</div></div><div class="m"><div class="mi big red">INÉDITA</div></div></div>`, "scrim");
sobe("#ine .kick", T.inedita - 0.05, 0.45); sobe("#ine .big", T.inedita + 0.15, 0.55);

// ── data + lockup ──
layer("dt", T.data - 0.05, 32.75, `<div class="low dtlow"><div class="m"><div class="mi selo">QUARTA · 25/11 · 20H</div></div></div>`);
sobe("#dt .mi", T.data, 0.45);
layer("lk", T.black - 0.05, 32.75, `<div class="low"><div class="lk1" id="lk1">BLACK</div><div class="lk2 red" id="lk2">MÁQUINA ÓPTICA</div></div>`, "scrim");
carimbo("#lk1", T.black, 1.4); carimbo("#lk2", T.optica, 1.5); flash(T.optica, 0.5); tremida(T.optica, 12);

// ── prepare-se ──
layer("pr", T.prepare, T.clique - 0.1, `<div class="meio"><div class="m"><div class="mi prep">PREPARE-SE PARA NÃO ACREDITAR.</div></div><div class="m"><div class="mi big naovai" id="nv">PORQUE VOCÊ <span class="red">NÃO VAI.</span></div></div></div>`);
sobe("#pr .prep", T.prepare + 0.05, 0.55);
sobe("#nv", T.porque, 0.45);
add(`tl.to('#pr .prep', { opacity: 0.4, duration: 0.3, immediateRender: false }, ${q(T.porque)});`);

// ── CTA ──
layer("cta", T.clique - 0.1, DUR, `<div class="ctabox">
      <div class="m"><div class="mi lkmini">BLACK <span class="red">MÁQUINA ÓPTICA</span></div></div>
      <div class="m"><div class="mi selo">QUARTA · 25/11 · 20H</div></div>
      <div class="btn" id="btn"><span class="sh" id="btn-sh"></span>ENTRAR NO GRUPO VIP</div>
      <div class="seta" id="seta">▼</div></div>`, "scrim");
sobe("#cta .lkmini", T.clique - 0.05, 0.5); sobe("#cta .selo", T.clique + 0.1, 0.5);
add(`tl.set('#btn', { scale: 0.6, opacity: 0 }, ${q(T.clique - 0.1)});`);
add(`tl.to('#btn', { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.2)', immediateRender: false }, ${q(T.clique + 0.2)});`);
for (let t = T.entre; t < DUR - 0.5; t += 0.9) add(`tl.fromTo('#btn', { scale: 1 }, { scale: 1.06, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);
add(`tl.fromTo('#btn-sh', { xPercent: -160 }, { xPercent: 420, duration: 0.9, ease: 'power2.inOut', immediateRender: false }, ${q(T.entre)});`);
add(`tl.set('#seta', { y: -20, opacity: 0 }, ${q(T.clique)});`);
add(`tl.to('#seta', { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out', immediateRender: false }, ${q(T.entre)});`);
for (let t = T.entre + 0.5; t < DUR - 0.5; t += 0.7) add(`tl.fromTo('#seta', { y: 0 }, { y: 14, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, ${q(t)});`);

const css = `
@font-face { font-family: 'Bebas'; src: url('fonts/BebasNeue-Regular.ttf'); }
@font-face { font-family: 'Mont'; src: url('fonts/Montserrat.ttf'); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; background: #0D0D0D; overflow: hidden; }
#stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0D0D0D; }
#base { position: absolute; inset: 0; }
#bg-video { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }
.lay { position: absolute; inset: 0; pointer-events: none; }
.lay.scrim::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1000px;
  background: linear-gradient(180deg, rgba(13,13,13,0) 0%, rgba(13,13,13,.55) 45%, rgba(13,13,13,.88) 100%); }
.m { overflow: hidden; display: block; padding-top: 44px; margin-top: -44px; }
#dt { z-index: 5; }
.mi { display: inline-block; }
.red { color: #E0564B; }
.flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
.arqword { position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-family: 'Bebas'; font-size: 210px; line-height: 1;
  color: #F1EFEA; letter-spacing: 6px; text-shadow: 0 0 60px rgba(200,55,45,.45); }
.arqcap { position: absolute; left: 0; right: 0; top: 1390px; text-align: center; font-family: 'Mont'; font-weight: 700; font-size: 26px;
  letter-spacing: 7px; color: #A3A09A; }
.arqcap .rec { display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: #E0564B; margin-right: 14px; vertical-align: 3px; box-shadow: 0 0 12px #E0564B; }
.low { position: absolute; left: 70px; right: 70px; bottom: 300px; }
#lk .low { bottom: 440px; }
.dtlow .selo { font-size: 80px; }
.topo { position: absolute; left: 70px; right: 70px; top: 270px; }
.meio { position: absolute; left: 70px; right: 70px; top: 760px; text-align: center; }
.big { font-family: 'Bebas'; font-size: 190px; line-height: .95; color: #F1EFEA; letter-spacing: 2px; }
.kick { font-family: 'Mont'; font-weight: 800; font-size: 44px; letter-spacing: 5px; color: #F1EFEA; margin-bottom: 8px; }
.mo1, .mo2, .arqword { padding-top: 0.1em; }
.mo1 { font-family: 'Bebas'; font-size: 230px; line-height: .9; color: #F1EFEA; transform-origin: left center; }
.mo2 { font-family: 'Bebas'; font-size: 250px; line-height: .9; transform-origin: left center; text-shadow: 0 0 70px rgba(200,55,45,.55); }
.pilares { position: absolute; left: 70px; right: 40px; bottom: 300px; }
.pil { font-family: 'Bebas'; font-size: 132px; line-height: 1.02; color: #F1EFEA; letter-spacing: 2px; }
.pil i { display: inline-block; width: 18px; height: 92px; background: #C8372D; margin-right: 22px; vertical-align: -8px; }
.pil.small { font-size: 74px; color: #E0564B; } .pil.small i { height: 52px; width: 12px; vertical-align: -4px; }
.faixa { position: absolute; left: 0; right: 0; top: 860px; text-align: center; background: #0D0D0D; padding: 26px 0 14px; }
.ano { position: absolute; left: 0; right: 0; bottom: 360px; text-align: center; font-family: 'Bebas'; font-size: 520px; line-height: .85;
  color: #E0564B; text-shadow: 0 0 120px rgba(200,55,45,.6); }
.selo { font-family: 'Bebas'; font-size: 92px; letter-spacing: 4px; color: #F1EFEA; background: #C8372D; padding: 12px 30px 4px; }
.lk1, .lk2 { padding-top: 0.12em; }
.lk1 { font-family: 'Bebas'; font-size: 200px; line-height: .9; color: #F1EFEA; transform-origin: left center; }
.lk2 { font-family: 'Bebas'; font-size: 170px; line-height: .9; transform-origin: left center; text-shadow: 0 0 70px rgba(200,55,45,.55); }
.prep { font-family: 'Mont'; font-weight: 800; font-size: 50px; letter-spacing: 3px; color: #F1EFEA; margin-bottom: 30px; }
.naovai { font-size: 170px; }
.ctabox { position: absolute; left: 70px; right: 70px; bottom: 300px; text-align: center; }
.lkmini { font-family: 'Bebas'; font-size: 120px; color: #F1EFEA; line-height: 1; }
.ctabox .selo { font-size: 74px; margin: 18px 0 40px; }
.btn { position: relative; overflow: hidden; display: block; background: #25D366; color: #0B2A16; font-family: 'Mont'; font-weight: 900; font-size: 58px;
  padding: 38px 20px; border-radius: 22px; box-shadow: 0 18px 70px rgba(37,211,102,.45); }
.btn .sh { position: absolute; top: 0; left: 0; width: 26%; height: 100%; background: linear-gradient(105deg, transparent, rgba(255,255,255,.6), transparent); transform: skewX(-20deg); }
.seta { font-size: 64px; color: #25D366; margin-top: 22px; }
`;

const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8" /><style>${css}</style></head>
<body>
  <div id="stage" data-composition-id="black-maquina-optica" data-start="0" data-duration="${DUR}" data-fps="30" data-width="1080" data-height="1920">
    <div id="base"><video id="bg-video" src="input-video.mp4" muted playsinline data-start="0" data-duration="${DUR}" data-track-index="1"></video></div>
    <audio id="source-audio" src="input-video.mp4" data-start="0" data-duration="${DUR}" data-track-index="10" data-volume="1"></audio>
${layers}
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
  // trilha original: drone em ré menor (2 sines desafinadas por nota) + pulso grave a 100 bpm
  if (!fs.existsSync(path.join(work, "trilha.wav"))) {
    const nota = (f) => `0.16*sin(2*PI*${f}*t)+0.16*sin(2*PI*${(f + 0.35).toFixed(2)}*t)`;
    const drone = `${nota(73.42)}+${nota(110)}+0.08*sin(2*PI*146.83*t)+0.05*sin(2*PI*174.61*t)*(0.5+0.5*sin(2*PI*0.25*t))`;
    const kick = `0.9*sin(2*PI*(48+90*exp(-28*mod(t,0.6)))*mod(t,0.6))*exp(-9*mod(t,0.6))`;
    ff(["-f", "lavfi", "-i", `aevalsrc='${drone}+${kick}':s=48000:d=${(DUR + 1).toFixed(2)}`, "-af", "lowpass=2400,aecho=0.8:0.6:180:0.25,volume=0.55", "-ac", "2", "trilha.wav"]);
  }
  const riserDur = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(SFX_DIR, RISER.arq)]).toString());
  const env = `(1-0.85*between(t,${SILENCIO[0]},${SILENCIO[1]}))*(1-0.8*between(t,${SECO[0]},${SECO[1]}))`;
  const ins = ["-i", "output.mp4", "-i", "trilha.wav"];
  let fc = "[0:a]asplit[vk][vsc];" +
    `[1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,aresample=48000,volume=0.16,volume='${env}':eval=frame,afade=t=in:d=0.6,afade=t=out:st=${(DUR - 1.6).toFixed(2)}:d=1.6[mu];` +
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
