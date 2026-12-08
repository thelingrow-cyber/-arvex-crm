// Testes de tela da fatia 1a (SA-4 · 3.13), em modo demonstração (dados fictícios, ver src/dados/demo.ts).
import { test, expect, type Page } from "@playwright/test";

const SEDE = "/sede/?demo=1#/conta/arvex";
const largo = (p: Page) => (p.viewportSize()?.width ?? 0) > 900;

test("recepção: saudação e frase de estado do modelo fixo (AC-17), com o número da fila do OK", async ({ page }) => {
  await page.goto(SEDE);
  await expect(page.locator(".saud")).toContainText("Vitor.");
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
  await expect(page.locator(".insp h2")).toHaveText("Comercial");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#\/conta\/arvex$/);
});

test("lista equivalente: mesmas salas, estado e trava (AC-19)", async ({ page }) => {
  await page.goto(SEDE);
  await expect(page.locator(".lista .linha-sala:not(.centro)")).toHaveCount(6); // no documento mesmo na Órbita
  await page.getByRole("button", { name: "Lista", exact: true }).click();
  await expect(page.locator(".stage")).toHaveCount(0);
  const fin = page.locator(".linha-sala", { hasText: "Financeiro" });
  await expect(fin).toContainText("ninguém aqui ainda");
  await expect(page.locator(".linha-sala", { hasText: "Comercial" })).toContainText("espera OF-01");
});

test("Mesa: 4 colunas, filtro por sala, trava no cartão (AC-2 da SA-4)", async ({ page }) => {
  await page.goto(SEDE + "/mesa");
  await expect(page.locator(".coluna")).toHaveCount(4);
  if (largo(page)) await expect(page.locator(".coluna").first().locator(".cartao-t")).toHaveCount(6);
  await page.locator(".mesa .chip", { hasText: "Comercial" }).click();
  await expect(page.locator(".cartao-t", { hasText: "OF-14" })).toContainText("espera OF-01 · Oferta");
  await expect(page.locator(".cartao-t", { hasText: "OF-09" })).toHaveCount(0);
});

test("ficha por link: campos do FR-4, vazio = pendente (AC-3 da SA-4)", async ({ page }) => {
  await page.goto(SEDE + "/ficha/gerente");
  await expect(page.locator(".pagina-ficha h2")).toHaveText("Gerente");
  const dd = (k: string) => page.locator(".kv dt", { hasText: k }).locator("xpath=following-sibling::dd[1]");
  await expect(dd("pedidos prontos")).toHaveText("pendente");
  await expect(dd("o que faz")).not.toHaveText("pendente");
  await expect(dd("rotina")).toContainText("desligada");
});

test("menu: Agora, Mesa e Conteúdo em outra aba; no celular, barra embaixo sem rolar de lado", async ({ page }) => {
  await page.goto(SEDE);
  const conteudo = page.getByRole("link", { name: /Conteúdo/ });
  await expect(conteudo).toHaveAttribute("href", "https://radar-vs.vercel.app/");
  await expect(conteudo).toHaveAttribute("target", "_blank");
  await page.getByRole("link", { name: "Mesa" }).click();
  await expect(page).toHaveURL(/\/mesa$/);
  const larg = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(larg).toBeLessThanOrEqual(0);
  if (!largo(page)) { const r = (await page.locator(".menu").boundingBox())!; expect(r.y + r.height).toBeGreaterThan(800); }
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
  const feed = page.locator(".atividade li");
  await expect(feed.first()).toContainText("Téo");
  await expect(feed.first()).toContainText("começou");
  await page.goto(SEDE + "/mesa");
  if ((page.viewportSize()?.width ?? 0) <= 900) await page.locator(".abas-mesa button", { hasText: "Em andamento" }).click();
  await expect(page.locator(".cartao-t", { hasText: "MP-02" }).locator(".sessao")).toContainText("Téo");
});

test("Estrutura (SA-6): bots por sala, banco de especialistas e link para a ficha", async ({ page }) => {
  await page.goto(SEDE + "/estrutura");
  const mkt = page.locator(".grupo-e", { hasText: "Marketing" });
  await expect(mkt.locator(".linha-f", { hasText: "Maestro" })).toContainText("esperando seu OK");
  await mkt.locator("details.banco summary").click();
  await expect(mkt.locator("details.banco .linha-f", { hasText: "Téo" })).toContainText("trabalhando");
  await mkt.locator(".linha-f", { hasText: "Revisor" }).click();
  await expect(page).toHaveURL(/\/ficha\/revisor$/);
});
test("fila do OK (AC-6): aprova em lote e a frase acompanha", async ({ page }) => {
  await page.goto(SEDE);
  const balcao = page.locator(".balcao");
  await expect(balcao.locator(".item-ok")).toHaveCount(3);
  await balcao.getByLabel("Selecionar: Prévia do MP-02").check();
  await balcao.getByLabel("Selecionar: arquivar os 6 roteiros sem resposta de 26/11").check();
  await balcao.getByRole("button", { name: /^Aprovar 2$/ }).click();
  await expect(balcao.getByRole("status")).toHaveText("2 itens aprovados.");
  await expect(balcao.locator(".item-ok")).toHaveCount(1);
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
  if ((page.viewportSize()?.width ?? 0) <= 900) await page.locator(".abas-mesa button", { hasText: "Com você" }).click();
  await expect(page.locator(".coluna", { hasText: "Com você" }).locator(".cartao-t.voce")).toHaveCount(3);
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
test("empresas: troca no topo e vê a sede de cada uma, na mesma tela", async ({ page }) => {
  await page.goto(SEDE + "/mesa");
  const seletor = page.getByLabel("Trocar de empresa");
  await expect(seletor).toHaveValue("arvex");
  await expect(seletor.locator("option")).toHaveText(["Sede ARVEX", "Viziom", "Cindy", "Vitor · outros projetos"]);
  await seletor.selectOption("cindy");
  await expect(page).toHaveURL(/#\/conta\/cindy\/mesa$/);
  await expect(page.locator(".cartao-t", { hasText: "CD-02" })).toHaveCount(1);   // no celular a coluna fica numa aba
  await page.getByRole("link", { name: "Agora" }).click();
  await expect(page.locator(".stage .hit.sala")).toHaveCount(4);
  await expect(page.getByRole("button", { name: /^Entrar na sala Mentoria/ })).toBeVisible();
  await page.getByRole("button", { name: /^Entrar na sala Comercial/ }).click();
  await expect(page.locator(".stage").getByRole("button", { name: /^Follow-up, .*da Sede ARVEX/ })).toBeVisible();
  await expect(page.locator(".stage").getByRole("button", { name: /^Agente SDR/ })).toBeVisible();
  await seletor.selectOption("viziom");
  await expect(page).toHaveURL(/#\/conta\/viziom$/);
  await expect(page.locator(".stage .hit.sala")).toHaveCount(5);
  await expect(page.locator(".frase")).toContainText("Produto segura Comercial");
});