// Dados fictícios do modo demonstração (?demo=1). Nada aqui é de cliente real; as datas são relativas a hoje.
import { segundaDe } from "../regras/sede";
import type { Conta, DadosSede, Evento, Frente, Funcionario, ItemOk, ItemSemana, Ligacao, Membro, Rotina, Sala, Semana, Tarefa } from "./tipos";

export const contas: Conta[] = [
  { id: "c-arvex", slug: "arvex", nome: "Sede ARVEX", tipo: "arvex", status: "ativa" },
  { id: "c-viziom", slug: "viziom", nome: "Viziom", tipo: "produto", status: "ativa" },
  { id: "c-cindy", slug: "cindy", nome: "Cindy", tipo: "cliente", status: "ativa" },
  { id: "c-outros", slug: "outros-projetos", nome: "Vitor · outros projetos", tipo: "pessoal", status: "ativa" },
];
const frentes: Frente[] = [
  { key: "OF", nome: "ARVEX", cor: "#F85149", ordem: 5, ativo: true, conta_id: "c-arvex" },
  { key: "MP", nome: "Marca pessoal", cor: "#C8A96E", ordem: 4, ativo: true, conta_id: "c-arvex" },
  { key: "LG", nome: "Lingrow", cor: "#3E7CB1", ordem: 1, ativo: true, conta_id: "c-outros" },
  { key: "VZ", nome: "Viziom", cor: "#8B5CF6", ordem: 2, ativo: true, conta_id: "c-viziom" },
  { key: "CD", nome: "Cindy", cor: "#E07BA9", ordem: 3, ativo: true, conta_id: "c-cindy" },
];
const SALAS: [string, string, string, string | null][] = [
  ["oferta", "Oferta", "#A99BE0", "p-v"], ["comercial", "Comercial", "#79A8E0", "p-g"], ["marketing", "Marketing", "#D9A3C4", "p-v"],
  ["entrega", "Entrega", "#9CC97F", "p-v"], ["financeiro", "Financeiro", "#C9C27F", "p-g"], ["organizacao", "Organização", "#8FB5B5", "p-v"],
];
const salas: Sala[] = [
  ...SALAS.map(([slug, nome, cor, coord], i) => ({ id: "s-" + slug, conta_id: "c-arvex", slug, nome, cor, ordem: i + 1, coordenador: coord, humano: null })),
  // Cindy e Viziom com as salas delas (como na migration 20270201000100)
  ...([["comercial", "Comercial", "#79A8E0"], ["marketing", "Marketing e lançamentos", "#D9A3C4"], ["mentoria", "Mentoria", "#9CC97F"], ["financeiro", "Financeiro", "#C9C27F"]] as const)
    .map(([slug, nome, cor], i) => ({ id: "s-cindy-" + slug, conta_id: "c-cindy", slug, nome, cor, ordem: i + 1, coordenador: null, humano: null })),
  ...([["produto", "Produto", "#A99BE0"], ["comercial", "Comercial", "#79A8E0"], ["marketing", "Marketing", "#D9A3C4"], ["suporte", "Suporte", "#8FB5B5"], ["financeiro", "Financeiro", "#C9C27F"]] as const)
    .map(([slug, nome, cor], i) => ({ id: "s-viziom-" + slug, conta_id: "c-viziom", slug, nome, cor, ordem: i + 1, coordenador: "p-v", humano: null })),
];
const ha = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
const t = (frente: string, codigo: string, titulo: string, trilha: string | null, status: Tarefa["status"], conta: string, sala: string | null, dias: number, bloq: string | null = null): Tarefa =>
  ({ id: codigo, frente, codigo, titulo, trilha, status, bloqueado_por: bloq, executor: codigo === "OF-01" || codigo === "MP-03" ? "vitor" : "eu", responsavel: null, conta_id: conta, sala_id: sala && "s-" + sala, ordem: 0, atualizado_em: ha(dias) });
