// Sala Comercial ao vivo: quem moveu o card, de qual empresa é o lead, telefone casado e mascarado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { daEmpresa, mesmoTel, quemMoveu, telCurto } from "../src/comercial/regras.ts";

test("quem moveu: robôs viram IA com nome fixo; e-mail vira o nome da pessoa", () => {
  assert.deepEqual(quemMoveu("pipeline-auto"), { nome: "Pipeline automática", ia: true });
  assert.deepEqual(quemMoveu("agente-sdr"), { nome: "Agente SDR", ia: true });
  assert.deepEqual(quemMoveu(null), { nome: "sistema", ia: true });
  assert.deepEqual(quemMoveu("thalita.souza@exemplo.com"), { nome: "Thalita souza", ia: false });
});
test("empresa do lead (até o expert_mapa): sem expert ou Cindy → Cindy; o resto → ARVEX; Viziom não tem leads aqui", () => {
  assert.equal(daEmpresa({ expert: null }, "cindy"), true);
  assert.equal(daEmpresa({ expert: "  CÍNDY Batista " }, "cindy"), true);
  assert.equal(daEmpresa({ expert: "Dr. Alex" }, "cindy"), false);
  assert.equal(daEmpresa({ expert: "Dr. Alex" }, "arvex"), true);
  assert.equal(daEmpresa({ expert: null }, "arvex"), false);
  assert.equal(daEmpresa({ expert: "Cindy" }, "viziom"), false);
});
test("telefone: casa com ou sem 55 e só mostra o final", () => {
  assert.equal(mesmoTel("+55 (11) 98888-1234", "11988881234"), true);
  assert.equal(mesmoTel("11988881234", "11988881235"), false);
  assert.equal(mesmoTel(null, "1199"), false);
  assert.equal(telCurto("5511988881234"), "•••• 1234");
  assert.equal(telCurto(null), "sem telefone");
});
import { grupoConversa, relatorio } from "../src/comercial/regras.ts";

test("relatório: captados por criação; etapas por transição no período; conversão e IA desfeita", () => {
  const agora = Date.parse("2026-12-08T12:00:00Z"), h = (n: number) => new Date(agora - n * 3_600_000).toISOString();
  const leads = [
    { id: "a", status: "fechado", created_at: h(30), ticket: 3000 },
    { id: "b", status: "call", created_at: h(10), ticket: null },
    { id: "c", status: "contato", created_at: h(24 * 40), ticket: null },   // criado fora dos 7 dias
  ];
  const movs = [
    { lead_id: "a", para: "contato", at: h(29), por: "agente-sdr" },
    { lead_id: "a", para: "fechado", at: h(5), por: "thalita@x.com" },
    { lead_id: "b", para: "contato", at: h(9), por: "agente-sdr" },
    { lead_id: "b", para: "call", at: h(8), por: "pipeline-auto" },
    { lead_id: "b", para: "contato", at: h(7), por: "thalita@x.com" },     // a pessoa desfez a IA 1 h depois
    { lead_id: "b", para: "call", at: h(6), por: "thalita@x.com" },
  ];
  const r = relatorio(leads, movs, 7, agora);
  assert.equal(r.captados, 2);
  assert.equal(r.contatos, 3);
  assert.equal(r.agendadas, 2);
  assert.equal(r.fechados, 1);
  assert.equal(r.valor, 3000);
  assert.equal(r.conversao, 50);
  assert.deepEqual(r.ia, { movidos: 3, pessoas: 3, desfeitos: 1 });   // só a volta de call → contato conta
  assert.equal(r.funil[0].n, 2);
  assert.equal(r.funil[2].n, 2);   // b em call e a fechado estão no degrau Agendado ou adiante
  assert.equal(relatorio(leads, movs, 0, agora).captados, 3);
});
test("conversa: IA cuidando, esperando resposta da equipe ou aguardando o lead", () => {
  assert.equal(grupoConversa(true, "lead"), "ia");
  assert.equal(grupoConversa(false, "lead"), "esperando");
  assert.equal(grupoConversa(false, "humano"), "aguardando");
});

// ---- SA-9a: o que a Thalita usa no dia a dia ----
import { callAConfirmar, estaArquivado, IA_PEDIU, iaPediu, lerEstadoIa, nomeAtendente } from "../src/comercial/regras.ts";
import { apelidos, aviso, campos, chaveTel, dataCall, emIso, emReais, numeroEnvio, ordemColuna, parcelas, posicaoNova, resolvida, telInteiro } from "../src/comercial/regras.ts";

