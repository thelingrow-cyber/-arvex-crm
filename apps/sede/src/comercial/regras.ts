// Regras puras da sala Comercial (sem banco): testadas em testes/comercial.test.ts.
import type { LeadV } from "./dados";

/** Quem moveu: e-mail de pessoa vira o nome antes do @; os robôs têm nome fixo. */
export function quemMoveu(por: string | null): { nome: string; ia: boolean } {
  if (!por || por === "system") return { nome: "sistema", ia: true };
  if (por === "pipeline-auto") return { nome: "Pipeline automática", ia: true };
  if (/agente|carol|sdr/i.test(por)) return { nome: "Agente SDR", ia: true };
  if (por.includes("@")) { const n = por.split("@")[0].replace(/[._-]+/g, " "); return { nome: n.charAt(0).toUpperCase() + n.slice(1), ia: false }; }
  return { nome: por, ia: false };
}

export const digitos = (t: string | null | undefined) => String(t ?? "").replace(/\D/g, "");
/** O mesmo casamento do CRM: dígitos iguais, com ou sem o 55. */
export const mesmoTel = (a: string | null | undefined, b: string | null | undefined) => {
  const x = digitos(a), y = digitos(b); return !!x && !!y && (x === y || x.replace(/^55/, "") === y.replace(/^55/, ""));
};
/** Telefone na tela só com o final (o número inteiro está no WhatsApp de quem atende). */
export const telCurto = (t: string | null) => { const d = digitos(t); return d ? "•••• " + d.slice(-4) : "sem telefone"; };

/**
 * De qual empresa é o lead, até os leads ganharem conta no banco (expert_mapa, SA-8):
 * decisão do Vitor 07/12 — sem expert ou Cindy → Cindy; o resto (Dr. Alex, outros) → histórico da ARVEX.
 */
export function daEmpresa(l: Pick<LeadV, "expert">, contaSlug: string): boolean {
  const e = (l.expert ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const cindy = !e || e.includes("cindy");
  if (contaSlug === "cindy") return cindy;
  if (contaSlug === "arvex") return !cindy;
  return false;
}

