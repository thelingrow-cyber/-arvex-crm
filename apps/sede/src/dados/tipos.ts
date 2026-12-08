// Tipos como o banco devolve. Fatia 0 (SA-1): contas, frentes, tarefas, salas. Fatia 1 (SA-3): funcionários, rotinas, ligações.
export type TipoConta = "arvex" | "cliente" | "pessoal";
export interface Conta { id: string; slug: string; nome: string; tipo: TipoConta; status: "ativa" | "bloqueada" }
export interface Frente { key: string; nome: string; cor: string; ordem: number; ativo: boolean; conta_id: string }
export type StatusTarefa = "aberto" | "fazendo" | "feito" | "congelado";
export interface Tarefa {
  id: string; frente: string; codigo: string; titulo: string; trilha: string | null;
  status: StatusTarefa; bloqueado_por: string | null; executor: string; responsavel: string | null;
  conta_id: string; sala_id: string | null; ordem: number; atualizado_em: string;
}
export interface Sala {
  id: string; conta_id: string; slug: string; nome: string; cor: string | null; ordem: number;
  coordenador: string | null; humano: string | null;
}
export interface Funcionario {
  id: string; slug: string; nome: string; cargo: string | null; etiqueta: string | null;
  tipo: "bot" | "especialista"; centro: boolean; sala_id: string | null;
  faz: string | null; entrega: string[] | null; pedidos: string[] | null; nunca_sozinho: string[] | null;
  canal: string | null; memoria: string | null; modelo: string | null; custo: string | null; fonte: string | null;
  status: "existente" | "desenho"; status_nota: string | null; cliente_id: string | null;
}
export interface Rotina { id: string; funcionario_id: string; descricao: string; quando: string | null; ligada: boolean; ligada_em: string | null }
export interface Ligacao { id: string; de_id: string; para_id: string; tipo: "coordenacao" | "passagem" | "parecer"; nota: string | null }
export interface Pessoa { id: string; nome: string }
export type TipoEvento = "comecou" | "terminou" | "esperando_ok" | "erro" | "nota";
export interface Evento { id: string; funcionario_id: string; tipo: TipoEvento; tarefa_codigo: string | null; resumo: string | null; criado_em: string }

/** Tudo o que a sede de uma conta lê. `semCadastro` = a fatia 1 (funcionários) ainda não está no banco. */
export interface DadosSede {
  frentes: Frente[]; tarefas: Tarefa[]; salas: Sala[];
  funcionarios: Funcionario[]; rotinas: Rotina[]; ligacoes: Ligacao[]; pessoas: Pessoa[]; eventos: Evento[];
  semCadastro: boolean;
}
