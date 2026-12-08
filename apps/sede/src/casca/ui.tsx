// Peças pequenas da casca, iguais às do protótipo v4.1 (prototipo-v4/index.html: I, av, idTag, act).
import type { Evento, Funcionario, Rotina } from "../dados/tipos";
import { statusFuncionario, type St } from "../regras/sede";

export const I: Record<string, string> = {
  agora: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
  salas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2 3"/></svg>',
  func: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><path d="M15 7h5M4 17h5"/></svg>',
  semana: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  mesa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13h4l1.5 2.5h5L16 13h4"/><path d="M6 5h12l2 8v6H4v-6z"/></svg>',
  estrutura: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2.5h12V16"/></svg>',
  clientes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9l8-5 8 5v11"/><path d="M10 20v-6h4v6"/></svg>',
  conteudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  busca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-3.8-3.8"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  pensou: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  pediu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3.3 2.1c-.7.4-1.1.9-1.1 1.7M12 16.5v.01"/></svg>',
  entregou: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>',
  erro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/></svg>',
};

/** Ícone do protótipo (o svg entra como filho direto, para o CSS `.nav a svg` valer). */
export function Ic({ n }: { n: string }) {
  return <span style={{ display: "contents" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: I[n] ?? I.pensou }} />;
}

/** Tipo de evento do banco → ícone de atividade do protótipo. */
export const ACT: Record<Evento["tipo"], string> = { comecou: "pensou", nota: "pensou", esperando_ok: "pediu", terminou: "entregou", erro: "erro" };
export const ACT_NOME: Record<Evento["tipo"], string> = { comecou: "começou", nota: "nota", esperando_ok: "pediu você", terminou: "entregou", erro: "erro" };
export function Act({ tipo }: { tipo: Evento["tipo"] | "pensou" }) {
  const k = tipo === "pensou" ? "pensou" : ACT[tipo];
  return <span className={`act ${k}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: I[k] }} />;
}

/** Iniciais: "Gestor de tráfego" → "GT", "Rui" → "RU". */
export function iniciais(nome: string): string {
  const p = (nome || "?").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z ]/g, " ").trim().split(/\s+/).filter(w => w.length > 2 || w === w.toUpperCase());
  if (p.length >= 2) return (p[0][0] + p[1][0]).toUpperCase();
  return (p[0] ?? nome).slice(0, 2).toUpperCase();
}

/** Avatar com a bolinha de status (h = humano, ia = funcionário). */
export function Av({ nome, st, humano, lg }: { nome: string; st?: St; humano?: boolean; lg?: boolean }) {
  return <span className={`av ${humano ? "h" : "ia"} ${lg ? "lg" : ""}`} aria-hidden="true">{iniciais(nome)}{st && <i className={st} />}</span>;
}

/** Etiqueta da tarefa: bolinha na cor da sala + código. */
export function IdTag({ id, cor }: { id: string; cor?: string | null }) {
  return <span className="id"><i className="dot" style={{ ["--c" as string]: cor ?? "#6B7470" }} />{id}</span>;
}

export const stDe = (f: Funcionario, rotinas: Rotina[], eventos: Evento[]) => statusFuncionario(f, rotinas, eventos);

/** "agora", "12 min", "3 h", "04/12". */
export function quando(iso: string): string {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return "agora";
  if (m < 60) return m + " min";
  if (m < 24 * 60) return Math.floor(m / 60) + " h";
  const d = new Date(iso); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Verbo de cada funcionário na Estrutura (como no protótipo: Avisa, Registra, Pesquisa…). */
export const VERBO: Record<string, string> = {
  gerente: "Avisa", maestro: "Registra", radar: "Pesquisa", revisor: "Revisa", rui: "Edita", disparo: "Dispara", "gestor-trafego": "Acompanha",
  ester: "Atende", "follow-up": "Retoma", "coach-call": "Treina", cobranca: "Cobra", caixa: "Fecha", "contas-fixas": "Vigia", "clone-grupos": "Responde",
  "social-media": "Publica", clipador: "Corta", "auditor-promessas": "Audita", oraculo: "Espiona", "agente-sdr": "Atende", karen: "Cuida",
};
