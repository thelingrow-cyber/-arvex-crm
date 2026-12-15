// Resposta do CS com a Cindy de Bolso: regras puras (testadas em testes/cs.test.ts).
// A Sabrina cola o que a aluna mandou; a IA devolve a mensagem pronta e, se for o caso, um aviso só para ela.

export interface ContextoCs { nome?: string; etapa?: string; produto?: string | null; diasDesdeCompra?: number | null; obs?: string | null }

export const MAX_PERGUNTA = 3000;

/** Linha de contexto curta para a IA (sem telefone e sem nada além do que a ficha mostra). */
export function contextoTexto(c: ContextoCs): string {
  const p = [
    c.nome && `Aluno(a): ${c.nome.split(" ")[0]}`,
    c.produto && `Produto: ${c.produto}`,
    c.etapa && `Etapa no CS: ${c.etapa}`,
    c.diasDesdeCompra != null && `Comprou há ${c.diasDesdeCompra} ${c.diasDesdeCompra === 1 ? "dia" : "dias"}`,
    c.obs && `Anotações da Sabrina: ${c.obs.slice(0, 500)}`,
  ].filter(Boolean);
  return p.join(" · ");
}

/** Separa a mensagem pronta do aviso para a Sabrina (linha "Para você:" depois de "---"). */
export function separarResposta(bruto: string): { mensagem: string; aviso: string } {
  const t = String(bruto ?? "").replace(/\r/g, "").trim();
  const m = t.match(/\n\s*-{3,}\s*\n\s*(?:\*\*)?para voc[eê](?:\*\*)?\s*:?\s*(?:\*\*)?\s*([\s\S]*)$/i);
  if (!m || m.index === undefined) return { mensagem: limpar(t), aviso: "" };
  return { mensagem: limpar(t.slice(0, m.index)), aviso: m[1].trim() };
}

// WhatsApp não lê markdown de títulos; negrito duplo vira o simples do WhatsApp.
const limpar = (s: string) => s.replace(/^#+\s*/gm, "").replace(/\*\*(.+?)\*\*/g, "*$1*").trim();

/** Link do WhatsApp já com o texto (null sem telefone válido). */
export function zapComTexto(tel: string | null | undefined, texto: string): string | null {
  let d = String(tel ?? "").replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  if (d.length < 12) return null;
  return `https://wa.me/${d}?text=${encodeURIComponent(texto)}`;
}
