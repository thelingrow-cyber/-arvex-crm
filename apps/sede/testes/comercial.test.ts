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
