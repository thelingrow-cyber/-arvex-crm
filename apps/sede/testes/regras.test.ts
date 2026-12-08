// Testes das regras puras da sede (SA-3 · 3.6). Rodam no Node sem dependência: node --test testes/
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  saturacao, diasDesde, ultimaNaSala, passagens, contagem, travada, porCodigo,
  fraseEstado, statusFuncionario, juntar, angulos, saudacao, DIA, haQuanto, ultimoEvento, acimaDoTeto, segundaDe, saudeCliente,
} from "../src/regras/sede.ts";

const AGORA = Date.parse("2026-12-08T12:00:00Z");
const ha = (dias: number) => new Date(AGORA - dias * DIA).toISOString();
let n = 0;
const T = (codigo: string, sala: string | null, status = "aberto", bloq: string | null = null, dias = 0) => ({
  id: "t" + ++n, frente: codigo.slice(0, 2), codigo, titulo: codigo, trilha: null, status, bloqueado_por: bloq,
  executor: "eu", conta_id: "c", sala_id: sala, ordem: 0, atualizado_em: ha(dias),
}) as any;

test("FR-7: saturação = max(0,25; 1 − N/14); sem histórico fica no piso", () => {
  assert.equal(saturacao(0), 1);
  assert.equal(saturacao(7), 0.5);
  assert.equal(saturacao(14), 0.25);
  assert.equal(saturacao(54), 0.25);
  assert.equal(saturacao(null), 0.25);
  assert.ok(Math.abs(saturacao(3) - (1 - 3 / 14)) < 1e-12);
});

test("diasDesde: inteiro, nunca negativo, null sem data", () => {
  assert.equal(diasDesde(ha(3.9), AGORA), 3);
  assert.equal(diasDesde(new Date(AGORA + DIA).toISOString(), AGORA), 0);
  assert.equal(diasDesde(null, AGORA), null);
  assert.equal(diasDesde("lixo", AGORA), null);
});

test("ultimaNaSala: a mais recente de qualquer tarefa da sala; null sem histórico", () => {
  const ts = [T("A-1", "s1", "feito", null, 2), T("A-2", "s1", "aberto", null, 9), T("A-3", "s2", "aberto", null, 0)];
  assert.equal(ultimaNaSala(ts, "s1"), ha(2));
  assert.equal(ultimaNaSala(ts, "s9"), null);
});

test("AC-18: OF-14 (Comercial) espera OF-01 (Oferta) → exatamente uma passagem Oferta → Comercial", () => {
  const ts = [T("OF-01", "oferta"), T("OF-14", "comercial", "aberto", "OF-01"), T("OF-17", "comercial", "aberto", "OF-16"), T("OF-16", "comercial")];
  const p = passagens(ts);
  assert.equal(p.length, 1);
  assert.deepEqual(p[0], { de: "oferta", para: "comercial", itens: [{ bloqueia: "OF-01", espera: "OF-14" }] });
});

test("AC-18: ao concluir a OF-01 a passagem some", () => {
  const ts = [T("OF-01", "oferta", "feito"), T("OF-14", "comercial", "aberto", "OF-01")];
  assert.equal(passagens(ts).length, 0);
});

test("passagem: só entre salas diferentes, ambas abertas, com sala conhecida", () => {
  assert.equal(passagens([T("A", "s1"), T("B", "s1", "aberto", "A")]).length, 0, "mesma sala");
  assert.equal(passagens([T("A", null), T("B", "s1", "aberto", "A")]).length, 0, "bloqueadora sem sala");
  assert.equal(passagens([T("A", "s1"), T("B", null, "aberto", "A")]).length, 0, "travada sem sala");
  assert.equal(passagens([T("A", "s1"), T("B", "s2", "feito", "A")]).length, 0, "travada já feita");
  assert.equal(passagens([T("A", "s1", "congelado"), T("B", "s2", "aberto", "A")]).length, 0, "bloqueadora congelada");
  assert.equal(passagens([T("B", "s2", "aberto", "NAO-EXISTE")]).length, 0, "código inexistente");
  const duas = passagens([T("A", "s1"), T("B", "s2", "fazendo", "A"), T("C", "s2", "aberto", "A")]);
  assert.equal(duas.length, 1);
  assert.equal(duas[0].itens.length, 2);
});

