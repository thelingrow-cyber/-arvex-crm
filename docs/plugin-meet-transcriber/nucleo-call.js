/* ============================================================================
 * ARVEX Call — nucleo-call.js: o registro da call, sem tela e sem rede.
 * Junta as frases do canal do Meet (ou da tela, no plano B), dá nome a quem falou,
 * mede o equilíbrio da conversa e diz o que ainda falta perguntar.
 * As regras vêm do roteiro da casa: docs/crm/sales-coach/conhecimento/roteiro-call.md
 * ========================================================================== */
(function (g) {
  "use strict";
  const palavras = t => (String(t || "").match(/[\p{L}\p{N}]+/gu) || []).length;
  const limpo = t => String(t || "").replace(/\s+/g, " ").trim();
  const semAcento = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  /** O que não pode faltar (roteiro, itens 1, 2 e 7). A marca é automática quando a pergunta aparece na fala de quem vende. */
  const PERGUNTAS = [
    { id: "decisor", nome: "Quem mais decide", dica: "Além de você, quem mais participa dessa decisão?", re: /quem mais (participa|decide|vai decidir)|(decide|decisao|resolve)\w* (sozinh|junto|com (alguem|socio|espos|marido))|tem (socio|socia)/ },
    { id: "faturamento", nome: "Faturamento por mês", dica: "Qual a média de faturamento por mês?", re: /fatura|melhor mes do ano|oculos por semana|vende\w* por mes/ },
    { id: "ticket", nome: "Ticket médio", dica: "Qual o ticket médio de vocês?", re: /ticket|valor medio (da|de|por) venda/ },
    { id: "base", nome: "Clientes no cadastro", dica: "Quantos clientes vocês têm no cadastro?", re: /cliente\w*[^.?!]{0,40}(cadastr|base)|(cadastr|base)[^.?!]{0,40}cliente|quantos (clientes|cadastros)/ },
    { id: "tentou", nome: "O que já tentou", dica: "O que você já comprou antes (curso, mentoria, agência) que não funcionou?", re: /ja (tentou|comprou|fez|contratou|investiu)|(curso|mentoria|agencia)[^.?!]{0,40}(antes|funcion)/ },
    { id: "custo", nome: "O custo de não mudar", dica: "Se continuar como está por mais 12 meses, o que acontece com a loja?", re: /continuar[^.?!]{0,30}(como esta|assim|desse jeito)|te custou|quanto[^.?!]{0,30}(perde|perdeu|perdendo|deixa de)|o que acontece com a (loja|otica)/ },
    { id: "sentido", nome: "O que mais fez sentido", dica: "De tudo que eu falei, o que mais fez sentido pra você?", re: /(o que|oque)[^.?!]{0,20}mais fez sentido|que mais te chamou/ },
  ];
  const DESCOBERTA = ["decisor", "faturamento", "ticket", "base", "tentou", "custo"];
  const PRECO = /\b(o investimento (e|fica|do|da)|o valor (do programa|da mentoria|e de|fica)|o programa (custa|fica)|a mentoria (custa|fica))\b/;
  const MONOLOGO_MS = 120000;   // "nada de monólogo acima de 2 minutos"

  function criar(inicial) {
    const r = Object.assign({ frases: [], nomes: {}, eu: null, meuNome: "", marcadas: {}, v2: false, fonte: "" }, inicial || {});
    let indice = new Map(r.frases.map((f, i) => [f.k, i]));
    const outros = () => { const o = {}; let n = 0; for (const f of r.frases) if (!r.nomes[f.q] && f.q !== r.eu && !(f.q in o)) o[f.q] = ++n; return o; };

    function pessoa(p) {
      if (!p || !p.quem) return;
      if (p.nome && !/^(você|voce|you)$/i.test(p.nome)) r.nomes[p.quem] = limpo(p.nome);
      if (p.eu) r.eu = p.quem;
    }
    /** Grava ou atualiza uma frase. `k` é a identidade dela; versão antiga que chega atrasada é ignorada. */
    function frase(x, agora) {
      const t = limpo(x.texto); if (!t || !x.quem) return false;
      const i = indice.get(x.k);
      if (i !== undefined) {
        const f = r.frases[i];
        if (f.q === "nome:?" && x.quem !== f.q) { f.q = x.quem; f.t = ""; }   // o nome chegou depois da primeira palavra
        if ((x.versao || 0) < (f.v || 0) || (f.t === t)) return false;
        f.t = t; f.v = x.versao || 0; f.at = agora;
      } else {
        indice.set(x.k, r.frases.length);
        r.frases.push({ k: x.k, q: x.quem, t, v: x.versao || 0, ini: agora, at: agora });
      }
      if (souEu(x.quem)) marcarSozinho(t);
      return true;
    }
    function legenda(l, agora) {
      if (l.canal === "v2" && !r.v2) {   // os dois canais trazem a mesma fala: o novo vale, o começo repetido do antigo sai
        r.v2 = true;
        const n = r.frases.filter(f => !(f.k.startsWith("v1:") && agora - f.ini < 8000));
        if (n.length !== r.frases.length) { r.frases.splice(0, r.frases.length, ...n); indice = new Map(r.frases.map((f, i) => [f.k, i])); }
      }
      if (l.canal === "v1" && r.v2) return false;
      r.fonte = "canal";
      return frase({ k: l.canal + ":" + l.quem + ":" + l.id, quem: l.quem, texto: l.texto, versao: l.versao }, agora);
    }
    /** A tela mostra o nome e o texto: serve para descobrir o nome de um aparelho que o canal não disse. */
    function nomePelaTela(linhas) {
      for (const l of linhas) {
        const t = semAcento(limpo(l.text)); if (!l.speaker || t.length < 12) continue;
        for (let i = r.frases.length - 1, n = 0; i >= 0 && n < 12; i--, n++) {
          const f = r.frases[i], ft = semAcento(f.t);
          if (!(ft.endsWith(t.slice(-40)) || t.endsWith(ft.slice(-40)) || (ft.length >= 12 && t.startsWith(ft.slice(0, 40))))) continue;
          if (/^(você|voce|you)$/i.test(l.speaker)) r.eu ||= f.q; else if (!r.nomes[f.q]) r.nomes[f.q] = limpo(l.speaker);
          break;
        }
      }
    }
    const souEu = q => q === r.eu || (!!r.meuNome && !!r.nomes[q] && semAcento(r.nomes[q]).split(" ")[0] === semAcento(r.meuNome).split(" ")[0]);
    function nome(q, o) { return souEu(q) ? (r.meuNome || r.nomes[q] || "Você") : r.nomes[q] || "Participante " + ((o || outros())[q] || 1); }

    function marcarSozinho(t) { const s = semAcento(t); for (const p of PERGUNTAS) if (r.marcadas[p.id] === undefined && p.re.test(s)) r.marcadas[p.id] = true; }
    const marcar = (id, v) => { r.marcadas[id] = v; };

    /** Falas seguidas da mesma pessoa viram uma só. */
    function falas() {
      const o = outros(), out = [];
      for (const f of r.frases) {
        const u = out[out.length - 1];
        if (u && u.q === f.q) { u.t += " " + f.t; u.at = f.at; } else out.push({ q: f.q, nome: nome(f.q, o), eu: souEu(f.q), t: f.t, ini: f.ini, at: f.at });
      }
      return out;
    }
    function texto() {
      const fs = falas(); if (!fs.length) return "";
      const z = n => String(n).padStart(2, "0"), hora = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return z(Math.floor(s / 3600)) + ":" + z(Math.floor(s / 60) % 60) + ":" + z(s % 60); };
      return fs.map(f => "[" + hora(f.ini - fs[0].ini) + "] " + f.nome + ": " + f.t).join("\n");
    }
    function medidas(agora) {
      let meu = 0, total = 0; for (const f of r.frases) { const n = palavras(f.t); total += n; if (souEu(f.q)) meu += n; }
      // monólogo em curso: desde quando só quem vende fala (um "aham" do outro lado não quebra)
      let ini = null, ult = 0;
      for (let i = r.frases.length - 1; i >= 0; i--) { const f = r.frases[i]; if (souEu(f.q)) { ini = f.ini; ult = Math.max(ult, f.at); } else if (palavras(f.t) >= 3) break; }
      return { total, minhaParte: total ? meu / total : 0, monologoMs: ini !== null && agora - ult < 8000 ? agora - ini : 0 };
    }
    const faltam = () => PERGUNTAS.filter(p => !r.marcadas[p.id]);
    /** A dica do momento (uma só, a mais importante) ou null. */
    function dica(agora) {
      const m = medidas(agora);
      const f = faltam().filter(p => DESCOBERTA.includes(p.id));
      const recente = r.frases.filter(x => souEu(x.q) && agora - x.at < 30000).map(x => semAcento(x.t)).join(" ");
      if (f.length >= 2 && PRECO.test(recente)) return { id: "preco", texto: "Antes do preço, falta perguntar: " + f.slice(0, 3).map(p => p.nome.toLowerCase()).join(", ") + "." };
      if (m.monologoMs >= MONOLOGO_MS) return { id: "monologo", texto: "Você fala há " + Math.floor(m.monologoMs / 60000) + " min sem parar. Faça uma pergunta: isso faz sentido pro teu caso?" };
      if (m.total >= 400 && m.minhaParte > 0.65) return { id: "equilibrio", texto: "Você falou " + Math.round(m.minhaParte * 100) + "% até aqui. Devolva a palavra com uma pergunta." };
      return null;
    }
    return { estado: r, pessoa, legenda, frase, nomePelaTela, souEu, falas, texto, medidas, faltam, marcar, dica };
  }
  const api = { criar, PERGUNTAS, palavras, MONOLOGO_MS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  g.ArvexNucleoCall = api;
})(typeof window !== "undefined" ? window : globalThis);
