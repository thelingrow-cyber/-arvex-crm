// Cindy de Bolso — Edge Function (arvex-crm)
// IA que responde às alunas da Máquina Óptica com o método da Cindy Batista.
// Story: docs/stories/cindy-de-bolso-v1.story.md · Autor: @dev · 2026-11-26
//
// Rotas (POST, JSON):
//   { acao: "entrar", email, senha }                  → confere e-mail + senha e devolve { ok, token }
//   { acao: "sair", token }                           → encerra a sessão
//   { acao: "chat", token, funcao?, messages: [...] } → resposta em streaming (SSE)
//   { acao: "cs", pergunta, contexto? } + login da Sede → { resposta } curta para o CS mandar à aluna
//   Senhas: PBKDF2-SHA256 (cdb_alunas.senha_hash); criadas por tools/cindy-de-bolso/criar_acesso.cjs.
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

// ── Senha e sessão ────────────────────────────────────────────────────────────────────
const SESSAO_DIAS = 90; // acesso combinado de 90 dias
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

async function confereSenha(senha: string, guardado: string | null): Promise<boolean> {
  const partes = (guardado ?? "").split("$");
  if (partes.length !== 4 || partes[0] !== "pbkdf2" || !senha) return false;
  const iter = Number(partes[1]);
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: deB64(partes[2]), iterations: iter }, chave, 256));
  const esperado = deB64(partes[3]);
  if (esperado.length !== bits.length) return false;
  let dif = 0;
  for (let i = 0; i < bits.length; i++) dif |= bits[i] ^ esperado[i];
  return dif === 0;
}

async function entrar(corpo: Record<string, unknown>): Promise<Response> {
  const email = limparEmail(corpo.email);
  const senha = typeof corpo.senha === "string" ? corpo.senha.slice(0, 200) : "";
  if (!email.includes("@") || !senha) return json({ ok: false });
  const { data } = await db.from("cdb_alunas").select("ativo, senha_hash").eq("email", email).maybeSingle();
  if (!data?.ativo || !(await confereSenha(senha, data.senha_hash))) {
    await new Promise((r) => setTimeout(r, 600)); // freia tentativa em sequência
    return json({ ok: false });
  }
  const token = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]!));
  const expira = new Date(Date.now() + SESSAO_DIAS * 86400_000).toISOString();
  await db.from("cdb_sessoes").insert({ token_hash: await sha256(token), email, expira_em: expira });
  return json({ ok: true, token, email });
}

// Devolve o e-mail da sessão válida (token existe, não expirou e a aluna segue ativa).
async function emailDaSessao(token: unknown): Promise<string> {
  if (typeof token !== "string" || token.length < 20 || token.length > 100) return "";
  const { data } = await db.from("cdb_sessoes").select("email, expira_em").eq("token_hash", await sha256(token)).maybeSingle();
  if (!data || new Date(data.expira_em) < new Date()) return "";
  return (await temAcesso(data.email)) ? data.email : "";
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

// ── Reserva: Gemini (API compatível com OpenAI), usada quando a Anthropic falha antes de responder ──
const GEMINI_MODELOS = ["gemini-3.6-flash", "gemini-3.5-flash", "gemini-3-flash-preview"];
type Uso = { entrada: number; saida: number };
let anthropicForaAte = 0; // por instância da função

function paraOpenAI(messages: Anthropic.MessageParam[]) {
  return [
    { role: "system", content: PERSONA + "\n\n" + CONHECIMENTO },
    ...messages.map((m) => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content : (m.content as Anthropic.ContentBlockParam[]).map((b) =>
        b.type === "image" && b.source.type === "base64"
          ? { type: "image_url", image_url: { url: `data:${b.source.media_type};base64,${b.source.data}` } }
          : { type: "text", text: b.type === "text" ? b.text : "" }),
    })),
  ];
}

