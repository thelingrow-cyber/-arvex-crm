/* A extensão DE VERDADE num Chromium, num Meet de mentira que manda legendas por WebRTC no formato real,
 * e um servidor local no lugar do Supabase. Uso: node tests/e2e.cjs [pasta para as imagens]
 * Precisa do Chromium do Playwright: (cd apps/sede && npx playwright install chromium) */
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http"), assert = require("node:assert/strict");
const AQUI = path.join(__dirname, ".."), { chromium } = require(path.join(AQUI, "../../apps/sede/node_modules/@playwright/test"));
const FOTOS = process.argv[2]; const foto = async (p, n) => { if (FOTOS) await p.screenshot({ path: path.join(FOTOS, n + ".png") }); };
const MEET = (modo) => `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#202124;color:#fff;font:16px sans-serif"><h1 style="padding:40px">Meet de teste</h1>
<button id="cc" aria-label="Ativar legendas (c)" aria-pressed="false">cc</button><button id="sair"><i class="google-symbols">call_end</i></button>
<div id="leg" role="region" aria-label="Legendas" tabindex="0"></div><script>${fs.readFileSync(path.join(__dirname, "proto.js"), "utf8")}</script><script>
window.atalhos=0;document.addEventListener("keydown",()=>atalhos++);
cc.onclick=()=>{cc.setAttribute("aria-pressed","true")};sair.onclick=()=>sair.remove();
window.telaNova=(id,quem,t)=>{let d=document.getElementById("n"+id);if(!d){d=document.createElement("div");d.id="n"+id;d.className="nMcdL";d.innerHTML='<div><img src="data:,"><div><span></span></div></div><div></div>';leg.append(d)}d.querySelector("span").textContent=quem;d.lastElementChild.textContent=t};
window.tela=(id,quem,t)=>{let d=document.getElementById("l"+id);if(!d){d=document.createElement("div");d.id="l"+id;d.className="a4cQT";d.innerHTML='<div class="NmXUuc"></div><div jsname="dsyhDe"></div>';leg.append(d)}d.children[0].textContent=quem;d.children[1].textContent=t};
const MODO=${JSON.stringify(modo)};
window.pronto=(async()=>{ if(MODO==="tela")return;
 const a=new RTCPeerConnection(),b=new RTCPeerConnection();a.onicecandidate=e=>b.addIceCandidate(e.candidate);b.onicecandidate=e=>a.addIceCandidate(e.candidate);
 const cs=[a.createDataChannel("captions"),a.createDataChannel("captions_v2")],sv={};b.ondatachannel=e=>{sv[e.channel.label]=e.channel};
 const col=b.createDataChannel("collections");
 await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription);await b.setLocalDescription(await b.createAnswer());await a.setRemoteDescription(b.localDescription);
 const ab=c=>c.readyState==="open"||new Promise(r=>c.addEventListener("open",r,{once:true}));await Promise.all([...cs,col].map(ab));while(!sv.captions_v2||!sv.captions)await new Promise(r=>setTimeout(r,20));
 window.diz=(q,id,v,t,lang)=>{sv.captions.send(Proto.v1(q,id,v,t));sv.captions_v2.send(Proto.v2(q,id+500,v,t,lang))};
 window.entra=async(q,n,eu)=>{const s=new Blob([Proto.canal([Proto.pessoa(q,n,eu)])]).stream().pipeThrough(new CompressionStream("deflate"));col.send(await new Response(s).arrayBuffer())};
})();</script></body></html>`;

