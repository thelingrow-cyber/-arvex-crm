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

/** O "Para hoje" por aluno: um aviso por pessoa (quantos contatos vencidos e desde quando), não um por contato. Mais antigo primeiro. */
export interface ContatoPendente { cliente_cs_id: string; data_prevista: string | null; status: string }
const diaLocal = (agora: number) => { const d = new Date(agora), z = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
export function pendenciasPorAluno(cs: ContatoPendente[], agora = Date.now()): { id: string; atrasados: number; hoje: number; desde: string }[] {
  const h = diaLocal(agora), m = new Map<string, { id: string; atrasados: number; hoje: number; desde: string }>();
  for (const k of [...cs].filter(k => k.status === "pendente" && !!k.data_prevista && k.data_prevista.slice(0, 10) <= h).sort((a, b) => a.data_prevista!.localeCompare(b.data_prevista!))) {
    const dia = k.data_prevista!.slice(0, 10), p = m.get(k.cliente_cs_id) ?? { id: k.cliente_cs_id, atrasados: 0, hoje: 0, desde: dia };
    if (dia < h) p.atrasados++; else p.hoje++;
    m.set(k.cliente_cs_id, p);
  }
  return [...m.values()];
}

/** Busca por nome sem acento e sem caixa. */
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const casaNome = (nome: string, q: string) => !q.trim() || semAcento(nome).includes(semAcento(q.trim()));
