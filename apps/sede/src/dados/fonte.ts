// De onde vêm os dados: o Supabase (RLS por conta) ou o modo demonstração (?demo=1, dados fictícios).
// A conta nunca é escolhida pela tela: o banco só devolve as contas de quem está logado (minhas_contas()).
import { sb } from "../lib/supabase";
import type { Conta, Frente, Sala, Tarefa } from "./tipos";
import * as demo from "./demo";

export const emDemo = new URLSearchParams(location.search).has("demo");

async function ler<T>(consulta: PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function minhasContas(): Promise<Conta[]> {
  if (emDemo) return demo.contas;
  return ler<Conta>(sb.from("contas").select("id, slug, nome, tipo, status").eq("status", "ativa").order("tipo").order("nome"));
}

export async function dadosDaConta(contaId: string): Promise<{ frentes: Frente[]; tarefas: Tarefa[]; salas: Sala[] }> {
  if (emDemo) return demo.daConta(contaId);
  const [frentes, tarefas, salas] = await Promise.all([
    ler<Frente>(sb.from("projetos_frentes").select("key, nome, cor, ordem, ativo, conta_id").eq("conta_id", contaId).eq("ativo", true).order("ordem").limit(200)),
    ler<Tarefa>(sb.from("projetos_tarefas").select("id, frente, codigo, titulo, trilha, status, bloqueado_por, conta_id, sala_id, ordem").eq("conta_id", contaId).order("frente").order("ordem").limit(2000)),
    ler<Sala>(sb.from("salas").select("id, conta_id, slug, nome, cor, ordem").eq("conta_id", contaId).is("arquivada_em", null).order("ordem")),
  ]);
  return { frentes, tarefas, salas };
}
