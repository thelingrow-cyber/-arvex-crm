// Testes da registrar-evento (SA-5 · 4.3), no Node: node --test supabase/functions/registrar-evento/tratar.test.ts
// O isolamento entre contas no banco está em supabase/tests/fatia1/eventos_tokens.sql (pgTAP, local e ensaio).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tratar, tokenDe, type Pedido, type PedidoOk } from "./tratar.ts";

const URL = "https://x.supabase.co/functions/v1/registrar-evento";
const pedido = (corpo: unknown, headers: Record<string, string> = { "x-arvex-token": "arvx_abc" }, method = "POST") =>
  new Request(URL, { method, headers, body: method === "POST" ? (typeof corpo === "string" ? corpo : JSON.stringify(corpo)) : undefined });
const espiao = (volta: Awaited<ReturnType<Parameters<typeof tratar>[1]>> = { id: "ev-1" }) => {
  const chamadas: Pedido[] = [];
  return { chamadas, rpc: async (p: Pedido) => { chamadas.push(p); return volta; } };
};

test("201 com token válido; resumo e tarefa aparados", async () => {
  const e = espiao();
  const r = await tratar(pedido({ tipo: "comecou", resumo: "  roteiro  ", tarefa: "OF-13" }), e.rpc);
  assert.equal(r.status, 201);
  assert.deepEqual(await r.json(), { id: "ev-1" });
  assert.deepEqual(e.chamadas, [{ p_token: "arvx_abc", p_tipo: "comecou", p_resumo: "roteiro", p_tarefa: "OF-13" }]);
});

test("conta e funcionário no corpo são ignorados: só o token vai ao banco (CRIT-6)", async () => {
  const e = espiao();
  await tratar(pedido({ tipo: "nota", conta: "cindy", conta_id: "x", funcionario: "gerente", funcionario_id: "y" }), e.rpc);
  assert.deepEqual(Object.keys(e.chamadas[0]).sort(), ["p_resumo", "p_tarefa", "p_tipo", "p_token"]);
});

test("401 sem token ou com token fora do formato; o banco nem é chamado", async () => {
  for (const h of [{}, { "x-arvex-token": "qualquer" }, { authorization: "Bearer eyJhbGciOi.jwt.qualquer" }] as Record<string, string>[]) {
    const e = espiao();
    const r = await tratar(pedido({ tipo: "nota" }, h), e.rpc);
    assert.equal(r.status, 401); assert.equal(e.chamadas.length, 0);
  }
});

test("token também pelo Authorization: Bearer arvx_…", () => {
  assert.equal(tokenDe(pedido({}, { authorization: "Bearer arvx_xyz" })), "arvx_xyz");
});

test("401 quando o banco recusa o token (inválido ou revogado)", async () => {
  const r = await tratar(pedido({ tipo: "nota" }), espiao({ erro: { code: "AX401" } }).rpc);
  assert.equal(r.status, 401);
});

test("429 no limite por minuto", async () => {
  const r = await tratar(pedido({ tipo: "nota" }), espiao({ erro: { code: "AX429" } }).rpc);
  assert.equal(r.status, 429);
});

test("400 para tipo fora da lista, JSON quebrado ou corpo que não é objeto", async () => {
  for (const c of [{ tipo: "hackeou" }, {}, "{quebrado", "[1,2]", "null"]) {
    const e = espiao();
    const r = await tratar(pedido(c), e.rpc);
    assert.equal(r.status, 400); assert.equal(e.chamadas.length, 0);
  }
});

test("413 para corpo grande; 405 para GET; 204 para OPTIONS", async () => {
  assert.equal((await tratar(pedido({ tipo: "nota", resumo: "x".repeat(5000) }), espiao().rpc)).status, 413);
  assert.equal((await tratar(pedido(null, {}, "GET"), espiao().rpc)).status, 405);
  assert.equal((await tratar(new Request(URL, { method: "OPTIONS" }), espiao().rpc)).status, 204);
});

