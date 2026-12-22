// De onde vêm os dados: o Supabase (RLS por conta) ou o modo demonstração (?demo=1, dados fictícios).
// A conta nunca é escolhida pela tela: o banco só devolve as contas de quem está logado (minhas_contas()).
import { sb } from "../lib/supabase";
import type { Conta, DadosSede, Evento, Frente, Funcionario, ItemOk, ItemSemana, Ligacao, Membro, Pessoa, Rotina, Sala, Semana, Tarefa } from "./tipos";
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

/** Funcionários com "O que ainda não foi testado"; banco sem a coluna nova (antes da 20270216000100) lê sem ela. */
async function lerFuncionarios(contaId: string): Promise<Funcionario[] | null> {
  const q = (cols: string) => sb.from("funcionarios_ia").select(cols).eq("conta_id", contaId).is("arquivado_em", null).order("nome").limit(500) as unknown as Resp<Funcionario>;
  const r = await q(COL_F + ", nao_testado, placar, placar_em");
  if (r.error && (r.error.code === "42703" || /nao_testado|placar/.test(r.error.message))) return lerSeExistir<Funcionario>(q(COL_F));
  return lerSeExistir<Funcionario>(Promise.resolve(r));
}

export async function minhasContas(): Promise<Conta[]> {
  if (emDemo) return demo.comoEquipe || demo.comoCs ? demo.contas.filter(c => c.slug === "cindy") : demo.contas;
  return ler<Conta>(sb.from("contas").select("id, slug, nome, tipo, status").eq("status", "ativa").order("tipo").order("nome"));
}

const COL_TAREFA = "id, frente, codigo, titulo, trilha, status, bloqueado_por, executor, responsavel, conta_id, sala_id, ordem, atualizado_em";
const COL_F = "id, slug, nome, cargo, etiqueta, tipo, centro, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota, cliente_id";

export async function dadosDaSede(contaId: string): Promise<DadosSede> {
  if (emDemo) return demo.daConta(contaId);
  const desde = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const eu = (await sb.auth.getUser()).data.user?.id ?? null;
  const [frentes, tarefas, salas, funcionarios, rotinas, ligacoes, eventos, fila, semanas, membrosR] = await Promise.all([
    ler<Frente>(sb.from("projetos_frentes").select("key, nome, cor, ordem, ativo, conta_id").eq("conta_id", contaId).eq("ativo", true).order("ordem").limit(200)),
    ler<Tarefa>(sb.from("projetos_tarefas").select(COL_TAREFA).eq("conta_id", contaId).order("frente").order("ordem").limit(2000)),
    ler<Sala>(sb.from("salas").select("id, conta_id, slug, nome, cor, ordem, coordenador, humano").eq("conta_id", contaId).is("arquivada_em", null).order("ordem").limit(50)),
    lerFuncionarios(contaId),
    lerSeExistir<Rotina>(sb.from("rotinas").select("id, funcionario_id, descricao, quando, ligada, ligada_em").eq("conta_id", contaId).limit(1000)),
    lerSeExistir<Ligacao>(sb.from("ligacoes").select("id, de_id, para_id, tipo, nota").eq("conta_id", contaId).limit(1000)),
    lerSeExistir<Evento>(sb.from("eventos_trabalho").select("id, funcionario_id, tipo, tarefa_codigo, resumo, criado_em").eq("conta_id", contaId).gte("criado_em", desde).order("criado_em", { ascending: false }).limit(500)),
    lerSeExistir<ItemOk>(sb.from("fila_ok").select("id, funcionario_id, tipo, titulo, detalhe, tarefa_codigo, status, criado_em").eq("conta_id", contaId).in("status", ["esperando", "adiado"]).order("criado_em").limit(200)),
    lerSeExistir<Semana>(sb.from("semanas").select("id, inicio, status, resumo, fechada_em").eq("conta_id", contaId).order("inicio", { ascending: false }).limit(8)),
    ler<{ user_id: string; papel: Membro["papel"]; salas_permitidas: string[] | null }>(sb.from("membros").select("user_id, papel, salas_permitidas").eq("conta_id", contaId).is("arquivado_em", null).limit(200)),
  ]);
  const aberta = semanas?.find(s => s.status === "aberta") ?? semanas?.[0];
  const semanaItens = aberta ? await ler<ItemSemana>(sb.from("semana_itens").select("semana_id, tarefa_id, dono, humano, status_fim").eq("semana_id", aberta.id).limit(500)) : [];
  const fora = funcionarios ? await visitantes(contaId, salas, desde) : { funcionarios: [], rotinas: [], eventos: [] };
  const nomesM = await nomesDe(membrosR.map(m => m.user_id));
  const membros: Membro[] = membrosR.map(m => ({ id: m.user_id, papel: m.papel, nome: nomesM.get(m.user_id) ?? "sem nome", salas: m.salas_permitidas }));
  return { frentes, tarefas, salas, funcionarios: [...(funcionarios ?? []), ...fora.funcionarios], rotinas: [...(rotinas ?? []), ...fora.rotinas],
    ligacoes: ligacoes ?? [], eventos: [...(eventos ?? []), ...fora.eventos], pessoas: await nomes(salas), semCadastro: funcionarios === null,
    fila, semanas: semanas ?? [], semanaItens, membros, eu };
}

