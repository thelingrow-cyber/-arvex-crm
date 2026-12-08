// Testes de tela da fatia 1a (SA-4 · 3.13), em modo demonstração (dados fictícios, ver src/dados/demo.ts).
import { test, expect, type Page } from "@playwright/test";

const SEDE = "/sede/?demo=1#/conta/arvex";
const largo = (p: Page) => (p.viewportSize()?.width ?? 0) > 900;
// trocar de empresa: no computador pelo cartão do menu lateral; no celular pelo logo do topo
const abrirEmpresas = (p: Page) => (largo(p) ? p.locator(".side .predio") : p.locator(".top .mlogo")).click();

test("Agora: frase de estado do modelo fixo (AC-17), números no topo e a fila do OK", async ({ page }) => {
  await page.goto(SEDE);
  await expect(page.locator(".top .nums .me")).toHaveText("3 com você");
  await expect(page.locator(".rail .qrow")).toHaveCount(3);
  await expect(page.locator(".frase")).toHaveText("A casa está esperando 3 decisões suas. A sala Oferta está parada há 54 dias.");
  await expect(page.locator(".stage .olab.core-l em")).toHaveText("3 decisões com você");
});

test("Órbita: 6 salas clicáveis, alvo ≥ 44 px, Gerente no centro (AC-19)", async ({ page }) => {
  await page.goto(SEDE);
  const salas = page.locator(".stage .hit.sala");
  await expect(salas).toHaveCount(6);
  for (const b of await salas.all()) { const r = (await b.boundingBox())!; expect(r.width).toBeGreaterThanOrEqual(44); expect(r.height).toBeGreaterThanOrEqual(44); }
  await expect(page.locator(".stage .olab.core-l b")).toHaveText("GERENTE");
  await expect(page.getByRole("button", { name: /^Entrar na sala Comercial: .*esperando OF-01/ })).toBeVisible();
});

