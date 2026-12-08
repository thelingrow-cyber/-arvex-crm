// Dados fictícios do modo demonstração (?demo=1). Nada aqui é de cliente real.
import type { Conta, Frente, Sala, Tarefa } from "./tipos";

export const contas: Conta[] = [
  { id: "c-arvex", slug: "arvex", nome: "Sede ARVEX", tipo: "arvex", status: "ativa" },
  { id: "c-outros", slug: "outros-projetos", nome: "Vitor · outros projetos", tipo: "pessoal", status: "ativa" },
];
const frentes: Frente[] = [
  { key: "OF", nome: "ARVEX", cor: "#F85149", ordem: 5, ativo: true, conta_id: "c-arvex" },
  { key: "MP", nome: "Marca pessoal", cor: "#C8A96E", ordem: 4, ativo: true, conta_id: "c-arvex" },
  { key: "LG", nome: "Lingrow", cor: "#3E7CB1", ordem: 1, ativo: true, conta_id: "c-outros" },
  { key: "VZ", nome: "Viziom", cor: "#8B5CF6", ordem: 2, ativo: true, conta_id: "c-outros" },
];
const salas: Sala[] = ["Oferta", "Comercial", "Marketing", "Entrega", "Financeiro", "Organização"].map((nome, i) => ({
  id: "s-" + i, conta_id: "c-arvex", slug: nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), nome, cor: null, ordem: i + 1,
}));
const t = (frente: string, codigo: string, titulo: string, trilha: string | null, status: Tarefa["status"], conta: string, sala: string | null, bloq: string | null = null): Tarefa =>
  ({ id: codigo, frente, codigo, titulo, trilha, status, bloqueado_por: bloq, conta_id: conta, sala_id: sala, ordem: 0 });
const tarefas: Tarefa[] = [
  t("OF", "OF-01", "Decidir a oferta", "Oferta", "aberto", "c-arvex", "s-0"),
  t("OF", "OF-14", "Kit comercial: roteiro da call, proposta e follow-up", "Comercial", "aberto", "c-arvex", "s-1", "OF-01"),
  t("OF", "OF-06", "Publicar os carrosséis no perfil", "Social media", "fazendo", "c-arvex", "s-2"),
  t("MP", "MP-02", "Roteiros do lote da semana", "Produção", "fazendo", "c-arvex", "s-2"),
  t("LG", "LG-10", "Contrato de apps pagos", "Lançamento na loja", "aberto", "c-outros", null),
  t("VZ", "VZ-06", "Estressar a plataforma", "Produto", "fazendo", "c-outros", null),
];
export function daConta(contaId: string) {
  return { frentes: frentes.filter(f => f.conta_id === contaId), tarefas: tarefas.filter(x => x.conta_id === contaId), salas: salas.filter(s => s.conta_id === contaId) };
}
