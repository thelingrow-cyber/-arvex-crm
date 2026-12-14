// Monta mensagens no formato que o Meet manda (só para os testes). Serve no Node e dentro da página falsa.
(function (g) {
  const vi = n => { const o = []; let v = BigInt(n); do { let b = Number(v & 127n); v >>= 7n; if (v) b |= 128; o.push(b); } while (v); return o; };
  const N = (f, n) => [...vi(f << 3), ...vi(n)], B = (f, b) => [...vi((f << 3) | 2), ...vi(b.length), ...b], S = (f, s) => B(f, [...new TextEncoder().encode(s)]);
  const v1 = (q, id, v, t) => new Uint8Array(B(1, [...S(1, q), ...N(2, id), ...N(3, v), ...N(4, 0), ...S(6, t), ...N(8, 5)]));
  const v2 = (q, id, v, t, lang = "pt-BR", fim = 0) => new Uint8Array([...B(1, [...N(1, id), ...N(2, v), ...B(3, [...(fim ? N(2, 1) : []), ...S(3, t), ...S(4, lang), ...S(5, lang), ...S(6, q), ...N(9, 1)])]), ...B(6, N(1, 123456789012))]);
  const pessoa = (q, nome, eu) => [...S(1, q), ...S(2, nome), ...N(4, 1), ...(eu ? S(7, "uuid") : []), ...S(29, nome)];
  const canal = ps => new Uint8Array(B(1, B(2, B(13, B(1, [...B(1, N(1, 9)), ...ps.flatMap(p => B(2, p))])))));
  const lista = ps => new Uint8Array(B(2, B(2, [...B(1, N(1, 9)), ...ps.flatMap(p => B(2, p))])));
  const api = { v1, v2, pessoa, canal, lista };
  if (typeof module !== "undefined") module.exports = api; else g.Proto = api;
})(typeof window !== "undefined" ? window : globalThis);
