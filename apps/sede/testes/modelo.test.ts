// Testes do modelo da Órbita (SA-3 · QA): do banco para o desenho.
import { test } from "node:test";
import assert from "node:assert/strict";
import { montarModelo, estadoSala } from "../src/orbita/modelo.ts";

const AGORA = Date.parse("2026-12-08T12:00:00Z"), DIA = 86_400_000;
const ha = (d: number) => new Date(AGORA - d * DIA).toISOString();
const sala = (id: string, nome: string, ordem: number, cor: string | null = "#A99BE0") => ({ id, conta_id: "c", slug: id, nome, cor, ordem, coordenador: id === "oferta" ? "p1" : null, humano: null });
const tarefa = (codigo: string, sala_id: string | null, status = "aberto", bloq: string | null = null, dias = 0) =>
  ({ id: codigo, frente: "OF", codigo, titulo: codigo, trilha: null, status, bloqueado_por: bloq, executor: "eu", conta_id: "c", sala_id, ordem: 0, atualizado_em: ha(dias) });
const func = (id: string, sala_id: string | null, o: Record<string, unknown> = {}) => ({
  id, slug: id, nome: id, cargo: null, etiqueta: null, tipo: "bot", centro: false, sala_id, faz: null, entrega: null, pedidos: null, nunca_sozinho: null,
  canal: null, memoria: null, modelo: null, custo: null, fonte: null, status: "existente", status_nota: null, cliente_id: null, ...o,
});
const base = (extra: Record<string, unknown> = {}) => ({
  frentes: [], salas: [sala("oferta", "Oferta", 1), sala("comercial", "Comercial", 2, "vermelho"), sala("fin", "Financeiro", 3)],
  tarefas: [tarefa("OF-01", "oferta", "aberto", null, 54), tarefa("OF-14", "comercial", "aberto", "OF-01", 1), tarefa("OF-99", null)],
  funcionarios: [func("gerente", "fin", { centro: true }), func("maestro", "comercial"), func("teo", "comercial", { tipo: "especialista" })],
  rotinas: [{ id: "r", funcionario_id: "maestro", descricao: "x", quando: null, ligada: true, ligada_em: null }],
  ligacoes: [{ id: "l", de_id: "teo", para_id: "maestro", tipo: "parecer", nota: null }, { id: "l2", de_id: "maestro", para_id: "gerente", tipo: "coordenacao", nota: null }],
  pessoas: [{ id: "p1", nome: "Vitor" }], semCadastro: false, ...extra,
}) as any;

test("modelo: frase de estado, passagem e esfriamento a partir das tarefas", () => {
  const m = montarModelo(base(), AGORA);
  assert.equal(m.frase, "A sala Oferta está parada há 54 dias. Oferta segura Comercial.");
  assert.deepEqual(m.passagens.map(p => [p.de, p.para]), [["oferta", "comercial"]]);
  const [of, co, fi] = m.salas;
  assert.equal(of.N, 54); assert.equal(of.sat, 0.25); assert.equal(estadoSala(of), "54d parada");
  assert.equal(fi.N, null); assert.equal(estadoSala(fi), "ninguém aqui ainda");
  assert.deepEqual(co.travadaPor, ["OF-01"]);
  assert.equal(co.c.travadas, 1);
});

test("modelo: Gerente no centro, fora das luas; especialista só aparece quando trabalha", () => {
  const m = montarModelo(base(), AGORA);
  assert.equal(m.centro?.id, "gerente");
  assert.ok(m.salas.every(s => !s.luas.some(l => l.id === "gerente")));
  assert.deepEqual(m.salas[1].luas.map(l => l.id), ["maestro"]);
  assert.equal(m.salas[1].luas[0].rotulo, "rotina ligada · sem notícia");
});

test("modelo: coordenador humano entra como membro da sala, com nome do perfil", () => {
  const m = montarModelo(base(), AGORA);
  assert.equal(m.salas[0].coordenador, "Vitor");
  assert.deepEqual(m.salas[0].membros.map(x => [x.nome, x.humano]), [["Vitor", true]]);
});

test("modelo: cor fora do formato cai na paleta; coordenação não vira linha entre funcionários", () => {
  const m = montarModelo(base(), AGORA);
  assert.match(m.salas[1].cor, /^#[0-9A-F]{6}$/i);
  assert.notEqual(m.salas[1].cor, "vermelho");
  assert.deepEqual(m.ligacoes, [{ de: "teo", para: "maestro", tipo: "parecer" }]);
});

test("modelo: tarefa aberta sem sala é contada no aviso (AC-21: nunca numa sala por suposição)", () => {
  const m = montarModelo(base(), AGORA);
  assert.equal(m.semSala, 1);
  assert.ok(m.salas.every(s => s.c.abertas <= 1));
});

test("modelo: sem o cadastro da fatia 1, a sede abre sem luas e avisa", () => {
  const m = montarModelo(base({ funcionarios: [], rotinas: [], ligacoes: [], semCadastro: true }), AGORA);
  assert.equal(m.semCadastro, true);
  assert.equal(m.centro, null);
  assert.ok(m.salas.every(s => !s.luas.length));
});