async function gemini(messages: Anthropic.MessageParam[], aoTexto: (t: string) => void): Promise<Uso> {
  const chave = Deno.env.get("GEMINI_API_KEY");
  if (!chave) throw new Error("sem GEMINI_API_KEY");
  let ultimoErro = "";
  for (const modelo of GEMINI_MODELOS) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: modelo, stream: true, stream_options: { include_usage: true },
        reasoning_effort: "low", max_tokens: 8000, messages: paraOpenAI(messages) }),
    });
    if (!r.ok || !r.body) { ultimoErro = `${modelo} ${r.status} ${(await r.text()).slice(0, 200)}`; continue; }
    const uso: Uso = { entrada: 0, saida: 0 };
    const leitor = r.body.getReader(); const dec = new TextDecoder(); let buf = "";
    for (;;) {
      const { value, done } = await leitor.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let k;
      while ((k = buf.indexOf("\n")) >= 0) {
        const linha = buf.slice(0, k).trim(); buf = buf.slice(k + 1);
        if (!linha.startsWith("data:")) continue;
        const dado = linha.slice(5).trim();
        if (dado === "[DONE]") continue;
        try {
          const ev = JSON.parse(dado);
          const t = ev.choices?.[0]?.delta?.content;
          if (t) aoTexto(t);
          if (ev.usage) { uso.entrada = ev.usage.prompt_tokens ?? 0; uso.saida = ev.usage.completion_tokens ?? 0; }
        } catch (_) { /* linha parcial */ }
      }
    }
    return uso;
  }
  throw new Error("gemini: " + ultimoErro);
}

