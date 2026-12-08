// registrar-evento — Edge Function (SA-5 · 4.2). Os funcionários de IA contam o que estão fazendo.
//
// Chamada:  POST /functions/v1/registrar-evento
//           x-arvex-token: arvx_…   (ou Authorization: Bearer arvx_…)
//           { "tipo": "comecou" | "terminou" | "esperando_ok" | "erro" | "nota", "resumo"?: "…", "tarefa"?: "OF-13" }
// Respostas: 201 {id} · 400 corpo/tipo · 401 sem token, inválido ou revogado · 405 · 413 · 429 limite · 500
//
// O token NÃO é JWT: publicar com  supabase functions deploy registrar-evento --no-verify-jwt --project-ref <ref>
// Usa SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY, que o Supabase já injeta. Nenhum segredo novo.
// Quem decide conta e funcionário é o banco, pelo hash do token (função public.registrar_evento).
import { tratar, type Pedido } from "./tratar.ts";

const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const CHAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

async function rpc(p: Pedido) {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/registrar_evento`, {
    method: "POST",
    headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, "Content-Type": "application/json" },
    body: JSON.stringify(p),
  });
  const corpo = await r.json().catch(() => null);
  if (r.ok && typeof corpo === "string") return { id: corpo };
  return { erro: { code: corpo?.code, message: corpo?.message } };
}

Deno.serve(req => tratar(req, rpc));