// Sala Comercial ao vivo: os MESMOS dados do CRM (leads, status_history, agente_sdr_historico), lidos e gravados aqui.
// Regras herdadas do CRM (docs/crm/index.html): ids de etapa não mudam (quente = "Call feita", call = "Agendado");
// "assumir" = leads.agente_pausado (a IA para naquele lead); a resposta sai pela evolution-proxy (action "send").
import { sb } from "../lib/supabase";
import { apelidos, chaveTel, daEmpresa, digitos, emIso, estaArquivado, lerEstadoIa, numeroEnvio, telInteiro, type CamposEtapa, type EstadoIa } from "./regras";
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
  socio?: string | null; obs?: string | null; arquivado_em?: string | null;
  /** conversa do WhatsApp de um número que ainda não é lead: aparece em Conversas e vira lead na primeira ação */
  semLead?: boolean;
}
export interface Mov { id: string; lead_id: string; de: string | null; para: string; at: string; por: string | null }
export interface Msg { id: string; tel: string; autor: "lead" | "agente" | "humano"; por: string | null; texto: string; em: string | null; n?: number; midia?: string | null; waId?: string | null }
/** porTel: mensagens por telefone (chaveTel), em ordem · avulsos: conversas sem lead · ia: o que o Agente SDR está fazendo de verdade */
/** leads = os que estão no quadro · arquivados = fora dele, só em Leads → Arquivados, na busca das conversas e no Relatório */
/** Venda que a IA achou na conversa e a equipe confere (vendas_sugeridas). */
export interface VendaAchada { id: string; lead_id: string; nome: string; valor: number | null; forma: "pix" | "boleto" | "cartao" | null; prova: string; confianca: number; criado_em: string }
export interface DadosComercial { leads: LeadV[]; arquivados: LeadV[]; movs: Mov[]; msgs: Msg[]; porTel: Map<string, Msg[]>; avulsos: LeadV[]; ia: EstadoIa; estados: Map<string, string>; equipe: string[]; vendas: VendaAchada[] }

const COL_LEAD = "id, nome, tel, expert, status, posicao, created_at, agente_pausado, atendente, ticket, proximo_passo, reabordar_em, data_call, origem, resp, closer, motivo_perda, socio, obs, arquivado_em";

type LinhaMsg = { id: number; session_id: string; tipo: string | null; texto: string | null; kw: { operator?: string; ts?: unknown; media?: string | null; wa_id?: string | null } | null };
/** Mensagem no formato LangChain do agente (session_id = telefone; "||" separa balões), como o CRM lê. */
export function msgsDaLinha(r: LinhaMsg): Msg[] {
  const ak = r.kw ?? {};
  const autor = r.tipo === "human" ? "lead" : r.tipo === "ai" ? (ak.operator ? "humano" : "agente") : null;
  if (!autor) return [];
  return String(r.texto ?? "").split("||").map(s => s.trim()).filter(Boolean)
    .map((texto, i) => ({ id: `${r.id}-${i}`, n: r.id, tel: r.session_id, autor, por: ak.operator ?? null, texto, em: emIso(ak.ts), midia: ak.media || null, waId: ak.wa_id ?? null }));
}
export function indexar(msgs: Msg[]): Map<string, Msg[]> {
  const m = new Map<string, Msg[]>();
  for (const x of msgs) { const k = chaveTel(x.tel); if (!k) continue; const a = m.get(k); if (a) a.push(x); else m.set(k, [x]); }
  return m;
}

const PAG = 1000;   // o banco devolve no máximo 1.000 linhas por pedido e não avisa que cortou: sempre ler em páginas
type Pagina = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
async function tudo<T>(pagina: (de: number, ate: number) => Pagina): Promise<T[]> {
  const out: T[] = [];
  for (let p = 0; p < 40; p += 4) {
    const rs = await Promise.all([0, 1, 2, 3].map(i => pagina((p + i) * PAG, (p + i + 1) * PAG - 1)));
    for (const r of rs) { if (r.error) throw new Error(r.error.message); out.push(...((r.data ?? []) as T[])); }
    if (rs.some(r => (r.data ?? []).length < PAG)) break;
  }
  return out;
}

