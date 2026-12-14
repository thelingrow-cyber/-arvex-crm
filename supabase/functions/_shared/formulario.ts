// Lê a resposta de QUALQUER formulário do Respondi. Antes a função procurava dez códigos de pergunta de um formulário só:
// quando a Black ganhou um formulário novo, nenhuma aplicação entrou (zero leads do Respondi desde 18/11/2026).
// Aqui vale o tipo e o título da pergunta, e o que não for reconhecido vai para a observação: nada se perde.
export interface Lido { nome: string; tel: string; obs: string; formulario: string }
type Pergunta = { question_id?: string; question_title?: string; question_type?: string; title?: string; type?: string };
type Resposta = { question?: Pergunta; answer?: unknown };

const limpo = (v: unknown) => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export function texto(v: unknown): string {
  if (v == null) return "";
  if (Array.isArray(v)) return v.map(texto).filter(Boolean).join(", ");
  if (typeof v === "object") { const o = v as Record<string, unknown>; return o.phone ? telefone(v) : texto(o.label ?? o.value ?? o.text ?? o.answer ?? Object.values(o)); }
  return limpo(v);
}
/** Só dígitos, com DDI. Devolve "" quando não é um telefone inteiro. */
export function telefone(v: unknown): string {
  const o = v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null;
  const d = (x: unknown) => String(x ?? "").replace(/\D/g, "");
  let n = o ? d(o.phone ?? o.number) : d(v); const pais = o ? d(o.country) : "";
  if (pais && n && !(n.startsWith(pais) && n.length > 11)) n = pais + n;
  if (!pais && (n.length === 10 || n.length === 11)) n = "55" + n;
  return n.length >= 12 && n.length <= 15 ? n : "";
}

const ANTIGO: Record<string, [string, string]> = { "015f6a58f57a": ["name", "Nome"], x2sckxc03maq: ["phone", "WhatsApp"], xbun8ezavigg: ["text", "@ da loja"], xeljido7mzb: ["radio", "Colaboradores"], xbx99fbcapm: ["radio", "Perfil"], xqk9eo3025bh: ["radio", "Faturamento"], x22e7kijok7w: ["radio", "Desafio"], xh05c2mb06aw: ["radio", "Tempo"], xzkxhk6sw1i: ["text", "Trava"], x1v402tyug49: ["rating", "Comprometimento (de 5)"] };

export function lerFormulario(corpo: unknown): Lido | null {
  const c = (corpo ?? {}) as { form?: { form_name?: string; name?: string }; respondent?: { raw_answers?: Resposta[]; answers?: Record<string, unknown> } };
  const brutas = c.respondent?.raw_answers;
  const rs = Array.isArray(brutas) && brutas.length
    ? brutas.map(r => { const q = r.question ?? {}, a = ANTIGO[q.question_id ?? ""]; return { tipo: String(q.question_type ?? q.type ?? a?.[0] ?? "").toLowerCase(), titulo: a?.[1] ?? limpo(q.question_title ?? q.title), v: r.answer }; })
    : Object.entries(c.respondent?.answers ?? {}).map(([titulo, v]) => ({ tipo: "", titulo: limpo(titulo), v }));
  const com = rs.filter(r => texto(r.v)); if (!com.length) return null;
  const rTel = com.find(r => r.tipo === "phone" && telefone(r.v)) ?? com.find(r => !!r.v && typeof r.v === "object" && "phone" in (r.v as object) && telefone(r.v)) ?? com.find(r => /whats|telefone|celular/i.test(r.titulo) && telefone(r.v));
  const ehLoja = (t: string) => /loja|[óo]tica|empresa|instagram|@/i.test(t);
  const rNome = com.find(r => r.tipo === "name" && !ehLoja(r.titulo)) ?? com.find(r => /nome/i.test(r.titulo) && !ehLoja(r.titulo)) ?? com.find(r => r.tipo === "name");
  const obs = com.filter(r => r !== rTel && r !== rNome).map(r => (r.titulo ? r.titulo.replace(/[:?*\s]+$/, "").slice(0, 80) + ": " : "") + texto(r.v)).join(" | ").slice(0, 3000);
  return { nome: (rNome ? texto(rNome.v) : "").slice(0, 120) || "Aplicação sem nome", tel: rTel ? telefone(rTel.v) : "", obs, formulario: limpo(c.form?.form_name ?? c.form?.name).slice(0, 80) };
}