(async () => {
  /* ---------- Supabase de mentira ---------- */
  const est = { reunioes: new Map(), analises: 0, falhar: 0, pedidosLeads: [], patches: [] };
  const srv = http.createServer((q, r) => {
    let c = ""; q.on("data", d => (c += d)); q.on("end", () => {
      const u = new URL(q.url, "http://x"), j = (x, s = 200) => { r.writeHead(s, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }); r.end(JSON.stringify(x)); };
      if (q.method === "OPTIONS") return j({});
      const b = c ? JSON.parse(c) : null;
      if (u.pathname === "/auth/v1/token") return b.password === "certa" || b.refresh_token === "R" ? j({ access_token: "A", refresh_token: "R", expires_in: 3600, user: { id: "u1", email: "thalita@exemplo.com" } }) : j({ error_code: "invalid_credentials", msg: "Invalid login credentials" }, 400);
      if (u.pathname.startsWith("/rest/") && q.headers.authorization !== "Bearer A") return j({ message: "sem login" }, 401);
      if (u.pathname === "/rest/v1/profiles") return j([{ display_name: "Thalita" }]);
      if (u.pathname === "/rest/v1/leads") { est.pedidosLeads.push(u.search); return j(u.searchParams.get("or") ? [{ id: "L2", nome: "João da Ótica Boa Vista", tel: "5511999990002", status: "quente" }] : [{ id: "L1", nome: "Carla Mendes", tel: "5511999990001", status: "call" }]); }
      if (u.pathname === "/rest/v1/meetings") {
        if (q.method === "POST") { if (est.falhar-- > 0) return j({ message: "fora do ar" }, 503); est.reunioes.set(b.client_key, { ...b, id: "M" + (est.reunioes.size + 1) }); return j([{ id: est.reunioes.get(b.client_key).id }]); }
        const m = [...est.reunioes.values()].find(x => "eq." + x.id === u.searchParams.get("id"));
        if (q.method === "PATCH") { Object.assign(m, b); est.patches.push(b); return j([m]); }
        return j(m ? [{ status: m.status, nota_geral: m.nota_geral, insights: m.insights }] : []);
      }
      if (u.pathname === "/functions/v1/analyze-meeting") { est.analises++; const m = [...est.reunioes.values()].find(x => x.id === b.meeting_id); setTimeout(() => { Object.assign(m, { status: "done", nota_geral: 6.4, insights: { missao: "Pergunte o custo de não mudar antes de abrir a tela." } }); j({ ok: true }); }, 400); return; }
      j({ message: "?" }, 404);
    });
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;

  /* ---------- a extensão, só com o endereço trocado ---------- */
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "arvex-call-"));
  for (const f of fs.readdirSync(AQUI)) if (/\.(js|css|html|png|json)$/.test(f)) fs.copyFileSync(path.join(AQUI, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, "config.js"), `const CFG={SUPA:"${base}",CHAVE:"k",SEDE:"${base}/sede"};`);
  const man = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")); man.host_permissions.push(base.replace(/:\d+$/, "") + "/*"); fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(man));
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "arvex-perfil-"));
  const cx = await chromium.launchPersistentContext(perfil, { channel: "chromium", headless: true, viewport: { width: 1280, height: 760 }, args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`] });
  let modo = "canal"; await cx.route("https://meet.google.com/**", r => r.fulfill({ contentType: "text/html", body: MEET(modo) }));
  const erros = []; const nova = async cod => { const p = await cx.newPage(); p.on("pageerror", e => erros.push(e.message)); await p.goto("https://meet.google.com/" + cod); await p.evaluate(() => window.pronto); return p; };
  const diz = (p, ...a) => p.evaluate(x => window.diz(...x), a);
  const passo = async (n, f) => { try { await f(); console.log("ok   " + n); } catch (e) { console.log("FALHA " + n + "\n" + e.message.slice(0, 900)); process.exitCode = 1; } };
  const { expect } = require(path.join(AQUI, "../../apps/sede/node_modules/@playwright/test"));

  const p = await nova("abc-defg-hij"); const painel = p.locator("#arvex-call section"); const bt = n => painel.getByRole("button", { name: n, exact: true });
  await passo("sem login: pede para entrar; senha errada avisa; certa libera o painel sem recarregar", async () => {
    await expect(painel).toContainText("Entre para começar"); await foto(p, "1-login");
    const [t] = await Promise.all([cx.waitForEvent("page"), bt("Entrar").click()]);
    await t.getByLabel("E-mail").fill("thalita@exemplo.com"); await t.getByLabel("Senha").fill("errada"); await t.getByRole("button", { name: "Entrar" }).click(); await expect(t.locator("#erro")).toContainText("não conferem");
    await t.getByLabel("Senha").fill("certa"); await t.getByRole("button", { name: "Entrar" }).click(); await expect(t.locator("#dentro")).toContainText("Thalita"); await foto(t, "2-entrou"); await t.close();
    await expect(painel).toContainText("Com quem é a call?"); await expect(painel).toContainText("Carla Mendes");
  });
  await passo("busca o lead sem acionar atalho do Meet e começa", async () => {
    await painel.getByLabel("Buscar lead").click(); await p.keyboard.type("João (Ótica), c"); await expect(painel).toContainText("João da Ótica Boa Vista");
    assert.equal(await p.evaluate(() => atalhos), 0); assert.ok(!decodeURIComponent(est.pedidosLeads.at(-1)).includes("(Ótica)"), est.pedidosLeads.at(-1));
    await painel.getByRole("button", { name: /João da Ótica/ }).click(); await foto(p, "3-lead"); await bt("Começar com João").click();
    await expect(painel).toContainText("Esperando a conversa"); await expect(p.locator("#cc")).toHaveAttribute("aria-pressed", "true");
  });
  await passo("captura pelo canal: nomes certos, sem duplicar com o canal antigo, frase que cresce", async () => {
    await p.evaluate(async () => { await entra("d/1", "Thalita Souza", true); await entra("d/2", "João Pereira"); });
    await diz(p, "d/1", 1, 1, "Oi João, tudo"); await diz(p, "d/1", 1, 2, "Oi João, tudo bem? Qual o ticket médio de vocês?"); await diz(p, "d/2", 1, 1, "Tudo ótimo, o nosso ticket fica perto de quinhentos reais por cliente na loja");
    await bt("Transcrição").click(); await expect(painel.locator(".fala")).toHaveCount(2); await expect(painel.locator(".fala").first()).toHaveText("ThalitaOi João, tudo bem? Qual o ticket médio de vocês?"); await expect(painel.locator(".fala").nth(1)).toContainText("João Pereira"); await foto(p, "4-transcricao");
    await bt("Perguntas").click(); await expect(painel.locator(".perg.f")).toHaveText(/Ticket médio/);
  });
  await passo("dica: falou de preço cedo demais; legenda em inglês avisa", async () => {
    await diz(p, "d/1", 2, 1, "Então, o investimento é de quatro mil reais"); await expect(painel.locator(".dica.on")).toContainText("Antes do preço, falta perguntar"); await foto(p, "5-dica");
    await diz(p, "d/1", 3, 1, "So the investment", "en-US"); await expect(painel.locator(".dica.ruim")).toContainText("Português (Brasil)"); await diz(p, "d/1", 3, 2, "Então esse é o investimento do programa", "pt-BR"); await expect(painel.locator(".dica.ruim")).toHaveCount(0);
  });
  await passo("recarregar a página no meio continua a mesma call", async () => {
    await bt("Notas").click(); await painel.locator("textarea").fill("Tem sócia, a Ana"); await p.waitForTimeout(1900); await p.reload(); await p.evaluate(() => window.pronto); await p.evaluate(async () => { await entra("d/1", "Thalita Souza", true); await entra("d/2", "João Pereira"); });
    await expect(painel).toContainText("João da Ótica Boa Vista"); for (let i = 0; i < 6; i++) await diz(p, "d/2", 20 + i, 1, "Eu tenho uma sócia e a gente vende bem mas sobra pouco no fim do mês " + i);
    await bt("Transcrição").click(); await expect(painel.locator(".fala").first()).toContainText("Oi João, tudo bem?"); await expect(painel.locator(".fala").last()).toContainText("no fim do mês 5");
  });
  await passo("saiu da call: envia sozinho; caiu a rede, tenta de novo; mostra nota e missão", async () => {
    est.falhar = 1; await p.waitForTimeout(1500); await p.locator("#sair").click(); await expect(painel).toContainText("Não enviou ainda", { timeout: 15000 }); await foto(p, "6-falhou"); await bt("Tentar agora").click();
    await expect(painel).toContainText("Análise pronta", { timeout: 15000 }); await expect(painel).toContainText("6,4"); await expect(painel).toContainText("Pergunte o custo"); 
    const m = [...est.reunioes.values()][0]; assert.equal(est.reunioes.size, 1); assert.equal(m.lead_id, "L2"); assert.equal(m.closer_id, "u1"); assert.equal(m.notas, "Tem sócia, a Ana");
    assert.match(m.transcript, /^\(Quem vende nesta call: Thalita\. Lead: João da Ótica Boa Vista\./); assert.match(m.transcript, /\[00:00:0\d\] João Pereira: Tudo ótimo/); assert.equal(m.transcript.match(/ticket médio/g).length, 1);
    await bt("Fechou").click(); await expect(bt("Fechou")).toHaveAttribute("aria-pressed", "true"); await expect.poll(() => est.patches.at(-1)?.resultado).toBe("ganhou"); await foto(p, "7-fim");
  });
  await passo("plano B: sem canal, lê a legenda da tela", async () => {
    modo = "tela"; const q = await nova("xyz-abcd-efg"), s = q.locator("#arvex-call section"); await s.getByRole("button", { name: "Começar sem escolher lead" }).click();
    await q.evaluate(() => { tela(1, "Você", "Bom dia Carla, tudo bem por aí?"); tela(2, "Carla", "Tudo bem sim, estou aqui na loja"); }); await s.getByRole("button", { name: "Transcrição" }).click();
    await expect(s.locator(".fala")).toHaveCount(2, { timeout: 12000 }); await expect(s.locator(".fala.eu")).toContainText("ThalitaBom dia Carla"); await expect(s.locator(".fala").nth(1)).toContainText("CarlaTudo bem sim");
    modo = "canal"; await q.close();
  });
  await passo("call real de 14/12: começou antes de entrar, legenda liga depois; nome em linha própria não gruda na fala", async () => {
    modo = "tela"; const q = await nova("rea-lcal-lxx"), s = q.locator("#arvex-call section"); await q.evaluate(() => { window.guardado = cc; cc.remove(); });
    await s.getByRole("button", { name: "Começar sem escolher lead" }).click(); await q.waitForTimeout(4000); await q.evaluate(() => document.body.append(guardado)); await expect(q.locator("#cc")).toHaveAttribute("aria-pressed", "true", { timeout: 8000 });
    await q.evaluate(() => { telaNova(1, "Você", ""); telaNova(1, "Você", "testando o som"); telaNova(2, "Lucia", ""); }); await q.waitForTimeout(8000); await q.evaluate(() => telaNova(2, "Lucia", "estou te ouvindo")); await s.getByRole("button", { name: "Transcrição" }).click();
    await expect(s.locator(".fala")).toHaveCount(2, { timeout: 12000 }); await expect(s.locator(".fala.eu")).toHaveText("Thalitatestando o som"); await expect(s.locator(".fala").nth(1)).toHaveText("Luciaestou te ouvindo"); modo = "canal"; await q.close();
  });
  await passo("fechar a aba no meio não perde a call; call curta não é enviada", async () => {
    const antes = est.reunioes.size, q = await nova("qwe-rtyu-iop"), s = q.locator("#arvex-call section"); await s.getByRole("button", { name: /Carla Mendes/ }).click(); await s.getByRole("button", { name: "Começar com Carla" }).click();
    await q.evaluate(() => entra("d/9", "Carla")); for (let i = 0; i < 8; i++) await diz(q, "d/9", i + 1, 1, "A gente quer vender mais mas não sabe por onde começar agora " + i); await q.waitForTimeout(2200); await q.close();
    await expect.poll(() => est.reunioes.size, { timeout: 8000 }).toBe(antes + 1);
    const c = await nova("cur-tacu-rta"), x = c.locator("#arvex-call section"); await x.getByRole("button", { name: "Começar sem escolher lead" }).click(); await diz(c, "d/9", 1, 1, "Alô, me ouve?"); await c.waitForTimeout(800); await x.getByRole("button", { name: "Encerrar e enviar" }).click(); await expect(x).toContainText("curta demais"); await c.waitForTimeout(500); assert.equal(est.reunioes.size, antes + 1); await c.close();
  });
  await passo("sem erro na página do Meet", async () => assert.deepEqual(erros, []));
  await cx.close(); srv.close(); for (const d of [dir, perfil]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 });
})().catch(e => { console.error("QUEBROU", e.message); process.exit(1); });
