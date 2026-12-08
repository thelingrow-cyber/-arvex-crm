// Regras puras da sede (SA-3 · 3.4 e 3.5). Sem React, sem banco, sem relógio escondido: o "agora" entra por parâmetro.
// Fontes: spec §3.2-B — FR-3 (status), FR-7 (sala que esfria), FR-17 (frase de estado), FR-18 (passagens travadas).
// Só `import type` aqui: os testes rodam este arquivo direto no Node (node --test testes/).
import type { Evento, Funcionario, Rotina, Tarefa } from "../dados/tipos";

export const DIA = 86_400_000;

/** Tarefa aberta = ainda vai ser feita (congelada e feita não contam). */
export const aberta = (t: Pick<Tarefa, "status">) => t.status === "aberto" || t.status === "fazendo";

/** Dias inteiros desde uma data; null quando não há data. */
export function diasDesde(iso: string | null | undefined, agora: number): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  return Math.max(0, Math.floor((agora - ms) / DIA));
}

/** Última atualização de qualquer tarefa da sala (aberta ou não): é o "histórico" da sala. */
export function ultimaNaSala(tarefas: Tarefa[], salaId: string): string | null {
  let ult: string | null = null;
  for (const t of tarefas) if (t.sala_id === salaId && (!ult || t.atualizado_em > ult)) ult = t.atualizado_em;
  return ult;
}

/** FR-7: saturação = max(0,25; 1 − N/14). Sala sem nenhum histórico (N = null) fica no piso. */
export function saturacao(N: number | null): number {
  if (N === null) return 0.25;
  return Math.max(0.25, 1 - N / 14);
}

/** Índice código → tarefa. */
export const porCodigo = (tarefas: Tarefa[]) => new Map(tarefas.map(t => [t.codigo, t]));

/** Tarefa travada: aberta, com bloqueado_por apontando para uma tarefa ainda aberta. */
export function travada(t: Tarefa, idx: Map<string, Tarefa>): boolean {
  if (!aberta(t) || !t.bloqueado_por) return false;
  const b = idx.get(t.bloqueado_por);
  return !!b && aberta(b);
}

export interface Contagem { aFazer: number; fazendo: number; travadas: number; abertas: number }
/** Quantos itens a sala tem em cada status (o "essencial" do AC-2). */
export function contagem(tarefas: Tarefa[], salaId: string, idx = porCodigo(tarefas)): Contagem {
  const c: Contagem = { aFazer: 0, fazendo: 0, travadas: 0, abertas: 0 };
  for (const t of tarefas) {
    if (t.sala_id !== salaId || !aberta(t)) continue;
    c.abertas++;
    if (travada(t, idx)) c.travadas++;
    else if (t.status === "fazendo") c.fazendo++;
    else c.aFazer++;
  }
  return c;
}

export interface Passagem { de: string; para: string; itens: { bloqueia: string; espera: string }[] }
/**
 * FR-18 / AC-18: linha da sala X para a sala Y se e somente se existe tarefa aberta da sala Y com
 * bloqueado_por apontando para tarefa aberta da sala X, e X ≠ Y. A sala vem de sala_id, nunca da trilha.
 */
export function passagens(tarefas: Tarefa[], idx = porCodigo(tarefas)): Passagem[] {
  const m = new Map<string, Passagem>();
  for (const t of tarefas) {
    if (!t.sala_id || !travada(t, idx)) continue;
    const b = idx.get(t.bloqueado_por!)!;
    if (!b.sala_id || b.sala_id === t.sala_id) continue;
    const k = b.sala_id + ">" + t.sala_id;
    const p = m.get(k) ?? { de: b.sala_id, para: t.sala_id, itens: [] };
    p.itens.push({ bloqueia: b.codigo, espera: t.codigo });
    m.set(k, p);
  }
  return [...m.values()];
}

export type St = "trab" | "voce" | "erro" | "sem";
export interface StatusF { st: St; on: boolean; rotulo: string }
/** "agora", "há 5 min", "há 3 h", "há 2 d". */
export function haQuanto(iso: string, agora: number): string {
  const min = Math.max(0, Math.floor((agora - Date.parse(iso)) / 60_000));
  return min < 1 ? "agora" : min < 60 ? `há ${min} min` : min < 1440 ? `há ${Math.floor(min / 60)} h` : `há ${Math.floor(min / 1440)} d`;
}

/** Último evento do funcionário (os eventos chegam em qualquer ordem). */
export function ultimoEvento(eventos: Evento[], funcionarioId: string): Evento | undefined {
  let u: Evento | undefined;
  for (const e of eventos) if (e.funcionario_id === funcionarioId && (!u || e.criado_em > u.criado_em)) u = e;
  return u;
}

const H = 3_600_000;
/**
 * FR-3: status do funcionário. Com evento recente (fatia 1b), o evento manda:
 * começou há ≤ 2 h → trabalhando; esperando_ok → esperando seu OK; erro ≤ 24 h → erro; terminou/nota ≤ 24 h → terminou.
 * Sem evento recente, o que se sabe de verdade: se é desenho e se a rotina está ligada. Ninguém "trabalha" por suposição.
 */