test("entrar numa sala: link muda, portal da trava, Esc volta (AC-18)", async ({ page }) => {
  await page.goto(SEDE);
  await page.getByRole("button", { name: /^Entrar na sala Comercial/ }).click();
  await expect(page).toHaveURL(/#\/conta\/arvex\/sala\/comercial$/);
  await expect(page.getByRole("button", { name: /^Ir para a sala Oferta: OF-01 trava esta sala/ })).toBeVisible();
  await expect(page.locator(".insp .dh .tt b")).toHaveText("Comercial");
  await expect(page.locator(".top .crumb")).toContainText("Agora / Comercial");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#\/conta\/arvex$/);
});

test("lista equivalente: mesmas salas, estado e trava (AC-19)", async ({ page }) => {
  await page.goto(SEDE);
  await expect(page.locator(".olist .sala-l")).toHaveCount(6); // no documento mesmo na Órbita
  await page.getByRole("button", { name: "Lista", exact: true }).click();
  await expect(page.locator(".stage")).toHaveCount(0);
  await expect(page.locator(".olist .sala-l").first()).toBeVisible();
  const fin = page.locator(".sala-l", { hasText: "Financeiro" });
  await expect(fin).toContainText("ninguém aqui ainda");
  await expect(page.locator(".sala-l", { hasText: "Comercial" })).toContainText("espera OF-01");
});

test("Mesa: 4 colunas, filtro por sala, trava no cartão (AC-2 da SA-4)", async ({ page }) => {
  await page.goto(SEDE + "/mesa");
  await expect(page.locator(".board .col")).toHaveCount(4);
  await expect(page.locator(".board .col").first().locator(".card")).toHaveCount(6);
  await page.locator(".seg button", { hasText: "Comercial" }).click();
  await expect(page.locator(".card", { hasText: "OF-14" }).locator(".lock")).toHaveText("OF-01");
  await expect(page.locator(".card", { hasText: "OF-09" })).toHaveCount(0);
});

test("ficha por link: campos do FR-4, vazio = pendente (AC-3 da SA-4)", async ({ page }) => {
  await page.goto(SEDE + "/ficha/gerente");
  await expect(page.locator(".dh .tt b")).toContainText("Gerente");
  await expect(page.getByRole("tab", { name: "Ficha" })).toHaveAttribute("aria-selected", "true");
  const sec = (k: string) => page.locator(".det > div", { has: page.locator("h4", { hasText: k }) });
  await expect(sec("Pedidos prontos")).toContainText("a preencher");
  await expect(page.locator(".det > p").first()).not.toHaveText("—");
  const dd = (k: string) => page.locator(".kv dt", { hasText: k }).locator("xpath=following-sibling::dd[1]");
  await expect(dd("Rotina")).toContainText("desligada");
});

test("menu: Agora, Mesa e Conteúdo em outra aba; no celular, barra embaixo sem rolar de lado", async ({ page }) => {
  await page.goto(SEDE);
  if (!largo(page)) await abrirEmpresas(page);   // no celular, Conteúdo fica no menu do topo
  const conteudo = page.getByRole("link", { name: /Conteúdo/ });
  await expect(conteudo).toHaveAttribute("href", "https://radar-vs.vercel.app/");
  await expect(conteudo).toHaveAttribute("target", "_blank");
  if (!largo(page)) await abrirEmpresas(page);
  await page.getByRole("link", { name: /^Mesa/ }).click();
  await expect(page).toHaveURL(/\/mesa$/);
  const larg = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(larg).toBeLessThanOrEqual(0);
  if (!largo(page)) { const r = (await page.locator(".bottom").boundingBox())!; expect(r.y + r.height).toBeGreaterThan(800); }
});

test("sem animação com prefers-reduced-motion (AC-19)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(SEDE);
  await expect(page.locator(".stage .hit.sala")).toHaveCount(6);
  await page.getByRole("button", { name: /^Entrar na sala Marketing/ }).click();
  await expect(page.locator(".stage").getByRole("button", { name: /^Revisor, Auditor/ })).toBeVisible(); // entra sem transição
});
test("ao vivo (SA-6): especialista trabalhando vira lua; Maestro esperando OK; feed e sessão na Mesa", async ({ page }) => {
  await page.goto(SEDE);
  await expect(page.locator(".stage .hit.lua.trab[data-nome^='Téo']")).toHaveCount(1);
  await expect(page.locator(".stage .hit.lua.voce[data-nome^='Maestro']")).toHaveCount(1);
  const feed = page.locator(".insp .tline .it");
  await expect(feed.first()).toContainText("Téo");
  await expect(page.locator(".tl-wrap .track .tick")).not.toHaveCount(0);
  await page.goto(SEDE + "/mesa");
  await expect(page.locator(".sess .srow", { hasText: "Téo" })).toContainText("MP-02");
  await expect(page.locator(".sess .srow").first()).toContainText("Maestro");   // quem espera você vem primeiro
});

test("Estrutura (SA-6): bots por sala, banco de especialistas e link para a ficha", async ({ page }) => {
  await page.goto(SEDE + "/estrutura");
  await expect(page.locator(".mapa .salas-row .mn.sala")).toHaveCount(6);
  await expect(page.locator(".mapa .func-row .mn", { hasText: "Maestro" })).toHaveClass(/voce/);
  await expect(page.locator(".banco .tile", { hasText: "Marketing" }).locator(".chip", { hasText: "Téo" })).toHaveCount(1);
  await page.locator(".mapa .func-row .mn", { hasText: "Revisor" }).click();
  await expect(page.locator(".drawer.on .dh .tt b")).toContainText("Revisor");
  await page.getByRole("link", { name: /abrir a ficha em página própria/ }).click();
  await expect(page).toHaveURL(/\/ficha\/revisor$/);
});
test("fila do OK (AC-6): aprova em lote e a frase acompanha", async ({ page }) => {
  await page.goto(SEDE);
  const balcao = page.locator(".rail");
  await expect(balcao.locator(".qrow")).toHaveCount(3);
  await balcao.getByLabel("Selecionar: Prévia do MP-02").click();
  await balcao.getByLabel("Selecionar: arquivar os 6 roteiros sem resposta de 26/11").click();
  await balcao.getByRole("button", { name: /Aprovar 2$/ }).click();
  await expect(balcao.getByRole("status")).toHaveText("2 itens aprovados.");
  await expect(balcao.locator(".qrow")).toHaveCount(1);
  await expect(page.locator(".frase")).toHaveText("A casa está esperando 1 decisão sua. A sala Oferta está parada há 54 dias.");
});