const tarefas: Tarefa[] = [
  t("OF", "OF-01", "Decidir a oferta", "Oferta", "aberto", "c-arvex", "oferta", 54),
  t("OF", "OF-14", "Kit comercial: roteiro da call, proposta e follow-up", "Comercial", "aberto", "c-arvex", "comercial", 1, "OF-01"),
  t("OF", "OF-15", "Lista de leads quentes", "Comercial", "fazendo", "c-arvex", "comercial", 0),
  t("OF", "OF-04", "Página da oferta", "Marketing", "aberto", "c-arvex", "marketing", 2, "OF-01"),
  t("OF", "OF-06", "Publicar os carrosséis no perfil", "Social media", "fazendo", "c-arvex", "marketing", 0),
  t("MP", "MP-02", "Roteiros do lote da semana", null, "fazendo", "c-arvex", "marketing", 1),
  t("MP", "MP-03", "Gravar o lote", null, "aberto", "c-arvex", "marketing", 1, "MP-02"),
  t("OF", "OF-09", "Entregar o vídeo do cliente", "Entrega e clientes", "aberto", "c-arvex", "entrega", 4),
  t("OF", "OF-21", "Fechar a semana", "Organização", "feito", "c-arvex", "organizacao", 1),
  t("OF", "OF-22", "Cargos dos sócios", "Organização", "aberto", "c-arvex", "organizacao", 1),
  t("LG", "LG-10", "Contrato de apps pagos", "Lançamento na loja", "aberto", "c-outros", null, 3),
  t("VZ", "VZ-06", "Estressar a plataforma", "Produto", "fazendo", "c-viziom", "viziom-produto", 2),
  t("VZ", "VZ-08", "Agente de IA no WhatsApp da ótica", "Agente de IA", "aberto", "c-viziom", "viziom-produto", 3, "VZ-06"),
  t("VZ", "VZ-11", "Demonstração para 5 óticas", "Comercial", "aberto", "c-viziom", "viziom-comercial", 6, "VZ-06"),
  t("VZ", "VZ-12", "Nova identidade da marca", "Marca", "fazendo", "c-viziom", "viziom-marketing", 1),
  t("CD", "CD-02", "Organizar os leads do CRM", "CRM", "fazendo", "c-cindy", "cindy-comercial", 0),
  t("CD", "CD-05", "Campanha do próximo lançamento", "Lançamento", "aberto", "c-cindy", "cindy-marketing", 2),
  t("CD", "CD-07", "Conferir o caixa do mês", "Caixa", "aberto", "c-cindy", "cindy-financeiro", 9),
];
const F = (slug: string, nome: string, cargo: string, sala: string, o: Partial<Funcionario> = {}): Funcionario => ({
  id: "f-" + slug, slug, nome, cargo, etiqueta: null, tipo: "bot", centro: false, sala_id: "s-" + sala,
  faz: null, entrega: null, pedidos: null, nunca_sozinho: null, canal: null, memoria: null, modelo: null, custo: null, fonte: null,
  status: "existente", status_nota: null, cliente_id: null, ...o,
});
const funcionarios: Funcionario[] = [
  F("gerente", "Gerente", "Fila do seu OK", "organizacao", { centro: true, etiqueta: "Fila do OK", faz: "Junta o que espera decisão sua numa fila só e manda de manhã.", canal: "WhatsApp do Vitor", entrega: ["fila do OK da manhã"], pedidos: ["O que está pendente?", "Pode os 3 da fila."], nunca_sozinho: ["Aprovar no seu lugar."], nao_testado: ["Aprovação em lote por áudio."] }),
  F("maestro", "Maestro", "Ponte da máquina de conteúdo", "marketing", { faz: "Faz a ponte da máquina de conteúdo com o Vitor.", canal: "WhatsApp", memoria: "banco de pautas e ganchos" }),
  F("radar", "Radar", "Referências do dia", "marketing"),
  F("revisor", "Revisor", "Auditor dos roteiros", "marketing", { faz: "Confere cada roteiro antes de chegar ao Vitor." }),
  F("disparo", "Disparo", "Mensagens nos grupos", "marketing", { cliente_id: "c-cindy" }),
  F("gestor-trafego", "Gestor de tráfego", "Tráfego pago", "marketing", { status: "desenho", nunca_sozinho: ["Gastar, subir orçamento, ligar ou pausar campanha."] }),
  F("rui", "Rui", "Editor de vídeo", "entrega"),
  F("ester", "Ester", "Suporte ao cliente", "entrega", { status: "desenho" }),
  F("follow-up", "Follow-up", "Reativa lead parado", "comercial", { cliente_id: "c-cindy" }),
  F("cobranca", "Cobrança", "Parcelas vencidas e a vencer", "financeiro", { cliente_id: "c-cindy", status: "desenho" }),
  F("teo", "Téo", "Roteirista de Reels", "marketing", { tipo: "especialista" }),
];
const rotinas: Rotina[] = [
  { id: "r1", funcionario_id: "f-maestro", descricao: "roteiro da manhã", quando: "todo dia às 8h", ligada: true, ligada_em: ha(20) },
  { id: "r2", funcionario_id: "f-rui", descricao: "edita o bruto que chega", quando: "quando chega bruto", ligada: true, ligada_em: ha(20) },
  { id: "r3", funcionario_id: "f-gerente", descricao: "fila do OK", quando: "todo dia às 8h", ligada: false, ligada_em: null },
  { id: "r4", funcionario_id: "f-radar", descricao: "coleta das referências", quando: "todo dia às 6h", ligada: false, ligada_em: null },
  { id: "r5", funcionario_id: "f-revisor", descricao: "parecer sobre cada roteiro", quando: "junto do roteiro da manhã", ligada: false, ligada_em: null },
];
const ligacoes: Ligacao[] = [
  { id: "l1", de_id: "f-revisor", para_id: "f-maestro", tipo: "parecer", nota: null },
  { id: "l2", de_id: "f-rui", para_id: "f-ester", tipo: "passagem", nota: null },
  { id: "l3", de_id: "f-disparo", para_id: "f-gerente", tipo: "passagem", nota: null },
];