// o histórico só cresce: a 1ª leitura traz tudo, as seguintes só o que chegou depois
let guardadas: Msg[] = [], ultimoId = 0, lendo: Promise<Msg[]> | null = null;
const SEL_MSG = "id, session_id, tipo:message->>type, texto:message->>content, kw:message->additional_kwargs";
function lerMsgs(): Promise<Msg[]> {
  return lendo ??= (async () => {
    const de = ultimoId;
    let linhas = de === 0
      ? await tudo<LinhaMsg>((a, b) => sb.from("agente_sdr_historico").select(SEL_MSG).order("id").range(a, b))
      : (await unica<LinhaMsg>(sb.from("agente_sdr_historico").select(SEL_MSG).gt("id", de - 50).order("id").limit(PAG)));
    // relê as últimas 50: duas gravações ao mesmo tempo podem aparecer fora de ordem, e a de número menor se perderia
    if (de) { const ja = new Set(guardadas.slice(-400).map(m => m.n)); linhas = linhas.filter(l => !ja.has(l.id)); }
    if (linhas.length) { ultimoId = Math.max(ultimoId, linhas[linhas.length - 1].id); guardadas = [...guardadas, ...linhas.flatMap(msgsDaLinha)].sort((a, b) => a.n! - b.n!); }
    return guardadas;
  })().finally(() => { lendo = null; });
}
async function unica<T>(p: Pagina): Promise<T[]> { const r = await p; if (r.error) throw new Error(r.error.message); return (r.data ?? []) as T[]; }
/** Saiu da conta: nada fica na memória para o próximo que entrar neste navegador. */
sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") { guardadas = []; ultimoId = 0; apelidos.clear(); } });

export async function lerComercial(contaSlug: string): Promise<DadosComercial> {
  const desde = new Date(Date.now() - 90 * 86_400_000).toISOString();   // o Relatório vai até 90 dias
  const [ls, hs, todas, ag, est, perfis, vendas] = await Promise.all([
    tudo<LeadV>((a, b) => sb.from("leads").select(COL_LEAD).order("created_at", { ascending: false }).order("id").range(a, b)),
    tudo<Mov>((a, b) => sb.from("status_history").select("id, lead_id, de, para, at, por").gte("at", desde).order("at", { ascending: false }).order("id").range(a, b)),
    lerMsgs(),
    sb.rpc("comercial_ia").then(r => lerEstadoIa(r.error ? null : r.data)),   // falhou: mostra desligada, nunca "a IA cuida"
    unica<{ session_id: string; resolvida_em: string | null }>(sb.from("conversa_estado").select("session_id, resolvida_em").not("resolvida_em", "is", null).order("resolvida_em", { ascending: false }).limit(PAG)),
    unica<{ name: string | null; display_name: string | null; role: string | null }>(sb.from("profiles").select("name, display_name, role").limit(200)),
    contaSlug === "cindy" ? sb.rpc("vendas_sugeridas").then(r => (Array.isArray(r.data) ? r.data : []) as VendaAchada[], () => []) : Promise.resolve([] as VendaAchada[]),   // ainda sem a função: nada
  ]);
  for (const p of perfis) if (p.name && p.display_name) { apelidos.set(p.name, p.display_name); apelidos.set(p.name.split("@")[0], p.display_name); }
  const daConta = ls.filter(x => daEmpresa(x, contaSlug));
  const ids = new Set(daConta.map(x => x.id)), deLead = new Set(ls.map(x => chaveTel(x.tel)).filter(Boolean)), daqui = new Set(daConta.map(x => chaveTel(x.tel)).filter(Boolean));
  const movs = hs.filter(m => ids.has(m.lead_id));
  // número sem lead nenhum: o atendimento é o da Cindy (mesma regra do lead sem expert)
  const msgs = todas.filter(m => { const k = chaveTel(m.tel); return daqui.has(k) || (contaSlug === "cindy" && !deLead.has(k)); });
  const porTel = indexar(msgs);
  const avulsos = [...porTel].filter(([k]) => !daqui.has(k)).map(([k, ms]) => avulso(k, ms));
  const { leads, arquivados } = separar(daConta, porTel);
  return { leads, arquivados, movs, msgs, porTel, avulsos, ia: ag, estados: new Map(est.reverse().map(e => [chaveTel(e.session_id), e.resolvida_em!])),
    equipe: [...new Set(perfis.filter(p => p.display_name && (p.role === "admin" || p.role === "sdr")).map(p => p.display_name!))].sort(), vendas };
}
/** Separa o que está no quadro do que foi arquivado. */
export function separar(ls: LeadV[], porTel: Map<string, Msg[]>): Pick<DadosComercial, "leads" | "arquivados"> {
  const leads: LeadV[] = [], arquivados: LeadV[] = [];
  for (const l of ls) (estaArquivado(l, porTel.get(chaveTel(l.tel))) ? arquivados : leads).push(l);
  return { leads, arquivados };
}
/** Conversa sem lead, com cara de lead (id "tel:<chave>"), para a caixa tratar tudo igual. */
export const avulso = (chave: string, ms: Msg[], tel = ms[ms.length - 1]?.tel ?? chave): LeadV => ({
  id: "tel:" + chave, nome: telInteiro(tel), tel, expert: null, status: "", posicao: null, created_at: ms[0]?.em ?? new Date().toISOString(),
  agente_pausado: false, atendente: null, ticket: null, proximo_passo: null, reabordar_em: null, data_call: null, semLead: true,
});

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
export type EdicaoLead = Partial<Pick<LeadV, "nome" | "tel" | "origem" | "resp" | "closer" | "ticket" | "socio" | "obs" | "data_call" | "proximo_passo" | "reabordar_em">>;
/** Só conta como gravado se o banco devolver a linha: quando a regra de acesso barra, ele não dá erro, só não muda nada. */
async function atualizar(id: string, c: (EdicaoLead | CamposEtapa) & { status?: string; posicao?: number; agente_pausado?: boolean; atendente?: string | null; ia_devolvida_em?: string; arquivado_em?: string | null; arquivado_por?: string | null }) {
  const { data, error } = await sb.from("leads").update(c).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("este lead está no nome de outra pessoa; peça a um diretor para passar para você");
}
/** Arquivar tira do quadro sem apagar; desarquivar devolve na mesma etapa. */
export const arquivarLead = (id: string, quem: string | null) => atualizar(id, { arquivado_em: quem ? new Date().toISOString() : null, arquivado_por: quem });
/** Mudar a etapa: o trigger grava status_history com o e-mail de quem mexeu. */
export const moverLead = (id: string, para: string, extra: CamposEtapa & { posicao?: number } = {}) => atualizar(id, { status: para, ...extra });
export const reordenar = (id: string, posicao: number) => atualizar(id, { posicao });
export const editarLead = (id: string, c: EdicaoLead) => atualizar(id, c);
/** Assumir a conversa: a IA para de responder este lead (mesmo campo do CRM). */
export const assumirLead = (id: string, quem: string) => atualizar(id, { agente_pausado: true, atendente: quem });
/** Devolver: libera a IA neste lead, mesmo antigo. A hora que vale é a do banco (gatilho). */
export const devolverLead = (id: string) => atualizar(id, { agente_pausado: false, atendente: null, ia_devolvida_em: new Date().toISOString() });

