// Regras puras da sala Comercial (sem banco): testadas em testes/comercial.test.ts.
import type { LeadV } from "./dados";

/** e-mail → nome da equipe (profiles), preenchido pela leitura: "thalitacloser…" vira "Thalita". */
export const apelidos = new Map<string, string>();

/** Quem moveu: e-mail de pessoa vira o nome antes do @; os robôs têm nome fixo. */
export function quemMoveu(por: string | null): { nome: string; ia: boolean } {
  if (!por || por === "system") return { nome: "sistema", ia: true };
  if (por === "pipeline-auto") return { nome: "Pipeline automática", ia: true };
  if (apelidos.has(por)) return { nome: apelidos.get(por)!, ia: false };
  if (!por.includes("@") && /agente|carol|sdr/i.test(por)) return { nome: "Agente SDR", ia: true };
  if (por.includes("@")) { const n = por.split("@")[0].replace(/[._-]+/g, " "); return { nome: n.charAt(0).toUpperCase() + n.slice(1), ia: false }; }
  return { nome: por, ia: false };
}

export const digitos = (t: string | null | undefined) => String(t ?? "").replace(/\D/g, "");
/**
 * Chave do telefone: DDD + 8 dígitos. O mesmo número aparece com e sem 55 e com e sem o nono dígito
 * (o WhatsApp devolve 5585 8703-9472 para quem está cadastrado como 85 98703-9472).
 */
export function chaveTel(t: string | null | undefined): string {
  let d = digitos(t);
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11 && d[2] === "9") d = d.slice(0, 2) + d.slice(3);
  return d;
}
export const mesmoTel = (a: string | null | undefined, b: string | null | undefined) => { const x = chaveTel(a); return !!x && x === chaveTel(b); };
/** Número para enviar: só dígitos e com o 55 (a ponte manda o número cru; sem DDI iria para outro país). "" = incompleto. */
export function numeroEnvio(v: string | null | undefined): string {
  let d = digitos(v);
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d.length >= 12 ? d : "";
}
export const telInteiro = (t: string | null | undefined) => {
  const d = digitos(t).replace(/^55(?=\d{10,11}$)/, "");
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d || "sem telefone";
};
/** Hora da mensagem em ISO: o banco guarda número (ms); registros antigos, segundos ou texto. null = não dá para saber. */
export function emIso(ts: unknown): string | null {
  if (ts == null || ts === "") return null;
  const n = typeof ts === "number" ? ts : /^\d+$/.test(String(ts)) ? Number(ts) : Date.parse(String(ts));
  if (!Number.isFinite(n) || n <= 0) return null;
  return new Date(n < 1e11 ? n * 1000 : n).toISOString();
}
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

/* ---------- Conversas (como o Atendimento do CRM: tudo derivado, ninguém marca à mão; só "resolvida" é de mão) ---------- */
export type Grupo = "esperando" | "ia" | "aguardando";
/** esperando = é da equipe e o lead falou por último (ou a IA pediu ajuda) · aguardando = da equipe e nós falamos por último · ia = o agente cuida deste lead */
export function grupoConversa(comIa: boolean, ultimoAutor: "lead" | "agente" | "humano" | undefined, pediu = false): Grupo {
  if (comIa) return "ia";
  return ultimoAutor === "lead" || pediu ? "esperando" : "aguardando";
}
/** A IA passou o lead para a equipe e ninguém falou com ele ainda. A marca é a que o atendente grava em leads.atendente. */
export const IA_PEDIU = "equipe (pedido do Agente SDR)";
export const iaPediu = (l: { agente_pausado: boolean; atendente: string | null }, ultimoAutor: string | undefined) =>
  l.agente_pausado && l.atendente === IA_PEDIU && ultimoAutor !== "humano";
/** Nome de quem atende, sem a marca interna. */
export const nomeAtendente = (a: string | null | undefined) => a === IA_PEDIU ? "a equipe" : a;

