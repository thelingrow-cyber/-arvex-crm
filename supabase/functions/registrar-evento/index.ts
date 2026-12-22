// registrar-evento — Edge Function (SA-5 · 4.2). Os funcionários de IA contam o que estão fazendo.
//
// Chamada:  POST /functions/v1/registrar-evento
//           x-arvex-token: arvx_…   (ou Authorization: Bearer arvx_…)
//           { "tipo": "comecou" | "terminou" | "esperando_ok" | "erro" | "nota", "resumo"?: "…", "tarefa"?: "OF-13" }
//        ou { "tipo": "pedido_ok", "para": "vitor", "titulo": "…", "detalhe"?: "…", "tarefa"?: "OF-13", "decide"?: "so_voce" | "ia_resolve" }
//        ou { "tipo": "resolvido", "titulo": "…", "nota"?: "…" }   (tira da fila do OK o item do próprio funcionário: 200 {resolvidos})
//        ou { "tipo": "placar", "placar": "…" }   (placar dos últimos 7 dias do próprio funcionário, até 600 letras: 200 {atualizado})
// Respostas: 201 {id} · 400 corpo/tipo · 401 sem token, inválido ou revogado · 405 · 413 · 422 pessoa fora da conta · 429 limite · 500
//
// O token NÃO é JWT: publicar com  supabase functions deploy registrar-evento --no-verify-jwt --project-ref <ref>
// Usa SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY, que o Supabase já injeta. Nenhum segredo novo.
// Quem decide conta e funcionário é o banco, pelo hash do token (função public.registrar_evento).
import { tratar, type Pedido, type PedidoOk, type PedidoPlacar, type PedidoResolvido } from "./tratar.ts";

const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const CHAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

async function chamar(funcao: string, p: Pedido | PedidoOk | PedidoResolvido | PedidoPlacar) {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/${funcao}`, {
    method: "POST",
    headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, "Content-Type": "application/json" },
    body: JSON.stringify(p),
  });
  const corpo = await r.json().catch(() => null);
  if (r.ok && typeof corpo === "string") return { id: corpo };
  if (r.ok && typeof corpo === "number") return { n: corpo };
  return { erro: { code: corpo?.code, message: corpo?.message } };
}

Deno.serve(req => tratar(req, p => chamar("registrar_evento", p), p => chamar("registrar_item_ok", p), p => chamar("resolver_item_ok", p), p => chamar("registrar_placar", p)));