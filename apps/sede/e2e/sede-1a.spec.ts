// Testes de tela da fatia 1a (SA-4 · 3.13), em modo demonstração (dados fictícios, ver src/dados/demo.ts).
import { test, expect, type Page } from "@playwright/test";

const SEDE = "/sede/?demo=1#/conta/arvex";
const largo = (p: Page) => (p.viewportSize()?.width ?? 0) > 900;

test("recepção: saudação e frase de estado do modelo fixo (AC-17)", async ({ page }) => {
  await page.goto(SEDE);
  await expect(page.locator(".saud")).toContainText("Vitor.");
  await expect(page.locator(".frase")).toHaveText("A sala Oferta está parada há 54 dias. Oferta segura Comercial e Marketing.");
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