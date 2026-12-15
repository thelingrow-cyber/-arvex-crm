// Tudo o que a equipe FAZ na sala Comercial passa por aqui: no banco (produção) ou na simulação (?demo=1), com a mesma assinatura.
import { emDemo } from "../dados/fonte";
import * as calls from "./callsDados";
import * as real from "./dados";
import { salaDemo } from "./simulacao";

const AUDIO_DEMO = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
let conectadoDemo = new URLSearchParams(location.search).get("zap") !== "desligado";
const QR_DEMO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#fff"/><path d="M1 1h3v3H1zM6 1h3v3H6zM1 6h3v3H1zM5 5h1v1H5zM7 6h1v2H7zM6 8h1v1H6z"/></svg>');

const demo: typeof acoesReais = {
  moverLead: async (id, para, extra = {}) => { const s = salaDemo(); s.editar(id, extra); s.mover(id, para, "thalita@exemplo.com"); },
  reordenar: async (id, posicao) => salaDemo().editar(id, { posicao }),
  editarLead: async (id, c) => salaDemo().editar(id, c),
  assumirLead: async (id, quem) => salaDemo().assumir(id, quem),
  devolverLead: async id => salaDemo().devolver(id),
  arquivarLead: async (id, quem) => salaDemo().editar(id, { arquivado_em: quem ? new Date().toISOString() : null }),
  criarLead: async c => salaDemo().criar(c),
  garantirLead: async l => l.semLead ? salaDemo().criar({ nome: l.nome, tel: l.tel, status: "contato", origem: "whatsapp-agente-sdr" }) : l.id,
  lerNotas: async id => salaDemo().lerNotas(id),
  anotar: async (id, t, por) => salaDemo().anotar(id, t, por),
  registrarVenda: async () => {},
  recusarVenda: async (id: string) => { salaDemo().recusarVenda(id); },
  resolver: async (tel, quem) => salaDemo().resolver(tel, quem),
  responder: async (tel, t) => salaDemo().falarTel(tel, "humano", t, "Você"),
  conexao: async () => ({ conectado: conectadoDemo, numero: conectadoDemo ? "5511980000000" : null, perfil: "Thalita" }),
  qr: async () => { setTimeout(() => { conectadoDemo = true; }, 2500); return { conectado: conectadoDemo, img: QR_DEMO }; },
  desconectar: async () => { conectadoDemo = false; },
  sincronizar: async () => 0,
  midia: async () => AUDIO_DEMO,
  lerCalls: async () => salaDemo().lerCalls(),
  lerTranscricao: async id => salaDemo().transcricao(id),
  resultadoCall: async (id, resultado) => salaDemo().mudarCall(id, { resultado }),
  ligarCall: async (id, l) => salaDemo().mudarCall(id, { lead_id: l.id, cliente_nome: l.nome }),
  souEu: async () => true,
  lerConversaCoach: async id => salaDemo().conversaCoach(id),
  perguntarCoach: async (id, p) => { await new Promise(r => setTimeout(r, 900)); return salaDemo().perguntarCoach(id, p); },
  lerFichaCoach: async () => salaDemo().fichaCoach(),
  corrigirFichaCoach: async t => salaDemo().corrigirFicha(t),
  analisarCall: async id => salaDemo().mudarCall(id, { status: "done", nota_geral: 5.2 }),
};
const acoesReais = {
  moverLead: real.moverLead, reordenar: real.reordenar, editarLead: real.editarLead, assumirLead: real.assumirLead, devolverLead: real.devolverLead, arquivarLead: real.arquivarLead,
  criarLead: real.criarLead, garantirLead: real.garantirLead, lerNotas: real.lerNotas, anotar: real.anotar, registrarVenda: real.registrarVenda, recusarVenda: real.recusarVenda,
  resolver: real.resolver, responder: real.responder, conexao: real.conexao, qr: real.qr, desconectar: real.desconectar as () => Promise<unknown>, sincronizar: real.sincronizar, midia: real.midia,
  lerCalls: calls.lerCalls, lerTranscricao: calls.lerTranscricao, resultadoCall: calls.resultadoCall, ligarCall: calls.ligarCall, analisarCall: calls.analisarCall,
  souEu: calls.souEu, lerConversaCoach: calls.lerConversaCoach, perguntarCoach: calls.perguntarCoach, lerFichaCoach: calls.lerFichaCoach, corrigirFichaCoach: calls.corrigirFichaCoach,
};
export const acoes = emDemo ? demo : acoesReais;
