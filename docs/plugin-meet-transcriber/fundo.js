/* ============================================================================
 * ARVEX Call — fundo.js (service worker): login, leads, envio e análise.
 * Entra com o MESMO login da Sede; o banco decide o que cada pessoa vê e grava.
 * A call fica guardada no navegador até o envio dar certo: fechar a aba, cair a
 * internet ou o Chrome dormir não perde nada (alarme tenta de novo).
 * ========================================================================== */
importScripts("config.js");
const ler = k => chrome.storage.local.get(k).then(r => r[k]);
const gravar = o => chrome.storage.local.set(o);
const ETAPAS = { novo: "Novo", contato: "Conversando", call: "Agendado", quente: "Call feita", fup1: "Follow-up 1", fup2: "Follow-up 2", fup3: "Follow-up 3", fechado: "Fechado", volta_depois: "Abordar no futuro", perdido: "Perdido" };

/* ---------- login ---------- */
async function token(corpo, tipo) {
  const r = await fetch(`${CFG.SUPA}/auth/v1/token?grant_type=${tipo}`, { method: "POST", headers: { apikey: CFG.CHAVE, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(/invalid/i.test(d.error_code || d.msg || d.error_description || "") ? "E-mail ou senha não conferem." : "Não deu para entrar agora."); e.recusado = r.status === 400 || r.status === 401 || r.status === 403; throw e; }
  return { a: d.access_token, r: d.refresh_token, ate: Date.now() + (d.expires_in - 60) * 1000, id: d.user.id, email: d.user.email };
}
let renovando = null;
async function sessao() {
  const s = await ler("sessao"); if (!s) return null;
  if (s.ate > Date.now()) return s;
  return renovando ??= token({ refresh_token: s.r }, "refresh_token")
    .then(async n => { const x = { ...s, ...n }; await gravar({ sessao: x }); return x; })
    .catch(async e => { if (e.recusado) { await chrome.storage.local.remove("sessao"); return null; } throw e; })   // sem internet não é motivo para deslogar
    .finally(() => { renovando = null; });
}
async function api(caminho, o = {}) {
  const s = await sessao(); if (!s) throw new Error("Entre de novo com o login da Sede.");
  const r = await fetch(CFG.SUPA + caminho, { ...o, headers: { apikey: CFG.CHAVE, Authorization: "Bearer " + s.a, "Content-Type": "application/json", ...o.headers } });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Error((d && (d.message || d.error)) || "erro " + r.status);
  return d;
}
async function entrar(email, senha) {
  const s = await token({ email, password: senha }, "password");
  await gravar({ sessao: s });
  const p = await api(`/rest/v1/profiles?id=eq.${s.id}&select=display_name`).catch(() => null);
  s.nome = p?.[0]?.display_name || email.split("@")[0];
  await gravar({ sessao: s });
  return publico(s);
}
const publico = s => (s ? { nome: s.nome, email: s.email } : null);

/* ---------- leads: os com call marcada primeiro; a busca vai em todos ---------- */
async function leads(q) {
  const t = String(q || "").replace(/[^\p{L}\p{N} ]/gu, " ").trim().slice(0, 60), n = t.replace(/\D/g, "");
  const filtro = !t ? "&status=eq.call&arquivado_em=is.null" : `&or=(${encodeURIComponent(`nome.ilike.*${t}*` + (n.length >= 4 ? `,tel.ilike.*${n}*` : ""))})`;
  const ls = await api(`/rest/v1/leads?select=id,nome,tel,status,data_call,arquivado_em${filtro}&order=data_call.desc.nullslast,created_at.desc&limit=8`);
  return ls.map(l => ({ id: l.id, nome: l.nome, fim: String(l.tel || "").replace(/\D/g, "").slice(-4), etapa: l.arquivado_em ? "Arquivado" : ETAPAS[l.status] || l.status }));
}

/* ---------- envio ---------- */
const chave = id => "call_" + id;
const mudar = async (id, m) => { const k = chave(id), c = await ler(k); if (!c) return null; const n = { ...c, envio: { ...c.envio, ...m } }; await gravar({ [k]: n }); return n; };
const enviando = new Map();
function enviar(id) { if (!enviando.has(id)) enviando.set(id, _enviar(id).finally(() => enviando.delete(id))); return enviando.get(id); }
async function _enviar(id) {
  const c = await ler(chave(id)); if (!c?.texto) return;
  await mudar(id, { estado: "enviando", erro: null });
  try {
    const s = await sessao(); if (!s) throw new Error("Entre com o login da Sede para enviar.");
    const linha = {
      client_key: "call:" + id, transcript: c.texto.slice(0, 180000), closer_id: s.id, closer_nome: s.nome, lead_id: c.lead?.id ?? null, cliente_nome: c.lead?.nome ?? null,
      data_reuniao: c.dia, notas: c.notas || null, status: "pending", resultado: c.resultado || "aberto",
    };
    const r = await api("/rest/v1/meetings?on_conflict=client_key&select=id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify(linha) });
    if (!r?.[0]?.id) throw new Error("A Sede não confirmou o recebimento.");
    await mudar(id, { estado: "analisando", meeting: r[0].id, em: Date.now(), pedidos: 1 });
    pedirAnalise(r[0].id);
  } catch (e) { await mudar(id, { estado: "falhou", erro: e.message }); }
  chrome.alarms.create("conferir", { delayInMinutes: 1, periodInMinutes: 1 });
}
// não espera a resposta: leva perto de 1 minuto, e quem confere é o alarme
const pedirAnalise = meeting => api("/functions/v1/analyze-meeting", { method: "POST", body: JSON.stringify({ meeting_id: meeting }) }).then(() => conferir()).catch(() => {});

let conferindo = null;
const conferir = () => conferindo ??= _conferir().finally(() => { conferindo = null; });
async function _conferir() {
  const todas = await chrome.storage.local.get(null); let pendente = false;
  for (const [k, c] of Object.entries(todas)) {
    if (!k.startsWith("call_")) continue;
    if (c.envio?.estado === "pronta" ? Date.now() - c.mexida > 14 * 864e5 : Date.now() - c.mexida > 60 * 864e5) { await chrome.storage.local.remove(k); continue; }
    const e = c.envio || {};
    if (!c.fim) {   // a aba foi para outro site ou o computador desligou: 20 min sem fala = terminou
      if (Date.now() - c.mexida < 20 * 60000) { pendente = true; continue; }
      await gravar({ [k]: { ...c, fim: c.mexida } }); if ((c.palavras || 0) >= 60) { pendente = true; await enviar(c.id); } continue;
    }
    if (e.estado === "falhou" || (e.estado === "enviando" && !enviando.has(c.id))) { pendente = true; if (await sessao().catch(() => null)) await enviar(c.id); continue; }
    if (e.estado !== "analisando") continue;
    const m = (await api(`/rest/v1/meetings?id=eq.${e.meeting}&select=status,nota_geral,insights`).catch(() => undefined));
    if (m === undefined) { pendente = true; continue; }
    if (!m[0]) { await mudar(c.id, { estado: "sumiu", erro: "Esta call não está mais na Sede." }); continue; }
    if (m[0].status === "done") { await mudar(c.id, { estado: "pronta", nota: m[0].nota_geral, missao: m[0].insights?.missao || "" }); continue; }
    pendente = true;
    // parou no meio ou deu erro: pede de novo, no máximo 3 vezes
    if (Date.now() - e.em > 180000 * e.pedidos) {
      if (e.pedidos >= 3) { await mudar(c.id, { estado: "semAnalise", erro: "A call está salva na Sede, mas a análise não saiu." }); continue; }
      await mudar(c.id, { pedidos: e.pedidos + 1 }); pedirAnalise(e.meeting);
    }
  }
  if (!pendente) chrome.alarms.clear("conferir");
}

/* ---------- a aba fechou no meio: a call vai mesmo assim ---------- */
async function abaFechou(tabId) {
  const abertas = (await ler("abertas")) || {}; const id = abertas[tabId]; if (!id) return;
  delete abertas[tabId]; await gravar({ abertas });
  const c = await ler(chave(id)); if (!c || c.fim || !c.texto) return;
  await gravar({ [chave(id)]: { ...c, fim: Date.now() } });
  if ((c.palavras || 0) >= 60) await enviar(id);
}
chrome.tabs.onRemoved.addListener(t => { abaFechou(t); });
chrome.alarms.onAlarm.addListener(a => { if (a.name === "conferir") conferir(); if (a.name === "versao") versao(); });
async function versao() {
  const d = await fetch(CFG.SEDE + "/plugin/versao.json", { cache: "no-store" }).then(r => r.json()).catch(() => null);
  if (d?.versao) await gravar({ nova: maior(d.versao, chrome.runtime.getManifest().version) ? d.versao : null });
}
const maior = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const acordar = () => { chrome.alarms.create("versao", { delayInMinutes: 1, periodInMinutes: 720 }); chrome.alarms.create("conferir", { delayInMinutes: 1, periodInMinutes: 1 }); };
chrome.runtime.onInstalled.addListener(acordar); chrome.runtime.onStartup.addListener(acordar);

/* ---------- conversa com o painel ---------- */
const ACOES = {
  eu: async () => publico(await sessao()),
  entrar: m => entrar(m.email, m.senha),
  sair: async () => { await chrome.storage.local.remove("sessao"); return null; },
  leads: m => leads(m.q),
  abrirLogin: async () => { await chrome.tabs.create({ url: chrome.runtime.getURL("entrar.html") }); },
  abrirSede: async m => { await chrome.tabs.create({ url: `${CFG.SEDE}/#/conta/cindy/sala/comercial/calls${m.meeting ? "/" + m.meeting : ""}` }); },
  comecou: async (m, s) => { const a = (await ler("abertas")) || {}; a[s.tab.id] = m.id; await gravar({ abertas: a }); chrome.alarms.create("conferir", { delayInMinutes: 1, periodInMinutes: 1 }); },
  enviar: async (m, s) => { const a = (await ler("abertas")) || {}; if (s.tab) { delete a[s.tab.id]; await gravar({ abertas: a }); } await enviar(m.id); },
  resultado: async m => {
    const c = await ler(chave(m.id)); if (!c) return;
    await gravar({ [chave(m.id)]: { ...c, resultado: m.resultado } });
    if (c.envio?.meeting) await api(`/rest/v1/meetings?id=eq.${c.envio.meeting}`, { method: "PATCH", body: JSON.stringify({ resultado: m.resultado, desfecho_em: m.resultado === "aberto" ? null : c.dia }), headers: { Prefer: "return=representation" } });
  },
};
chrome.runtime.onMessage.addListener((m, s, responder) => {
  const f = ACOES[m?.t]; if (!f || s.id !== chrome.runtime.id) return;
  Promise.resolve().then(() => f(m, s)).then(d => responder({ ok: true, d }), e => responder({ ok: false, erro: e.message }));
  return true;
});
