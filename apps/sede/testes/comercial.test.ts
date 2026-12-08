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
  assert.equal(grupoConversa(false, "lead"), "ia");
  assert.equal(grupoConversa(true, "lead"), "esperando");
  assert.equal(grupoConversa(true, "humano"), "aguardando");
});
