// Tipos como o banco devolve. Fatia 0 (SA-1): contas, frentes, tarefas, salas. Fatia 1 (SA-3): funcionários, rotinas, ligações.
export type TipoConta = "arvex" | "cliente" | "pessoal" | "produto";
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
  tipo: "bot" | "especialista" | "instalado"; centro: boolean; sala_id: string | null;
  faz: string | null; entrega: string[] | null; pedidos: string[] | null; nunca_sozinho: string[] | null;
  canal: string | null; memoria: string | null; modelo: string | null; custo: string | null; fonte: string | null;
  status: "existente" | "desenho"; status_nota: string | null; cliente_id: string | null;
  /** "O que ainda não foi testado" (ficha no jeito do Alan); ausente enquanto a coluna não está no banco */
  nao_testado?: string[] | null;
  /** placar dos últimos 7 dias que o próprio funcionário grava todo dia (o que fez e quanto gastou); ausente enquanto a coluna não está no banco */
  placar?: string | null; placar_em?: string | null;
  /** funcionário de outra conta que trabalha para esta (ex.: "Sede ARVEX" atendendo a Cindy) */
  de_fora?: string | null;
}
export interface Rotina { id: string; funcionario_id: string; descricao: string; quando: string | null; ligada: boolean; ligada_em: string | null }
export interface Ligacao { id: string; de_id: string; para_id: string; tipo: "coordenacao" | "passagem" | "parecer"; nota: string | null }
export interface Pessoa { id: string; nome: string }
export type TipoEvento = "comecou" | "terminou" | "esperando_ok" | "erro" | "nota";
export interface Evento { id: string; funcionario_id: string; tipo: TipoEvento; tarefa_codigo: string | null; resumo: string | null; criado_em: string }

/** Fila do OK (SA-7): o que só uma pessoa decide. A RLS devolve só os itens de quem está logado. */
export interface ItemOk {
  id: string; funcionario_id: string | null; tipo: "so_voce" | "ia_resolve"; titulo: string; detalhe: string | null;
  tarefa_codigo: string | null; status: "esperando" | "aprovado" | "recusado" | "adiado"; criado_em: string;
}
export interface Semana { id: string; inicio: string; status: "aberta" | "fechada"; resumo: Record<string, { total: number; feitas: number }> | null; fechada_em: string | null }
export interface ItemSemana { semana_id: string; tarefa_id: string; dono: string | null; humano: boolean; status_fim: string | null }
export interface Membro { id: string; nome: string; papel: "diretor" | "equipe" | "cliente"; /** ids das salas que a pessoa da equipe vê (vazio = todas) */ salas?: string[] | null }

/** Sala Clientes (SA-12): resumo de uma conta de cliente, só para diretores da ARVEX. */
export interface ResumoCliente {
  conta_id: string; slug: string; nome: string; status: "ativa" | "bloqueada"; abertas: number; fazendo: number; travadas: number;
  atualizado_em: string | null; quem: string[]; em_andamento: { codigo: string; titulo: string }[]; travas: { codigo: string; titulo: string; espera: string }[];
}

/** SA-15: funcionário instalado no cliente (ou da ARVEX atendendo ele), só com resultado: nunca prompt, modelo ou custo. */
export interface Instalado { conta_id: string; funcionario_id: string; nome: string; cargo: string | null; origem: "instalado" | "atende"; status: "existente" | "desenho"; eventos_7d: number; ultimo_em: string | null; ultimo_tipo: string | null }

/** Tudo o que a sede de uma conta lê. `semCadastro` = a fatia 1 (funcionários) ainda não está no banco. */
export interface DadosSede {
  frentes: Frente[]; tarefas: Tarefa[]; salas: Sala[];
  funcionarios: Funcionario[]; rotinas: Rotina[]; ligacoes: Ligacao[]; pessoas: Pessoa[]; eventos: Evento[];
  semCadastro: boolean;
  /** fatia 1c: fila do OK de quem está logado, semanas da conta e quem é da conta (null = ainda não está no banco) */
  fila: ItemOk[] | null; semanas: Semana[]; semanaItens: ItemSemana[]; membros: Membro[]; eu: string | null;
}