test("contagem por status: travada conta como travada, não como a fazer", () => {
  const ts = [T("A", "s1"), T("B", "s1", "fazendo"), T("C", "s1", "aberto", "A"), T("D", "s1", "feito"), T("E", "s2")];
  assert.deepEqual(contagem(ts, "s1"), { aFazer: 1, fazendo: 1, travadas: 1, abertas: 3 });
  assert.equal(travada(ts[2], porCodigo(ts)), true);
});

test("AC-17: texto exato com 3 decisões e Oferta parada há 54 dias", () => {
  const f = fraseEstado({ decisoes: 3, salas: [{ nome: "Oferta", N: 54 }, { nome: "Comercial", N: 0 }], passagens: [{ de: "Oferta", para: "Comercial" }] });
  assert.equal(f, "A casa está esperando 3 decisões suas. A sala Oferta está parada há 54 dias.");
});

test("FR-17: cada regra do modelo fixo", () => {
  assert.equal(fraseEstado({ decisoes: 1, salas: [], passagens: [] }), "A casa está esperando 1 decisão sua.");
  assert.equal(fraseEstado({ decisoes: 0, salas: [{ nome: "Oferta", N: 5 }, { nome: "Entrega", N: 9 }], passagens: [] }), "A sala Entrega está parada há 9 dias.");
  assert.equal(fraseEstado({ decisoes: 0, salas: [], passagens: [{ de: "Oferta", para: "Comercial" }] }), "Oferta segura Comercial.");
  assert.equal(fraseEstado({ decisoes: 0, salas: [{ nome: "Oferta", N: 1 }], passagens: [] }), "Tudo andando hoje.");
});

test("FR-17: sala sem histórico nunca entra na frase; N < 3 também não", () => {
  assert.equal(fraseEstado({ decisoes: 0, salas: [{ nome: "Financeiro", N: null }, { nome: "Oferta", N: 2 }], passagens: [] }), "Tudo andando hoje.");
});

test("FR-17: no máximo duas frases; passagem entra quando sobra espaço", () => {
  assert.equal(
    fraseEstado({ decisoes: 0, salas: [{ nome: "Marketing", N: 4 }], passagens: [{ de: "Oferta", para: "Comercial" }] }),
    "A sala Marketing está parada há 4 dias. Oferta segura Comercial.",
  );
  assert.equal(
    fraseEstado({ decisoes: 2, salas: [{ nome: "Marketing", N: 4 }], passagens: [{ de: "Oferta", para: "Comercial" }] }),
    "A casa está esperando 2 decisões suas. A sala Marketing está parada há 4 dias.",
  );
});

test("FR-17: a sala que segura mais salas aparece, com as salas juntas", () => {
  const f = fraseEstado({ decisoes: 0, salas: [], passagens: [
    { de: "Marketing", para: "Entrega" }, { de: "Oferta", para: "Comercial" }, { de: "Oferta", para: "Marketing" }, { de: "Oferta", para: "Entrega" },
  ] });
  assert.equal(f, "Oferta segura Comercial, Marketing e Entrega.");
});

test("status do funcionário: honesto na fatia 1a (sem eventos, ninguém 'trabalhando')", () => {
  const rot = [{ id: "r1", funcionario_id: "m", descricao: "", quando: null, ligada: true, ligada_em: null }, { id: "r2", funcionario_id: "r", descricao: "", quando: null, ligada: false, ligada_em: null }];
  assert.deepEqual(statusFuncionario({ id: "m", status: "existente", tipo: "bot" }, rot), { st: "sem", on: true, rotulo: "rotina ligada · sem notícia" });
  assert.deepEqual(statusFuncionario({ id: "r", status: "existente", tipo: "bot" }, rot), { st: "sem", on: false, rotulo: "rotina desligada" });
  assert.equal(statusFuncionario({ id: "x", status: "desenho", tipo: "bot" }, rot).rotulo, "em desenho");
  assert.equal(statusFuncionario({ id: "y", status: "existente", tipo: "especialista" }, rot).rotulo, "chamado quando precisa");
});