/** O que o banco diz da IA (função comercial_ia): ligada, em teste, e de quais telefones cuida. Resposta estranha = desligada. */
export interface EstadoIa { ligada: boolean; teste: boolean; chaves: Set<string>; chavesTeste: Set<string> }
export function lerEstadoIa(r: unknown): EstadoIa {
  const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>, lista = (x: unknown) => new Set(Array.isArray(x) ? x.map(String).filter(Boolean) : []);
  const ligada = o.ligada === true;
  return { ligada, teste: ligada && o.teste === true, chaves: ligada ? lista(o.chaves) : new Set(), chavesTeste: lista(o.chaves_teste) };
}
/** Resolvida só enquanto a marca for mais nova que a última fala do lead: ele responder reabre sozinho. */
export function resolvida(marcadaEm: string | null | undefined, msgs: { autor: string; em: string | null }[]): boolean {
  if (!marcadaEm) return false;
  const ult = msgs.reduce((m, x) => x.autor === "lead" && x.em ? Math.max(m, Date.parse(x.em)) : m, 0);
  return Date.parse(marcadaEm) >= ult;
}

/* ---------- Pipeline: as perguntas e os avisos do CRM ---------- */
export const MOTIVOS_PERDA = ["Sem budget", "Não era o perfil", "Não atendeu", "Concorrente", "Sumiu/Ghost", "Outro"];
/** Sem próximo passo escrito a coluna vira depósito (medido em agosto: 10 leads parados de 13 a 68 dias). */
export const PEDE_PASSO = ["quente", "fup1", "fup2", "fup3"];
export const pergunta = (etapa: string) => ["perdido", "call", "volta_depois", "fechado", ...PEDE_PASSO].includes(etapa);
export interface RespostaEtapa { motivo?: string; outro?: string; dataCall?: string; passo?: string; ticket?: string; retomar?: string }
export type CamposEtapa = { motivo_perda?: string; data_call?: string; proximo_passo?: string; ticket?: number; reabordar_em?: string };
const numero = (v: string | undefined) => { const n = parseFloat(String(v ?? "").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".")); return Number.isFinite(n) && n >= 0 ? n : undefined; };
export const emReais = numero;
/** O que gravar ao mudar de etapa, ou o que falta responder. */
export function campos(etapa: string, r: RespostaEtapa): { ok: CamposEtapa } | { falta: string } {
  const passo = r.passo?.trim();
  if (etapa === "perdido") {
    if (!r.motivo) return { falta: "Escolha o motivo da perda." };
    if (r.motivo !== "Outro") return { ok: { motivo_perda: r.motivo } };
    return r.outro?.trim() ? { ok: { motivo_perda: r.outro.trim() } } : { falta: "Descreva o motivo." };
  }
  if (etapa === "call") return r.dataCall ? { ok: { data_call: r.dataCall } } : { falta: "Escolha o dia e a hora da call." };
  if (etapa === "volta_depois") return r.retomar ? { ok: { reabordar_em: r.retomar, ...(passo ? { proximo_passo: passo } : {}) } } : { falta: "Escolha a data de retomada." };
  const t = numero(r.ticket);
  if (PEDE_PASSO.includes(etapa)) return passo ? { ok: { proximo_passo: passo, ...(etapa === "quente" && t !== undefined ? { ticket: t } : {}) } } : { falta: "Escreva o próximo passo." };
  if (etapa === "fechado") return { ok: t !== undefined ? { ticket: t } : {} };
  return { ok: {} };
}

/** Arquivado = marcado e sem mensagem depois disso, dos dois lados: se alguém escrever, o card e a conversa voltam sozinhos. */
export function estaArquivado(l: { arquivado_em?: string | null }, msgs: { em: string | null }[] | undefined): boolean {
  if (!l.arquivado_em) return false;
  const t = Date.parse(l.arquivado_em);
  return !(msgs ?? []).some(m => m.em && Date.parse(m.em) > t);
}
/** A IA combinou a call com o lead e falta a equipe confirmar (pôr o dia e a hora). O texto é o que o atendente grava. */
export const callAConfirmar = (l: { status: string; data_call?: string | null; proximo_passo?: string | null }) =>
  !l.data_call && !["fechado", "perdido"].includes(l.status) && !!l.proximo_passo?.startsWith("Confirmar call pedida à IA:");
