// Cindy de Bolso — Edge Function (arvex-crm)
// IA que responde às alunas da Máquina Óptica com o método da Cindy Batista.
// Story: docs/stories/cindy-de-bolso-v1.story.md · Autor: @dev · 2026-11-26
//
// Rotas (POST, JSON):
//   { acao: "entrar", email }                         → confere se o e-mail tem acesso
//   { acao: "chat", email, funcao?, messages: [...] } → resposta em streaming (SSE)
//   ?kiwify=<CDB_WEBHOOK_TOKEN>  (corpo = webhook da Kiwify) → libera/bloqueia a compradora
//
// Secrets: ANTHROPIC_API_KEY (já existe no projeto), CDB_WEBHOOK_TOKEN,
//          SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (injetados).
// O conhecimento (conhecimento.ts) é gerado por tools/cindy-de-bolso/montar.py e fica fora do git.

import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";
import { CONHECIMENTO, PERSONA } from "./conhecimento.ts";

const MODELO = "claude-opus-5-5";
const LIMITE_DIA = 40; // mensagens por aluna por dia
const MAX_HISTORICO = 16; // mensagens anteriores enviadas ao modelo
const MAX_TEXTO = 8000; // caracteres por mensagem
const MAX_IMAGENS = 4;
const MAX_IMAGEM_B64 = 5_000_000; // ~3,7 MB por imagem
const TIPOS_IMAGEM = new Set(["image/jpeg", "image/png", "image/webp"]);
const FUNCOES = new Set(["diagnostico", "calendario", "roteiro", "legenda", "livre"]);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const claude = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

const limparEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase().slice(0, 200) : "");

async function temAcesso(email: string): Promise<boolean> {
  if (!email || !email.includes("@")) return false;
  const { data } = await db.from("cdb_alunas").select("ativo").eq("email", email).maybeSingle();
  return !!data?.ativo;
}

async function usoHoje(email: string): Promise<number> {
  const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const { data } = await db.from("cdb_uso").select("msgs").eq("email", email).eq("dia", hoje).maybeSingle();
  return data?.msgs ?? 0;
}

// ── Webhook Kiwify: compra aprovada libera; reembolso/chargeback bloqueia ──────────────
async function webhookKiwify(req: Request, token: string): Promise<Response> {
  const esperado = Deno.env.get("CDB_WEBHOOK_TOKEN");
  if (!esperado || token !== esperado) return json({ erro: "não autorizado" }, 401);
  const corpo = await req.json().catch(() => ({}));
  const cliente = corpo?.Customer ?? corpo?.customer ?? {};
  const email = limparEmail(cliente.email ?? corpo?.email);
  const nome = String(cliente.full_name ?? cliente.name ?? "").slice(0, 120);
  const status = String(corpo?.order_status ?? corpo?.webhook_event_type ?? "").toLowerCase();
  if (!email) return json({ ok: false, motivo: "sem e-mail" });
  const libera = ["paid", "approved", "order_approved", "pago", "aprovado"].some((s) => status.includes(s));
  const bloqueia = ["refund", "chargeback", "reembols"].some((s) => status.includes(s));
  if (!libera && !bloqueia) return json({ ok: true, ignorado: status });
  await db.from("cdb_alunas").upsert({ email, nome, origem: "kiwify", ativo: libera });
  return json({ ok: true, email, ativo: libera });
}

// ── Monta as mensagens com segurança: histórico só texto, imagens só na última ─────────
type Entrada = { role: string; content: unknown; imagens?: { media_type: string; data: string }[] };

