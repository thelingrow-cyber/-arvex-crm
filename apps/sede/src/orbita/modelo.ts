// Do banco para o desenho (SA-3 · 3.3): junta salas, tarefas, funcionários e regras num modelo só, que a Órbita e a Lista leem.
import type { DadosSede, Funcionario } from "../dados/tipos";
import {
  angulos, contagem, diasDesde, fraseEstado, passagens, porCodigo, saturacao, statusFuncionario, ultimaNaSala,
  type Contagem, type Passagem, type St,
} from "../regras/sede.ts";

export interface Membro {
  id: string; nome: string; cargo: string; humano: boolean; esp: boolean; bot: boolean;
  st: St; on: boolean; rotulo: string; f?: Funcionario;
}
export interface SalaM {
  id: string; nome: string; cor: string; ang: number; humano: string | null;
  coordenador: string | null; N: number | null; sat: number; c: Contagem;
  luas: Membro[]; membros: Membro[]; vc: number; travadaPor: string[]; // códigos que travam esta sala
}
export interface ModeloSede {
  centro: Membro | null; decisoes: number; salas: SalaM[]; passagens: Passagem[];
  /** ligações entre funcionários: parecer e passagem (a coordenação é a linha até o centro da sala) */
  ligacoes: { de: string; para: string; tipo: "parecer" | "passagem" }[];
  frase: string; semSala: number; semCadastro: boolean;
}

const PALETA = ["#A99BE0", "#79A8E0", "#D9A3C4", "#9CC97F", "#C9C27F", "#8FB5B5", "#E0A98B", "#8BC9D9", "#B9C98B"];
const TIPO = { bot: "funcionário", especialista: "especialista" } as const;

export function montarModelo(d: DadosSede, agora = Date.now()): ModeloSede {
  const idx = porCodigo(d.tarefas);
  const nome = (id: string | null) => (id && d.pessoas.find(p => p.id === id)?.nome) || null;
  const membroF = (f: Funcionario): Membro => {
    const s = statusFuncionario(f, d.rotinas, d.eventos ?? [], agora);
    return { id: f.id, nome: f.nome, cargo: (f.cargo ?? TIPO[f.tipo as "bot" | "especialista"] ?? "funcionário") + (f.de_fora ? ` · da ${f.de_fora}` : ""), humano: false, esp: f.tipo === "especialista", bot: f.tipo !== "especialista", ...s, f };
  };
  const ps = passagens(d.tarefas, idx);
  const angs = angulos(d.salas.length);
  // fatia 1b: decisões = funcionários esperando seu OK (pelo último evento); a fila do OK por pessoa chega na 1c (SA-7).
  // Especialista só aparece na Órbita enquanto trabalha (evento "começou" recente).
  const todos = d.funcionarios.map(membroF);
  // fatia 1c: com a fila do OK no banco, o número vem dela (itens de quem está logado); antes, dos funcionários esperando OK
  const decisoes = d.fila ? d.fila.filter(i => i.status === "esperando").length : todos.filter(m => m.st === "voce").length;
  const salas: SalaM[] = d.salas.map((s, i) => {
    const N = diasDesde(ultimaNaSala(d.tarefas, s.id), agora);
    const fs = todos.filter(m => m.f!.sala_id === s.id && !m.f!.centro);
    const luas = fs.filter(m => m.bot || m.st === "trab");
    const coord = nome(s.coordenador);
    const humanos: Membro[] = s.coordenador ? [{ id: s.coordenador, nome: coord ?? "coordenador", cargo: "coordenador da sala", humano: true, esp: false, bot: false, st: "sem", on: true, rotulo: "humano" }] : [];
    const travadaPor = [...new Set(ps.filter(p => p.para === s.id).flatMap(p => p.itens.map(x => x.bloqueia)))];
    return {
      // cor fora do formato #RRGGBB não quebra o canvas: cai na paleta
      id: s.id, nome: s.nome, cor: s.cor && /^#[0-9a-f]{6}$/i.test(s.cor) ? s.cor : PALETA[i % PALETA.length], ang: angs[i], humano: s.humano,
      coordenador: coord, N, sat: saturacao(N), c: contagem(d.tarefas, s.id, idx),
      luas, membros: [...humanos, ...luas], vc: luas.filter(l => l.st === "voce").length, travadaPor,
    };
  });
  const centroF = d.funcionarios.find(f => f.centro);
  const nomeSala = (id: string) => salas.find(s => s.id === id)?.nome ?? "?";
  const frase = fraseEstado({
    decisoes,
    salas: salas.map(s => ({ nome: s.nome, N: s.N })),
    passagens: ps.map(p => ({ de: nomeSala(p.de), para: nomeSala(p.para) })),
  });
  const ligacoes = d.ligacoes.filter(l => l.tipo !== "coordenacao").map(l => ({ de: l.de_id, para: l.para_id, tipo: l.tipo as "parecer" | "passagem" }));
  const semSala = d.tarefas.filter(t => !t.sala_id && t.status !== "feito" && t.status !== "congelado").length;
  return { centro: centroF ? todos.find(m => m.id === centroF.id)! : null, decisoes, salas, passagens: ps, ligacoes, frase, semSala: d.salas.length ? semSala : 0, semCadastro: d.semCadastro };
}

/** Texto do estado de uma sala, igual na Órbita e na Lista. */
export function estadoSala(s: SalaM): string {
  if (s.N === null) return "ninguém aqui ainda";
  if (s.N >= 3) return `${s.N}d parada`;
  return `${s.c.abertas} aberta${s.c.abertas === 1 ? "" : "s"}`;
}