test("telefone: com e sem 55 e nono dígito são a mesma pessoa; envio sempre com DDI", () => {
  const iguais = ["5585987039472", "558587039472", "(85) 98703-9472", "8587039472"].map(chaveTel);
  assert.equal(new Set(iguais).size, 1);
  assert.equal(mesmoTel("5585987039472", "5511987039472"), false);   // mesmo final, outro DDD
  assert.equal(numeroEnvio("(85) 98703-9472"), "5585987039472");
  assert.equal(numeroEnvio("5585987039472"), "5585987039472");
  assert.equal(numeroEnvio("98703-9472"), "");
  assert.equal(telInteiro("558587039472"), "(85) 8703-9472");
});
test("hora da mensagem: número em ms (como está no banco), segundos e texto viram ISO", () => {
  const iso = "2026-12-08T12:00:00.000Z", ms = Date.parse(iso);
  for (const x of [ms, String(ms), ms / 1000, iso]) assert.equal(emIso(x), iso);
  for (const x of [null, undefined, "", "ontem", 0]) assert.equal(emIso(x), null);
});
test("IA desligada: ninguém fica 'com o agente'; resolvida reabre quando o lead fala", () => {
  assert.equal(lerEstadoIa({ ligada: false, chaves: ["8587039472"] }).chaves.size, 0);
  for (const x of [null, undefined, "x", [], { ligada: "sim" }]) assert.equal(lerEstadoIa(x).ligada, false);
  const t = lerEstadoIa({ ligada: true, teste: true, chaves: ["1"], chaves_teste: ["1"] });
  assert.ok(t.teste && t.chaves.has("1") && t.chavesTeste.has("1"));
  const ms = [{ autor: "lead", em: "2026-12-08T10:00:00Z" }, { autor: "humano", em: "2026-12-08T11:00:00Z" }];
  assert.equal(resolvida(undefined, ms), false);
  assert.equal(resolvida("2026-12-08T10:30:00Z", ms), true);
  assert.equal(resolvida("2026-12-08T10:30:00Z", [...ms, { autor: "lead", em: "2026-12-08T12:00:00Z" }]), false);
});
test("nome da equipe: o e-mail vira o nome do perfil, mesmo com 'sdr' no endereço", () => {
  apelidos.set("sdr.cindy@exemplo.com", "Thalita");
  assert.deepEqual(quemMoveu("sdr.cindy@exemplo.com"), { nome: "Thalita", ia: false });
  assert.equal(quemMoveu("sdr.outra@exemplo.com").ia, false);
  apelidos.clear();
});
test("etapas: cada uma pede o que o CRM pedia", () => {
  assert.ok("falta" in campos("perdido", {}));
  assert.ok("falta" in campos("perdido", { motivo: "Outro", outro: " " }));
  assert.deepEqual(campos("perdido", { motivo: "Sumiu/Ghost" }), { ok: { motivo_perda: "Sumiu/Ghost" } });
  assert.ok("falta" in campos("call", {}));
  assert.ok("falta" in campos("fup2", { passo: "  " }));
  assert.deepEqual(campos("quente", { passo: "proposta", ticket: "5.000" }), { ok: { proximo_passo: "proposta", ticket: 5000 } });
  assert.ok("falta" in campos("volta_depois", {}));
  assert.deepEqual(campos("volta_depois", { retomar: "2027-01-10" }), { ok: { reabordar_em: "2027-01-10" } });
  assert.deepEqual(campos("contato", {}), { ok: {} });
  assert.equal(emReais("1.500,50"), 1500.5); assert.equal(emReais("1500.50"), 1500.5); assert.equal(emReais("abc"), undefined);
});
test("avisos do card: sem contato, parado e retomada", () => {
  const agora = new Date(2026, 11, 14, 12).getTime(), h = (n: number) => new Date(agora - n * 3_600_000).toISOString();
  const l = (status: string, x = {}) => ({ status, created_at: h(24 * 30), reabordar_em: null, ...x });
  assert.equal(aviso(l("novo", { created_at: h(1) }), undefined, agora), null);
  assert.deepEqual(aviso(l("novo", { created_at: h(5) }), undefined, agora), { txt: "5 h sem contato", forte: false });
  assert.equal(aviso(l("fup1"), h(24), agora), null);
  assert.deepEqual(aviso(l("fup1"), h(24 * 8), agora), { txt: "8 dias parado", forte: true });
  assert.equal(aviso(l("volta_depois", { reabordar_em: "2026-12-20" }), undefined, agora), null);
  assert.equal(aviso(l("volta_depois", { reabordar_em: "2026-12-14" }), undefined, agora)?.txt, "retomar hoje");
  assert.equal(aviso(l("volta_depois", { reabordar_em: "2026-12-01" }), undefined, agora)?.forte, true);
  assert.equal(aviso(l("contato"), undefined, agora), null);
  const local = (hs: number) => { const d = new Date(agora + hs * 3_600_000), z = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
  assert.deepEqual(aviso(l("call", { data_call: local(-2) }), undefined, agora), { txt: "a call aconteceu?", forte: false });
  assert.equal(aviso(l("call", { data_call: local(-30) }), undefined, agora)?.forte, true);
  assert.equal(aviso(l("call", { data_call: local(72) }), undefined, agora), null);
  assert.equal(aviso(l("call", { data_call: "a combinar" }), undefined, agora), null);
});
test("ordem na coluna: soltar entre dois cards fica entre os dois; sem posição vem depois, o mais novo primeiro", () => {
  const c = (id: string, posicao: number | null, dia = 1) => ({ id, posicao, created_at: `2026-12-0${dia}T00:00:00Z` });
  const col = [c("velho", null, 1), c("b", 2000), c("novo", null, 5), c("a", 1000)].sort(ordemColuna);
  assert.deepEqual(col.map(x => x.id), ["a", "b", "novo", "velho"]);
  assert.equal(posicaoNova(col, "b"), 1500);
  assert.equal(posicaoNova(col, "a"), 0);
  assert.equal(posicaoNova(col, "velho"), 3000);
  assert.equal(posicaoNova([], null), 1000);
});
test("parcelas: a soma fecha nos centavos e o mês curto não é pulado", () => {
  const p = parcelas(1000, 3, new Date(2027, 0, 31));
  assert.equal(Math.round(p.reduce((a, x) => a + x.valor, 0) * 100), 100000);
  assert.deepEqual(p.map(x => x.vencimento), ["2027-01-31", "2027-02-28", "2027-03-31"]);
  assert.equal(dataCall("2026-12-18T15:00"), "18/12 15:00"); assert.equal(dataCall("18h"), "18h");
});
test("a IA pediu ajuda: vai para 'esperando resposta' mesmo com a IA falando por último, até alguém da equipe responder", () => {
  const l = { agente_pausado: true, atendente: IA_PEDIU };
  assert.equal(grupoConversa(false, "agente", iaPediu(l, "agente")), "esperando");
  assert.equal(grupoConversa(false, "humano", iaPediu(l, "humano")), "aguardando");
  assert.equal(iaPediu({ agente_pausado: true, atendente: "Thalita" }, "agente"), false);
  assert.equal(nomeAtendente(IA_PEDIU), "a equipe");
  assert.equal(nomeAtendente("Thalita"), "Thalita");
});
test("call marcada pela IA: pede confirmação até alguém pôr o dia e a hora", () => {
  const l = { status: "call", created_at: "2026-12-14T10:00:00Z", reabordar_em: null, data_call: null as string | null, proximo_passo: "Confirmar call pedida à IA: 15/12/2026 (tarde). 16h, e-mail x@exemplo.com" };
  assert.deepEqual(aviso(l, undefined), { txt: "confirmar call", forte: true });
  assert.equal(callAConfirmar({ ...l, data_call: "2026-12-15T16:00" }), false);
  assert.equal(callAConfirmar({ ...l, proximo_passo: "mandar proposta" }), false);
  assert.equal(callAConfirmar({ ...l, status: "perdido" }), false);
});
test("arquivado: some do quadro e volta sozinho se houver mensagem depois, de qualquer lado", () => {
  const l = { arquivado_em: "2026-12-14T18:00:00Z" };
  assert.equal(estaArquivado({ arquivado_em: null }, []), false);
  assert.equal(estaArquivado({}, undefined), false);
  assert.equal(estaArquivado(l, undefined), true);
  assert.equal(estaArquivado(l, [{ em: "2026-12-08T10:00:00Z" }, { em: null }]), true);
  assert.equal(estaArquivado(l, [{ em: "2026-12-08T10:00:00Z" }, { em: "2026-12-14T18:05:00Z" }]), false);
});
