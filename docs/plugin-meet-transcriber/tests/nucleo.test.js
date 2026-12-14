const test = require("node:test"), assert = require("node:assert/strict"), zlib = require("node:zlib");
const C = require("../canal-meet.js"), N = require("../nucleo-call.js"), X = require("./proto.js");
const L = (b, v2) => C.lerLegenda(b, v2);

test("canal: lê a frase, a versão, quem falou e o idioma nos dois formatos", () => {
  assert.deepEqual(L(X.v1("sp/d/1", 77, 3, "Olá, tudo bem?")), { canal: "v1", id: "77", versao: 3, final: false, texto: "Olá, tudo bem?", idioma: "", quem: "sp/d/1" });
  assert.deepEqual(L(X.v2("sp/d/2", 9007199254740993n, 4, "Faturamos R$ 50 mil", "pt-BR", 1), true), { canal: "v2", id: "9007199254740993", versao: 4, final: true, texto: "Faturamos R$ 50 mil", idioma: "pt-BR", quem: "sp/d/2" });
});
test("canal: lista de pessoas, comprimida ou não, e lixo não passa", async () => {
  const b = X.canal([X.pessoa("sp/d/1", "Thalita Souza", true), X.pessoa("sp/d/2", "João da Ótica")]);
  const esperado = [{ quem: "sp/d/1", nome: "Thalita Souza", eu: true, tela: false }, { quem: "sp/d/2", nome: "João da Ótica", eu: false, tela: false }];
  for (const z of [b, new Uint8Array(zlib.gzipSync(b)), new Uint8Array(zlib.deflateSync(b))]) assert.deepEqual(C.lerPessoasDoCanal(await C.descomprimir(z)), esperado);
  assert.deepEqual(C.lerPessoasDaLista(X.lista([X.pessoa("sp/d/1", "Thalita Souza", true)])), [esperado[0]]);
  assert.throws(() => C.campos(new Uint8Array([255, 255, 255])));
});
const nova = () => { const n = N.criar({ meuNome: "Thalita" }); n.pessoa({ quem: "a", nome: "Thalita Souza", eu: true }); n.pessoa({ quem: "b", nome: "João" }); return n; };
const fala = (n, q, id, v, t, em, canal = "v2") => n.legenda({ canal, id: String(id), versao: v, texto: t, quem: q }, em);

test("frase que cresce não duplica; versão velha atrasada não apaga a nova; falantes não se misturam", () => {
  const n = nova();
  fala(n, "a", 1, 1, "Qual o", 0); fala(n, "a", 1, 3, "Qual o ticket médio de vocês?", 900); fala(n, "a", 1, 2, "Qual o ticket", 950);
  fala(n, "b", 1, 1, "É quinhentos", 2000); fala(n, "a", 2, 1, "Boa.", 3000); fala(n, "a", 3, 1, "E a base?", 4000);
  assert.equal(n.texto(), "[00:00:00] Thalita: Qual o ticket médio de vocês?\n[00:00:02] João: É quinhentos\n[00:00:03] Thalita: Boa. E a base?");
});
test("os dois canais juntos: vale o novo e nada aparece duas vezes", () => {
  const n = nova();
  fala(n, "a", 5, 1, "Bom dia, João", 100, "v1"); fala(n, "a", 8, 1, "Bom dia, João", 200); fala(n, "a", 5, 2, "Bom dia, João, tudo bem?", 300, "v1");
  assert.equal(n.texto(), "[00:00:00] Thalita: Bom dia, João");
});
test("nome que o canal não disse: descobre pela legenda da tela; sem nada, vira Participante", () => {
  const n = N.criar({ meuNome: "Thalita" });
  fala(n, "x", 1, 1, "A loja tem doze anos no mesmo ponto", 0); fala(n, "y", 2, 1, "Que legal, parabéns pela loja", 1000);
  assert.match(n.texto(), /Participante 1: A loja[\s\S]*Participante 2: Que legal/);
  n.nomePelaTela([{ speaker: "João", text: "A loja tem doze anos no mesmo ponto" }, { speaker: "Você", text: "Que legal, parabéns pela loja" }]);
  assert.equal(n.texto(), "[00:00:00] João: A loja tem doze anos no mesmo ponto\n[00:00:01] Thalita: Que legal, parabéns pela loja");
});
test("perguntas: marca só o que quem vende perguntou, e a mão manda mais que o automático", () => {
  const n = nova();
  fala(n, "b", 1, 1, "Meu ticket é 500 e faturo 40 mil", 0); assert.equal(n.faltam().length, N.PERGUNTAS.length);
  for (const [i, t] of ["Além de você, quem mais participa dessa decisão?", "Qual a média de faturamento por mês?", "Qual o ticket médio de vocês?", "Quantos clientes vocês têm no cadastro?", "O que você já comprou antes que não funcionou?", "Se continuar como está por mais 12 meses, o que acontece com a loja?", "De tudo que eu falei, o que mais fez sentido pra você?"].entries()) fala(n, "a", 10 + i, 1, t, 1000 * i);
  assert.deepEqual(n.faltam(), []);
  n.marcar("ticket", false); fala(n, "a", 30, 1, "E o ticket?", 9000); assert.deepEqual(n.faltam().map(p => p.id), ["ticket"]);
});
test("dicas: preço antes das perguntas, monólogo de 2 min (um aham não quebra) e quem fala demais", () => {
  let n = nova(); fala(n, "a", 1, 1, "Então, o investimento é de quatro mil", 0); assert.equal(n.dica(1000).id, "preco"); assert.equal(n.dica(60000), null);
  n = nova(); for (let i = 0; i <= 13; i++) fala(n, "a", i, 1, "explicando a entrega número " + i, i * 10000); fala(n, "b", 99, 1, "aham", 65000);
  assert.equal(n.dica(131000).id, "monologo"); fala(n, "b", 100, 1, "entendi mas como funciona isso", 132000); fala(n, "a", 50, 1, "funciona assim", 134000); assert.equal(n.dica(135000), null);
  n = nova(); fala(n, "a", 1, 1, "palavra ".repeat(350), 0); fala(n, "b", 2, 1, "resposta ".repeat(60), 1000); assert.equal(n.dica(60000).id, "equilibrio");
});
test("a call recarregada continua de onde parou", () => {
  const n = nova(); fala(n, "a", 1, 1, "Bom dia", 0); const m = N.criar(JSON.parse(JSON.stringify(n.estado)));
  fala(m, "a", 1, 2, "Bom dia, João", 500); assert.equal(m.texto(), "[00:00:00] Thalita: Bom dia, João");
});