async function chat(corpo: Record<string, unknown>): Promise<Response> {
  const email = await emailDaSessao(corpo.token);
  if (!email) return json({ erro: "acesso" }, 403);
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
        // Anthropic sem crédito/fora: pula direto para a reserva por 10 min (evita esperar a falha a cada pergunta).
        if (Date.now() < anthropicForaAte) throw new Error("anthropic em pausa");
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
        if (e instanceof Anthropic.APIError) {
          console.error("anthropic", e.status, e.message);
          if (!resposta && (e.status === 400 || e.status === 401 || e.status === 403 || e.status >= 500)) {
            anthropicForaAte = Date.now() + 10 * 60_000;
          }
        } else console.error("cdb", e);
        let msg = "Tive um problema para responder agora. Tenta de novo em instantes.";
        if (!resposta) {
          // Anthropic falhou antes de responder (ex.: sem crédito): responde pela reserva.
          try {
            const uso = await gemini(messages, (t) => { resposta += t; enviar({ t }); });
            if (resposta) {
              await db.rpc("cdb_contar", { p_email: email, p_in: uso.entrada, p_out: uso.saida });
              await db.from("cdb_conversas").insert({
                email, funcao: funcao + ":gemini", pergunta: pergunta.slice(0, 4000), resposta: resposta.slice(0, 20000),
                tokens_in: uso.entrada, tokens_cache: 0, tokens_out: uso.saida,
              });
              enviar({ fim: true });
              return;
            }
          } catch (e2) {
            console.error("reserva", e2);
            if (String(e2).includes("429")) msg = "Muita gente perguntando ao mesmo tempo. Tenta de novo em 1 minuto.";
          }
        } else if (e instanceof Anthropic.RateLimitError) msg = "Muita gente perguntando ao mesmo tempo. Tenta de novo em 1 minuto.";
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

// ── Modo CS (Sede → sala Mentoria da Cindy) ───────────────────────────────────────────
// A equipe do CS cola o que a aluna mandou e recebe uma mensagem curta, com o mesmo conhecimento.
// Entra pelo login da Sede: membro ativo da conta da Cindy com a sala Mentoria (ou todas as salas).
// As regras do modo vão na mensagem, não no system: o cache do conhecimento continua o mesmo das alunas.
const LIMITE_CS_DIA = 150;
const REGRAS_CS = `[MODO CS — leia antes de responder]
Neste modo você NÃO está falando com a aluna. Você escreve a mensagem de WhatsApp que a equipe de CS da Cindy (a Sabrina) vai mandar para a aluna.
- Escreva como a Sabrina, da equipe da Cindy, em primeira pessoa dela. Pode citar o método ("a Cindy ensina…", "na aula X a Cindy mostra…").
- CURTA: de 2 a 5 frases, até 80 palavras. Jeito de WhatsApp. Sem títulos, sem negrito, sem listas (no máximo 3 passos curtos numa linha cada, se for passo a passo).
- Só o método da Cindy. Se a dúvida pedir entregável grande (roteiro, calendário, diagnóstico completo), responda o essencial e indique usar a Cindy de Bolso ou a aula certa.
- Se o método não cobre, diga com naturalidade que vai levar a dúvida para a Cindy ou para o encontro ao vivo. Nunca invente.
- Nunca prometa resultado, prazo, reembolso, desconto, bônus, troca de turma ou qualquer condição comercial. Pagamento, acesso, reembolso, reclamação ou aluna querendo sair: escreva só um acolhimento curto ("vou verificar e já te retorno").
- Depois da mensagem, SÓ se houver algo que a Sabrina precise saber antes de mandar (assunto sensível, risco de churn, dúvida que precisa da Cindy), acrescente uma linha "---" e depois "Para você: " com no máximo 1 frase. Senão, não escreva nada além da mensagem.`;

async function membroDoCs(req: Request): Promise<string> {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return "";
  const { data } = await db.auth.getUser(jwt);
  const u = data?.user;
  if (!u?.email) return "";
  const { data: conta } = await db.from("contas").select("id").eq("slug", "cindy").maybeSingle();
  if (!conta) return "";
  const [{ data: m }, { data: sala }] = await Promise.all([
    db.from("membros").select("salas_permitidas").eq("conta_id", conta.id).eq("user_id", u.id).is("arquivado_em", null).maybeSingle(),
    db.from("salas").select("id").eq("conta_id", conta.id).eq("slug", "mentoria").is("arquivada_em", null).maybeSingle(),
  ]);
  if (!m) return "";
  const salas = m.salas_permitidas as string[] | null;
  return salas == null || (!!sala && salas.includes(sala.id)) ? limparEmail(u.email) : "";
}

async function responderCs(req: Request, corpo: Record<string, unknown>): Promise<Response> {
  const email = await membroDoCs(req);
  if (!email) return json({ erro: "acesso" }, 403);
  if ((await usoHoje(email)) >= LIMITE_CS_DIA) return json({ erro: "limite" }, 429);
  const pergunta = String(corpo.pergunta ?? "").trim().slice(0, 3000);
  if (!pergunta) return json({ erro: "mensagem" }, 400);
  const contexto = String(corpo.contexto ?? "").trim().slice(0, 800);
  const texto = `${REGRAS_CS}\n\n${contexto ? `Ficha: ${contexto}\n\n` : ""}O que a aluna mandou:\n"""${pergunta}"""\n\nEscreva a mensagem.`;
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: texto }];
  let resposta = "", uso: Uso = { entrada: 0, saida: 0 }, cache = 0, via = "cs";
  try {
    if (Date.now() < anthropicForaAte) throw new Error("anthropic em pausa");
    // deno-lint-ignore no-explicit-any
    const params: any = {
      model: MODELO, max_tokens: 1500, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      output_config: { effort: "low" },
      system: [
        { type: "text", text: PERSONA },
        { type: "text", text: CONHECIMENTO, cache_control: { type: "ephemeral", ttl: "1h" } },
      ],
      messages,
    };
    const final = await claude.beta.messages.create(params);
    // deno-lint-ignore no-explicit-any
    resposta = final.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("").trim();
    const u = final.usage;
    uso = { entrada: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0), saida: u.output_tokens ?? 0 };
    cache = u.cache_read_input_tokens ?? 0;
  } catch (e) {
    console.error("cs", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    if (e instanceof Anthropic.APIError && (e.status === 400 || e.status === 401 || e.status === 403 || e.status >= 500)) {
      anthropicForaAte = Date.now() + 10 * 60_000;
    }
    try { uso = await gemini(messages, (t) => { resposta += t; }); via = "cs:gemini"; }
    catch (e2) { console.error("cs reserva", e2); return json({ erro: "a IA não respondeu agora, tente de novo em instantes" }, 503); }
  }
  if (!resposta) return json({ erro: "a IA não respondeu, tente de novo" }, 502);
  await db.rpc("cdb_contar", { p_email: email, p_in: uso.entrada, p_out: uso.saida });
  await db.from("cdb_conversas").insert({
    email, funcao: via, pergunta: pergunta.slice(0, 4000), resposta: resposta.slice(0, 20000),
    tokens_in: uso.entrada, tokens_cache: cache, tokens_out: uso.saida,
  });
  return json({ resposta });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "método" }, 405);
  const url = new URL(req.url);
  const tokenKiwify = url.searchParams.get("kiwify");
  if (tokenKiwify !== null) return webhookKiwify(req, tokenKiwify);

  const corpo = await req.json().catch(() => null);
  if (!corpo || typeof corpo !== "object") return json({ erro: "corpo" }, 400);
  if (corpo.acao === "entrar") return entrar(corpo);
  if (corpo.acao === "sair") {
    if (typeof corpo.token === "string") await db.from("cdb_sessoes").delete().eq("token_hash", await sha256(corpo.token));
    return json({ ok: true });
  }
  if (corpo.acao === "chat") return chat(corpo);
  if (corpo.acao === "cs") return responderCs(req, corpo);
  return json({ erro: "ação" }, 400);
});
