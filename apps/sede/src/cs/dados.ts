// Carteira do CS da Cindy (o que era o Kanban CS do CRM): mesmas tabelas, mesmas etapas e mesma função de registrar contato.
import { emDemo } from "../dados/fonte";
import { sb } from "../lib/supabase";
import { contextoTexto, MAX_PERGUNTA, separarResposta, type ContextoCs } from "./regras";

export const ETAPAS_CS = [
  { id: "onboarding", nome: "Onboarding" }, { id: "triagem", nome: "Triagem" }, { id: "campanha", nome: "Campanha" }, { id: "gate_cindy", nome: "Gate Cindy" },
  { id: "trafego", nome: "Tráfego" }, { id: "ativo", nome: "Ativo" }, { id: "risco_churn", nome: "Risco de churn" },
] as const;
export const NOME_CS: Record<string, string> = Object.fromEntries(ETAPAS_CS.map(e => [e.id, e.nome]));
/** Os passos de cada etapa, iguais aos do CRM (docs/crm/index.html, CS_SUBS). */
export const PASSOS: Record<string, string[]> = {
  onboarding: ["Boas-vindas enviada (WhatsApp)", "Acesso à plataforma liberado", "Reunião de triagem agendada"],
  triagem: ["Reunião realizada", "Diagnóstico (11 perguntas) preenchido", "Materiais + datas da campanha enviados", "Aula indicada enviada"],
  gate_cindy: ["Aula indicada assistida", "Campanha orgânica rodou", "Resultado coletado", "Reunião com Cindy agendada", "Meta oficial definida"],
  trafego: ["Conta de anúncios (Meta) configurada", "Pixel / evento de conversão instalado", "Verba de tráfego definida", "Criativos aprovados", "Campanha paga no ar", "Primeiros resultados (CPL / leads)"],
  ativo: ["D+21 — Coleta de resultados do mês", "D+28 — Análise + próxima etapa", "Próximo ciclo planejado"],
  risco_churn: ["Tentativa de contato 1", "Tentativa de contato 2 (ligação)", "Escalado para a Cindy"],
};

export interface Passo { fase: string; sub: string; data?: string; por?: string | null }
export interface ClienteCs {
  id: string; lead_id: string | null; nome: string; tel: string | null; cs_stage: string; data_fechamento: string | null; ultimo_contato: string | null;
  churn_flag: string | null; churn_dias_sem_resp: number | null; produto: string | null; obs: string | null; activities: Passo[] | null; created_at: string; resp_cs: string | null;
}
export interface Check { id: string; cliente_cs_id: string; dia_relativo: number; entregavel: string; data_prevista: string | null; status: string; tentativas: unknown[] | null }
export interface DadosCs { clientes: ClienteCs[]; checks: Check[] }

const COL = "id, lead_id, nome, tel, cs_stage, data_fechamento, ultimo_contato, churn_flag, churn_dias_sem_resp, produto, obs, activities, created_at, resp_cs";

