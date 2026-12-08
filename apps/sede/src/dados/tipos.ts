// Tipos da fatia 0 (SA-1): contas, frentes e tarefas como o banco devolve.
export type TipoConta = "arvex" | "cliente" | "pessoal";
export interface Conta { id: string; slug: string; nome: string; tipo: TipoConta; status: "ativa" | "bloqueada" }
export interface Frente { key: string; nome: string; cor: string; ordem: number; ativo: boolean; conta_id: string }
export interface Tarefa {
  id: string; frente: string; codigo: string; titulo: string; trilha: string | null;
  status: "aberto" | "fazendo" | "feito" | "congelado"; bloqueado_por: string | null;
  conta_id: string; sala_id: string | null; ordem: number;
}
export interface Sala { id: string; conta_id: string; slug: string; nome: string; cor: string | null; ordem: number }
