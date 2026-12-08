// registrar-evento — o tratamento puro da chamada (SA-5 · 4.2). Sem Deno e sem rede: testável no Node.
// Regras [FR-16, CRIT-6]: o funcionário e a conta saem do TOKEN, nunca do corpo; qualquer "conta" no corpo é ignorada.
// O banco (função registrar_evento) faz a checagem de verdade: token pelo hash, revogado, arquivado e 30 eventos/min.

export const TIPOS = ["comecou", "terminou", "esperando_ok", "erro", "nota"] as const;
export type Tipo = (typeof TIPOS)[number];
export interface Pedido { p_token: string; p_tipo: Tipo; p_resumo: string | null; p_tarefa: string | null }
/** Chama o banco. Devolve o id do evento, ou o erro do Postgres (code = SQLSTATE). */
export type Rpc = (p: Pedido) => Promise<{ id?: string; erro?: { code?: string; message?: string } }>;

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
export async function tratar(req: Request, rpc: Rpc): Promise<Response> {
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
  if (typeof tipo !== "string" || !(TIPOS as readonly string[]).includes(tipo)) return resposta({ erro: `tipo deve ser um de: ${TIPOS.join(", ")}` }, 400);
  const texto = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
  // corpo.conta, corpo.funcionario e qualquer outro campo: ignorados de propósito
  const r = await rpc({ p_token: token, p_tipo: tipo as Tipo, p_resumo: texto(corpo.resumo, 280), p_tarefa: texto(corpo.tarefa, 40) });
  if (r.id) return resposta({ id: r.id }, 201);
  const code = r.erro?.code;
  if (code === "AX401") return resposta({ erro: "token inválido ou revogado" }, 401);
  if (code === "AX429") return resposta({ erro: "limite de 30 eventos por minuto" }, 429);
  if (code === "23514") return resposta({ erro: "dado recusado pelo banco" }, 400);
  return resposta({ erro: "falha ao registrar" }, 500);
}