// eventos fictícios, relativos a agora: o Maestro espera seu OK, o Rui está editando, o Téo (especialista) foi chamado
const minAtras = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const eventos: Evento[] = [
  { id: "e1", funcionario_id: "f-maestro", tipo: "esperando_ok", tarefa_codigo: "MP-02", resumo: "prévia do MP-02 no WhatsApp: pode = agenda", criado_em: minAtras(18) },
  { id: "e2", funcionario_id: "f-rui", tipo: "comecou", tarefa_codigo: "OF-09", resumo: "montando o vídeo do cliente", criado_em: minAtras(7) },
  { id: "e3", funcionario_id: "f-teo", tipo: "comecou", tarefa_codigo: "MP-02", resumo: "roteiros do lote da semana", criado_em: minAtras(4) },
  { id: "e4", funcionario_id: "f-gerente", tipo: "terminou", tarefa_codigo: null, resumo: "fila do OK escrita (prévia)", criado_em: minAtras(95) },
  { id: "e5", funcionario_id: "f-maestro", tipo: "comecou", tarefa_codigo: "MP-02", resumo: "bruto do MP-02 chegou", criado_em: minAtras(40) },
];

// fatia 1c fictícia: a fila do OK de quem está logado (Vitor) e a semana desta segunda, que muda na memória