test("utilitários", () => {
  assert.equal(juntar([]), "");
  assert.equal(juntar(["a"]), "a");
  assert.equal(juntar(["a", "b"]), "a e b");
  assert.deepEqual(angulos(4), [-90, 0, 90, 180]);
  assert.equal(saudacao(8), "Bom dia");
  assert.equal(saudacao(14), "Boa tarde");
  assert.equal(saudacao(21), "Boa noite");
  assert.equal(saudacao(2), "Boa noite");
});

const ev = (funcionario_id: string, tipo: string, minAtras: number) => ({ id: funcionario_id + tipo + minAtras, funcionario_id, tipo, tarefa_codigo: null, resumo: null, criado_em: new Date(AGORA - minAtras * 60_000).toISOString() }) as any;
const F = { id: "m", status: "existente", tipo: "bot" } as const;

test("FR-3 (1b): o último evento manda no status", () => {
  assert.equal(statusFuncionario(F, [], [ev("m", "comecou", 10)], AGORA).st, "trab");
  assert.equal(statusFuncionario(F, [], [ev("m", "esperando_ok", 30)], AGORA).st, "voce");
  assert.equal(statusFuncionario(F, [], [ev("m", "erro", 60)], AGORA).st, "erro");
  const t = statusFuncionario(F, [], [ev("m", "comecou", 50), ev("m", "terminou", 5)], AGORA);
  assert.deepEqual([t.st, t.rotulo], ["sem", "terminou há 5 min"]);
});

test("FR-3 (1b): evento velho não vale; começou há mais de 2 h não é 'trabalhando'", () => {
  assert.equal(statusFuncionario(F, [], [ev("m", "comecou", 180)], AGORA).rotulo, "sem rotina");
  assert.equal(statusFuncionario(F, [], [ev("m", "erro", 60 * 30)], AGORA).st, "sem");
  assert.equal(statusFuncionario({ ...F, status: "desenho" }, [], [ev("m", "comecou", 1)], AGORA).st, "trab", "evento real vence o 'em desenho'");
});

test("ultimoEvento e haQuanto", () => {
  assert.equal(ultimoEvento([ev("m", "comecou", 50), ev("m", "terminou", 5), ev("x", "erro", 1)], "m")!.tipo, "terminou");
  assert.equal(haQuanto(new Date(AGORA - 30_000).toISOString(), AGORA), "agora");
  assert.equal(haQuanto(new Date(AGORA - 3 * 3_600_000).toISOString(), AGORA), "há 3 h");
  assert.equal(haQuanto(new Date(AGORA - 2 * DIA).toISOString(), AGORA), "há 2 d");
});
test("FR-5 / AC-5: o sexto item humano de uma pessoa gera aviso; IA e item não humano não contam", () => {
  const it = (dono: string | null, humano = true) => ({ dono, humano });
  const cinco = [it("v"), it("v"), it("v"), it("v"), it("v"), it(null), it("v", false), it("g")];
  assert.equal(acimaDoTeto(cinco).size, 0);
  assert.deepEqual([...acimaDoTeto([...cinco, it("v")])], [["v", 6]]);
});

test("segundaDe: a segunda da semana, também no domingo", () => {
  assert.equal(segundaDe(new Date(2026, 11, 8)), "2026-12-07");   // terça
  assert.equal(segundaDe(new Date(2026, 11, 13)), "2026-12-07");  // domingo
  assert.equal(segundaDe(new Date(2026, 11, 7)), "2026-12-07");   // segunda
});
test("saúde do cliente (SA-12): parado, atenção, andando e em dia", () => {
  const c = (abertas: number, travadas: number, dias: number | null) => ({ abertas, travadas, atualizado_em: dias === null ? null : ha(dias) });
  assert.equal(saudeCliente(c(3, 0, 1), AGORA), "andando");
  assert.equal(saudeCliente(c(3, 1, 1), AGORA), "atencao");
  assert.equal(saudeCliente(c(3, 0, 4), AGORA), "atencao");
  assert.equal(saudeCliente(c(3, 0, 9), AGORA), "parado");
  assert.equal(saudeCliente(c(3, 0, null), AGORA), "parado");
  assert.equal(saudeCliente(c(0, 0, 30), AGORA), "em_dia");
});