export async function criarLead(c: EdicaoLead & { nome: string; status?: string }): Promise<string> {
  const { data, error } = await sb.from("leads").insert({ expert: "Cindy Batista", status: "novo", activities: [], ...c }).select("id").single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}
/** A conversa ainda não tem lead: cria um com o telefone (como o CRM faz ao assumir). */
export const garantirLead = (l: LeadV): Promise<string> => l.semLead ? criarLead({ nome: l.nome, tel: digitos(l.tel), status: "contato", origem: "whatsapp-agente-sdr" }) : Promise.resolve(l.id);

/* ---------- notas internas (leads.activities): não vão para o lead ---------- */
export interface Nota { texto: string; em: string | null; por: string | null }
type Ativ = { text?: string; texto?: string; date?: unknown; data?: unknown; por?: string | null; autor?: string | null };
async function atividades(id: string): Promise<Ativ[]> {
  const { data, error } = await sb.from("leads").select("activities").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  const a = (data as { activities: unknown } | null)?.activities; return Array.isArray(a) ? a as Ativ[] : [];
}
/** Só as notas: as falas antigas do WhatsApp que moravam aqui (com autor) já aparecem na conversa. */
export const lerNotas = async (id: string): Promise<Nota[]> => (await atividades(id)).filter(a => !a.autor && (a.text ?? a.texto))
  .map(a => ({ texto: String(a.text ?? a.texto), em: emIso(a.date ?? a.data), por: a.por ?? null })).reverse();
export async function anotar(id: string, texto: string, por: string) {
  const a = await atividades(id);
  const { data, error } = await sb.from("leads").update({ activities: [...a, { text: texto, date: Date.now(), por }] }).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("este lead está no nome de outra pessoa");
}

