/* ============================================================================
 * ARVEX Call — content.js: o painel dentro do Meet.
 * Só começa quando a pessoa clica em Começar (o Meet também é usado para conversa
 * particular). Ao sair da call, envia sozinho. Lógica em nucleo-call.js; rede em fundo.js.
 * ========================================================================== */
(function () {
  "use strict";
  const P = window.ArvexCaptionParser, Core = window.ArvexTranscriptCore, N = window.ArvexNucleoCall;
  if (!P || !Core || !N || document.getElementById("arvex-call")) return;
  const codigo = () => (/^\/([a-z]{3,4}-[a-z]{4}-[a-z]{3,4})/.exec(location.pathname) || [])[1] || "";
  const z = n => String(n).padStart(2, "0");
  const dia = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  const vivo = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  const pedir = m => vivo() ? chrome.runtime.sendMessage(m).then(r => { if (!r?.ok) throw new Error(r?.erro || "O plugin não respondeu."); return r.d; }) : Promise.reject(new Error("O plugin foi atualizado. Recarregue esta página."));

  let eu = null, call = null, nuc = null, aba = "perguntas", aviso = "", idioma = "", nova = null;
  let candidatos = [], busca = "", escolhido = null, erroLeads = "";
  let chegouCanal = 0, telaCom = 0, saiuEm = 0, viuCall = false, dom = null, boot = Date.now().toString(36);
  const pessoasVistas = new Map();

  /* ---------- painel (isolado do Meet por Shadow DOM) ---------- */
  const casa = document.createElement("div"); casa.id = "arvex-call";
  const raiz = casa.attachShadow({ mode: "open" });
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = chrome.runtime.getURL("styles.css"); raiz.append(css);
  const el = (tag, at = {}, ...f) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(at)) { if (v === undefined || v === null || v === false) continue; if (k === "cl") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "value") e.value = v; else e.setAttribute(k, v === true ? "" : v); }
    e.append(...f.flat().filter(x => x !== null && x !== undefined && x !== false)); return e;
  };
  const painel = el("section", { cl: "p", "aria-label": "ARVEX Call" }), puxador = el("button", { cl: "pux", hidden: true, onclick: () => abrir(true) }, "ARVEX");
  raiz.append(painel, puxador);
  // digitar no painel não pode acionar os atalhos do Meet (c, m, ctrl+d…)
  for (const t of ["keydown", "keyup", "keypress"]) casa.addEventListener(t, e => e.stopPropagation());
  function abrir(v) { painel.hidden = !v; puxador.hidden = v; puxador.classList.toggle("grav", !!call && !call.fim); }

  const minutos = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return (s >= 3600 ? Math.floor(s / 3600) + ":" + z(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ":" + z(s % 60); };
  const topo = extra => el("header", {}, el("b", {}, "ARVEX"), el("span", { cl: "t3" }, "call"), el("span", { cl: "esp" }), extra, el("button", { cl: "ib", "aria-label": "Recolher", onclick: () => abrir(false) }, "–"));

  function desenhar() {
    const foco = raiz.activeElement?.id, fim = raiz.activeElement?.selectionStart;
    painel.replaceChildren(...(!eu && !(call && call.fim) && !call ? telaLogin() : !call ? telaInicio() : call.fim ? telaFim() : telaCall()));
    if (foco) { const f = raiz.getElementById(foco); if (f) { f.focus(); try { if (fim != null) f.setSelectionRange(fim, fim); } catch { /* campo sem seleção */ } } }
    if (call && !call.fim) pintar();
  }
  const telaLogin = () => [topo(), el("div", { cl: "c" }, el("h2", {}, "Entre para começar"), el("p", { cl: "t2" }, "É o mesmo login da Sede. Depois de entrar, volte para esta aba."), el("button", { cl: "bt br", onclick: () => pedir({ t: "abrirLogin" }).catch(falha) }, "Entrar"), msgErro())];
  const msgErro = () => aviso ? el("p", { cl: "erro", role: "alert" }, aviso) : null;
  const falha = e => { aviso = e.message; desenhar(); };

  function listaLeads() {
    return el("div", { id: "lista" },
      erroLeads ? el("p", { cl: "erro" }, erroLeads) : !candidatos.length ? el("p", { cl: "t3" }, busca ? "Nenhum lead com esse nome ou número." : "Nenhuma call marcada. Busque pelo nome.") :
      candidatos.map(l => el("button", { cl: "lead", "aria-pressed": String(escolhido?.id === l.id), onclick: () => { escolhido = escolhido?.id === l.id ? null : l; if (call) { call.lead = escolhido; salvar(); } desenhar(); } }, el("b", {}, l.nome), el("span", { cl: "t3" }, [l.etapa, l.fim && "final " + l.fim].filter(Boolean).join(" · ")))));
  }
  let tBusca = 0, vez = 0;
  const buscar = (agora = false) => { clearTimeout(tBusca); tBusca = setTimeout(async () => { const n = ++vez; try { const r = await pedir({ t: "leads", q: busca }); if (n !== vez) return; candidatos = r; erroLeads = ""; } catch (e) { if (n !== vez) return; erroLeads = e.message; } const a = raiz.getElementById("lista"); if (a) a.replaceWith(listaLeads()); }, agora ? 0 : 350); };
  const campoLead = () => [el("input", { id: "busca", cl: "in", placeholder: "Buscar nome ou telefone", "aria-label": "Buscar lead", value: busca, oninput: e => { busca = e.target.value; buscar(); } }), listaLeads()];
  const telaInicio = () => [topo(), el("div", { cl: "c rola" },
    nova && el("p", { cl: "nota" }, `Saiu a versão ${nova} do plugin. Baixe na Sede, em Calls.`),
    el("h2", {}, "Com quem é a call?"), campoLead()),
    el("footer", {}, el("p", { cl: "t2" }, "Avise o lead: “vou usar um assistente que transcreve a nossa conversa, tudo bem?”"), msgErro(),
      el("button", { cl: "bt br", disabled: !codigo(), onclick: comecar }, escolhido ? `Começar com ${escolhido.nome.split(" ")[0]}` : "Começar sem escolher lead"), !codigo() && el("p", { cl: "t3" }, "Entre em uma reunião para começar."))];

  const telaCall = () => [topo([el("span", { cl: "vivo", id: "tempo" }, "0:00")]),
    el("div", { cl: "quem" }, el("b", {}, call.lead?.nome || "Sem lead escolhido"), el("div", { cl: "barra", id: "barra", role: "img" }, el("i")), el("span", { cl: "t3", id: "parte" })),
    el("p", { cl: "dica", id: "dica", role: "status" }),
    el("nav", {}, [["perguntas", "Perguntas"], ["transcricao", "Transcrição"], ["notas", "Notas"]].map(([id, n]) => el("button", { "aria-pressed": String(aba === id), onclick: () => { aba = id; desenhar(); } }, n))),
    aba === "notas" ? el("textarea", { id: "notas", placeholder: "Anote aqui. Vai junto com a call.", oninput: e => { call.notas = e.target.value; salvar(); } , value: call.notas }) : el("div", { cl: "c rola", id: "corpo" }),
    el("footer", {}, msgErro(), el("button", { cl: "bt", onclick: () => encerrar() }, "Encerrar e enviar"))];

  function corpoPerguntas() {
    return N.PERGUNTAS.map(p => { const f = !!nuc.estado.marcadas[p.id]; return el("button", { cl: "perg" + (f ? " f" : ""), "aria-pressed": String(f), onclick: () => { nuc.marcar(p.id, !f); pintar(true); salvar(); } }, el("span", { cl: "cx", "aria-hidden": "true" }, f ? "✓" : ""), el("span", {}, el("b", {}, p.nome), !f && el("span", { cl: "t2" }, p.dica))); });
  }
  let assinatura = "";
  /** Atualiza só o que muda durante a call: reescrever tudo a cada fala atrapalharia quem está lendo ou digitando. */
  function pintar(forca) {
    if (!call || call.fim || !nuc) return;
    const q = id => raiz.getElementById(id), agora = Date.now(), m = nuc.medidas(agora);
    const t = q("tempo"); if (!t) return;
    t.textContent = minutos(agora - call.inicio);
    const pc = Math.round(m.minhaParte * 100);
    q("barra").firstChild.style.width = pc + "%"; q("barra").setAttribute("aria-label", `Você falou ${pc}%`);
    q("parte").textContent = m.total < 30 ? "Esperando a conversa começar" : `Você falou ${pc}% · o lead ${100 - pc}%`;
    const problema = problemaDeCaptura(agora), d = problema ? null : nuc.dica(agora), dk = q("dica"), tx = problema || d?.texto || "";
    if (dk.textContent !== tx) dk.textContent = tx; dk.className = "dica" + (tx ? " on" : "") + (problema ? " ruim" : "");
    puxador.classList.toggle("alerta", !!tx);
    const corpo = q("corpo"); if (!corpo) return;
    const sig = aba + (aba === "perguntas" ? JSON.stringify(nuc.estado.marcadas) : nuc.estado.frases.length + ":" + (nuc.estado.frases.at(-1)?.t.length || 0) + JSON.stringify(nuc.estado.nomes) + nuc.estado.eu);
    if (!forca && sig === assinatura && corpo.childElementCount) return; assinatura = sig;
    if (aba === "perguntas") { corpo.replaceChildren(...corpoPerguntas()); return; }
    const noFim = corpo.scrollTop + corpo.clientHeight >= corpo.scrollHeight - 60;
    const fs = nuc.falas().slice(-60);
    corpo.replaceChildren(...(fs.length ? fs.map(f => el("p", { cl: "fala" + (f.eu ? " eu" : "") }, el("b", {}, f.nome), f.t)) : [el("p", { cl: "t3" }, "O que for falado aparece aqui.")]));
    if (noFim) corpo.scrollTop = corpo.scrollHeight;
  }
  function problemaDeCaptura(agora) {
    if (idioma && !/^pt/i.test(idioma)) return "A legenda do Meet está em outro idioma. Em Configurações → Legendas, troque o idioma da reunião para Português (Brasil).";
    if (!nuc.estado.frases.length && agora - call.ligouEm > 45000) return "Ainda não chegou nenhuma fala. Ligue a legenda do Meet (botão CC ou tecla C).";
    return "";
  }

  function telaFim() {
    const e = call.envio || {}, curta = !e.estado;
    const linha = { enviando: "Enviando para a Sede…", analisando: "Enviada. A análise fica pronta em cerca de 1 minuto.", pronta: "Análise pronta.", falhou: "Não enviou ainda: " + String(e.erro || "").replace(/\.?$/, ".") + " A call está guardada aqui e eu tento de novo sozinho.", semAnalise: e.erro, sumiu: e.erro }[e.estado] || "Call curta demais para analisar. Não foi enviada.";
    const res = (v, n) => el("button", { cl: "bt", "aria-pressed": String(call.resultado === v), onclick: async () => { const antes = call.resultado; call.resultado = v; desenhar(); try { await pedir({ t: "resultado", id: call.id, resultado: v }); aviso = ""; } catch (x) { call.resultado = antes; aviso = "Não gravou: " + x.message; } desenhar(); } }, n);
    return [topo(), el("div", { cl: "c rola" }, el("h2", {}, call.lead?.nome || "Call encerrada"), el("p", { cl: "t2", role: "status" }, linha),
      e.estado === "pronta" && el("div", { cl: "res" }, el("span", { cl: "nota-g" }, String(e.nota ?? "–").replace(".", ",")), el("span", { cl: "t3" }, "nota geral")),
      e.missao && el("div", { cl: "missao" }, el("b", {}, "Na próxima call"), el("p", {}, e.missao)),
      !curta && el("div", {}, el("h3", {}, "Como terminou?"), el("div", { cl: "tres" }, res("ganhou", "Fechou"), res("aberto", "Vai pensar"), res("perdeu", "Não fechou"))), msgErro()),
      el("footer", {}, curta && call.texto && el("button", { cl: "bt", onclick: () => enviarAgora() }, "Enviar mesmo assim"), !eu && el("button", { cl: "bt br", onclick: () => pedir({ t: "abrirLogin" }).catch(falha) }, "Entrar"),
        e.estado === "falhou" && eu && el("button", { cl: "bt", onclick: () => enviarAgora() }, "Tentar agora"),
        e.meeting && el("button", { cl: "bt br", onclick: () => pedir({ t: "abrirSede", meeting: e.meeting }).catch(falha) }, "Abrir na Sede"),
        el("button", { cl: "bt", onclick: () => { call = null; nuc = null; escolhido = null; aviso = ""; viuCall = false; desenhar(); buscar(true); } }, "Nova call"))];
  }

  /* ---------- a call ---------- */
  let tSalvar = 0;
  function gravarJa() {
    clearTimeout(tSalvar); tSalvar = 0; if (!call || !nuc || !vivo()) return Promise.resolve();
    call.texto = nuc.texto() && cabecalho() + nuc.texto(); call.palavras = nuc.medidas(Date.now()).total; call.estado = nuc.estado; call.mexida = Date.now();
    const { envio, ...resto } = call;   // o envio é do fundo: aqui não se mexe nele
    return chrome.storage.local.get("call_" + call.id).then(r => chrome.storage.local.set({ ["call_" + resto.id]: { ...resto, envio: r["call_" + resto.id]?.envio || {} } })).catch(() => {});
  }
  const salvar = () => { tSalvar ||= setTimeout(gravarJa, 1500); };
  const cabecalho = () => `(Quem vende nesta call: ${nuc.estado.meuNome || "o closer"}.${call.lead ? ` Lead: ${call.lead.nome}.` : ""} Transcrito da legenda automática do Meet${nuc.estado.fonte === "tela" ? ", lida da tela" : ""}.)\n`;

  async function comecar() {
    const a = new Date(); aviso = "";
    call = { id: `${codigo()}_${dia(a)}_${z(a.getHours())}${z(a.getMinutes())}${z(a.getSeconds())}`, codigo: codigo(), dia: dia(a), inicio: +a, ligouEm: +a, fim: 0, lead: escolhido && { id: escolhido.id, nome: escolhido.nome }, notas: "", resultado: "aberto" };
    nuc = N.criar({ meuNome: eu?.nome || "" });
    iniciarEscuta(); await gravarJa(); pedir({ t: "comecou", id: call.id }).catch(() => {}); desenhar();
  }
  function iniciarEscuta() {
    chegouCanal = 0; telaCom = 0; saiuEm = 0; idioma = ""; dom = Core.createStore(); call.ligouEm = Date.now();
    for (const p of pessoasVistas.values()) nuc.pessoa(p);
    window.postMessage({ arvexCallPede: 1 }, location.origin); ligarLegenda(0);
  }
  async function encerrar() {
    if (!call || call.fim) return;
    call.fim = Date.now(); await gravarJa(); abrir(true); desenhar();
    if (call.palavras >= 60) enviarAgora(); 
  }
  function enviarAgora() { call.envio = { ...call.envio, estado: "enviando" }; aviso = ""; desenhar(); pedir({ t: "enviar", id: call.id }).catch(e => { call.envio = { estado: "falhou", erro: e.message }; desenhar(); }); }

  /* ---------- legenda do Meet ---------- */
  const icone = re => [...document.querySelectorAll("i, span.google-symbols, .google-symbols")].find(x => re.test((x.textContent || "").trim()));
  const botaoCC = () => [...document.querySelectorAll("button[aria-label], [role=button][aria-label]")].find(b => /(ativar|desativar|ligar|desligar) (as )?legendas|turn (on|off) captions/i.test(b.getAttribute("aria-label") || "")) || icone(/^(closed_caption(_off|_disabled)?|translate_cc)$/)?.closest("button");
  let tLegenda = 0;
  const regiaoLegenda = () => [...document.querySelectorAll('[role="region"][aria-label]')].some(r => /^(legendas|captions)/i.test(r.getAttribute("aria-label")) && r.offsetParent !== null);
  const legendaLigada = b => { if (regiaoLegenda() && b.getAttribute("aria-pressed") !== "false") return true; const p = b.getAttribute("aria-pressed"); if (p) return p === "true"; return /desativar|desligar|turn off/i.test(b.getAttribute("aria-label") || ""); };
  // quem clica em Começar antes de entrar na reunião ainda não tem o botão: espera ele aparecer, sem gastar tentativa
  function ligarLegenda(n) {
    if (!call || call.fim || n > 10) return; const b = botaoCC();
    if (b && legendaLigada(b)) return; if (b) b.click();
    clearTimeout(tLegenda); tLegenda = setTimeout(() => ligarLegenda(n + (b ? 1 : 0)), b ? 2500 : 3000);
  }
  const naCall = () => !!(icone(/^call_end$/) || document.querySelector('[aria-label*="Sair da chamada"], [aria-label*="Leave call"]'));

  window.addEventListener("message", e => {
    const m = e.data; if (e.source !== window || !m?.arvexCall) return;
    if (m.t === "pessoas") { for (const p of m.pessoas || []) { pessoasVistas.set(p.quem, p); nuc?.pessoa(p); } return; }
    if (m.t !== "legenda" || !call || call.fim) return;
    chegouCanal = Date.now(); if (m.idioma) idioma = m.idioma;
    if (nuc.legenda(m, chegouCanal)) salvar();
  });
  /** A cada instante: plano B pela tela, nomes que faltam, fim da call e o desenho. */
  function passo() {
    if (!vivo()) { if (call && !call.fim && !aviso) falha(new Error("O plugin foi atualizado. Recarregue esta página para continuar.")); return; }
    if (!call || call.fim || !nuc) return;
    const agora = Date.now();
    let linhas = []; try { linhas = P.parseRows(P.findRegion() || document.createElement("div")); } catch { /* o Meet mudou a tela */ }
    if (chegouCanal) { if (linhas.length) nuc.nomePelaTela(linhas); }
    else if (linhas.length) {
      telaCom ||= agora;
      for (const l of linhas) dom.upsert(l, {});
      if (agora - telaCom > 6000) {   // dá tempo do canal aparecer; se não vier, vale a tela
        nuc.estado.fonte = "tela"; let mudou = false;
        dom.transcript.forEach((t, i) => { const quem = "nome:" + (t.speaker || "?"); nuc.pessoa({ quem, nome: t.speaker, eu: P.SELF_NAMES.test(t.speaker || "") }); if (nuc.frase({ k: `tela${boot}:${i}`, quem, texto: t.text }, t.at)) mudou = true; });
        if (mudou) salvar();
      }
    }
    if (naCall()) { viuCall = true; saiuEm = 0; } else if (viuCall) { saiuEm ||= agora; if (agora - saiuEm > 4000) { encerrar(); return; } }
    pintar();
  }
  addEventListener("pagehide", () => { if (call && !call.fim) gravarJa(); });

  if (vivo()) chrome.storage.onChanged.addListener((m, area) => {
    if (area !== "local") return;
    if (m.sessao) { const antes = !!eu; eu = m.sessao.newValue ? { nome: m.sessao.newValue.nome || m.sessao.newValue.email } : null; if (nuc && eu) nuc.estado.meuNome = eu.nome; if (antes !== !!eu && !(call && !call.fim)) { desenhar(); if (eu && !call) buscar(true); } }
    const k = call && "call_" + call.id; if (k && m[k]?.newValue && call.fim) { const n = m[k].newValue.envio || {}; if (JSON.stringify(n) !== JSON.stringify(call.envio)) { call.envio = n; desenhar(); } }
  });
  (async () => {
    document.documentElement.append(casa);
    const tudo = await chrome.storage.local.get(null); nova = tudo.nova || null;
    eu = await pedir({ t: "eu" }).catch(() => (tudo.sessao ? { nome: tudo.sessao.nome } : null));
    // recarregou a página no meio da call: continua a mesma
    const aberta = Object.entries(tudo).filter(([k, c]) => k.startsWith("call_") && !c.fim && c.codigo && c.codigo === codigo() && Date.now() - c.mexida < 900000).map(([, c]) => c).sort((a, b) => b.mexida - a.mexida)[0];
    if (aberta) { call = aberta; nuc = N.criar(aberta.estado); iniciarEscuta(); pedir({ t: "comecou", id: call.id }).catch(() => {}); }
    abrir(!!codigo()); desenhar(); if (eu && !call) buscar(true);
    let cod = codigo(); setInterval(() => { if (codigo() !== cod) { cod = codigo(); if (!call) { abrir(!!cod); desenhar(); } } passo(); }, 700);
  })();
})();