/** Aviso do card: call a confirmar, sem contato (Novo), parado (fechamento), retomar (Abordar no futuro). */
export function aviso(l: Pick<LeadV, "status" | "created_at" | "reabordar_em"> & Partial<Pick<LeadV, "data_call" | "proximo_passo">>, ultimoMov: string | undefined, agora = Date.now()): { txt: string; forte: boolean } | null {
  if (callAConfirmar(l)) return { txt: "confirmar call", forte: true };
  if (l.status === "volta_depois" && l.reabordar_em) {
    const d = new Date(agora), hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return l.reabordar_em > hoje ? null : l.reabordar_em < hoje ? { txt: "retomada atrasada", forte: true } : { txt: "retomar hoje", forte: false };
  }
  // a hora marcada já passou e o card continua em Agendado: ninguém disse se a call aconteceu (o plugin move sozinho quando grava)
  if (l.status === "call" && l.data_call) {
    const h = (agora - Date.parse(l.data_call)) / 3_600_000;
    if (h >= 1) return { txt: "a call aconteceu?", forte: h >= 12 };
    const d = new Date(agora), hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return l.data_call.startsWith(hoje) ? { txt: "call hoje " + l.data_call.slice(11, 16), forte: false } : null;
  }
  if (PEDE_PASSO.includes(l.status)) {
    const dias = Math.floor((agora - Date.parse(ultimoMov ?? l.created_at)) / 86_400_000);
    return dias < 3 ? null : { txt: `${dias} dias parado`, forte: dias >= 7 };
  }
  if (l.status !== "novo") return null;
  const h = Math.floor((agora - Date.parse(l.created_at)) / 3_600_000);
  return h < 2 ? null : { txt: h < 48 ? `${h} h sem contato` : `${Math.floor(h / 24)} dias sem contato`, forte: h >= 24 };
}
type Pos = Pick<LeadV, "id" | "posicao" | "created_at">;
/** Ordem da coluna: quem foi posto à mão segue `posicao`; o resto, o mais novo primeiro (no CRM era o mais antigo, e o lead de hoje ficava no fim de 390). */
export const ordemColuna = (a: Pos, b: Pos) => a.posicao != null && b.posicao != null ? a.posicao - b.posicao
  : a.posicao != null ? -1 : b.posicao != null ? 1 : b.created_at.localeCompare(a.created_at);
/** Posição nova ao soltar antes de `antesDe` (null = fim), na coluna já ordenada e sem o card arrastado. */
export function posicaoNova(coluna: Pos[], antesDe: string | null): number {
  const i = antesDe ? coluna.findIndex(x => x.id === antesDe) : -1, k = i < 0 ? coluna.length : i;
  // quem nunca foi posto à mão não tem posição e fica depois: solto no meio deles, entra logo atrás do último posicionado
  const a = coluna.slice(0, k).reduce<number | null>((m, x) => x.posicao ?? m, null), b = coluna[k]?.posicao ?? null;
  return a != null && b != null ? (a + b) / 2 : b != null ? b - 1000 : a != null ? a + 1000 : 1000;
}
/** Parcelas sugeridas: divide em centavos (a última fecha a conta) e vence de mês em mês, sem pular fevereiro. */
export function parcelas(total: number, n: number, inicio = new Date()): { valor: number; vencimento: string }[] {
  const cent = Math.round(total * 100), base = Math.floor(cent / n);
  return Array.from({ length: n }, (_, i) => {
    const fim = new Date(inicio.getFullYear(), inicio.getMonth() + i + 1, 0).getDate();
    const d = new Date(inicio.getFullYear(), inicio.getMonth() + i, Math.min(inicio.getDate(), fim));
    return { valor: (i === n - 1 ? cent - base * (n - 1) : base) / 100, vencimento: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` };
  });
}
/** "2026-12-18T15:00" → "18/12 15:00"; o que foi digitado à mão ("18h") fica como está. */
export const dataCall = (v: string | null) => { const m = v?.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/); return m ? `${m[3]}/${m[2]} ${m[4]}` : v ?? ""; };