/* ---------- fechamento: a venda e as parcelas que o financeiro cobra ---------- */
export interface Venda { cliente: string; valor: number; condicao: "avista" | "parcelado" | "entrada_saldo"; metodo: "pix" | "boleto" | "cartao"; responsavel: string; obs: string; parcelas: { valor: number; vencimento: string }[] }
export async function registrarVenda(lead: LeadV, v: Venda) {
  const ja = await sb.from("vendas").select("id").eq("lead_id", lead.id).limit(1);
  if (ja.error) throw new Error(ja.error.message);
  if (ja.data?.length) throw new Error("este lead já tem uma venda registrada");
  const { data, error } = await sb.from("vendas").insert({ lead_id: lead.id, cliente: v.cliente, valor_total: v.valor, expert: lead.expert ?? "Cindy Batista", condicao_negociada: v.condicao, responsavel_cobranca: v.responsavel || null, observacao: v.obs || null }).select("id").single();
  if (error) throw new Error(error.message);
  const p = await sb.from("parcelas").insert(v.parcelas.map((x, i) => ({ venda_id: (data as { id: string }).id, numero: i + 1, total_parcelas: v.parcelas.length, valor: x.valor, vencimento: x.vencimento, metodo: v.metodo, status: "pendente" })));
  if (p.error) throw new Error("a venda entrou, mas as parcelas não (" + p.error.message + "); avise o financeiro");
}

/** Não foi venda: sai da fila (fica registrado quem disse). */
export async function recusarVenda(id: string) { const { error } = await sb.rpc("recusar_venda_sugerida", { p_id: id }); if (error) throw new Error(error.message); }

/* ---------- conversa ---------- */
export async function resolver(tel: string, quem: string | null) {
  const agora = new Date().toISOString();
  const { error } = await sb.from("conversa_estado").upsert({ session_id: digitos(tel), resolvida_em: quem ? agora : null, resolvida_por: quem, updated_at: agora }, { onConflict: "session_id" });
  if (error) throw new Error(error.message);
}

/* ---------- a ponte do WhatsApp (Edge Function evolution-proxy: a chave fica no servidor) ---------- */
async function ponte<T>(action: string, extra: Record<string, string> = {}): Promise<T> {
  const { data, error } = await sb.functions.invoke("evolution-proxy", { body: { action, ...extra } });
  if (error) throw new Error("o WhatsApp não respondeu; confira se o número está conectado");
  if (data && (data as { error?: string }).error) throw new Error((data as { error: string }).error);
  return data as T;
}
export interface Conexao { conectado: boolean; numero: string | null; perfil: string | null }
export const conexao = async (): Promise<Conexao> => { const r = await ponte<{ connected: boolean; number: string | null; profileName: string | null }>("status"); return { conectado: !!r.connected, numero: r.number, perfil: r.profileName }; };
export async function qr(): Promise<{ conectado: boolean; img: string | null }> {
  const r = await ponte<{ base64: string | null; connected: boolean; evo_error?: string | null }>("qr");
  if (!r.connected && !r.base64) throw new Error(r.evo_error || "o WhatsApp não devolveu o código");
  return { conectado: r.connected, img: r.base64 ? (r.base64.startsWith("data:") ? r.base64 : "data:image/png;base64," + r.base64) : null };
}
export const desconectar = () => ponte("disconnect");
/** Busca no WhatsApp o que chegou e o que saiu pelo celular. Antes só a tela do CRM fazia isso. Devolve quantas entraram. */
export const sincronizar = async (): Promise<number> => (await ponte<{ inseridas?: number }>("sync_out")).inseridas ?? 0;
const midias = new Map<string, Promise<string>>();
export function midia(waId: string, tipo: string): Promise<string> {
  const ja = midias.get(waId); if (ja) return ja;
  const p = ponte<{ base64: string | null; mimetype: string | null }>("media", { text: waId }).then(r => {
    if (!r.base64) throw new Error("arquivo não encontrado");
    return `data:${r.mimetype || (tipo === "audio" ? "audio/ogg" : tipo === "image" ? "image/jpeg" : tipo === "video" ? "video/mp4" : "application/octet-stream")};base64,${r.base64}`;
  });
  midias.set(waId, p); p.catch(() => midias.delete(waId));
  return p;
}
/** Responder pelo WhatsApp: a ponte envia e grava no histórico como turno do operador. */
export async function responder(tel: string, texto: string) {
  const n = numeroEnvio(tel); if (!n) throw new Error("telefone incompleto (falta o DDD?)");
  await ponte("send", { number: n, text: texto });
}
