// Motor da Órbita (SA-3 · 3.8): o canvas 2D da v4.1 (prototipo-v4/index.html) portado para TypeScript, sem biblioteca.
// Gerente no centro; salas do cadastro em órbita inclinada; bots como luas; passagens travadas em latão;
// esfriamento pela cor; zoom de câmera para dentro da sala. Uma camada HTML por cima recebe clique, teclado e leitor de tela.
// O motor não conhece React: recebe o modelo, desenha, e avisa por callback quando alguém clica.
import { estadoSala, type Membro, type ModeloSede, type SalaM } from "./modelo";

type C2 = CanvasRenderingContext2D;
type P = { x: number; y: number };
export interface EventosOrbita { entrar(salaId: string): void; selecionar(sel: string): void }

const COR = { parecer: "#B9AEE6", core: "#9ED8CA", live: "#8FD3C1", brass: "#D4B67C", warn: "#E59A72", sem: "#5D6A65", humano: "#E3D3AE" };
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgba = (h: string, a: number) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`; };
const hex = (v: number[]) => "#" + v.map(x => Math.round(x).toString(16).padStart(2, "0")).join("");
const mistura = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return hex(A.map((x, i) => x * (1 - k) + B[i] * k)); };
const claro = (h: string, k = 0.55) => mistura(h, "#EEF3F0", k);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** FR-7 na tela: sala fria perde cor (vai para o cinza) e brilho. sat ∈ [0,25; 1]. */
const esfriar = (cor: string, sat: number) => mistura(cor, COR.sem, (1 - sat) * 0.85);
const corStatus = (s: string) => (s === "trab" ? COR.live : s === "voce" ? COR.brass : s === "erro" ? COR.warn : COR.sem);

const ESF: Record<number, number[][]> = {};
function pontos(n: number) {
  if (ESF[n]) return ESF[n];
  const p: number[][] = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i; p.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
  return (ESF[n] = p);
}
interface OpEsf { t?: number; br?: number; glow?: number; ga?: number; vel?: number; seed?: number; dot?: string }
function esfera(c: C2, x: number, y: number, r: number, cor: string, o: OpEsf = {}) {
  const t = o.t || 0, br = o.br ?? 1, gl = o.glow || 2.6, ga = o.ga ?? 0.42;
  const g = c.createRadialGradient(x, y, r * 0.55, x, y, r * gl);
  g.addColorStop(0, rgba(cor, ga * br)); g.addColorStop(0.45, rgba(cor, ga * 0.28 * br)); g.addColorStop(1, rgba(cor, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * gl, 0, 7); c.fill();
  const b = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r);
  b.addColorStop(0, "#132120"); b.addColorStop(1, "#030706");
  c.fillStyle = b; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = rgba(cor, 0.42 * br); c.lineWidth = 1; c.stroke();
  const P = pontos(Math.max(26, Math.min(320, Math.round(r * r * 0.22))));
  const a = t * (o.vel || 0.22) + (o.seed || 0), ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(0.42), st = Math.sin(0.42);
  const ds = Math.max(1, r * 0.05), [cr, cg, cb] = rgb(o.dot || "#EAF1EE");
  for (const [px, py, pz] of P) {
    const x1 = px * ca + pz * sa, z1 = -px * sa + pz * ca, y2 = py * ct - z1 * st, z2 = py * st + z1 * ct;
    if (z2 < -0.05) continue;
    c.fillStyle = `rgba(${cr},${cg},${cb},${((0.16 + (0.84 * (z2 + 0.05)) / 1.05) * br).toFixed(3)})`;
    c.fillRect(x + x1 * r * 0.88 - ds / 2, y + y2 * r * 0.88 - ds / 2, ds, ds);
  }
}
function anel(c: C2, x: number, y: number, r: number, cor: string, al: number, lw = 1.5, dash?: number[]) {
  c.save(); c.strokeStyle = rgba(cor, al); c.lineWidth = lw; if (dash) c.setLineDash(dash); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore();
}
function halo(c: C2, x: number, y: number, r: number, cor: string, t: number, seed: number, forte = false) {
  if (forte) { const g = c.createRadialGradient(x, y, r * 1.15, x, y, r * 1.7); g.addColorStop(0, rgba(cor, 0.2)); g.addColorStop(1, rgba(cor, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.7, 0, 7); c.fill(); }
  anel(c, x, y, r * 1.3, cor, forte ? 0.9 : 0.7, forte ? 1.8 : 1.2);
  const k = (t * 0.4 + seed) % 1; anel(c, x, y, r * (1.3 + 0.45 * k), cor, (forte ? 0.4 : 0.25) * (1 - k), 1);
}
function pulso(c: C2, x: number, y: number, r: number, cor: string, t: number, seed: number) { const k = (t * 0.55 + seed) % 1; anel(c, x, y, r * (1.12 + 0.7 * k), cor, 0.5 * (1 - k), 1.2); }
function orbitaEl(c: C2, x: number, y: number, rx: number, ry: number, al: number, passo = 8) {
  c.save(); c.strokeStyle = `rgba(214,232,226,${al})`; c.lineWidth = 1.7; c.lineCap = "round"; c.setLineDash([0.1, passo]); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke(); c.restore();
}
const quad = (A: P, Q: P, B: P, u: number) => ({ x: (1 - u) * (1 - u) * A.x + 2 * (1 - u) * u * Q.x + u * u * B.x, y: (1 - u) * (1 - u) * A.y + 2 * (1 - u) * u * Q.y + u * u * B.y });
interface OpLinha { al: number; de?: string; k?: number; C?: P; lw?: number; dash?: number[]; t?: number; dv?: number; part?: boolean; pv?: number; np?: number; seed?: number; pr?: number }
function linha(c: C2, a: P, ra: number, b: P, rb: number, cor: string, o: OpLinha) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const A = { x: a.x + ux * ra * 1.08, y: a.y + uy * ra * 1.08 }, B = { x: b.x - ux * rb * 1.12, y: b.y - uy * rb * 1.12 };
  let Q = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  const k = o.k ?? 0.1;
  if (k) {
    const q1 = { x: Q.x - uy * L * k, y: Q.y + ux * L * k }, q2 = { x: Q.x + uy * L * k, y: Q.y - ux * L * k }, C = o.C;
    Q = C && Math.hypot(q2.x - C.x, q2.y - C.y) < Math.hypot(q1.x - C.x, q1.y - C.y) ? q2 : q1;
  }
  c.save();
  const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, rgba(o.de || cor, o.al * 0.45)); g.addColorStop(1, rgba(cor, o.al));
  c.strokeStyle = g; c.lineWidth = o.lw || 1.5; c.lineCap = "round";
  if (o.dash) { c.setLineDash(o.dash); c.lineDashOffset = -(o.t || 0) * (o.dv || 14); }
  c.beginPath(); c.moveTo(A.x, A.y); c.quadraticCurveTo(Q.x, Q.y, B.x, B.y); c.stroke(); c.restore();
  if (o.part) for (let j = 0; j < (o.np || 1); j++) {
    const u = ((o.t || 0) * (o.pv || 0.3) + (o.seed || 0) + j / (o.np || 1)) % 1, p = quad(A, Q, B, u), R = o.pr || 7;
    const pg = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
    pg.addColorStop(0, "rgba(255,255,255,.95)"); pg.addColorStop(0.28, rgba(cor, 0.9)); pg.addColorStop(1, rgba(cor, 0));
    c.fillStyle = pg; c.beginPath(); c.arc(p.x, p.y, R, 0, 7); c.fill();
  }
}

interface SalaL extends P { s: SalaM; r: number; d: number; br: number; cor: string }
interface LayoutSede { C: P; rx: number; ry: number; rc: number; salas: SalaL[] }
interface MembroL extends P { m: Membro; r: number; d: number }
interface Porta extends P { dir: "in" | "out"; s: SalaM; ids: string[]; r: number }
interface LayoutSala { s: SalaM; C: P; rx: number; ry: number; rc: number; mem: MembroL[]; port: Porta[] }
interface Trans { de: string; para: string; t0: number; dur: number }

export class MotorOrbita {
  private el: HTMLElement; private cv: HTMLCanvasElement; private ctx: C2; private ov: HTMLDivElement; private cr: HTMLDivElement;
  private W = 0; private H = 0; private dpr = 1; private raf = 0; private t0 = performance.now();
  private nivel = "sede"; private trans: Trans | null = null; private sel: string | null = null;
  private movers: [HTMLElement, SalaL, number, number][] = [];
  private Ls: LayoutSede | null = null; private Lz: Record<string, LayoutSala> = {};
  private rm = matchMedia("(prefers-reduced-motion: reduce)");
  private ro: ResizeObserver;
  private aoClicar = (e: MouseEvent) => {
    const z = (e.target as HTMLElement).closest<HTMLElement>("[data-zoom]");
    if (z) { this.ev.entrar(z.dataset.zoom || ""); return; }
    const s = (e.target as HTMLElement).closest<HTMLElement>("[data-sel]");
    if (s) this.ev.selecionar(s.dataset.sel!);
  };
  private aoMudarMovimento = () => { if (!this.raf) this.loop(); };

  constructor(el: HTMLElement, private m: ModeloSede, private ev: EventosOrbita, private nomeConta: string) {
    this.el = el;
    el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="ov"></div><nav class="crumbs" aria-label="Onde você está"></nav>
      <div class="legend" aria-hidden="true"><span><i class="lg-vc"></i>halo latão = com você</span><span><i style="border-color:var(--brass);border-top-style:dashed"></i>passagem travada</span><span><i style="border-color:var(--live)"></i>passagem de trabalho</span><span><i style="border-color:#B9AEE6;border-top-style:dotted"></i>parecer independente</span><span>cor apagada = sala parada</span></div>`;
    this.cv = el.querySelector("canvas")!; this.ctx = this.cv.getContext("2d")!;
    this.ov = el.querySelector(".ov")!; this.cr = el.querySelector(".crumbs")!;
    el.addEventListener("click", this.aoClicar);
    this.rm.addEventListener("change", this.aoMudarMovimento);
    this.ro = new ResizeObserver(() => { if (this.medir()) { this.montarOverlay(); this.desenhar(); } });
    this.ro.observe(el);
    this.medir(); this.migalhas(); this.montarOverlay(); this.loop();
  }

  atualizar(m: ModeloSede) { this.m = m; if (this.nivel !== "sede" && !m.salas.some(s => s.id === this.nivel)) this.nivel = "sede"; this.migalhas(); this.montarOverlay(); this.desenhar(); }
  marcar(sel: string | null) { this.sel = sel; this.montarOverlay(); }
  irPara(nivel: string, animar = true) {
    nivel = nivel || "sede";
    if (nivel !== "sede" && !this.m.salas.some(s => s.id === nivel)) nivel = "sede";
    if (nivel === this.nivel) return;
    if (animar && this.W && !this.rm.matches) this.trans = { de: this.nivel, para: nivel, t0: performance.now(), dur: 760 };
    this.nivel = nivel; this.migalhas(); this.montarOverlay();
    if (!this.raf) this.loop();
  }
  destruir() {
    cancelAnimationFrame(this.raf); this.raf = 0; this.ro.disconnect();
    this.el.removeEventListener("click", this.aoClicar); this.rm.removeEventListener("change", this.aoMudarMovimento);
    this.el.innerHTML = "";
  }

  private medir() {
    const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return false;
    const d = Math.min(2, devicePixelRatio || 1);
    if (r.width === this.W && r.height === this.H && d === this.dpr) return false;
    this.W = r.width; this.H = r.height; this.dpr = d; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
    return true;
  }
  private sala(id: string) { return this.m.salas.find(s => s.id === id)!; }
  private estreito() { return this.W < 520; }

  /* ---- layout ---- */
  private layoutSede(): LayoutSede {
    const { W, H } = this, m = Math.min(W, H), C = { x: W / 2, y: H * 0.5 }, e = this.estreito();
    const rx = Math.min(W * 0.4, H * 0.64), ry = Math.min(rx * (e ? 1.3 : 0.6), H * (e ? 0.36 : 0.33)), rc = m * 0.088;
    const salas = this.m.salas.map(s => {
      const a = (s.ang * Math.PI) / 180, d = (Math.sin(a) + 1) / 2, sc = 0.8 + 0.32 * d;
      return { s, x: C.x + rx * Math.cos(a), y: C.y + ry * Math.sin(a), r: m * (e ? 0.056 : 0.06) * sc, d, br: (0.7 + 0.3 * d) * (0.45 + 0.55 * s.sat), cor: esfriar(s.cor, s.sat) };
    });
    return { C, rx, ry, rc, salas };
  }
  private layoutSala(id: string): LayoutSala {
    const s = this.sala(id), { W, H } = this, m = Math.min(W, H), C = { x: W / 2, y: H * 0.5 }, e = this.estreito();
    const rx = Math.min(W * (e ? 0.36 : 0.35), H * 0.6), ry = Math.min(rx * (e ? 1.55 : 0.8), H * (e ? 0.38 : 0.34)), rc = m * 0.088;
    const n = s.membros.length;
    const mem = s.membros.map((mb, i) => {
      const a = ((90 + ((i + 0.5) * 360) / n) * Math.PI) / 180, d = (Math.sin(a) + 1) / 2, sc = 0.84 + 0.26 * d;
      return { m: mb, x: C.x + rx * Math.cos(a), y: C.y + ry * Math.sin(a), r: m * 0.052 * sc, d };
    });
    const px = e ? 0.15 : 0.13, py0 = e ? 0.12 : 0.17, pdy = e ? 0.14 : 0.15, port: Porta[] = [];
    this.m.passagens.filter(p => p.para === id).forEach((p, i) => port.push({ dir: "in", s: this.sala(p.de), ids: [...new Set(p.itens.map(x => x.bloqueia))], x: W * px, y: H * (py0 + i * pdy), r: m * 0.03 }));
    this.m.passagens.filter(p => p.de === id).forEach((p, i) => port.push({ dir: "out", s: this.sala(p.para), ids: [...new Set(p.itens.map(x => x.espera))], x: W * (1 - px), y: H * (py0 + i * pdy), r: m * 0.03 }));
    return { s, C, rx, ry, rc, mem, port };
  }
  private LS() { return this.Ls || (this.Ls = this.layoutSede()); }
  private LZ(id: string) { return this.Lz[id] || (this.Lz[id] = this.layoutSala(id)); }
  private posLua(o: SalaL, i: number, n: number, t: number) {
    const a = t * 0.11 + (i * 2 * Math.PI) / n + o.d * 3.1, s = Math.sin(a);
    return { x: o.x + Math.cos(a) * o.r * 2.2, y: o.y + s * o.r * 0.82, frente: s > 0, k: 0.82 + (0.18 * (s + 1)) / 2 };
  }

  /* ---- cenas ---- */
  private cenaSede(c: C2, L: LayoutSede, t: number) {
    const { C, rx, ry, rc } = L;
    orbitaEl(c, C.x, C.y, rx * 1.45, ry * 1.45, 0.08, 9);
    orbitaEl(c, C.x, C.y, rx, ry, 0.2, 8);
    orbitaEl(c, C.x, C.y, rx * 0.55, ry * 0.55, 0.07, 7);
    // coordenação: do Gerente até cada sala; viva quando há trabalho em andamento, apagada quando não
    L.salas.forEach(o => {
      if (o.s.c.fazendo) linha(c, C, rc, o, o.r, claro(o.cor, 0.25), { de: COR.core, al: 0.42, part: true, pv: 0.22, np: 1, seed: o.d, t, k: 0.14, C: { x: C.x, y: C.y - 999 } });
      else if (o.s.vc) linha(c, C, rc, o, o.r, COR.brass, { al: 0.4, dash: [2, 7], t, dv: 8, k: 0 });
      else linha(c, C, rc, o, o.r, o.cor, { al: 0.08, k: 0 });
    });
    const por = (id: string) => L.salas.find(o => o.s.id === id);
    this.m.passagens.forEach(p => { const A = por(p.de), B = por(p.para); if (A && B) linha(c, A, A.r, B, B.r, COR.brass, { al: 0.85, dash: [7, 8], dv: 20, k: 0.2, C, t, lw: 1.6 }); });
    const itens: { y: number; f: () => void }[] = [{ y: C.y, f: () => {
      esfera(c, C.x, C.y, rc, COR.core, { t, vel: 0.1, glow: 3.8, dot: "#F1F6F3", ga: 0.55 });
      anel(c, C.x, C.y, rc * 1.22, COR.core, 0.2, 1);
      if (this.m.decisoes) halo(c, C.x, C.y, rc * 1.05, COR.brass, t, 0.3);
    } }];
    L.salas.forEach(o => itens.push({ y: o.y, f: () => this.grupoSala(c, o, t) }));
    itens.sort((a, b) => a.y - b.y).forEach(i => i.f());
  }
  private grupoSala(c: C2, o: SalaL, t: number) {
    const n = o.s.luas.length, ms = o.s.luas.map((l, i) => ({ l, ...this.posLua(o, i, n, t) }));
    if (n) orbitaEl(c, o.x, o.y, o.r * 2.2, o.r * 0.82, 0.09, 5);
    const lua = (q: (typeof ms)[number]) => {
      const r = Math.max(5, o.r * 0.27) * q.k * (q.l.esp ? 0.8 : 1), cor = corStatus(q.l.st);
      esfera(c, q.x, q.y, r, cor, { t, seed: q.k * 7, br: q.l.st === "sem" ? (q.l.on ? 0.75 : 0.4) : 1, glow: q.l.st === "sem" ? 1.8 : 3, dot: claro(cor, 0.5) });
      if (q.l.esp) anel(c, q.x, q.y, r * 1.4, cor, 0.6, 1, [2, 3]);
      if (q.l.on && q.l.st === "sem") anel(c, q.x, q.y, r * 1.35, COR.live, 0.35, 1);
      if (q.l.st === "voce") anel(c, q.x, q.y, r * 1.6, COR.brass, 0.9, 1.3);
    };
    ms.filter(q => !q.frente).forEach(lua);
    esfera(c, o.x, o.y, o.r, o.cor, { t, seed: o.d * 9, br: o.br, dot: claro(o.cor, 0.4), ga: 0.6 * o.s.sat + 0.15 });
    if (o.s.vc) halo(c, o.x, o.y, o.r, COR.brass, t, o.d);
    else if (o.s.c.fazendo) pulso(c, o.x, o.y, o.r, COR.live, t, o.d);
    if (o.s.c.travadas) anel(c, o.x, o.y, o.r * 1.18, COR.brass, 0.35, 1, [3, 4]);
    ms.filter(q => q.frente).forEach(lua);
  }
  private cenaSala(c: C2, L: LayoutSala, t: number) {
    const { C, rx, ry, rc, s, mem, port } = L, cor = esfriar(s.cor, s.sat);
    orbitaEl(c, C.x, C.y, rx * 1.38, ry * 1.38, 0.07, 9);
    orbitaEl(c, C.x, C.y, rx, ry, 0.2, 8);
    mem.forEach(m => {
      if (m.m.st === "trab") linha(c, C, rc, m, m.r, COR.live, { de: cor, al: 0.75, part: true, pv: 0.4, seed: m.d, t, k: 0.08 });
      else linha(c, C, rc, m, m.r, cor, { al: m.m.on ? 0.22 : 0.1, k: 0.08 });
    });
    const ach = (id: string) => mem.find(x => x.m.id === id);
    this.m.ligacoes.forEach(l => {
      const A = ach(l.de), B = ach(l.para); if (!A || !B) return;
      if (l.tipo === "parecer") linha(c, A, A.r, B, B.r, COR.parecer, { al: 0.8, dash: [1, 6], dv: 6, t, k: 0.3, C, lw: 1.8 });
      else linha(c, A, A.r, B, B.r, COR.live, { al: 0.55, dash: [6, 6], dv: 10, t, k: 0.25, C, lw: 1.4 });
    });
    port.forEach(p => {
      if (p.dir === "in") linha(c, p, p.r, C, rc, COR.brass, { al: 0.85, dash: [7, 8], dv: 20, t, k: 0.16, C });
      else linha(c, C, rc, p, p.r, COR.brass, { al: 0.7, dash: [7, 8], dv: 20, t, k: 0.16, C });
    });
    const itens: { y: number; f: () => void }[] = [{ y: C.y, f: () => esfera(c, C.x, C.y, rc, cor, { t, vel: 0.12, glow: 3.8, dot: claro(cor, 0.45), ga: 0.62 }) }];
    mem.forEach(m => itens.push({ y: m.y, f: () => {
      const k = m.m.humano ? COR.humano : m.m.st === "sem" ? (m.m.on ? COR.live : cor) : corStatus(m.m.st);
      esfera(c, m.x, m.y, m.r, k, { t, seed: m.d * 5, br: m.m.st === "sem" && !m.m.humano ? (m.m.on ? 0.75 : 0.5) : 1, dot: claro(k, 0.5), glow: m.m.st === "sem" ? 2 : 2.8 });
      if (m.m.st === "voce") halo(c, m.x, m.y, m.r, COR.brass, t, m.d, true);
      else if (m.m.st === "trab") pulso(c, m.x, m.y, m.r, COR.live, t, m.d);
      if (m.m.humano) anel(c, m.x, m.y, m.r * 1.18, COR.humano, 0.35, 1, [2, 3]);
      if (m.m.esp) anel(c, m.x, m.y, m.r * 1.25, k, 0.5, 1, [2, 4]);
    } }));
    port.forEach(p => itens.push({ y: p.y, f: () => {
      const pc = esfriar(p.s.cor, p.s.sat);
      esfera(c, p.x, p.y, p.r, pc, { t, seed: 2, br: 0.6, glow: 2.2, dot: claro(pc) });
      anel(c, p.x, p.y, p.r * 1.5, COR.brass, 0.5, 1, [3, 4]);
    } }));
    itens.sort((a, b) => a.y - b.y).forEach(i => i.f());
  }

  /* ---- câmera ---- */
  private camada(c: C2, s: number, tx: number, ty: number, a: number, fn: () => void) {
    if (a <= 0.01) return; const d = this.dpr;
    c.save(); c.setTransform(d * s, 0, 0, d * s, d * tx, d * ty); c.globalAlpha = a; fn(); c.restore();
  }
  private desenhar(now = performance.now()) {
    const c = this.ctx, { W, H } = this; if (!W || !H) return;
    const t = this.rm.matches ? 0 : (now - this.t0) / 1000;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, W, H);
    const tr = this.trans;
    if (tr) {
      const p = Math.min(1, (now - tr.t0) / tr.dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      if (tr.de === "sede" || tr.para === "sede") {
        const X = tr.de === "sede" ? tr.para : tr.de, k = tr.de === "sede" ? e : 1 - e, Ls = this.LS(), o = Ls.salas.find(q => q.s.id === X), C = Ls.C, Z = 4.2;
        if (o) {
          const zoom = Math.pow(Z, k), cx = C.x + (o.x - C.x) * k, cy = C.y + (o.y - C.y) * k;
          this.camada(c, zoom, C.x - cx * zoom, C.y - cy * zoom, clamp(1 - k * 1.6, 0, 1), () => this.cenaSede(c, Ls, t));
          this.camada(c, zoom / Z, C.x + (o.x - C.x / Z - cx) * zoom, C.y + (o.y - C.y / Z - cy) * zoom, Math.pow(k, 1.5), () => this.cenaSala(c, this.LZ(X), t));
        }
      } else {
        const C = { x: W / 2, y: H / 2 }, s1 = 1 + 0.18 * e, s2 = 0.86 + 0.14 * e;
        this.camada(c, s1, C.x * (1 - s1), C.y * (1 - s1), 1 - e, () => this.cenaSala(c, this.LZ(tr.de), t));
        this.camada(c, s2, C.x * (1 - s2), C.y * (1 - s2), e, () => this.cenaSala(c, this.LZ(tr.para), t));
      }
      if (p >= 1) { this.trans = null; this.ov.classList.remove("off"); }
    } else if (this.nivel === "sede") this.cenaSede(c, this.LS(), t);
    else this.cenaSala(c, this.LZ(this.nivel), t);
    if (!this.trans) this.movers.forEach(([el, o, i, n]) => {
      const q = this.posLua(o, i, n, t);
      el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%)`; el.style.zIndex = q.frente ? "4" : "2";
    });
  }
  private loop() {
    this.raf = requestAnimationFrame(now => {
      if (!this.el.isConnected) { this.raf = 0; return; }
      this.desenhar(now);
      if (this.rm.matches && !this.trans) { this.raf = 0; return; }
      this.loop();
    });
  }

  /* ---- camada clicável ---- */
  private migalhas() {
    const s = this.nivel !== "sede" ? this.sala(this.nivel) : null;
    this.cr.innerHTML = s
      ? `<button data-zoom="">${esc(this.nomeConta)}</button><span class="t3">/</span><b>${esc(s.nome)}</b><button class="bt" data-zoom="">← voltar <span class="kbd">Esc</span></button>`
      : `<b>${esc(this.nomeConta)}</b><span class="t3">· toque numa sala para entrar</span>`;
  }
  private montarOverlay() {
    if (!this.W) return;
    this.Ls = null; this.Lz = {}; this.movers = [];
    const em = (x: number, y: number) => `transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    const ab = (x: number, y: number) => `style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}"`;
    const hit = (r: number) => Math.max(44, r * 2.2).toFixed(0); // AC-19: alvo de toque ≥ 44 px
    const sel = (id: string) => (this.sel === id ? "sel" : "");
    let h = "";
    if (this.nivel === "sede") {
      const L = this.LS(), ce = this.m.centro, me = this.m.decisoes, dec = me === 1 ? "1 decisão com você" : `${me} decisões com você`;
      if (ce) h += `<button class="hit ${sel("f:" + ce.id)}" style="${em(L.C.x, L.C.y)};width:${hit(L.rc)}px;height:${hit(L.rc)}px" data-sel="f:${ce.id}" aria-label="${esc(ce.nome)}, gerente geral: ${me ? dec : "nada esperando você"}. Abrir ficha."></button>`;
      h += `<div class="olab core-l" ${ab(L.C.x, L.C.y + L.rc + 12)}><b>${esc((ce?.nome ?? "Sede").toUpperCase())}</b>${me ? `<em>${dec}</em>` : `<span>nada esperando você</span>`}</div>`;
      L.salas.forEach(o => {
        const s = o.s, tr = s.c.travadas;
        h += `<button class="hit sala" style="${em(o.x, o.y)};width:${hit(o.r)}px;height:${hit(o.r)}px" data-zoom="${s.id}" aria-label="Entrar na sala ${esc(s.nome)}: ${s.coordenador ? "coordenada por " + esc(s.coordenador) + ", " : ""}${esc(estadoSala(s))}, ${s.c.fazendo} fazendo, ${s.c.aFazer} a fazer, ${tr} travadas${s.travadaPor.length ? " esperando " + esc(s.travadaPor.join(", ")) : ""}"></button>
          <div class="olab" ${ab(o.x, o.y + o.r + 9)}><b>${esc(s.nome)}</b><span>${s.coordenador ? esc(s.coordenador) + " · " : ""}${esc(estadoSala(s))}</span>${s.vc ? `<em>${s.vc} com você</em>` : tr ? `<span class="trv">${tr} travada${tr > 1 ? "s" : ""}${s.travadaPor.length ? " · espera " + esc(s.travadaPor.slice(0, 2).join(", ")) : ""}</span>` : ""}</div>`;
      });
      h += `<div class="luas"></div>`;
    } else {
      const L = this.LZ(this.nivel), s = L.s;
      h += `<button class="hit ${sel("s:" + s.id)}" style="${em(L.C.x, L.C.y)};width:${hit(L.rc)}px;height:${hit(L.rc)}px" data-sel="s:${s.id}" aria-label="Sala ${esc(s.nome)}: abrir o resumo"></button>
        <div class="olab core-l" ${ab(L.C.x, L.C.y + L.rc + 12)}><b>${esc(s.nome.toUpperCase())}</b><span>${s.coordenador ? "coordenador: " + esc(s.coordenador) + " · " : ""}${s.c.abertas} abertas</span>${s.vc ? `<em>${s.vc} com você</em>` : ""}</div>`;
      if (!L.mem.length) h += `<div class="olab" ${ab(L.C.x, L.C.y - L.rc - 48)}><span>ninguém trabalhando nesta sala ainda</span></div>`;
      L.mem.forEach(m => {
        const cargo = m.m.humano ? m.m.cargo : (m.m.esp ? "especialista · " : "") + m.m.cargo;
        h += `<button class="hit ${sel("f:" + m.m.id)}" style="${em(m.x, m.y)};width:${hit(m.r)}px;height:${hit(m.r)}px" ${m.m.humano ? "" : `data-sel="f:${m.m.id}"`} aria-label="${esc(m.m.nome)}, ${esc(cargo)}: ${esc(m.m.rotulo)}${m.m.humano ? "" : ". Abrir ficha."}"></button>
          <div class="olab" ${ab(m.x, m.y + m.r + 8)}><b>${esc(m.m.nome)}</b>${this.estreito() ? "" : `<span>${esc(cargo)}</span><span class="st ${m.m.on && !m.m.humano ? "on" : m.m.st}">${esc(m.m.rotulo)}</span>`}</div>`;
      });
      L.port.forEach(p => {
        h += `<button class="hit sala" style="${em(p.x, p.y)};width:${hit(p.r)}px;height:${hit(p.r)}px" data-zoom="${p.s.id}" aria-label="Ir para a sala ${esc(p.s.nome)}: ${p.dir === "in" ? esc(p.ids.join(", ")) + " trava esta sala" : esc(p.ids.join(", ")) + " espera daqui"}"></button>
          <div class="olab" ${ab(p.x, p.y + p.r + 8)}><b>${esc(p.s.nome)}</b><span class="trv">${p.dir === "in" ? `${esc(p.ids.join(", "))} trava esta sala` : `${esc(p.ids.slice(0, 3).join(", "))}${p.ids.length > 3 ? "…" : ""} espera daqui`}</span></div>`;
      });
    }
    this.ov.innerHTML = h;
    // rótulo nunca sai do palco: mede a largura real e encosta na borda
    this.ov.querySelectorAll<HTMLElement>(".olab[data-x]").forEach(el => {
      const w = el.offsetWidth, x = clamp(+el.dataset.x!, w / 2 + 8, this.W - w / 2 - 8);
      el.style.transform = `translate(${x.toFixed(1)}px,${(+el.dataset.y!).toFixed(1)}px) translateX(-50%)`;
    });
    if (this.nivel === "sede") {
      const box = this.ov.querySelector(".luas")!, L = this.LS();
      L.salas.forEach(o => o.s.luas.forEach((l, i) => {
        const b = document.createElement("button");
        b.className = `hit lua ${l.st} ${sel("f:" + l.id)}`; b.dataset.sel = "f:" + l.id; b.dataset.nome = `${l.nome} · ${l.rotulo}`;
        b.setAttribute("aria-label", `${l.nome}, ${l.cargo}, sala ${o.s.nome}: ${l.rotulo}. Abrir ficha.`);
        box.appendChild(b); this.movers.push([b, o, i, o.s.luas.length]);
      }));
    }
    if (this.trans) this.ov.classList.add("off");
    if (this.rm.matches) this.desenhar();
  }
}
