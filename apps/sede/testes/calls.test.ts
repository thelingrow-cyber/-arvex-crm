// Calls: leitura da transcrição do ARVEX Call, medidas contadas e evolução.
import { test } from "node:test";
import assert from "node:assert/strict";
import { evolucao, falas, medir, minSeg, travou } from "../src/comercial/callsRegras.ts";

const T = "(Quem vende nesta call: Thalita. Lead: Dr. João. Transcrito da legenda automática do Meet.)\n[00:00:00] Thalita: Oi! Tudo bem? Qual o ticket: alto ou baixo?\n[00:00:10] João: Tudo bem sim, fica perto de quinhentos\n[00:00:20] Thalita: Deixa eu explicar\n[00:01:00] João: aham\n[00:01:02] Thalita: são quatro meses\n[01:02:20] João: entendi, e quanto custa tudo isso";
test("transcrição: separa quem vende do lead; texto antigo não vira medida", () => {
  const f = falas(T); assert.equal(f.length, 6); assert.deepEqual([f[0].vende, f[1].vende, f[5].t], [true, false, 3740]); assert.equal(f[0].texto, "Oi! Tudo bem? Qual o ticket: alto ou baixo?");
  assert.deepEqual(falas("Oi\nTudo bem"), []); assert.equal(medir([]), null);
});
test("medidas: perguntas, parte falada e maior fala (um aham não interrompe; silêncio não conta)", () => {
  const m = medir(falas(T))!; assert.equal(m.perguntas, 2); assert.equal(m.monologo, 45); assert.ok(m.minha > 0.4 && m.minha < 0.6); assert.equal(minSeg(45), "45 s"); assert.equal(minSeg(130), "2 min 10 s"); assert.equal(minSeg(59.8), "1 min");
});
test("evolução: últimas 5 contra as anteriores só com 3 ou mais; ponto mais baixo", () => {
  const c = (n: number) => ({ status: "done", nota_geral: n, scores: { rapport: n, fechamento: n - 2 } });
  const e = evolucao([{ status: "pending", nota_geral: null, scores: null }, ...[6, 6, 6, 6, 6, 4, 4, 4].map(c)]);
  assert.equal(e.media, 6); assert.equal(e.antes, 4); assert.equal(e.pior!.id, "fechamento"); assert.equal(evolucao([c(5), c(5)]).antes, null); assert.equal(evolucao([]).media, null);
});
test("análise travada: erro, ou 5 minutos sem terminar", () => {
  const em = (ms: number) => new Date(Date.now() - ms).toISOString();
  assert.equal(travou({ status: "pending", created_at: em(60_000) }), false); assert.equal(travou({ status: "processing", created_at: em(400_000) }), true);
  assert.equal(travou({ status: "error", created_at: em(0) }), true); assert.equal(travou({ status: "done", created_at: em(9e6) }), false);
});
