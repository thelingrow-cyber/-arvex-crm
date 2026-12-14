/* ============================================================================
 * ARVEX Call — canal-meet.js  (roda DENTRO da página do Meet, antes dela)
 * O Meet recebe as legendas por um canal de dados (WebRTC). Cada mensagem traz o
 * número da frase, a versão, o texto e o aparelho de quem falou: não duplica e não
 * troca o falante, que era o defeito de ler a legenda desenhada na tela.
 *
 * Regras: só LÊ; nunca pode quebrar o Meet (tudo em try/catch); não guarda nada.
 * Repassa para o content script por postMessage.
 *
 * Formato observado (não é API pública; se o Google mudar, o plano B é caption-parser.js):
 *   canal "captions"    { 1: { 1 aparelho, 2 nº da frase, 3 versão, 4 final, 6 texto } }
 *   canal "captions_v2" { 1: { 1 nº da frase, 2 versão, 3: { 2 final, 3 texto, 4 idioma, 6 aparelho } } }
 *   canal "collections" (comprimido) e a resposta de SyncMeetingSpaceCollections: lista de participantes
 *     participante = { 1 aparelho, 2 nome completo, 7 presente só em quem é você, 21 tela compartilhada, 29 nome exibido }
 * ========================================================================== */
(function (g) {
  "use strict";

  // ---------- leitor mínimo de protobuf ----------
  const utf8 = new TextDecoder("utf-8", { fatal: false });
  function varint(b, p) {
    let v = 0n, s = 0n;
    for (let i = 0; i < 10; i++) {
      if (p >= b.length) throw new Error("fim");
      const x = b[p++]; v |= BigInt(x & 127) << s; if (!(x & 128)) return [v, p]; s += 7n;
    }
    throw new Error("varint");
  }
  /** Campos de uma mensagem: { nº do campo: [valores] }; texto e submensagem ficam em bytes. */
  function campos(b) {
    const o = {}; let p = 0;
    while (p < b.length) {
      let t, v; [t, p] = varint(b, p);
      const n = Number(t >> 3n), tipo = Number(t & 7n);
      if (!n) throw new Error("campo 0");
      if (tipo === 0) [v, p] = varint(b, p);
      else if (tipo === 2) { let l; [l, p] = varint(b, p); const f = p + Number(l); if (f > b.length) throw new Error("tamanho"); v = b.subarray(p, f); p = f; }
      else if (tipo === 1) { v = null; p += 8; } else if (tipo === 5) { v = null; p += 4; } else throw new Error("tipo " + tipo);
      (o[n] ||= []).push(v);
    }
    return o;
  }
  const bytes = v => (v instanceof Uint8Array ? v : null);
  const sub = (o, ...ns) => { for (const n of ns) { const v = bytes(o?.[n]?.[0]); if (!v) return null; o = campos(v); } return o; };
  const txt = (o, n) => { const v = bytes(o?.[n]?.[0]); return v ? utf8.decode(v) : ""; };
  const num = (o, n) => { const v = o?.[n]?.[0]; return typeof v === "bigint" ? Number(v) : 0; };

  function lerLegenda(b, v2) {
    if (v2) {
      const ev = sub(campos(b), 1), c = ev && sub(ev, 3); if (!c) return null;
      return { canal: "v2", id: String(ev[1]?.[0] ?? ""), versao: num(ev, 2), final: num(c, 2) === 1, texto: txt(c, 3), idioma: txt(c, 4), quem: txt(c, 6) };
    }
    const c = sub(campos(b), 1); if (!c) return null;
    return { canal: "v1", id: String(c[2]?.[0] ?? ""), versao: num(c, 3), final: num(c, 4) === 1, texto: txt(c, 6), idioma: "", quem: txt(c, 1) };
  }
  const pessoas = lista => (lista || []).map(x => { const u = campos(x); return { quem: txt(u, 1), nome: txt(u, 29) || txt(u, 2), eu: !!txt(u, 7), tela: !!txt(u, 21) }; }).filter(u => u.quem && u.nome && !u.tela);
  /** "collections": chega uma pessoa por vez, quando entra. */
  function lerPessoasDoCanal(b) {
    return (campos(b)[1] || []).flatMap(x => { const w = sub(campos(x), 2, 13, 1); return w ? pessoas(w[2]) : []; });
  }
  /** Resposta da página ao entrar: a lista completa. */
  function lerPessoasDaLista(b) { const w = sub(campos(b), 2, 2); return w ? pessoas(w[2]) : []; }

  async function descomprimir(b) {
    const f = b[0] === 0x1f && b[1] === 0x8b ? "gzip" : (b[0] & 15) === 8 && ((b[0] << 8) | b[1]) % 31 === 0 ? "deflate" : null;
    if (!f) return b;
    return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream(f))).arrayBuffer());
  }

  const api = { campos, lerLegenda, lerPessoasDoCanal, lerPessoasDaLista, descomprimir };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  if (!g.RTCPeerConnection || g.__arvexCanal) return;
  g.__arvexCanal = true;

  // ---------- escuta ----------
  const manda = m => { try { g.postMessage({ arvexCall: 1, ...m }, g.location.origin); } catch { /* nunca atrapalha a página */ } };
  // quem já entrou fica guardado: o painel pode abrir depois (e pede de novo)
  const gente = new Map();
  const anota = ps => { if (!ps.length) return; for (const p of ps) gente.set(p.quem, p); manda({ t: "pessoas", pessoas: ps }); };
  g.addEventListener("message", e => { if (e.source === g && e.data?.arvexCallPede) manda({ t: "pessoas", pessoas: [...gente.values()] }); });

  const emBytes = async d => d instanceof ArrayBuffer ? new Uint8Array(d) : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : d instanceof Blob ? new Uint8Array(await d.arrayBuffer()) : null;
  const ouvidos = new WeakSet();
  function ouvir(canal) {
    try {
      if (!canal || ouvidos.has(canal)) return;
      const r = String(canal.label);
      if (!/^captions/.test(r) && r !== "collections") return;
      ouvidos.add(canal);
      let fila = Promise.resolve();   // descomprimir é assíncrono: a fila mantém a ordem
      canal.addEventListener("message", e => {
        fila = fila.then(async () => {
          const b = await emBytes(e.data); if (!b) return;
          if (r === "collections") return anota(lerPessoasDoCanal(await descomprimir(b)));
          const l = lerLegenda(await descomprimir(b), r !== "captions");
          if (l && l.texto && l.quem) manda({ t: "legenda", ...l });
        }).catch(() => {});
      });
      if (r !== "collections") manda({ t: "canal", nome: r });
    } catch { /* idem */ }
  }
  const P = g.RTCPeerConnection.prototype, conexoes = new WeakSet();
  const vigiar = pc => { try { if (!conexoes.has(pc)) { conexoes.add(pc); pc.addEventListener("datachannel", e => ouvir(e.channel)); } } catch { /* idem */ } };
  const criar = P.createDataChannel;
  P.createDataChannel = function (...a) { const c = criar.apply(this, a); vigiar(this); ouvir(c); return c; };
  for (const n of ["setRemoteDescription", "setLocalDescription", "createOffer", "createAnswer"]) {
    const f = P[n]; if (typeof f !== "function") continue;
    P[n] = function (...a) { vigiar(this); return f.apply(this, a); };
  }
  const buscar = g.fetch;
  g.fetch = function (...a) {
    const r = buscar.apply(this, a);
    r.then(x => {
      if (!/SyncMeetingSpaceCollections/.test(x.url || "")) return;
      return x.clone().text().then(t => anota(lerPessoasDaLista(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)))));
    }).catch(() => {});
    return r;
  };
})(typeof window !== "undefined" ? window : globalThis);