export function statusFuncionario(f: Pick<Funcionario, "id" | "status" | "tipo">, rotinas: Rotina[], eventos: Evento[] = [], agora = Date.now()): StatusF {
  const e = ultimoEvento(eventos, f.id);
  if (e) {
    const idade = agora - Date.parse(e.criado_em), quando = haQuanto(e.criado_em, agora);
    if (e.tipo === "comecou" && idade <= 2 * H) return { st: "trab", on: true, rotulo: `trabalhando · começou ${quando}` };
    if (e.tipo === "esperando_ok" && idade <= 7 * 24 * H) return { st: "voce", on: true, rotulo: `esperando seu OK · ${quando}` };
    if (e.tipo === "erro" && idade <= 24 * H) return { st: "erro", on: true, rotulo: `erro ${quando}` };
    if ((e.tipo === "terminou" || e.tipo === "nota") && idade <= 24 * H) return { st: "sem", on: true, rotulo: `terminou ${quando}` };
  }
  if (f.status === "desenho") return { st: "sem", on: false, rotulo: "em desenho" };
  const rs = rotinas.filter(r => r.funcionario_id === f.id);
  if (rs.some(r => r.ligada)) return { st: "sem", on: true, rotulo: "rotina ligada · sem notícia" };
  if (rs.length) return { st: "sem", on: false, rotulo: "rotina desligada" };
  return { st: "sem", on: false, rotulo: f.tipo === "especialista" ? "chamado quando precisa" : "sem rotina" };
}

/** "a", "a e b", "a, b e c". */
export function juntar(xs: string[]): string {
  if (xs.length <= 1) return xs.join("");
  return xs.slice(0, -1).join(", ") + " e " + xs[xs.length - 1];
}

export interface EntradaEstado {
  decisoes: number;
  salas: { nome: string; N: number | null }[];
  passagens: { de: string; para: string }[]; // nomes das salas
}
/**
 * FR-17 / AC-17: frase de estado por modelo fixo, sem IA, no máximo duas frases, nesta ordem:
 * 1. decisões esperando a pessoa; 2. a sala com histórico mais fria, se N ≥ 3; 3. passagem travada; 4. "Tudo andando hoje."
 */
export function fraseEstado(e: EntradaEstado): string {
  const fr: string[] = [];
  if (e.decisoes > 0) fr.push(e.decisoes === 1 ? "A casa está esperando 1 decisão sua." : `A casa está esperando ${e.decisoes} decisões suas.`);
  const fria = e.salas.filter(s => s.N !== null && s.N >= 3).sort((a, b) => b.N! - a.N!)[0];
  if (fria) fr.push(`A sala ${fria.nome} está parada há ${fria.N} dias.`);
  if (fr.length < 2 && e.passagens.length) {
    // a sala que segura mais salas; empate: a que aparece primeiro
    const por = new Map<string, string[]>();
    for (const p of e.passagens) por.set(p.de, [...(por.get(p.de) ?? []), p.para]);
    const [de, paras] = [...por.entries()].sort((a, b) => b[1].length - a[1].length)[0];
    fr.push(`${de} segura ${juntar(paras)}.`);
  }
  return fr.length ? fr.slice(0, 2).join(" ") : "Tudo andando hoje.";
}

/** Saudação pela hora local. */
export function saudacao(hora: number): string {
  return hora < 5 ? "Boa noite" : hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
}

/** Ângulos das salas na órbita (graus), começando em cima, para 1 a 9 salas. */
export function angulos(n: number): number[] {
  return Array.from({ length: n }, (_, i) => -90 + (i * 360) / n);
}

/** FR-5 / AC-5: teto de itens humanos por pessoa na semana. Devolve quem passou do teto e com quantos. A IA (dono null) não conta. */
export const TETO_HUMANO = 5;
export function acimaDoTeto(itens: { dono: string | null; humano: boolean }[], teto = TETO_HUMANO): Map<string, number> {
  const n = new Map<string, number>();
  for (const i of itens) if (i.humano && i.dono) n.set(i.dono, (n.get(i.dono) ?? 0) + 1);
  return new Map([...n].filter(([, c]) => c > teto));
}

/** Segunda-feira (AAAA-MM-DD) da semana de uma data, no horário local. */
export function segundaDe(d: Date): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7), 12);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}

/** Saúde do cliente na sala Clientes (SA-12, modelo do CS): parado = ninguém mexe há 7+ dias ou nunca mexeu;
 *  atenção = tem trava ou está há 3+ dias sem mexer; andando = o resto. Sem nada aberto, "em dia". */
export type Saude = "andando" | "atencao" | "parado" | "em_dia";
export function saudeCliente(c: { abertas: number; travadas: number; atualizado_em: string | null }, agora: number): Saude {
  const N = diasDesde(c.atualizado_em, agora);
  if (!c.abertas) return "em_dia";
  if (N === null || N >= 7) return "parado";
  if (c.travadas > 0 || N >= 3) return "atencao";
  return "andando";
}

/** Até 9 salas cabem na órbita; acima disso, a lista é a vista principal (emenda-03). */
export const MAX_ORBITA = 9;