test("semana (AC-5): aberta por sala e dono; fechar dá os números; abrir avisa acima de 5 humanos", async ({ page }) => {
  await page.goto(SEDE + "/semana");
  await expect(page.locator(".semana-topo h2")).toContainText("Semana de");
  await expect(page.locator(".donos .chip", { hasText: "Vitor" })).toHaveText("Vitor: 3/5");
  await page.getByRole("button", { name: "Fechar a semana" }).click();
  await expect(page.locator(".fechamento")).toContainText("fechada");
  await expect(page.locator(".fechamento .chip", { hasText: "Organização" })).toHaveCount(0); // OF-21 não estava na semana
  await expect(page.getByText("A semana desta segunda já foi fechada.")).toBeVisible();
  const linhas = page.locator(".tarefa.escolha");
  for (let i = 0; i < 6; i++) {
    const l = linhas.nth(i);
    await l.locator("input[type=checkbox]").first().check();
    await l.locator("select").selectOption({ label: "Vitor" });
    await l.locator(".dono-sel input[type=checkbox]").check();
  }
  await expect(page.getByRole("alert")).toContainText("Vitor com 6");
});

test("Mesa: 'Com você' mostra a fila do OK", async ({ page }) => {
  await page.goto(SEDE + "/mesa");
  await expect(page.locator(".board .col", { hasText: "Com você" }).locator(".card.voce")).toHaveCount(3);
});
test("sala Clientes (AC-12): um cartão por cliente, parado primeiro, ficha com andamento e travas", async ({ page }) => {
  await page.goto(SEDE + "/clientes");
  const cartoes = page.locator(".cartao-cli");
  await expect(cartoes).toHaveCount(3);
  await expect(cartoes.first()).toContainText("Cliente B");
  await expect(cartoes.first().locator(".saude")).toHaveText("parado");
  const a = page.locator(".cartao-cli", { hasText: "Cliente A" });
  await expect(a.locator(".saude")).toHaveText("atenção");
  await expect(a).toContainText("CA-09 espera CA-04");
  await a.click();
  await expect(page).toHaveURL(/\/clientes\/cliente-a$/);
  await expect(page.locator(".ficha-cli h2")).toHaveText("Cliente A");
  await expect(page.locator(".ficha-cli .st.trava")).toHaveText("espera CA-04");
});
test("SA-15: funcionários no cartão do cliente, sem construção", async ({ page }) => {
  await page.goto(SEDE + "/clientes");
  const a = page.locator(".cartao-cli", { hasText: "Cliente A" });
  await expect(a.locator(".func-cli")).toHaveCount(2);
  await expect(a.locator(".func-cli", { hasText: "Atendente do WhatsApp" })).toContainText("instalado · 42 na semana");
  await expect(a.locator(".func-cli", { hasText: "Disparo" })).toContainText("da ARVEX");
  await expect(page.locator(".cartao-cli", { hasText: "Cliente B" }).locator(".func-cli")).toContainText("em desenho");
  await expect(page.locator("main")).not.toContainText(/modelo|prompt|custo/i);
});
test("empresas: troca no menu e vê a sede de cada uma, na mesma tela", async ({ page }) => {
  await page.goto(SEDE + "/mesa");
  await expect(page.locator(largo(page) ? ".side .predio" : ".top .mlogo")).toContainText("Sede ARVEX");
  await abrirEmpresas(page);
  await expect(page.getByRole("menuitem")).toHaveText([/^Sede ARVEX/, /^Viziom/, /^Cindy/, /^Vitor · outros projetos/]);
  await page.getByRole("menuitem", { name: /^Cindy/ }).click();
  await expect(page).toHaveURL(/#\/conta\/cindy\/mesa$/);
  await expect(page.locator(".card", { hasText: "CD-02" })).toHaveCount(1);
  await page.getByRole("link", { name: /^Agora/ }).click();
  await expect(page.locator(".stage .hit.sala")).toHaveCount(4);
  await expect(page.getByRole("button", { name: /^Entrar na sala Mentoria/ })).toBeVisible();
  await page.getByRole("button", { name: /^Entrar na sala Comercial/ }).click();
  await expect(page.locator(".stage").getByRole("button", { name: /^Follow-up, .*da Sede ARVEX/ })).toBeVisible();
  await expect(page.locator(".stage").getByRole("button", { name: /^Agente SDR/ })).toBeVisible();
  await abrirEmpresas(page);
  await page.getByRole("menuitem", { name: /^Viziom/ }).click();
  await expect(page).toHaveURL(/#\/conta\/viziom$/);
  await expect(page.locator(".stage .hit.sala")).toHaveCount(5);
  await expect(page.locator(".frase")).toContainText("Produto segura Comercial");
});test("Comercial ao vivo (demo): o agente conversa sozinho; a equipe assume, responde e move o card", async ({ page }) => {
  await page.goto("/sede/?demo=1#/conta/cindy/sala/comercial/ao-vivo");
  await expect(page.locator(".salavivo .vcol")).toHaveCount(9);
  await expect(page.locator(".top .crumb")).toContainText("Comercial / Ao vivo");
  // a operação anda sozinha: chega mensagem nova sem ninguém clicar
  const antes = await page.locator(".vivo-conv .bal").count();
  await expect.poll(async () => page.locator(".vivo-conv .bal:not(.digit)").count(), { timeout: 15_000 }).not.toBe(antes);
  // se meter: abre o Rubens, assume, responde e agenda
  await page.locator(".vcol .card.lc", { hasText: "Rubens Alves" }).click();
  await expect(page.locator(".vivo-conv .dh .tt b")).toHaveText("Rubens Alves");
  // escrever a qualquer hora: ao enviar, a IA para neste lead
  await page.getByLabel("Mensagem para o lead").fill("Oi Rubens, aqui é da equipe");
  await expect(page.locator(".vivo-conv")).toContainText("Ao enviar, o Agente SDR para de responder");
  await page.getByLabel("Mensagem para o lead").press("Enter");
  await expect(page.locator(".vivo-conv [role=status]")).toContainText("A IA parou de responder");
  await expect(page.locator(".vivo-conv .bal.humano").last()).toContainText("Oi Rubens, aqui é da equipe");
  await expect(page.locator(".vivo-conv .quem")).toContainText("a IA não responde");
  await page.getByRole("button", { name: "Mover card" }).click();
  await page.getByLabel("Mover para a etapa").selectOption({ label: "Agendado" });
  await page.getByLabel("Quando é a call").fill("sexta 10h");
  await page.getByRole("button", { name: "Mover", exact: true }).click();
  await expect(page.locator(".vcol", { hasText: "Agendado" }).locator(".card.lc", { hasText: "Rubens Alves" })).toHaveCount(1);
  await page.getByRole("button", { name: "Devolver para a IA" }).click();
  await expect(page.locator(".vivo-conv .quem")).toContainText("Agente SDR cuidando");
});
test("sala Comercial por dentro (demo): abas Conversas, Leads com ficha e Relatório", async ({ page }) => {
  await page.goto("/sede/?demo=1#/conta/cindy/sala/comercial/conversas");
  await expect(page.locator(".top .crumb")).toContainText("Comercial / Conversas");
  // as partes da sala ficam embaixo de Comercial no menu, não em "Empresa"
  await expect(page.getByRole("link", { name: "Comercial ao vivo" })).toHaveCount(0);
  if (largo(page)) await expect(page.locator(".side .nav a.sub")).toHaveText(["Ao vivo", "Conversas", "Leads", "Relatório"]);
  await expect(page.getByRole("group", { name: "Grupo de conversas" }).getByRole("button", { pressed: true })).toContainText("Todas");
  if (largo(page)) await expect(page.getByLabel("Ficha do lead")).toBeVisible();   // em tela estreita o chat ocupa tudo
  await expect(page.locator(".mod-lista .srow").first()).toBeVisible();
  await page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link", { name: "Leads", exact: true }).click();
  await expect(page).toHaveURL(/sala\/comercial\/leads$/);
  await page.getByLabel("Filtrar por etapa").selectOption("fup1");
  await expect(page.locator(".tbl tbody tr")).toHaveCount(2);
  await page.locator(".tbl tbody tr", { hasText: "Disley" }).click();
  await expect(page.getByLabel("Ficha do lead").locator(".dh .tt b")).toHaveText("Disley Nascimento");
  await page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link", { name: "Relatório", exact: true }).click();
  await expect(page.locator(".kpi", { hasText: "Leads captados" }).locator("b")).not.toHaveText("");
  await expect(page.locator(".kpi", { hasText: "Movidos pela IA" })).toBeVisible();
  await page.getByRole("button", { name: "Tudo", exact: true }).click();
  await expect(page.locator(".kpi", { hasText: "Leads captados" }).locator("b")).toHaveText("14");
});