function montarMensagens(bruto: Entrada[]): Anthropic.MessageParam[] {
  const lista = (Array.isArray(bruto) ? bruto : []).slice(-(MAX_HISTORICO + 1));
  const msgs: Anthropic.MessageParam[] = [];
  lista.forEach((m, i) => {
    const role = m.role === "assistant" ? "assistant" : "user";
    const texto = String(typeof m.content === "string" ? m.content : "").slice(0, MAX_TEXTO);
    const ultima = i === lista.length - 1;
    if (ultima && role === "user" && Array.isArray(m.imagens) && m.imagens.length) {
      const blocos: Anthropic.ContentBlockParam[] = [];
      for (const img of m.imagens.slice(0, MAX_IMAGENS)) {
        if (!TIPOS_IMAGEM.has(img?.media_type) || typeof img?.data !== "string") continue;
        if (img.data.length > MAX_IMAGEM_B64) continue;
        blocos.push({
          type: "image",
          source: { type: "base64", media_type: img.media_type as "image/jpeg", data: img.data },
        });
      }
      blocos.push({ type: "text", text: texto || "Analise as imagens que enviei." });
      msgs.push({ role, content: blocos });
    } else if (texto) {
      msgs.push({ role, content: texto });
    }
  });
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  return msgs;
}

async function chat(corpo: Record<string, unknown>): Promise<Response> {
  const email = limparEmail(corpo.email);
  if (!(await temAcesso(email))) return json({ erro: "acesso" }, 403);
  if ((await usoHoje(email)) >= LIMITE_DIA) return json({ erro: "limite" }, 429);

  const messages = montarMensagens(corpo.messages as Entrada[]);
  if (!messages.length || messages[messages.length - 1].role !== "user") return json({ erro: "mensagem" }, 400);
  const funcao = FUNCOES.has(String(corpo.funcao)) ? String(corpo.funcao) : "livre";
  const ultima = messages[messages.length - 1];
  const pergunta = typeof ultima.content === "string"
    ? ultima.content
    : (ultima.content as Anthropic.ContentBlockParam[]).map((b) => (b.type === "text" ? b.text : "[imagem]")).join(" ");

  const enc = new TextEncoder();
  const corpoSSE = new ReadableStream({
    async start(ctrl) {
      const enviar = (obj: unknown) => ctrl.enqueue(enc.encode(`data: ${JSON.stringify(obj)}\n\n`));
      let resposta = "";
      try {
        // deno-lint-ignore no-explicit-any
        const params: any = {
          model: MODELO,
          max_tokens: 8000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: "medium" },
          system: [
            { type: "text", text: PERSONA },
            { type: "text", text: CONHECIMENTO, cache_control: { type: "ephemeral", ttl: "1h" } },
          ],
          messages,
        };
        const stream = claude.beta.messages.stream(params);
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            resposta += ev.delta.text;
            enviar({ t: ev.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal" && !resposta) {
          resposta = "Essa eu não consigo responder por aqui. Leva essa dúvida para o nosso encontro ao vivo, combinado?";
          enviar({ t: resposta });
        }
        const u = final.usage;
        const entrada = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
        await db.rpc("cdb_contar", { p_email: email, p_in: entrada, p_out: u.output_tokens ?? 0 });
        await db.from("cdb_conversas").insert({
          email, funcao, pergunta: pergunta.slice(0, 4000), resposta: resposta.slice(0, 20000),
          tokens_in: entrada, tokens_cache: u.cache_read_input_tokens ?? 0, tokens_out: u.output_tokens ?? 0,
        });
        enviar({ fim: true });
      } catch (e) {
        let msg = "Tive um problema para responder agora. Tenta de novo em instantes.";
        if (e instanceof Anthropic.RateLimitError) msg = "Muita gente perguntando ao mesmo tempo. Tenta de novo em 1 minuto.";
        else if (e instanceof Anthropic.APIError) console.error("anthropic", e.status, e.message);
        else console.error("cdb", e);
        enviar({ erro: msg });
      } finally {
        ctrl.close();
      }
    },
  });
  return new Response(corpoSSE, {
    headers: { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "método" }, 405);
  const url = new URL(req.url);
  const tokenKiwify = url.searchParams.get("kiwify");
  if (tokenKiwify !== null) return webhookKiwify(req, tokenKiwify);

  const corpo = await req.json().catch(() => null);
  if (!corpo || typeof corpo !== "object") return json({ erro: "corpo" }, 400);
  if (corpo.acao === "entrar") {
    const email = limparEmail(corpo.email);
    return json({ ok: await temAcesso(email) });
  }
  if (corpo.acao === "chat") return chat(corpo);
  return json({ erro: "ação" }, 400);
});
