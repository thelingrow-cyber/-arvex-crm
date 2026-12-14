// Regras puras das calls (sem banco): testadas em testes/calls.test.ts.
export type Resultado = "ganhou" | "perdeu" | "aberto";
export const NOME_RESULTADO: Record<Resultado, string> = { ganhou: "Fechou", aberto: "Vai pensar", perdeu: "Não fechou" };
export const DIMENSOES: { id: string; nome: string }[] = [
  { id: "rapport", nome: "Conexão" }, { id: "diagnostico", nome: "Diagnóstico" }, { id: "escuta", nome: "Escuta" }, { id: "transicao", nome: "Hora de apresentar" },
  { id: "valor", nome: "Valor" }, { id: "objecoes", nome: "Objeções" }, { id: "controle", nome: "Condução" }, { id: "fechamento", nome: "Fechamento" },
];
export const nota = (n: number | null | undefined) => (n === null || n === undefined ? "–" : n.toFixed(1).replace(".", ","));

export interface Fala { t: number; nome: string; texto: string; vende: boolean }
/** Lê a transcrição do ARVEX Call ("[00:01:20] Nome: fala"). As antigas, sem esse formato, devolvem lista vazia e a tela mostra o texto puro. */
export function falas(transcricao: string): Fala[] {
  const vende = /^\(Quem vende nesta call: (.+?)\./.exec(transcricao)?.[1] ?? "";
  if (!vende) return [];
  return transcricao.split("\n").flatMap(l => {
    const m = /^\[(\d+):(\d\d):(\d\d)\] ([^:]+): (.*)$/.exec(l); if (!m) return [];
    return [{ t: +m[1] * 3600 + +m[2] * 60 + +m[3], nome: m[4], texto: m[5], vende: m[4] === vende }];
  });
}
export interface Medidas { minha: number; duracao: number; monologo: number; perguntas: number }
/** Contado na transcrição: quanto quem vende falou, a maior fala seguida (s) e quantas perguntas fez. */
export function medir(fs: Fala[]): Medidas | null {
  if (!fs.some(f => f.vende) || !fs.some(f => !f.vende)) return null;
  const pal = (f: Fala) => f.texto.split(/\s+/).filter(Boolean).length;
  const eu = fs.filter(f => f.vende).reduce((a, f) => a + pal(f), 0), tudo = fs.reduce((a, f) => a + pal(f), 0);
  let monologo = 0, ini: number | null = null;
  fs.forEach((f, i) => {
    // "aham", "entendi" no meio não é troca de vez: só interrompe com 4 palavras ou mais
    if (f.vende) { ini ??= f.t; monologo = Math.max(monologo, Math.min(fs[i + 1]?.t ?? Infinity, f.t + Math.max(3, pal(f) / 2)) - ini); }
    else if (pal(f) >= 4) ini = null;
  });
  const ult = fs[fs.length - 1];
  return { minha: tudo ? eu / tudo : 0, duracao: ult.t + pal(ult) / 2.5, monologo, perguntas: fs.filter(f => f.vende).reduce((a, f) => a + (f.texto.match(/\?/g)?.length ?? 0), 0) };
}
export const minSeg = (s: number) => { const t = Math.round(s), r = t % 60; return t < 60 ? `${t} s` : `${Math.floor(t / 60)} min${r && t < 600 ? ` ${r} s` : ""}`; };

type ComNota = { status: string; nota_geral: number | null; scores: Record<string, number> | null };
/** Últimas 5 analisadas contra as 5 anteriores, e o ponto mais baixo das últimas 5. Lista da mais nova para a mais velha. */
export function evolucao(calls: ComNota[]) {
  const cs = calls.filter(c => c.status === "done" && c.nota_geral !== null), m = (x: ComNota[]) => (x.length ? x.reduce((a, c) => a + c.nota_geral!, 0) / x.length : null);
  const ult = cs.slice(0, 5), ant = cs.slice(5, 10);
  const porDim = DIMENSOES.map(d => { const v = ult.map(c => c.scores?.[d.id]).filter((x): x is number => typeof x === "number"); return { ...d, media: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }; }).filter(d => d.media !== null);
  return { n: ult.length, media: m(ult), antes: ant.length >= 3 ? m(ant) : null, pior: porDim.length ? porDim.reduce((a, b) => (b.media! < a.media! ? b : a)) : null };
}
/** Análise que parou: mais de 5 min sem terminar, ou erro. Aí a tela oferece pedir de novo. */
export const travou = (c: { status: string; created_at: string }, agora = Date.now()) => c.status === "error" || (c.status !== "done" && agora - Date.parse(c.created_at) > 300_000);
