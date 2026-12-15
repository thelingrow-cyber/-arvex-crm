// CS: resposta pronta com a Cindy de Bolso (separa mensagem e aviso, contexto curto, link do WhatsApp).
import { test } from "node:test";
import assert from "node:assert/strict";
import { contextoTexto, separarResposta, zapComTexto } from "../src/cs/regras.ts";

test("resposta: separa a mensagem do aviso para a Sabrina", () => {
  const r = separarResposta("Oi, Marina! A Cindy ensina começar pelo **desejo**.\n\n---\nPara você: ela está atrasada no D+4.");
  assert.equal(r.mensagem, "Oi, Marina! A Cindy ensina começar pelo *desejo*.");
  assert.equal(r.aviso, "ela está atrasada no D+4.");
  assert.deepEqual(separarResposta("**Para você:** confira o acesso\n"), { mensagem: "*Para você:* confira o acesso", aviso: "" });
  assert.deepEqual(separarResposta("Oi!\n---\n**Para você:** veja o pagamento"), { mensagem: "Oi!", aviso: "veja o pagamento" });
  assert.equal(separarResposta("## Título\nTexto").mensagem, "Título\nTexto");
  assert.deepEqual(separarResposta(""), { mensagem: "", aviso: "" });
});

test("contexto: só primeiro nome e o que a ficha mostra", () => {
  assert.equal(contextoTexto({ nome: "Marina Alves", etapa: "Campanha", produto: "Máquina Óptica", diasDesdeCompra: 1 }),
    "Aluno(a): Marina · Produto: Máquina Óptica · Etapa no CS: Campanha · Comprou há 1 dia");
  assert.equal(contextoTexto({}), "");
  assert.equal(contextoTexto({ obs: "x".repeat(900) }).length, "Anotações da Sabrina: ".length + 500);
});

test("WhatsApp: número brasileiro ganha 55 e o texto vai codificado", () => {
  assert.equal(zapComTexto("(11) 90000-0001", "oi & tchau"), "https://wa.me/5511900000001?text=oi%20%26%20tchau");
  assert.equal(zapComTexto("123", "oi"), null);
  assert.equal(zapComTexto(null, "oi"), null);
});