/** Funcionários de outra conta que trabalham para esta (cliente_id): entram na sala de mesmo nome, marcados "da <conta>". */
async function visitantes(contaId: string, salas: Sala[], desde: string): Promise<{ funcionarios: Funcionario[]; rotinas: Rotina[]; eventos: Evento[] }> {
  const fs = await lerSeExistir<Funcionario & { conta_id: string }>(sb.from("funcionarios_ia").select(COL_F + ", conta_id").eq("cliente_id", contaId).neq("conta_id", contaId).is("arquivado_em", null).limit(100) as unknown as Resp<Funcionario & { conta_id: string }>);
  if (!fs?.length) return { funcionarios: [], rotinas: [], eventos: [] };
  const ids = fs.map(f => f.id);
  const [salasOrig, contas, rotinas, eventos] = await Promise.all([
    ler<{ id: string; slug: string }>(sb.from("salas").select("id, slug").in("id", fs.map(f => f.sala_id).filter((x): x is string => !!x))),
    ler<{ id: string; nome: string }>(sb.from("contas").select("id, nome").in("id", [...new Set(fs.map(f => f.conta_id))])),
    lerSeExistir<Rotina>(sb.from("rotinas").select("id, funcionario_id, descricao, quando, ligada, ligada_em").in("funcionario_id", ids)),
    lerSeExistir<Evento>(sb.from("eventos_trabalho").select("id, funcionario_id, tipo, tarefa_codigo, resumo, criado_em").in("funcionario_id", ids).gte("criado_em", desde).limit(200)),
  ]);
  const funcionarios = fs.map(({ conta_id, ...f }) => {
    const slug = salasOrig.find(s => s.id === f.sala_id)?.slug;
    return { ...f, sala_id: salas.find(s => s.slug === slug)?.id ?? null, centro: false, de_fora: contas.find(c => c.id === conta_id)?.nome ?? "outra conta" };
  });
  return { funcionarios, rotinas: rotinas ?? [], eventos: eventos ?? [] };
}

/** Primeiro nome de cada pessoa, pelo perfil. */
async function nomesDe(ids: string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const { data } = await sb.from("profiles").select("id, display_name").in("id", ids);
  return new Map(((data ?? []) as { id: string; display_name: string | null }[]).map(p => [p.id, (p.display_name || "").split(" ")[0] || "sem nome"]));
}

/** Sala Clientes (SA-12): null = quem está logado não é diretor da ARVEX (ou a fatia 3 ainda não está no banco). */
export async function resumoClientes(): Promise<import("./tipos").ResumoCliente[] | null> {
  if (emDemo) return demo.resumoClientes;
  const { data, error } = await sb.rpc("resumo_clientes");
  if (error) return null;
  return (data ?? []) as import("./tipos").ResumoCliente[];
}

/** SA-15: funcionários no cartão de cada cliente. Lista vazia se a fatia 5 ainda não estiver no banco. */
export async function resumoInstalados(): Promise<import("./tipos").Instalado[]> {
  if (emDemo) return demo.instalados;
  const { data, error } = await sb.rpc("resumo_instalados");
  return error ? [] : ((data ?? []) as import("./tipos").Instalado[]);
}

// ---- ações da fatia 1c (a RLS e as funções do banco decidem quem pode) ----
/** Decide itens da fila do OK, em lote. Devolve quantos mudaram (itens de outra pessoa são ignorados pelo banco). */
export async function decidir(ids: string[], decisao: "aprovado" | "recusado" | "adiado"): Promise<number> {
  if (emDemo) return demo.decidir(ids, decisao);
  const { data, error } = await sb.rpc("decidir_ok", { p_ids: ids, p_decisao: decisao });
  if (error) throw new Error(error.message);
  return data as number;
}
/** Abre a semana (diretor): cria a semana da segunda indicada e os itens escolhidos. */
export async function abrirSemana(contaId: string, inicio: string, itens: { tarefa_id: string; dono: string | null; humano: boolean }[]): Promise<void> {
  if (emDemo) return demo.abrirSemana(inicio, itens);
  const { data, error } = await sb.from("semanas").insert({ conta_id: contaId, inicio }).select("id").single();
  if (error) throw new Error(error.message);
  if (!itens.length) return;
  const r = await sb.from("semana_itens").insert(itens.map(i => ({ ...i, semana_id: (data as { id: string }).id, conta_id: contaId })));
  if (r.error) throw new Error(r.error.message);
}
/** Fecha a semana (diretor): o banco tira a foto do status e devolve os números por sala. */
export async function fecharSemana(id: string): Promise<Record<string, { total: number; feitas: number }>> {
  if (emDemo) return demo.fecharSemana(id);
  const { data, error } = await sb.rpc("fechar_semana", { p_semana: id });
  if (error) throw new Error(error.message);
  return data as Record<string, { total: number; feitas: number }>;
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
  if (emDemo) return demo.comoEquipe ? "Thalita" : demo.comoCs ? "Sabrina" : "Vitor";
  const { data } = await sb.auth.getUser();
  const id = data.user?.id; if (!id) return "";
  const { data: p } = await sb.from("profiles").select("display_name").eq("id", id).maybeSingle();
  return ((p as { display_name?: string } | null)?.display_name || "").split(" ")[0];
}
