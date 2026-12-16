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
  await expect(sec("Pedidos que você pode fazer").getByRole("button", { name: "Copiar" })).toHaveCount(2);
  await expect(sec("O que ainda não foi testado")).toContainText("Aprovação em lote por áudio.");
  await expect(sec("No dia a dia, entrega")).toContainText("fila do OK da manhã");
  await expect(page.locator(".det > p").first()).not.toHaveText("—");
  const dd = (k: string) => page.locator(".kv dt", { hasText: k }).locator("xpath=following-sibling::dd[1]");
  await expect(dd("Rotina")).toContainText("desligada");
});

test("Funcionários: equipe por time no jeito do Alan (lema, 3 entregas, Não faz, status honesto) e a tabela continua", async ({ page }) => {
  await page.goto(SEDE + "/funcionarios");
  await expect(page.getByRole("tab", { name: "Equipe" })).toHaveAttribute("aria-selected", "true");
  const card = page.getByRole("button", { name: "Abrir a ficha: Gerente" });
  await expect(card).toContainText("Fila do OK");
  await expect(card).toContainText("Não faz: Aprovar no seu lugar.");
  await expect(card.locator(".pill")).toHaveText("existe hoje");
  await expect(page.getByRole("button", { name: "Abrir a ficha: Gestor de tráfego" }).locator(".pill")).toHaveText("desenho, não testado");
  await card.click();
  await expect(page.locator(".dh .tt b").first()).toContainText("Gerente · Fila do OK");
  await page.getByRole("button", { name: "Fechar" }).first().click();
  await page.getByRole("tab", { name: "Tabela" }).click();
  await expect(page.locator("table.tbl")).toBeVisible();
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
  await page.getByLabel("Mover para a etapa").selectOption({ label: "Agendado" });
  await page.getByLabel("Dia e hora").fill("2026-12-18T10:00");
  await page.getByRole("button", { name: "Agendar", exact: true }).click();
  await expect(page.locator(".vcol", { hasText: "Agendado" }).locator(".card.lc", { hasText: "Rubens Alves" })).toHaveCount(1);
  await page.getByRole("button", { name: "Devolver para a IA" }).click();
  await expect(page.locator(".vivo-conv .quem")).toContainText("Agente SDR cuidando");
});
test("sala Comercial por dentro (demo): abas Conversas, Leads com ficha e Relatório", async ({ page }) => {
  await page.goto("/sede/?demo=1#/conta/cindy/sala/comercial/conversas");
  await expect(page.locator(".top .crumb")).toContainText("Comercial / Conversas");
  // as partes da sala ficam embaixo de Comercial no menu, não em "Empresa"
  await expect(page.getByRole("link", { name: "Comercial ao vivo" })).toHaveCount(0);
  if (largo(page)) await expect(page.locator(".side .nav a.sub")).toHaveText(["Ao vivo", "Pipeline", "Conversas", "Calls", "Leads", "Relatório"]);
  await expect(page.getByRole("group", { name: "Grupo de conversas" }).getByRole("button", { pressed: true })).toContainText("Esperando resposta");
  await expect(page.locator(".mod-lista .srow").first()).toBeVisible();
  await page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link", { name: "Leads", exact: true }).click();
  await expect(page).toHaveURL(/sala\/comercial\/leads$/);
  await page.getByLabel("Filtrar por etapa").selectOption("fup1");
  await expect(page.locator(".tbl tbody tr")).toHaveCount(2);
  await page.locator(".tbl tbody tr", { hasText: "Otávio" }).click();
  await expect(page.getByLabel("Ficha do lead").locator(".dh .tt b")).toHaveText("Otávio Sampaio");
  await page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link", { name: "Relatório", exact: true }).click();
  await expect(page.locator(".kpi", { hasText: "Leads captados" }).locator("b")).not.toHaveText("");
  await expect(page.locator(".kpi", { hasText: "Movidos pela IA" })).toBeVisible();
  await page.getByRole("button", { name: "Tudo", exact: true }).click();
  await expect(page.locator(".kpi", { hasText: "Leads captados" }).locator("b")).toHaveText("14");
});

