// Sala Comercial ao vivo: os MESMOS dados do CRM (leads, status_history, agente_sdr_historico), lidos e gravados aqui.
// Regras herdadas do CRM (docs/crm/index.html): ids de etapa não mudam (quente = "Call feita", call = "Agendado");
// "assumir" = leads.agente_pausado (a IA para naquele lead); a resposta sai pela evolution-proxy (action "send").
import { sb } from "../lib/supabase";
import { daEmpresa, digitos } from "./regras";
export { daEmpresa, digitos, mesmoTel, quemMoveu, telCurto } from "./regras";

export interface Etapa { id: string; nome: string; fase: "sdr" | "closer" | "fim" | "pausa" }
export const ETAPAS: Etapa[] = [
  { id: "novo", nome: "Novo", fase: "sdr" },
  { id: "contato", nome: "Conversando", fase: "sdr" },
  { id: "call", nome: "Agendado", fase: "sdr" },
  { id: "quente", nome: "Call feita", fase: "closer" },
  { id: "fup1", nome: "Follow-up 1", fase: "closer" },
  { id: "fup2", nome: "Follow-up 2", fase: "closer" },
  { id: "fup3", nome: "Follow-up 3", fase: "closer" },
  { id: "fechado", nome: "Fechado", fase: "fim" },
  { id: "volta_depois", nome: "Abordar no futuro", fase: "pausa" },
  { id: "perdido", nome: "Perdido", fase: "fim" },
];
export const NOME_ETAPA: Record<string, string> = { ...Object.fromEntries(ETAPAS.map(e => [e.id, e.nome])), qualificado: "Qualificado", followup: "Follow-up" };

export interface LeadV {
  id: string; nome: string; tel: string | null; expert: string | null; status: string; posicao: number | null;
  created_at: string; agente_pausado: boolean; atendente: string | null; ticket: number | null;
  proximo_passo: string | null; reabordar_em: string | null; data_call: string | null;
  origem?: string | null; resp?: string | null; closer?: string | null; motivo_perda?: string | null;
}
export interface Mov { id: string; lead_id: string; de: string | null; para: string; at: string; por: string | null }
export interface Msg { id: string; tel: string; autor: "lead" | "agente" | "humano"; por: string | null; texto: string; em: string | null }
export interface DadosComercial { leads: LeadV[]; movs: Mov[]; msgs: Msg[] }

const COL_LEAD = "id, nome, tel, expert, status, posicao, created_at, agente_pausado, atendente, ticket, proximo_passo, reabordar_em, data_call, origem, resp, closer, motivo_perda";

/** Mensagem no formato LangChain do agente (session_id = telefone; "||" separa balões), como o CRM lê. */
function msgsDaLinha(row: { id: number; session_id: string; message: unknown }): Msg[] {
  let m = row.message as { type?: string; content?: string; additional_kwargs?: { operator?: string; ts?: string } } | string;
  if (typeof m === "string") { try { m = JSON.parse(m); } catch { return []; } }
  if (!m || typeof m !== "object" || !m.type) return [];
  const ak = m.additional_kwargs ?? {};
  const autor = m.type === "human" ? "lead" : m.type === "ai" ? (ak.operator ? "humano" : "agente") : null;
  if (!autor) return [];
  return String(m.content ?? "").split("||").map(s => s.trim()).filter(Boolean)
    .map((texto, i) => ({ id: `${row.id}-${i}`, tel: row.session_id, autor, por: ak.operator ?? null, texto, em: ak.ts ?? null }));
}

export async function lerComercial(contaSlug: string): Promise<DadosComercial> {
  const desde = new Date(Date.now() - 90 * 86_400_000).toISOString();   // o Relatório vai até 90 dias
  const [l, h, c] = await Promise.all([
    sb.from("leads").select(COL_LEAD).order("created_at", { ascending: false }).limit(3000),
    sb.from("status_history").select("id, lead_id, de, para, at, por").gte("at", desde).order("at", { ascending: false }).limit(8000),
    sb.from("agente_sdr_historico").select("id, session_id, message").order("id", { ascending: false }).limit(1500),
  ]);
  if (l.error) throw new Error(l.error.message);
  const leads = ((l.data ?? []) as LeadV[]).filter(x => daEmpresa(x, contaSlug));
  const ids = new Set(leads.map(x => x.id));
  const tels = new Set(leads.map(x => digitos(x.tel).replace(/^55/, "")).filter(Boolean));   // casa conversa e lead como o CRM, sem varrer tudo
  const movs = ((h.data ?? []) as Mov[]).filter(m => ids.has(m.lead_id));
  const msgs = ((c.data ?? []) as { id: number; session_id: string; message: unknown }[]).reverse().flatMap(msgsDaLinha)
    .filter(m => tels.has(digitos(m.tel).replace(/^55/, "")));
  return { leads, movs, msgs };
}

/** Qualquer mudança em lead, etapa ou conversa faz a sala reler (junta rajadas). */
export function assinarComercial(aoMudar: () => void): () => void {
  let espera: ReturnType<typeof setTimeout> | undefined;
  const avisar = () => { clearTimeout(espera); espera = setTimeout(aoMudar, 300); };
  const canal = sb.channel("sala-comercial")
    .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, avisar)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "status_history" }, avisar)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "agente_sdr_historico" }, avisar)
    .subscribe();
  return () => { clearTimeout(espera); sb.removeChannel(canal); };
}

/* ---------- intervenções (sempre de uma pessoa logada; o banco registra quem) ---------- */
async function atualizar(id: string, campos: Partial<LeadV> & { motivo_perda?: string }) {
  const { error } = await sb.from("leads").update(campos).eq("id", id);
  if (error) throw new Error(error.message);
}
/** Mudar a etapa: o trigger grava status_history com o e-mail de quem mexeu. */
export const moverLead = (id: string, para: string, extra: { motivo_perda?: string; reabordar_em?: string; data_call?: string } = {}) => atualizar(id, { status: para, ...extra });
/** Assumir a conversa: a IA para de responder este lead (mesmo campo do CRM). */
export const assumirLead = (id: string, quem: string) => atualizar(id, { agente_pausado: true, atendente: quem });
export const devolverLead = (id: string) => atualizar(id, { agente_pausado: false, atendente: null });
/** Responder pelo WhatsApp: a ponte envia e grava no histórico como turno do operador. */
export async function responder(tel: string, texto: string) {
  const { data, error } = await sb.functions.invoke("evolution-proxy", { body: { action: "send", number: digitos(tel), text: texto } });
  if (error) throw new Error(error.message || "ponte do WhatsApp indisponível");
  if (data && (data as { error?: string }).error) throw new Error((data as { error: string }).error);
}
