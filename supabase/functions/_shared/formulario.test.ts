import assert from "node:assert/strict";
import { test } from "node:test";
import { lerFormulario, telefone } from "./formulario.ts";
const q = (id: string, tipo: string, titulo: string, answer: unknown) => ({ question: { question_id: id, question_type: tipo, question_title: titulo }, answer });
const corpo = (raw_answers: unknown[], form_name = "Aplicação Máquina Óptica") => ({ form: { form_name }, respondent: { raw_answers } });

test("formulário novo: nome, telefone e loja pelo tipo e pelo título", () => {
  const r = lerFormulario(corpo([q("z1", "name", "Qual é o seu <b>nome</b>?", "Maria Teste"), q("z2", "phone", "Seu WhatsApp", { country: "55", phone: "85 90000-0001" }), q("z3", "name", "Qual o @ da sua loja?", "@oticateste"), q("z4", "radio", "Faturamento mensal?", ["Até 30 mil"]), q("z5", "rating", "Compromisso", 5)]))!;
  assert.deepEqual([r.nome, r.tel, r.formulario], ["Maria Teste", "5585900000001", "Aplicação Máquina Óptica"]);
  assert.equal(r.obs, "Qual o @ da sua loja: @oticateste | Faturamento mensal: Até 30 mil | Compromisso: 5");
});
test("formulário antigo continua entrando só pelos códigos", () => {
  const r = lerFormulario({ respondent: { raw_answers: [{ question: { question_id: "015f6a58f57a" }, answer: "João Teste" }, { question: { question_id: "x2sckxc03maq" }, answer: { country: "55", phone: "85900000002" } }, { question: { question_id: "xbun8ezavigg" }, answer: "@x" }] } })!;
  assert.deepEqual([r.nome, r.tel, r.obs], ["João Teste", "5585900000002", "@ da loja: @x"]);
});
test("loja antes do nome não vira o nome da pessoa", () => assert.equal(lerFormulario(corpo([q("a", "name", "Nome da ótica", "Ótica X"), q("b", "name", "Seu nome", "Ana")]))!.nome, "Ana"));
test("pergunta desconhecida não se perde e resposta vazia não entra", () => {
  const r = lerFormulario(corpo([q("a", "novo_tipo", "Cidade", { label: "Fortaleza" }), q("b", "text", "Vazia", "")]))!;
  assert.deepEqual([r.nome, r.tel, r.obs], ["Aplicação sem nome", "", "Cidade: Fortaleza"]); assert.equal(lerFormulario({}), null); assert.equal(lerFormulario(corpo([])), null);
});
test("só o mapa de respostas, sem raw_answers", () => assert.equal(lerFormulario({ respondent: { answers: { "Seu nome": "Bia", WhatsApp: "(85) 90000-0003" } } })!.tel, "5585900000003"));
test("telefone", () => { assert.equal(telefone("85 90000-0001"), "5585900000001"); assert.equal(telefone({ country: "55", phone: "5585900000001" }), "5585900000001"); assert.equal(telefone("123"), ""); assert.equal(telefone({ country: "351", phone: "912345678" }), "351912345678"); });