// ---- SA-9a: o comercial da Cindy na mão da SDR ----
const CINDY = "/sede/?demo=1&papel=equipe#/conta/cindy";
test("equipe da Cindy: entra direto nas conversas e só vê o Comercial (AC-7)", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=equipe");
  await expect(page.getByRole("heading", { name: "Conversas" })).toBeVisible();
  const partes = ["Ao vivo", "Pipeline", "Conversas", "Calls", "Leads", "Relatório"];
  if (largo(page)) await expect(page.locator(".side .nav a")).toHaveText(partes);
  await expect(page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link")).toHaveText(partes);
  await page.goto(CINDY + "/mesa");   // link digitado à mão também cai no Comercial
  await expect(page.getByRole("heading", { name: "Conversas" })).toBeVisible();
  await page.goto(CINDY + "/sala/comercial/pipeline");
  await expect(page.locator(".pipe .vcol")).toHaveCount(10);
  await expect(page.locator(".pipe")).not.toContainText("R$");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
test("conversas: responder, resolver, número sem cadastro vira lead e conversa nova (AC-1)", async ({ page }) => {
  await page.goto(CINDY + "/sala/comercial/conversas");
  await page.locator(".mod-lista .srow", { hasText: "Carla" }).click();
  await expect(page.locator(".vivo-conv .bal.lead").last()).toContainText("Posso levar minha sócia?");
  await page.getByLabel("Mensagem para o lead").fill("Pode sim!");
  await page.getByLabel("Mensagem para o lead").press("Enter");
  await expect(page.locator(".vivo-conv .bal.humano").last()).toContainText("Pode sim!");
  await page.getByRole("button", { name: "Resolver" }).click();
  await expect(page.getByRole("button", { name: "Reabrir" })).toBeVisible();
  if (!largo(page)) await page.getByRole("button", { name: "Voltar para a lista" }).click();
  await page.getByLabel("Buscar conversa").fill("9123-4567");
  await page.locator(".mod-lista .srow", { hasText: "sem cadastro" }).click();
  await expect(page.locator(".vivo-conv audio")).toHaveCount(1);
  await page.getByRole("button", { name: "Assumir", exact: true }).click();
  await expect(page.locator(".vivo-conv .quem")).toContainText("com Thalita");
  await expect(page.locator(".vivo-conv .dh small")).toContainText("Conversando");   // virou lead
  if (!largo(page)) await page.getByRole("button", { name: "Voltar para a lista" }).click();
  await page.getByRole("button", { name: "Nova", exact: true }).click();
  await page.getByLabel("WhatsApp do lead").fill("98888");
  await page.getByRole("button", { name: "Abrir", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("incompleto");
  await page.getByLabel("WhatsApp do lead").fill("(85) 98888-7777");
  await page.getByRole("button", { name: "Abrir", exact: true }).click();
  await expect(page.locator(".vivo-conv .dh .tt b")).toHaveText("(85) 98888-7777");
});
test("WhatsApp desconectado: avisa, mostra o QR e volta sozinho (AC-2); IA desligada não aparece cuidando (AC-6)", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=equipe&zap=desligado&ia=desligada#/conta/cindy/sala/comercial/conversas");
  await expect(page.getByRole("alert")).toContainText("WhatsApp desconectado");
  await expect(page.getByRole("button", { name: /Com o Agente SDR/ })).toHaveCount(0);
  await page.locator(".mod-lista .srow").first().click();
  await expect(page.getByLabel("Mensagem para o lead")).toBeDisabled();
  await expect(page.locator(".vivo-conv")).not.toContainText("Agente SDR cuidando");
  if (!largo(page)) await page.getByRole("button", { name: "Voltar para a lista" }).click();
  await page.getByRole("button", { name: "Conectar", exact: true }).click();
  await expect(page.getByAltText("Código QR para conectar o WhatsApp")).toBeVisible();
  await expect(page.locator(".toast-s")).toContainText("WhatsApp conectado", { timeout: 12_000 });
});
test("pipeline: arrastar pergunta o que a etapa exige; venda fecha com parcelas; lead novo e nota (AC-4, AC-5)", async ({ page }) => {
  await page.goto(CINDY + "/sala/comercial/pipeline");
  const col = (n: string) => page.locator(".pipe .vcol", { has: page.locator(".col-h", { hasText: n }) });
  if (largo(page)) {
    await page.locator(".pipe-b").evaluate(x => { x.scrollLeft = 700; });   // as duas colunas à vista: rolar no meio do gesto trocaria o card
    await col("Follow-up 1").locator(".card", { hasText: "Otávio" }).dragTo(col("Follow-up 2").locator(".cards"));
    await page.getByRole("button", { name: "Salvar" }).click();
    // sem próximo passo não anda (se o lead já tinha um, ele vem preenchido)
    if (await page.getByRole("alert").count()) { await page.getByLabel("Próximo passo").fill("ligar na terça"); await page.getByRole("button", { name: "Salvar" }).click(); }
    await expect(col("Follow-up 2").locator(".card", { hasText: "Otávio" })).toHaveCount(1);
  }
  await page.getByRole("button", { name: "Novo lead" }).click();
  await page.getByLabel("Nome", { exact: true }).fill("Ótica Teste");
  await page.getByLabel("WhatsApp", { exact: true }).fill("85 98888-0000");
  await page.getByRole("button", { name: "Salvar" }).click();
  const ficha = page.locator(".pipe-f");
  await expect(ficha.locator(".dh .tt b")).toHaveText("Ótica Teste");
  await ficha.getByLabel("Nova nota").fill("pediu retorno de manhã"); await ficha.getByRole("button", { name: "Anotar" }).click();
  await expect(ficha.locator(".nota")).toContainText("pediu retorno de manhã");
  await ficha.getByLabel("Mudar de etapa").selectOption({ label: "Fechado" });
  await page.getByLabel("Valor da venda (R$)").fill("1.000");
  await page.getByLabel("Condição").selectOption("parcelado");
  await page.getByLabel("Número de parcelas").fill("3");
  await expect(page.getByLabel("Valor da parcela 3")).toHaveValue("333,34");
  await page.getByRole("dialog", { name: "Fechamento" }).getByRole("button", { name: "Registrar a venda" }).click();   // o aviso "Venda achada" atrás tem o mesmo botão
  await expect(page.locator(".toast-s")).toContainText("venda registrada");
  await expect(col("Fechado").locator(".card", { hasText: "Ótica Teste" })).toHaveCount(1);
});
test("IA em teste (demo): a tela diz que é teste e só o número liberado aparece com a IA", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=equipe&ia=teste#/conta/cindy/sala/comercial/conversas");
  await expect(page.getByRole("group", { name: "Grupo de conversas" }).getByRole("button", { name: /Com o Agente SDR/ })).toContainText("1");
  await page.getByRole("group", { name: "Grupo de conversas" }).getByRole("button", { name: /Todas/ }).click();
  await page.locator(".mod-lista .srow", { hasText: "Carla Mendes" }).click();
  await expect(page.locator(".mod-painel .quem")).toContainText("a IA não responde");
  await expect(page.getByRole("button", { name: /para a IA/ })).toHaveCount(0);   // fora da lista o botão não faria nada
  if (!largo(page)) await page.getByRole("button", { name: "Voltar para a lista" }).click();
  await page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link", { name: "Ao vivo", exact: true }).click();
  await expect(page.locator(".vivo-top")).toContainText("a IA está em teste");
});
test("arquivar (demo): o card sai do quadro e das conversas, fica em Arquivados e volta no botão", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=equipe#/conta/cindy/sala/comercial/leads");
  const partes = page.getByRole("group", { name: "Partes da sala Comercial" });
  await page.locator(".tbl tbody tr", { hasText: "Carla Mendes" }).click();
  await page.getByRole("button", { name: "Arquivar", exact: true }).click();
  await expect(page.locator(".tbl tbody tr", { hasText: "Carla Mendes" })).toHaveCount(0);
  await partes.getByRole("link", { name: "Pipeline", exact: true }).click();
  await expect(page.locator(".card.lc").first()).toBeVisible();
  await expect(page.locator(".card.lc", { hasText: "Carla Mendes" })).toHaveCount(0);
  await partes.getByRole("link", { name: "Conversas", exact: true }).click();
  const grupos = page.getByRole("group", { name: "Grupo de conversas" });
  await grupos.getByRole("button", { name: /Todas/ }).click();
  await expect(page.locator(".mod-lista .srow", { hasText: "Carla Mendes" })).toHaveCount(0);
  await grupos.getByRole("button", { name: /Arquivadas/ }).click();
  await expect(page.locator(".mod-lista .srow", { hasText: "Carla Mendes" })).toHaveCount(1);
  await partes.getByRole("link", { name: "Leads", exact: true }).click();
  await page.getByRole("button", { name: /Arquivados/ }).click();
  await page.locator(".tbl tbody tr", { hasText: "Carla Mendes" }).click();
  await page.getByRole("button", { name: "Voltar para o quadro" }).click();
  await expect(page.locator(".vazio")).toContainText("Nenhum lead arquivado");
});

test("calls (demo): análise, medidas contadas, mensagem cai na conversa, resultado abre o passo do card", async ({ page }) => {
  await page.goto(CINDY + "/sala/comercial/calls");
  const lista = page.locator(".mod-lista .crow"), painel = page.getByRole("complementary", { name: "Análise da call" });
  await expect(lista).toHaveCount(4);
  await expect(lista.first()).toContainText("analisando");
  await expect(page.locator(".missao")).toContainText("se nada mudar em 12 meses");
  await page.getByRole("button", { name: "Instalar no Chrome" }).click();
  await expect(page.getByRole("link", { name: "Baixar o ARVEX Call" })).toHaveAttribute("href", "/sede/plugin/arvex-call.zip");
  await page.getByRole("button", { name: "Instalar no Chrome" }).click();
  await lista.filter({ hasText: "Regina Souza" }).click();
  await expect(painel).toContainText("Além de você, quem mais participa dessa decisão?");
  await expect(painel.locator(".kv")).toContainText("Perguntas feitas");
  await painel.getByRole("button", { name: "Ler a transcrição" }).click();
  await expect(painel.locator(".transc p")).toHaveCount(6);
  await painel.getByRole("button", { name: "Não fechou" }).click();
  await expect(painel.getByRole("button", { name: "Marcar como perdido" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await painel.getByRole("button", { name: "Abrir na conversa" }).click();
  await expect(page.getByLabel("Mensagem para o lead")).toHaveValue(/Fiquei pensando no que você falou/);
});
test("calls (demo): conversa com o coach fica salva na call; ficha do que ele sabe abre e se corrige", async ({ page }) => {
  await page.goto(CINDY + "/sala/comercial/calls/c-regina");
  const painel = page.getByRole("complementary", { name: "Análise da call" }), coach = painel.getByRole("region", { name: "Conversa com o coach" });
  await expect(painel).toContainText("Onde foi bem");
  await painel.getByRole("button", { name: "Conversar com o coach" }).click();
  await expect(coach.getByLabel("Mensagem para o coach")).toBeFocused();
  await coach.getByRole("button", { name: "Onde a call virou?" }).click();
  await expect(coach).toContainText("Coach pensando");
  await expect(coach.locator(".bal.lead")).toContainText("quanto isso te custa por mês?");
  await coach.getByLabel("Mensagem para o coach").fill("E o marido dela?"); await page.keyboard.press("Enter");
  await expect(coach.locator(".digit")).toHaveCount(1); await expect(coach.locator(".digit")).toHaveCount(0);
  await expect(coach.locator(".bal")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.evaluate(() => { location.hash = location.hash.replace("/c-regina", ""); });
  await page.getByRole("button", { name: /O que o coach sabe de você/ }).click();
  await page.getByRole("button", { name: "Corrigir" }).click();
  await page.getByLabel("O que o coach sabe de você").fill("Vai bem:\n- Faz a conta da base");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.locator(".ficha-coach")).toContainText("Faz a conta da base");
  await page.locator(".mod-lista .crow", { hasText: "Regina Souza" }).click();
  await expect(coach.locator(".bal")).toHaveCount(4);   // saiu e voltou: a conversa continua lá
});
test("calls (demo): call sem lead é ligada a um; a ficha do lead mostra a call; link direto abre", async ({ page }) => {
  await page.goto(CINDY + "/sala/comercial/calls/c-solta");
  const painel = page.getByRole("complementary", { name: "Análise da call" });
  await painel.getByLabel("Buscar o lead desta call").fill("carla");
  await painel.getByRole("button", { name: "Carla Mendes" }).click();
  await expect(painel.locator(".dh")).toContainText("Carla Mendes");
  await expect(painel.getByRole("button", { name: "Mover para Call feita" })).toBeVisible();
  await page.getByRole("group", { name: "Partes da sala Comercial" }).getByRole("link", { name: "Leads", exact: true }).click();
  await page.locator(".tbl tbody tr", { hasText: "Carla Mendes" }).click();
  await page.getByRole("link", { name: /nota 4,6/ }).click();
  await expect(painel.locator(".dh")).toContainText("Carla Mendes");
});

test("venda achada pela IA: aparece no Comercial, registrar abre o fechamento com valor e forma; não foi venda some", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=equipe#/conta/cindy/sala/comercial/pipeline");
  const achado = page.getByRole("region", { name: "Venda achada: Teresa Rocha" });
  await expect(achado).toContainText("A IA acha que Teresa Rocha pagou · R$ 2.597 · pix");
  await achado.getByRole("button", { name: "Registrar a venda" }).click();
  const dlg = page.getByRole("dialog", { name: "Fechamento" });
  await expect(dlg.getByLabel("Valor da venda (R$)")).toHaveValue("2597");
  await expect(dlg.getByLabel("Forma")).toHaveValue("pix");
  await dlg.getByRole("button", { name: "Cancelar" }).click();
  await achado.getByRole("button", { name: "Não foi venda" }).click();
  await expect(page.getByRole("region", { name: /Venda achada/ })).toHaveCount(0);
});

test("CS: a Sabrina entra direto na carteira, vê quem chegou do comercial, marca passo, registra contato e move de etapa", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=cs");
  await expect(page.getByRole("heading", { name: "Carteira do CS" })).toBeVisible();
  await expect(page).toHaveURL(/\/conta\/cindy/);
  await expect(page.getByRole("link", { name: /Comercial|Pipeline|Conversas/ })).toHaveCount(0);   // só a sala dela
  const hoje = page.getByRole("region", { name: "Para hoje" });
  await expect(hoje).toContainText("Chegou do comercial: Marina Alves");
  await expect(hoje).toContainText("Luciana Prado · 1 contato hoje");
  await hoje.getByRole("button", { name: /Marina Alves/ }).click();
  const ficha = page.getByRole("complementary", { name: "Ficha de Marina Alves" });
  await ficha.getByLabel("Boas-vindas enviada (WhatsApp)").check();
  await expect(page.getByRole("status")).toHaveText("Feito.");
  await expect(hoje).not.toContainText("Marina Alves");   // mexeu, saiu de "chegou"
  await ficha.getByLabel("Mudar de etapa").selectOption("triagem");
  await expect(page.getByRole("region", { name: /Triagem: 2/ })).toBeVisible();
  await hoje.getByRole("button", { name: /Luciana Prado/ }).first().click();
  await page.getByRole("complementary", { name: "Ficha de Luciana Prado" }).getByRole("button", { name: "Respondeu" }).first().click();
  await expect(page.getByRole("status")).toHaveText("Registrado: respondeu.");
});

test("CS: a Sabrina cola a dúvida da aluna e recebe resposta curta da Cindy de Bolso para copiar ou abrir no WhatsApp", async ({ page }) => {
  await page.goto("/sede/?demo=1&papel=cs");
  await page.getByRole("region", { name: "Para hoje" }).getByRole("button", { name: /Marina Alves/ }).click();
  const ficha = page.getByRole("complementary", { name: "Ficha de Marina Alves" });
  await expect(ficha.getByRole("button", { name: "Gerar resposta" })).toBeDisabled();
  await ficha.getByLabel("O que a aluna mandou").fill("Cindy, por onde eu começo os vídeos?");
  await ficha.getByRole("button", { name: "Gerar resposta" }).click();
  await expect(ficha.getByLabel("Resposta para a aluna (pode editar)")).toHaveValue(/^Oi, Marina!/);
  await expect(ficha.getByRole("note")).toContainText("Para você:");
  await expect(ficha.getByRole("link", { name: /Abrir no WhatsApp com o texto/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/55\d+\?text=Oi%2C%20Marina/);
  await expect(ficha.getByRole("button", { name: "Gerar outra" })).toBeVisible();
});

test("diretor vê a carteira do CS dentro da sala Mentoria da Cindy", async ({ page }) => {
  await page.goto("/sede/?demo=1#/conta/cindy/sala/mentoria");
  await page.getByRole("link", { name: "Carteira do CS" }).first().click();
  await expect(page.getByRole("heading", { name: "Carteira do CS" })).toBeVisible();
  await expect(page.getByRole("region", { name: /Onboarding: 2/ })).toBeVisible();
});

test("diretor acha a carteira do CS direto no menu da Cindy, sem entrar na sala", async ({ page, isMobile }) => {
  test.skip(isMobile, "no celular o menu fica na gaveta; o caminho é o mesmo link");
  await page.goto("/sede/?demo=1#/conta/cindy");
  await page.getByRole("navigation", { name: "Seções" }).getByRole("link", { name: "Carteira do CS" }).click();
  await expect(page.getByRole("heading", { name: "Carteira do CS" })).toBeVisible();
});

test("CS: a Sabrina arrasta o cartão para outra etapa e busca aluno pelo nome", async ({ page, isMobile }) => {
  test.skip(isMobile, "arrastar é do computador; no celular a etapa muda pela ficha (teste acima)");
  await page.goto("/sede/?demo=1&papel=cs");
  await expect(page.getByText("Arraste o cartão para mudar de etapa")).toBeVisible();
  await page.getByRole("button", { name: "Renata Dias, Triagem" }).dragTo(page.getByRole("region", { name: /^Campanha: / }));
  await expect(page.getByRole("status")).toHaveText("Renata Dias foi para Campanha.");
  await expect(page.getByRole("region", { name: /Campanha: 2/ })).toBeVisible();
  await page.getByLabel("Buscar aluno na carteira").fill("claudia");
  await expect(page.getByRole("button", { name: /Cláudia Rocha/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Renata Dias/ })).toHaveCount(0);
});
