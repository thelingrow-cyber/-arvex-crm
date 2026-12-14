// Calls de venda: o que o plugin do Meet (ARVEX Call) manda e a análise que volta. Tabela meetings:
// o banco só entrega a cada pessoa as próprias calls (diretor vê todas).
import { sb } from "../lib/supabase";
import type { Resultado } from "./callsRegras";

export interface Analise {
  resumo_diretor?: string; dor_dominante?: string; erro_estrategico?: string; missao?: string; pior_dimensao?: string; proxima_acao_lead?: string;
  objecao?: { tipo?: string; explicacao?: string } | null; acertos?: string[]; erros?: string[]; faltou?: string[]; sugestoes?: string[];
}
export interface Call {
  id: string; lead_id: string | null; closer_nome: string | null; cliente_nome: string | null; data_reuniao: string | null; resultado: Resultado;
  status: "pending" | "processing" | "done" | "error"; nota_geral: number | null; scores: Record<string, number> | null; insights: Analise | null; created_at: string; notas: string | null;
}
const COL = "id, lead_id, closer_nome, cliente_nome, data_reuniao, resultado, status, nota_geral, scores, insights, created_at, notas";

export async function lerCalls(): Promise<Call[]> {
  const { data, error } = await sb.from("meetings").select(COL).order("data_reuniao", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error(error.message);
  return (data as Call[]).map(c => ({ ...c, nota_geral: c.nota_geral === null ? null : Number(c.nota_geral) }));
}
export async function lerTranscricao(id: string): Promise<string> {
  const { data, error } = await sb.from("meetings").select("transcript").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as { transcript: string | null } | null)?.transcript ?? "";
}
async function mudar(id: string, c: Record<string, unknown>) {
  const { data, error } = await sb.from("meetings").update(c).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("esta call é de outra pessoa");
}
const hoje = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10); };
export const resultadoCall = (id: string, r: Resultado) => mudar(id, r === "aberto" ? { resultado: r, desfecho_em: null, motivo_perda: null, desfecho_origem: null } : { resultado: r, desfecho_em: hoje(), desfecho_origem: "manual" });
export const ligarCall = (id: string, lead: { id: string; nome: string }) => mudar(id, { lead_id: lead.id, cliente_nome: lead.nome });
/** Leva perto de 1 minuto; a tela acompanha pelo status. */
export async function analisarCall(id: string) {
  const { error } = await sb.functions.invoke("analyze-meeting", { body: { meeting_id: id } });
  if (error) throw new Error("a análise não saiu agora; tente de novo em alguns minutos");
}
