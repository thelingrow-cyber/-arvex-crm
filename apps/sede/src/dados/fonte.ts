// De onde vêm os dados: o Supabase (RLS por conta) ou o modo demonstração (?demo=1, dados fictícios).
// A conta nunca é escolhida pela tela: o banco só devolve as contas de quem está logado (minhas_contas()).
import { sb } from "../lib/supabase";
import type { Conta, DadosSede, Evento, Frente, Funcionario, Ligacao, Pessoa, Rotina, Sala, Tarefa } from "./tipos";
import * as demo from "./demo";

export const emDemo = new URLSearchParams(location.search).has("demo");

type Resp<T> = PromiseLike<{ data: T[] | null; error: { message: string; code?: string } | null }>;
async function ler<T>(consulta: Resp<T>): Promise<T[]> {
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  return data ?? [];
}
/** Tabela que ainda não chegou ao banco (fatia seguinte não aplicada): devolve null em vez de quebrar a sede. */
async function lerSeExistir<T>(consulta: Resp<T>): Promise<T[] | null> {
  const { data, error } = await consulta;
  if (!error) return data ?? [];
  if (error.code === "42P01" || error.code === "PGRST205" || /does not exist|Could not find the table/i.test(error.message)) return null;
  throw new Error(error.message);
}

export async function minhasContas(): Promise<Conta[]> {
  if (emDemo) return demo.contas;
  return ler<Conta>(sb.from("contas").select("id, slug, nome, tipo, status").eq("status", "ativa").order("tipo").order("nome"));
}

const COL_TAREFA = "id, frente, codigo, titulo, trilha, status, bloqueado_por, executor, responsavel, conta_id, sala_id, ordem, atualizado_em";
const COL_F = "id, slug, nome, cargo, etiqueta, tipo, centro, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota, cliente_id";

export async function dadosDaSede(contaId: string): Promise<DadosSede> {
  if (emDemo) return demo.daConta(contaId);
  const desde = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [frentes, tarefas, salas, funcionarios, rotinas, ligacoes, eventos] = await Promise.all([
    ler<Frente>(sb.from("projetos_frentes").select("key, nome, cor, ordem, ativo, conta_id").eq("conta_id", contaId).eq("ativo", true).order("ordem").limit(200)),
    ler<Tarefa>(sb.from("projetos_tarefas").select(COL_TAREFA).eq("conta_id", contaId).order("frente").order("ordem").limit(2000)),
    ler<Sala>(sb.from("salas").select("id, conta_id, slug, nome, cor, ordem, coordenador, humano").eq("conta_id", contaId).is("arquivada_em", null).order("ordem").limit(50)),
    lerSeExistir<Funcionario>(sb.from("funcionarios_ia").select(COL_F).eq("conta_id", contaId).is("arquivado_em", null).order("nome").limit(500)),
    lerSeExistir<Rotina>(sb.from("rotinas").select("id, funcionario_id, descricao, quando, ligada, ligada_em").eq("conta_id", contaId).limit(1000)),
    lerSeExistir<Ligacao>(sb.from("ligacoes").select("id, de_id, para_id, tipo, nota").eq("conta_id", contaId).limit(1000)),
    lerSeExistir<Evento>(sb.from("eventos_trabalho").select("id, funcionario_id, tipo, tarefa_codigo, resumo, criado_em").eq("conta_id", contaId).gte("criado_em", desde).order("criado_em", { ascending: false }).limit(500)),
  ]);
  return { frentes, tarefas, salas, funcionarios: funcionarios ?? [], rotinas: rotinas ?? [], ligacoes: ligacoes ?? [], eventos: eventos ?? [], pessoas: await nomes(salas), semCadastro: funcionarios === null };
}

/** Nome de quem coordena cada sala. Se o perfil não puder ser lido, a sala mostra só "coordenador". */
async function nomes(salas: Sala[]): Promise<Pessoa[]> {
  const ids = [...new Set(salas.map(s => s.coordenador).filter((x): x is string => !!x))];
  if (!ids.length) return [];
  const { data, error } = await sb.from("profiles").select("id, display_name").in("id", ids);
  if (error || !data) return [];
  return (data as { id: string; display_name: string | null }[]).map(p => ({ id: p.id, nome: (p.display_name || "").split(" ")[0] || "coordenador" }));
}

/** Primeiro nome de quem está logado, para a saudação. */
export async function meuNome(): Promise<string> {
  if (emDemo) return "Vitor";
  const { data } = await sb.auth.getUser();
  const id = data.user?.id; if (!id) return "";
  const { data: p } = await sb.from("profiles").select("display_name").eq("id", id).maybeSingle();
  return ((p as { display_name?: string } | null)?.display_name || "").split(" ")[0];
}