/** ?demo=1&papel=equipe mostra a Sede como a SDR vê. */
export const comoEquipe = new URLSearchParams(globalThis.location?.search ?? "").get("papel") === "equipe";
/** ?demo=1&papel=cs mostra a Sede como a Sabrina (CS) vê: só a sala Mentoria. */
export const comoCs = new URLSearchParams(globalThis.location?.search ?? "").get("papel") === "cs";
const EU = comoEquipe ? "p-t" : comoCs ? "p-s" : "p-v";
const membros: Membro[] = [{ id: "p-v", nome: "Vitor", papel: "diretor" }, { id: "p-g", nome: "Gabriel", papel: "diretor" }, ...(comoEquipe ? [{ id: "p-t", nome: "Thalita", papel: "equipe" as const, salas: ["s-cindy-comercial"] }] : []),
  ...(comoCs ? [{ id: "p-s", nome: "Sabrina", papel: "equipe" as const, salas: ["s-cindy-mentoria"] }] : [])];
let fila: ItemOk[] = [
  { id: "ok1", funcionario_id: "f-maestro", tipo: "so_voce", titulo: "Prévia do MP-02", detalhe: "no WhatsApp: pode = agenda no Instagram", tarefa_codigo: "MP-02", status: "esperando", criado_em: minAtras(18) },
  { id: "ok2", funcionario_id: "f-gerente", tipo: "so_voce", titulo: "Oferta OF-01", detalhe: "falta decidir preço e garantia; segura Comercial e Marketing", tarefa_codigo: "OF-01", status: "esperando", criado_em: minAtras(95) },
  { id: "ok3", funcionario_id: "f-gerente", tipo: "ia_resolve", titulo: "arquivar os 6 roteiros sem resposta de 26/11", detalhe: null, tarefa_codigo: null, status: "esperando", criado_em: minAtras(95) },
];
let semanas: Semana[] = [{ id: "sem1", inicio: segundaDe(new Date()), status: "aberta", resumo: null, fechada_em: null }];
let semanaItens: ItemSemana[] = [["OF-01", "p-v", true], ["OF-14", "p-g", true], ["OF-15", "p-g", true], ["OF-06", null, false], ["MP-02", "p-v", true], ["MP-03", "p-v", true], ["OF-09", null, false]]
  .map(([tarefa_id, dono, humano]) => ({ semana_id: "sem1", tarefa_id: tarefa_id as string, dono: dono as string | null, humano: humano as boolean, status_fim: null }));

// sala Clientes fictícia (SA-12): nomes inventados
export const resumoClientes = [
  { conta_id: "c-a", slug: "cliente-a", nome: "Cliente A", status: "ativa" as const, abertas: 5, fazendo: 2, travadas: 1, atualizado_em: minAtras(60 * 20),
    quem: ["Vitor", "IA"], em_andamento: [{ codigo: "CA-04", titulo: "Campanha de dezembro" }, { codigo: "CA-07", titulo: "Vídeos da semana" }],
    travas: [{ codigo: "CA-09", titulo: "Disparo nos grupos", espera: "CA-04" }] },
  { conta_id: "c-b", slug: "cliente-b", nome: "Cliente B", status: "ativa" as const, abertas: 3, fazendo: 0, travadas: 0, atualizado_em: minAtras(60 * 24 * 9),
    quem: ["Gabriel"], em_andamento: [], travas: [] },
  { conta_id: "c-c", slug: "cliente-c", nome: "Cliente C", status: "ativa" as const, abertas: 2, fazendo: 1, travadas: 0, atualizado_em: minAtras(30),
    quem: ["IA"], em_andamento: [{ codigo: "CC-02", titulo: "Página de captura" }], travas: [] },
];

export const instalados = [
  { conta_id: "c-a", funcionario_id: "i1", nome: "Atendente do WhatsApp", cargo: "Responde os leads", origem: "instalado" as const, status: "existente" as const, eventos_7d: 42, ultimo_em: minAtras(12), ultimo_tipo: "terminou" },
  { conta_id: "c-a", funcionario_id: "f-disparo", nome: "Disparo", cargo: "Mensagens nos grupos", origem: "atende" as const, status: "existente" as const, eventos_7d: 3, ultimo_em: minAtras(60 * 26), ultimo_tipo: "terminou" },
  { conta_id: "c-b", funcionario_id: "i2", nome: "Editor de cortes", cargo: "Cortes da semana", origem: "instalado" as const, status: "desenho" as const, eventos_7d: 0, ultimo_em: null, ultimo_tipo: null },
];