test("500 genérico sem vazar a mensagem do banco", async () => {
  const r = await tratar(pedido({ tipo: "nota" }), espiao({ erro: { code: "XX000", message: "detalhe interno" } }).rpc);
  assert.equal(r.status, 500);
  assert.doesNotMatch(await r.text(), /detalhe interno/);
});
test("pedido_ok (SA-7): vai para registrar_item_ok com para, título e quem decide", async () => {
  const ok: PedidoOk[] = [];
  const r = await tratar(pedido({ tipo: "pedido_ok", para: "gabriel", titulo: " Proposta do cliente ", decide: "ia_resolve", conta: "cindy" }), espiao().rpc, async p => { ok.push(p); return { id: "ok-1" }; });
  assert.equal(r.status, 201);
  assert.deepEqual(ok, [{ p_token: "arvx_abc", p_para: "gabriel", p_titulo: "Proposta do cliente", p_detalhe: null, p_tarefa: null, p_tipo: "ia_resolve" }]);
});

test("pedido_ok: sem para ou título → 400; pessoa fora da conta → 422", async () => {
  const nada = async () => ({ id: "x" });
  assert.equal((await tratar(pedido({ tipo: "pedido_ok", titulo: "x" }), espiao().rpc, nada)).status, 400);
  assert.equal((await tratar(pedido({ tipo: "pedido_ok", para: "vitor" }), espiao().rpc, nada)).status, 400);
  assert.equal((await tratar(pedido({ tipo: "pedido_ok", para: "ninguem", titulo: "x" }), espiao().rpc, async () => ({ erro: { code: "AX404" } }))).status, 422);
});
test("resolvido: tira o item do próprio funcionário (200 com quantos saíram); sem título é 400", async () => {
  const vistos: unknown[] = [];
  const rpcRes = async (p: unknown) => { vistos.push(p); return { n: 1 }; };
  const r = await tratar(pedido({ tipo: "resolvido", titulo: "  Ótica X: conexão caída ", nota: "voltou às 10:15", conta: "outra" }), espiao().rpc, undefined, rpcRes);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { resolvidos: 1 });
  assert.deepEqual(vistos, [{ p_token: "arvx_abc", p_titulo: "Ótica X: conexão caída", p_nota: "voltou às 10:15" }]);
  assert.equal((await tratar(pedido({ tipo: "resolvido" }), espiao().rpc, undefined, rpcRes)).status, 400);
  const semToken = await tratar(pedido({ tipo: "resolvido", titulo: "x" }), espiao().rpc, undefined, async () => ({ erro: { code: "AX401" } }));
  assert.equal(semToken.status, 401);
});
test("placar: grava o placar do próprio funcionário (200); vazio é 400; corta em 600 letras", async () => {
  const vistos: unknown[] = [];
  const rpcPl = async (p: unknown) => { vistos.push(p); return { n: 1 }; };
  const r = await tratar(pedido({ tipo: "placar", placar: "  7 dias: 40 respostas · 1,2 mi tokens ", funcionario: "outro" }), espiao().rpc, undefined, undefined, rpcPl);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { atualizado: 1 });
  assert.deepEqual(vistos, [{ p_token: "arvx_abc", p_placar: "7 dias: 40 respostas · 1,2 mi tokens" }]);
  assert.equal((await tratar(pedido({ tipo: "placar" }), espiao().rpc, undefined, undefined, rpcPl)).status, 400);
  await tratar(pedido({ tipo: "placar", placar: "x".repeat(900) }), espiao().rpc, undefined, undefined, rpcPl);
  assert.equal((vistos[1] as { p_placar: string }).p_placar.length, 600);
  const semToken = await tratar(pedido({ tipo: "placar", placar: "x" }), espiao().rpc, undefined, undefined, async () => ({ erro: { code: "AX401" } }));
  assert.equal(semToken.status, 401);
});
