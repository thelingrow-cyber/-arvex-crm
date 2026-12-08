// Regras puras da sala Comercial (sem banco): testadas em testes/comercial.test.ts.
import type { LeadV } from "./dados";

/** Quem moveu: e-mail de pessoa vira o nome antes do @; os robôs têm nome fixo. */
export function quemMoveu(por: string | null): { nome: string; ia: boolean } {
  if (!por || por === "system") return { nome: "sistema", ia: true };
  if (por === "pipeline-auto") return { nome: "Pipeline automática", ia: true };
  if (/agente|carol|sdr/i.test(por)) return { nome: "Agente SDR", ia: true };
  if (por.includes("@")) { const n = por.split("@")[0].replace(/[._-]+/g, " "); return { nome: n.charAt(0).toUpperCase() + n.slice(1), ia: false }; }
  return { nome: por, ia: false };
}

export const digitos = (t: string | null | undefined) => String(t ?? "").replace(/\D/g, "");
/** O mesmo casamento do CRM: dígitos iguais, com ou sem o 55. */
export const mesmoTel = (a: string | null | undefined, b: string | null | undefined) => {
  const x = digitos(a), y = digitos(b); return !!x && !!y && (x === y || x.replace(/^55/, "") === y.replace(/^55/, ""));
};
/** Telefone na tela só com o final (o número inteiro está no WhatsApp de quem atende). */
export const telCurto = (t: string | null) => { const d = digitos(t); return d ? "•••• " + d.slice(-4) : "sem telefone"; };

/**
 * De qual empresa é o lead, até os leads ganharem conta no banco (expert_mapa, SA-8):
 * decisão do Vitor 07/12 — sem expert ou Cindy → Cindy; o resto (Dr. Alex, outros) → histórico da ARVEX.
 */
export function daEmpresa(l: Pick<LeadV, "expert">, contaSlug: string): boolean {
  const e = (l.expert ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const cindy = !e || e.includes("cindy");
  if (contaSlug === "cindy") return cindy;
  if (contaSlug === "arvex") return !cindy;
  return false;
}


/* ---------- Relatório (mesmas definições do CRM, docs/crm/index.html renderDashboard) ---------- */
type MovR = { lead_id: string; para: string; at: string; por: string | null };
type LeadR = Pick<LeadV, "id" | "status" | "created_at" | "ticket">;
const FUNIL = ["novo", "contato", "call", "quente", "fup1", "fup2", "fup3", "fechado"];
const LEGADO: Record<string, string> = { qualificado: "contato", followup: "fup1" };
const grau = (s: string) => FUNIL.indexOf(LEGADO[s] ?? s);

export interface Relatorio {
  captados: number; contatos: number; agendadas: number; calls: number; fechados: number; valor: number; conversao: number; ticket: number;
  porDia: { dia: string; n: number }[]; funil: { nome: string; n: number }[];
  /** força de trabalho digital: quantas mudanças de etapa a IA fez e quantas a equipe desfez em até 24 h */
  ia: { movidos: number; pessoas: number; desfeitos: number };
}
/** dias = 0 → tudo. Captados = criados no período; contatos/agendadas/calls = mudanças de etapa no período (conta transição, não lead). */
export function relatorio(leads: LeadR[], movs: MovR[], dias: number, agora = Date.now()): Relatorio {
  const corte = dias > 0 ? agora - dias * 86_400_000 : 0;
  const ids = new Set(leads.map(l => l.id));
  const noPer = movs.filter(m => ids.has(m.lead_id) && Date.parse(m.at) >= corte);
  const criados = leads.filter(l => Date.parse(l.created_at) >= corte);
  const conta = (st: string) => noPer.filter(m => m.para === st).length;
  const fechIds = new Set(noPer.filter(m => m.para === "fechado").map(m => m.lead_id));
  const fechados = leads.filter(l => fechIds.has(l.id));
  const valor = fechados.reduce((a, l) => a + (Number(l.ticket) || 0), 0);
  const nd = dias > 0 ? Math.min(dias, 30) : 30;
  const porDia = Array.from({ length: nd }, (_, i) => {
    const d = new Date(agora - (nd - 1 - i) * 86_400_000);
    const k = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    return { dia: k, n: criados.filter(l => { const c = new Date(l.created_at); return c.getDate() === d.getDate() && c.getMonth() === d.getMonth() && c.getFullYear() === d.getFullYear(); }).length };
  });
  const daqui = (st: string) => criados.filter(l => grau(l.status) >= grau(st)).length;
  const funil = [
    { nome: "Captados", n: criados.length }, { nome: "Conversando", n: daqui("contato") }, { nome: "Agendado", n: daqui("call") },
    { nome: "Call feita", n: daqui("quente") }, { nome: "Follow-up", n: daqui("fup1") }, { nome: "Fechado", n: criados.filter(l => l.status === "fechado").length },
  ];
  // IA: mudança feita por robô; "desfeita" = em até 24 h uma pessoa VOLTOU o lead para uma etapa anterior à que a IA pôs
  // (avançar depois da IA não é desfazer; perdido/abordar no futuro ficam fora da conta)
  const ia = noPer.filter(m => quemMoveu(m.por).ia);
  const desfeitos = ia.filter(m => movs.some(o => o.lead_id === m.lead_id && !quemMoveu(o.por).ia && Date.parse(o.at) > Date.parse(m.at)
    && Date.parse(o.at) - Date.parse(m.at) <= 86_400_000 && grau(o.para) >= 0 && grau(o.para) < grau(m.para))).length;
  return {
    captados: criados.length, contatos: conta("contato"), agendadas: conta("call"), calls: conta("quente"), fechados: fechados.length, valor,
    conversao: criados.length ? (fechados.length / criados.length) * 100 : 0, ticket: fechados.length ? valor / fechados.length : 0,
    porDia, funil, ia: { movidos: ia.length, pessoas: noPer.length - ia.length, desfeitos },
  };
}

/* ---------- Conversas (como o Atendimento do CRM: tudo derivado, ninguém marca à mão) ---------- */
export type Grupo = "esperando" | "ia" | "aguardando";
/** esperando = é da equipe e o lead falou por último · aguardando = da equipe e nós falamos por último · ia = o agente cuida */
export function grupoConversa(pausado: boolean, ultimoAutor: "lead" | "agente" | "humano" | undefined): Grupo {
  if (!pausado) return "ia";
  return ultimoAutor === "lead" ? "esperando" : "aguardando";
}
