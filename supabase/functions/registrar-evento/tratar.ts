// registrar-evento — o tratamento puro da chamada (SA-5 · 4.2). Sem Deno e sem rede: testável no Node.
// Regras [FR-16, CRIT-6]: o funcionário e a conta saem do TOKEN, nunca do corpo; qualquer "conta" no corpo é ignorada.
// O banco (função registrar_evento) faz a checagem de verdade: token pelo hash, revogado, arquivado e 30 eventos/min.

export const TIPOS = ["comecou", "terminou", "esperando_ok", "erro", "nota"] as const;
export type Tipo = (typeof TIPOS)[number];
export interface Pedido { p_token: string; p_tipo: Tipo; p_resumo: string | null; p_tarefa: string | null }
/** Pedido de OK (SA-7 · 5.2): vai para a fila de UMA pessoa da conta do token. */
export interface PedidoOk { p_token: string; p_para: string; p_titulo: string; p_detalhe: string | null; p_tarefa: string | null; p_tipo: "so_voce" | "ia_resolve" }
/** Item que o próprio funcionário pôs e que se resolveu sozinho (22/12): sai da fila do OK. */
export interface PedidoResolvido { p_token: string; p_titulo: string; p_nota: string | null }
/** Placar dos últimos 7 dias do próprio funcionário (22/12): a Sede mostra na ficha. */
export interface PedidoPlacar { p_token: string; p_placar: string }
type Volta = { id?: string; n?: number; erro?: { code?: string; message?: string } };
/** Chama o banco. Devolve o id criado, ou o erro do Postgres (code = SQLSTATE). */
export type Rpc = (p: Pedido) => Promise<Volta>;
export type RpcOk = (p: PedidoOk) => Promise<Volta>;
export type RpcResolvido = (p: PedidoResolvido) => Promise<Volta>;
export type RpcPlacar = (p: PedidoPlacar) => Promise<Volta>;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-arvex-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export const resposta = (obj: unknown, status: number) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

/** O token vem em x-arvex-token ou em Authorization: Bearer arvx_… (função publicada com --no-verify-jwt). */
export function tokenDe(req: Request): string | null {
  const x = req.headers.get("x-arvex-token")?.trim();
  if (x?.startsWith("arvx_")) return x;
  const a = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  return a?.startsWith("arvx_") ? a : null;
}

const MAX_CORPO = 4096;
export async function tratar(req: Request, rpc: Rpc, rpcOk?: RpcOk, rpcResolvido?: RpcResolvido, rpcPlacar?: RpcPlacar): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return resposta({ erro: "use POST" }, 405);
  const token = tokenDe(req);
  if (!token) return resposta({ erro: "sem token" }, 401);
  const bruto = await req.text();
  if (bruto.length > MAX_CORPO) return resposta({ erro: "corpo grande demais" }, 413);
  let corpo: Record<string, unknown>;
  try { corpo = JSON.parse(bruto || "{}"); } catch { return resposta({ erro: "JSON inválido" }, 400); }
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) return resposta({ erro: "JSON inválido" }, 400);
  const tipo = corpo.tipo;
  const texto = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
  // corpo.conta, corpo.funcionario e qualquer outro campo: ignorados de propósito
  let r: Volta;
  if (tipo === "placar" && rpcPlacar) {
    const placar = texto(corpo.placar, 600);
    if (!placar) return resposta({ erro: "placar precisa de texto" }, 400);
    r = await rpcPlacar({ p_token: token, p_placar: placar });
    if (typeof r.n === "number") return resposta({ atualizado: r.n }, 200);
  } else if (tipo === "resolvido" && rpcResolvido) {
    const titulo = texto(corpo.titulo, 200);
    if (!titulo) return resposta({ erro: "resolvido precisa de titulo" }, 400);
    r = await rpcResolvido({ p_token: token, p_titulo: titulo, p_nota: texto(corpo.nota, 300) });
    if (typeof r.n === "number") return resposta({ resolvidos: r.n }, 200);
  } else if (tipo === "pedido_ok" && rpcOk) {
    const para = texto(corpo.para, 40), titulo = texto(corpo.titulo, 200);
    if (!para || !titulo) return resposta({ erro: "pedido_ok precisa de para e titulo" }, 400);
    r = await rpcOk({ p_token: token, p_para: para, p_titulo: titulo, p_detalhe: texto(corpo.detalhe, 1000), p_tarefa: texto(corpo.tarefa, 40), p_tipo: corpo.decide === "ia_resolve" ? "ia_resolve" : "so_voce" });
  } else {
    if (typeof tipo !== "string" || !(TIPOS as readonly string[]).includes(tipo)) return resposta({ erro: `tipo deve ser um de: ${TIPOS.join(", ")}, pedido_ok, resolvido ou placar` }, 400);
    r = await rpc({ p_token: token, p_tipo: tipo as Tipo, p_resumo: texto(corpo.resumo, 280), p_tarefa: texto(corpo.tarefa, 40) });
  }
  if (r.id) return resposta({ id: r.id }, 201);
  const code = r.erro?.code;
  if (code === "AX401") return resposta({ erro: "token inválido ou revogado" }, 401);
  if (code === "AX429") return resposta({ erro: "limite de 30 por minuto" }, 429);
  if (code === "AX404") return resposta({ erro: "essa pessoa não é da conta" }, 422);
  if (code === "23514") return resposta({ erro: "dado recusado pelo banco" }, 400);
  return resposta({ erro: "falha ao registrar" }, 500);
}