/* ---------- regras puras (testadas) ---------- */
const hojeLocal = (agora = Date.now()) => { const d = new Date(agora), z = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
export const feitos = (c: Pick<ClienteCs, "activities" | "cs_stage">, fase = c.cs_stage) => new Set((c.activities ?? []).filter(a => a.fase === fase).map(a => a.sub));
/** Chegou do comercial e ninguém do CS mexeu ainda: é a primeira coisa do dia. */
export const novo = (c: Pick<ClienteCs, "cs_stage" | "activities" | "created_at">, agora = Date.now()) =>
  c.cs_stage === "onboarding" && !(c.activities ?? []).length && agora - Date.parse(c.created_at) < 7 * 86_400_000;
/** Contato da campanha que vence hoje ou já passou. */
export const checksDoDia = (cs: Check[], agora = Date.now()) => cs.filter(k => k.status === "pendente" && !!k.data_prevista && k.data_prevista <= hojeLocal(agora))
  .sort((a, b) => (a.data_prevista ?? "").localeCompare(b.data_prevista ?? ""));
export function diasDesde(data: string | null, agora = Date.now()): number | null {
  if (!data) return null; const t = Date.parse(data.length === 10 ? data + "T12:00:00" : data); return Number.isFinite(t) ? Math.max(0, Math.floor((agora - t) / 86_400_000)) : null;
}
export const zap = (tel: string | null) => { let d = String(tel ?? "").replace(/\D/g, ""); if (d.length === 10 || d.length === 11) d = "55" + d; return d.length >= 12 ? `https://wa.me/${d}` : null; };

/* ---------- banco ---------- */
export async function lerCs(): Promise<DadosCs> {
  if (emDemo) return demoCs.ler();
  const [c, k] = await Promise.all([
    sb.from("clientes_cs").select(COL).order("created_at", { ascending: false }).limit(1000),
    sb.from("cs_checks").select("id, cliente_cs_id, dia_relativo, entregavel, data_prevista, status, tentativas").eq("status", "pendente").order("data_prevista").limit(2000),
  ]);
  if (c.error) throw new Error(c.error.message);
  return { clientes: (c.data ?? []) as ClienteCs[], checks: k.error ? [] : (k.data ?? []) as Check[] };
}
async function gravar(id: string, campos: Partial<ClienteCs>) {
  if (emDemo) return demoCs.editar(id, campos);
  const { data, error } = await sb.from("clientes_cs").update(campos).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("sem permissão para mudar este cliente");
}
export const moverCs = (id: string, etapa: string) => gravar(id, { cs_stage: etapa });
export const anotarCs = (id: string, obs: string) => gravar(id, { obs });
export async function marcarPasso(c: ClienteCs, sub: string, quem: string) {
  const ja = feitos(c).has(sub), lista = c.activities ?? [];
  const nova = ja ? lista.filter(a => !(a.fase === c.cs_stage && a.sub === sub)) : [...lista, { fase: c.cs_stage, sub, data: new Date().toISOString(), por: quem }];
  await gravar(c.id, { activities: nova, ...(ja ? {} : { ultimo_contato: hojeLocal() }) });
}
export async function registrarContato(check: Check, respondeu: boolean, quem: string) {
  if (emDemo) return demoCs.check(check.id, respondeu);
  const { error } = await sb.rpc("registrar_tentativa", { p_check_id: check.id, p_resultado: respondeu ? "respondido" : "sem_resposta", p_obs: null, p_executado_por: quem });
  if (error) throw new Error(error.message);
}
/** Resposta curta com o método da Cindy (mesmo conhecimento da Cindy de Bolso) para a Sabrina mandar à aluna. */
export async function respostaCs(pergunta: string, contexto: ContextoCs): Promise<{ mensagem: string; aviso: string }> {
  const p = pergunta.trim().slice(0, MAX_PERGUNTA);
  if (!p) throw new Error("cole o que a aluna mandou");
  if (emDemo) return separarResposta(`Oi, ${contexto.nome?.split(" ")[0] ?? "tudo bem"}! A Cindy sempre fala: primeiro a gente cria desejo, depois oferta. Começa postando 3 vídeos do antes e depois essa semana e me conta como foi, combinado?\n---\nPara você: demonstração, nada foi enviado à IA.`);
  const { data, error } = await sb.functions.invoke("cindy-de-bolso", { body: { acao: "cs", pergunta: p, contexto: contextoTexto(contexto) } });
  if (error) { const r = (error as { context?: Response }).context; const corpo = r ? await r.json().catch(() => null) : null;
    throw new Error(corpo?.erro === "acesso" ? "sem acesso ao CS da Cindy" : corpo?.erro === "limite" ? "limite do dia atingido" : corpo?.erro ?? error.message); }
  if (!data?.resposta) throw new Error(data?.erro ?? "a IA não respondeu, tente de novo");
  return separarResposta(data.resposta);
}

export function assinarCs(aoMudar: () => void): () => void {
  if (emDemo) return demoCs.ouvir(aoMudar);
  let t: ReturnType<typeof setTimeout> | undefined; const avisar = () => { clearTimeout(t); t = setTimeout(aoMudar, 300); };
  const canal = sb.channel("carteira-cs").on("postgres_changes", { event: "*", schema: "public", table: "clientes_cs" }, avisar).on("postgres_changes", { event: "*", schema: "public", table: "cs_checks" }, avisar).subscribe();
  return () => { clearTimeout(t); sb.removeChannel(canal); };
}

/* ---------- demonstração (?demo=1): nomes inventados ---------- */
const dia = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const ddata = (n: number) => hojeLocal(Date.now() - n * 86_400_000);
const demoCs = new (class {
  private ouvintes = new Set<() => void>();
  private c: ClienteCs[] = [
    ["cs1", "Marina Alves", "onboarding", 0, [], "ok"], ["cs2", "Ótica Sol Nascente", "onboarding", 3, [{ fase: "onboarding", sub: "Boas-vindas enviada (WhatsApp)" }], "ok"],
    ["cs3", "Renata Dias", "triagem", 6, [{ fase: "triagem", sub: "Reunião realizada" }], "ok"], ["cs4", "Luciana Prado", "campanha", 12, [], "amarelo"],
    ["cs5", "Ótica Ponto Visual", "gate_cindy", 25, [{ fase: "gate_cindy", sub: "Aula indicada assistida" }], "ok"], ["cs6", "Fabiana Melo", "ativo", 40, [], "ok"], ["cs7", "Cláudia Rocha", "risco_churn", 33, [], "vermelho"],
  ].map(([id, nome, cs_stage, d, activities, churn]) => ({ id: id as string, lead_id: null, nome: nome as string, tel: "5511900000" + String(id).slice(2).padStart(3, "0"), cs_stage: cs_stage as string,
    data_fechamento: ddata(d as number), ultimo_contato: ddata(Math.min(d as number, churn === "vermelho" ? 6 : 1)), churn_flag: churn as string, churn_dias_sem_resp: churn === "vermelho" ? 6 : churn === "amarelo" ? 3 : 0,
    produto: "Máquina Óptica", obs: null, activities: activities as Passo[], created_at: dia(d as number), resp_cs: "Sabrina" }));
  private k: Check[] = [{ id: "k1", cliente_cs_id: "cs4", dia_relativo: 4, entregavel: "Grupo VIP criado — solicitar link", data_prevista: ddata(0), status: "pendente", tentativas: [] },
    { id: "k2", cliente_cs_id: "cs4", dia_relativo: 6, entregavel: "Primeiras mensagens disparadas — print", data_prevista: ddata(-2), status: "pendente", tentativas: [] }];
  ler(): DadosCs { return { clientes: this.c.map(x => ({ ...x, activities: [...(x.activities ?? [])] })), checks: this.k.filter(x => x.status === "pendente").map(x => ({ ...x })) }; }
  editar(id: string, campos: Partial<ClienteCs>) { this.c = this.c.map(x => x.id === id ? { ...x, ...campos } : x); this.avisar(); }
  check(id: string, respondeu: boolean) { this.k = this.k.map(x => x.id === id ? { ...x, status: respondeu ? "respondido" : "sem_resposta" } : x); this.avisar(); }
  ouvir(f: () => void) { this.ouvintes.add(f); return () => { this.ouvintes.delete(f); }; }
  private avisar() { this.ouvintes.forEach(f => f()); }
})();
