// node --test supabase/functions/_shared/coach-memoria.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { aprender, blocoMemoria, caber, MEMORIA_MAX, pedidoMemoria, semVazios } from "./coach-memoria.ts";

/** Banco e IA de mentira: guarda o que seria gravado. */
function cenario(atual: string, resposta: unknown, ok = true) {
  const gravado: any[] = []; let pedido = "";
  const admin = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: atual ? { texto: atual } : null }) }) }), upsert: async (x: any) => { gravado.push(x); return { error: null }; } }) };
  globalThis.fetch = (async (_u: string, o: any) => { pedido = JSON.parse(o.body).messages[0].content; return { ok, status: ok ? 200 : 500, json: async () => resposta }; }) as any;
  return { admin, gravado, pedido: () => pedido };
}
const ia = (text: string, stop_reason = "end_turn") => ({ stop_reason, content: [{ type: "text", text }] });

test("sem memória, nada entra no pedido da análise", () => { assert.equal(blocoMemoria(""), ""); assert.match(blocoMemoria("Vai bem: escuta"), /Vai bem: escuta/); });
test("a ficha nunca passa do limite nem corta frase no meio", () => {
  assert.equal(caber("linha boa aqui\nlinha que passa", 20), "linha boa aqui");
  assert.ok(caber("x".repeat(9000)).length <= MEMORIA_MAX);
});
test("título sem item sai da ficha", () => assert.equal(semVazios("Vai bem:\n- escuta\n\nAinda trava:\n\nComo prefere receber orientação:\n"), "Vai bem:\n- escuta"));
test("ficha vazia e data aparecem no pedido", () => assert.match(pedidoMemoria("", "n", "14/12/2026"), /14\/12\/2026[\s\S]*\(vazia\)/));
test("aprende: junta a novidade ao que já sabia e grava", async () => {
  const c = cenario("Ainda trava: preço cedo", ia("Vai bem: preço só depois da dor"));
  assert.equal(await aprender(c.admin, "k", "u1", "segurou o preço"), true);
  assert.match(c.pedido(), /Ainda trava: preço cedo[\s\S]*segurou o preço/); assert.equal(c.gravado[0].texto, "Vai bem: preço só depois da dor"); assert.equal(c.gravado[0].closer_id, "u1");
});
test("resposta cortada, igual, vazia ou com erro não estraga a ficha", async () => {
  for (const c of [cenario("A", ia("B", "max_tokens")), cenario("A", ia("A")), cenario("A", ia("")), cenario("A", {}, false)]) { assert.equal(await aprender(c.admin, "k", "u1", "n"), false); assert.equal(c.gravado.length, 0); }
});
test("banco fora do ar não derruba quem chamou; call sem dono não gera ficha", async () => {
  assert.equal(await aprender({ from() { throw new Error("fora"); } }, "k", "u1", "n"), false);
  assert.equal(await aprender({}, "k", null, "n"), false);
});
