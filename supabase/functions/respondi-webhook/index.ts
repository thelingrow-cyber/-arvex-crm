// Recebe a resposta de qualquer formulário do Respondi e põe a pessoa no quadro do Comercial da Cindy.
// Não manda mensagem: a abertura automática saía daqui sem olhar a trava de teste da IA. Quando a IA for liberada,
// quem abre a conversa é o atendente, que sabe o que é dele e respeita a trava.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { lerFormulario } from "../_shared/formulario.ts";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("ok", { status: 200 });
  let corpo: unknown;
  try { corpo = await req.json(); } catch { return new Response("corpo invalido", { status: 400 }); }
  const r = lerFormulario(corpo);
  if (!r) { console.log("formulario sem nenhuma resposta"); return new Response("sem respostas", { status: 200 }); }
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await sb.rpc("lead_do_formulario", { p_nome: r.nome, p_tel: r.tel, p_obs: r.obs, p_formulario: r.formulario });
  if (error) { console.error("lead_do_formulario:", error.message); return new Response("nao gravou", { status: 500 }); }   // 500: o Respondi tenta de novo
  console.log("formulario:", r.formulario || "(sem nome)", "resultado:", data, "telefone:", r.tel ? "sim" : "nao");   // sem dado pessoal no registro
  return new Response("ok", { status: 200 });
});