export function decidir(ids: string[], decisao: ItemOk["status"]): number {
  const n = fila.filter(i => ids.includes(i.id) && (i.status === "esperando" || i.status === "adiado")).length;
  fila = fila.map(i => ids.includes(i.id) ? { ...i, status: decisao } : i).filter(i => i.status === "esperando" || i.status === "adiado");
  return n;
}
export function abrirSemana(inicio: string, itens: { tarefa_id: string; dono: string | null; humano: boolean }[]) {
  const id = "sem" + (semanas.length + 1);
  semanas = [{ id, inicio, status: "aberta", resumo: null, fechada_em: null }, ...semanas];
  semanaItens = itens.map(i => ({ ...i, semana_id: id, status_fim: null }));
}
export function fecharSemana(id: string) {
  const resumo: Record<string, { total: number; feitas: number }> = {};
  semanaItens = semanaItens.map(i => {
    const t = tarefas.find(x => x.id === i.tarefa_id), sala = salas.find(s => s.id === t?.sala_id)?.nome ?? "sem sala";
    const r = (resumo[sala] ||= { total: 0, feitas: 0 }); r.total++; if (t?.status === "feito") r.feitas++;
    return i.semana_id === id ? { ...i, status_fim: t?.status ?? null } : i;
  });
  semanas = semanas.map(s => s.id === id ? { ...s, status: "fechada", resumo, fechada_em: new Date().toISOString() } : s);
  return resumo;
}

// da ARVEX trabalhando para outra conta: entram na sala de mesmo nome, marcados "da Sede ARVEX" (como em fonte.ts)
function visitantes(contaId: string): Funcionario[] {
  const minhas = salas.filter(s => s.conta_id === contaId);
  return funcionarios.filter(f => f.cliente_id === contaId).map(f => {
    const slug = salas.find(s => s.id === f.sala_id)?.slug;
    return { ...f, sala_id: minhas.find(s => s.slug === slug)?.id ?? null, de_fora: "Sede ARVEX" };
  });
}
const agenteSdr: Funcionario = { ...F("agente-sdr", "Agente SDR", "Responde lead no WhatsApp", "comercial"), tipo: "instalado", sala_id: "s-cindy-comercial", status_nota: "parado" };

export function daConta(contaId: string): DadosSede {
  const arvex = contaId === "c-arvex";
  if (contaId === "c-cindy" || contaId === "c-viziom") {
    const fora = visitantes(contaId);
    return {
      frentes: frentes.filter(f => f.conta_id === contaId), tarefas: tarefas.filter(x => x.conta_id === contaId), salas: salas.filter(s => s.conta_id === contaId),
      funcionarios: [...(contaId === "c-cindy" ? [agenteSdr] : []), ...fora], rotinas: rotinas.filter(r => fora.some(f => f.id === r.funcionario_id)),
      ligacoes: [], eventos: eventos.filter(e => fora.some(f => f.id === e.funcionario_id)), pessoas: [{ id: "p-v", nome: "Vitor" }], semCadastro: false,
      fila: [], semanas: [], semanaItens: [], membros, eu: EU,
    };
  }
  return {
    frentes: frentes.filter(f => f.conta_id === contaId), tarefas: tarefas.filter(x => x.conta_id === contaId),
    salas: salas.filter(s => s.conta_id === contaId),
    funcionarios: arvex ? funcionarios : [], rotinas: arvex ? rotinas : [], ligacoes: arvex ? ligacoes : [], eventos: arvex ? eventos : [],
    fila: arvex ? fila : [], semanas: arvex ? semanas : [], semanaItens: arvex ? semanaItens.filter(i => i.semana_id === semanas[0]?.id) : [], membros, eu: EU,
    pessoas: [{ id: "p-v", nome: "Vitor" }, { id: "p-g", nome: "Gabriel" }], semCadastro: false,
  };
}
