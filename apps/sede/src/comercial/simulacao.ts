// Só no modo demonstração (?demo=1): a sala Comercial "viva" com dados fictícios — o Agente SDR conversa (com "digitando…"),
// leads novos chegam, a IA e a pipeline automática movem cards. Na produção nada disto roda: a sala mostra o que o banco tem.
import type { Call, Fala } from "./callsDados";
import { avulso, indexar, separar, type DadosComercial, type EdicaoLead, type LeadV, type Mov, type Msg, type Nota } from "./dados";
import { chaveTel, lerEstadoIa, mesmoTel } from "./regras";

type Base = Pick<DadosComercial, "leads" | "movs" | "msgs">;

type Linha = ["lead" | "agente", string] | ["mover", string];
const ROTEIROS: Record<string, Linha[]> = {
  larissa: [["lead", "Oi! Vi o vídeo da Cindy sobre ótica que não vende lente boa"], ["agente", "Oi, Larissa! Que bom que chegou até aqui 😊 Você é dona da ótica ou trabalha nela?"], ["lead", "Sou dona, tenho a loja há 6 anos"], ["agente", "Show! E hoje o que mais te incomoda: movimento fraco ou o cliente que entra e não fecha?"], ["lead", "O cliente entra, pede orçamento e some"], ["agente", "Isso é bem comum e tem conserto. A Thalita faz uma conversa de 20 min pra entender sua loja. Quinta 10h ou sexta 15h fica bom?"], ["lead", "Sexta 15h"], ["agente", "Fechado! Sexta 15h com a Thalita. Te mando o link aqui um pouco antes 👍"], ["mover", "call"]],
  joice: [["lead", "boa tarde, quero saber da mentoria"], ["agente", "Boa tarde, Joice! Me conta rapidinho da sua ótica: quantas pessoas trabalham com você?"], ["lead", "eu e mais duas vendedoras"], ["agente", "Perfeito. Você já tentou algum treinamento de vendas com elas?"], ["lead", "já, mas não durou"], ["agente", "Entendi. Isso é exatamente o que a gente trabalha. Posso marcar uma conversa com a Thalita pra ver se faz sentido pra você?"], ["lead", "pode sim"], ["mover", "call"]],
  rubens: [["lead", "qual o valor?"], ["agente", "Oi, Rubens! O valor depende do formato que faz sentido pra sua loja, por isso a Thalita conversa com você antes. Você tem ótica de rua ou de shopping?"], ["lead", "rua, cidade pequena"], ["agente", "Cidade pequena tem uma vantagem enorme: todo mundo se conhece. Quer marcar 20 min com ela essa semana?"]],
  paula: [["lead", "vi o anúncio, mas tô sem tempo agora"], ["agente", "Sem problema, Glauce! Quer que eu te chame de novo em janeiro, depois do movimento de fim de ano?"], ["lead", "isso, janeiro é melhor"], ["agente", "Combinado, te chamo na 2ª semana de janeiro 😉"], ["mover", "volta_depois"]],
};
const NOVOS = ["Marcos Vieira", "Eline Araújo", "Patrícia Nunes", "Denise Lopes", "Roberto Faria"];
const ABERTURAS = ["Oi, vi o vídeo sobre ótica", "olá, quero saber mais", "Boa noite! Como funciona a mentoria?", "oi, a Cindy atende ótica pequena?", "vim pelo anúncio"];

let seq = 0;
const id = (p: string) => `${p}-${++seq}`;
const min = (n: number) => new Date(Date.now() - n * 60_000).toISOString();
const tel = (n: number) => `55119${String(80000000 + n * 7919).slice(0, 8)}`;

function base(): Base & { roteiro: Record<string, { linhas: Linha[]; i: number }> } {
  const L = (k: string, nome: string, status: string, idade: number, extra: Partial<LeadV> = {}): LeadV => ({
    id: "l-" + k, nome, tel: tel(nome.length + idade), expert: "Cindy", status, posicao: null, created_at: min(idade),
    agente_pausado: false, atendente: null, ticket: null, proximo_passo: null, reabordar_em: null, data_call: null, ...extra,
  });
  const leads: LeadV[] = [
    L("larissa", "Larissa Prado", "contato", 40), L("joice", "Joice Martins", "contato", 95), L("rubens", "Rubens Alves", "novo", 6),
    L("paula", "Paula Lima", "contato", 300),
    L("carla", "Carla Mendes", "call", 2000, { data_call: "sexta 10h" }), L("eline2", "Ótica Bela Vista", "call", 3000, { data_call: "quinta 18h30" }),
    L("regina", "Regina Souza", "quente", 9000), L("teresa", "Teresa Rocha", "quente", 12000, { ticket: 2000 }),
    L("otavio", "Otávio Sampaio", "fup1", 30000), L("sonia", "Sônia Guedes", "fup1", 40000),
    L("lilian", "Lilian Torres", "fup2", 50000), L("kelen", "Kelen Duarte", "fup3", 60000),
    L("helena", "Helena Reis", "fechado", 70000, { ticket: 6000 }), L("debora", "Débora Costa", "volta_depois", 80000, { reabordar_em: "2027-01-12" }),
  ];
  const roteiro: Record<string, { linhas: Linha[]; i: number }> = {};
  const msgs: Msg[] = [];
  for (const [k, linhas] of Object.entries(ROTEIROS)) {
    const l = leads.find(x => x.id === "l-" + k)!;
    // começa com parte da conversa já feita
    const feito = k === "larissa" ? 3 : k === "joice" ? 2 : k === "paula" ? 1 : 1;
    linhas.slice(0, feito).forEach(([a, t], j) => { if (a !== "mover") msgs.push({ id: id("m"), tel: l.tel!, autor: a, por: null, texto: t, em: min(30 - j * 3) }); });
    roteiro[l.id] = { linhas, i: feito };
  }
  const movs: Mov[] = [
    { id: id("h"), lead_id: "l-carla", de: "contato", para: "call", at: min(55), por: "agente-sdr" },
    { id: id("h"), lead_id: "l-lilian", de: "fup1", para: "fup2", at: min(70), por: "pipeline-auto" },
    { id: id("h"), lead_id: "l-teresa", de: "call", para: "quente", at: min(180), por: "thalita@exemplo.com" },
  ];
  // um número que ainda não é lead, com áudio, e um lead já com a equipe esperando resposta
  msgs.push({ id: id("m"), tel: "558591234567", autor: "lead", por: null, texto: "Oi, a moça do instagram me passou esse número", em: min(14) },
    { id: id("m"), tel: "558591234567", autor: "lead", por: null, texto: "🎤 áudio", em: min(13), midia: "audio", waId: "demo-audio" });
  const carla = leads.find(x => x.id === "l-carla")!; carla.agente_pausado = true; carla.atendente = "Thalita";
  msgs.push({ id: id("m"), tel: carla.tel!, autor: "humano", por: "Thalita", texto: "Oi Carla, confirmado sexta 10h?", em: min(50) }, { id: id("m"), tel: carla.tel!, autor: "lead", por: null, texto: "Confirmado! Posso levar minha sócia?", em: min(21) });
  msgs.forEach((m, i) => { m.n = i + 1; });
  return { leads, movs, msgs, roteiro };
}

const TRANSCRICAO = `(Quem vende nesta call: Thalita. Lead: Regina Souza. Transcrito da legenda automática do Meet.)
[00:00:04] Thalita: Oi, Regina! Tudo bem? Me conta da sua ótica: quanto tempo de loja?
[00:00:15] Regina: Tudo bem. São nove anos, e esse ano foi o mais difícil. Entra gente, mas sai sem comprar.
[00:00:40] Thalita: Entendi. E qual o ticket médio hoje?
[00:00:46] Regina: Uns trezentos e cinquenta. Minha equipe só vende a lente mais barata.
[00:01:05] Thalita: Então deixa eu te mostrar como funciona o programa. São quatro meses, com encontros toda semana, material para a equipe e acompanhamento.
[00:03:20] Regina: Gostei, mas preciso falar com o meu marido antes de decidir.`;
function callsDemo(): Call[] {
  const x = (cid: string, lead: string | null, nome: string | null, dias: number, n: number | null, e: Partial<Call> = {}): Call => ({
    id: cid, closer_id: "thalita", lead_id: lead, cliente_nome: nome, closer_nome: "Thalita", data_reuniao: new Date(Date.now() - dias * 86_400_000).toISOString().slice(0, 10), created_at: min(dias * 1440), resultado: "aberto",
    status: n === null ? "pending" : "done", nota_geral: n, notas: null,
    scores: n === null ? null : { rapport: n + 1.5, diagnostico: n - 1.2, escuta: n, transicao: n - 2, valor: n, objecoes: n - 0.5, controle: n + 0.5, fechamento: n - 0.8 },
    insights: n === null ? null : {
      resumo_diretor: "Você criou conexão rápido, mas mostrou o programa um minuto depois de ouvir o primeiro problema. Ela ainda não tinha sentido quanto custa continuar assim.",
      dor_dominante: "A equipe não sabe vender lente de valor, e ela carrega a loja sozinha.", objecao: { tipo: "genuina", explicacao: "O marido decide junto, e isso só apareceu no fim." },
      erro_estrategico: "Apresentou antes de perguntar quem mais decide.", missao: "Antes de abrir a tela, pergunte o que acontece com a loja se nada mudar em 12 meses.", pior_dimensao: "transicao",
      proxima_acao_lead: "Oi, Regina! Fiquei pensando no que você falou, de a equipe só vender a lente mais barata. Quer que eu explique o programa para você e o seu marido juntos, amanhã às 19h?",
      acertos: ["Abriu a conversa pela história da loja"], erros: ["Falou mais de 2 minutos seguidos sobre a entrega"], faltou: ["Além de você, quem mais participa dessa decisão?", "Quanto a loja faturou no mês passado?"], sugestoes: [],
    }, ...e });
  return [x("c-nova", "l-teresa", "Teresa Rocha", 0, null), x("c-regina", "l-regina", "Regina Souza", 1, 5.4, { notas: "Marido cuida do financeiro." }), x("c-solta", null, null, 3, 4.6), x("c-helena", "l-helena", "Helena Reis", 8, 7.2, { resultado: "ganhou" })];
}

export class SalaDemo {
  d = base();
  digitando = new Set<string>();   // lead_id com o agente "digitando…"
  private ouvintes = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | undefined;
  private novos = 0;
  private passo = 0;
  private foco = "";
  private seguidos = 0;

  private estados = new Map<string, string>();
  private notas = new Map<string, Nota[]>();
  private calls: Call[] = callsDemo();
  lerCalls(): Call[] { return this.calls.map(c => ({ ...c })); }
  transcricao(cid: string) { return cid === "c-regina" ? TRANSCRICAO : "Texto antigo, sem marcação de quem falou."; }
  mudarCall(cid: string, m: Partial<Call>) { const c = this.calls.find(x => x.id === cid); if (c) Object.assign(c, m); }
  private coach = new Map<string, Fala[]>();
  private ficha = { texto: "Vai bem:\n- Cria conexão rápido com a dona da ótica\n\nAinda trava:\n- Mostra o programa cedo, logo depois do primeiro problema\n\nCombinado para treinar:\n- Perguntar o custo de não mudar antes de abrir a tela", em: min(60), minha: true };
  conversaCoach(cid: string): Fala[] { return [...(this.coach.get(cid) ?? [])]; }
  perguntarCoach(cid: string, p: string) {
    const r = "A call virou quando você abriu o programa com um minuto de conversa. A Regina tinha acabado de dizer que a equipe só vende a lente mais barata. Ali cabia uma pergunta: quanto isso te custa por mês?", at = new Date().toISOString();
    this.coach.set(cid, [...this.conversaCoach(cid), { role: "user", content: p, at }, { role: "assistant", content: r, at }]); return r;
  }
  fichaCoach() { return { ...this.ficha }; }
  /** venda que a IA achou na conversa (só na demonstração) */
  achadas = [{ id: "va1", lead_id: "l-teresa", nome: "Teresa Rocha", valor: 2597 as number | null, forma: "pix" as const, prova: "lead hoje 10:12: [foto] pronto, pix feito · equipe 10:14: Seja bem-vinda, Teresa!", confianca: 0.95, criado_em: new Date().toISOString() }];
  recusarVenda(id: string) { this.achadas = this.achadas.filter(v => v.id !== id); }
  corrigirFicha(texto: string) { this.ficha.texto = texto; }
  dados(): DadosComercial {
    const porTel = indexar(this.d.msgs), deLead = new Set(this.d.leads.map(l => chaveTel(l.tel)));
    return { ...separar(this.d.leads.map(l => ({ ...l })), porTel), movs: [...this.d.movs], msgs: [...this.d.msgs], porTel, avulsos: [...porTel].filter(([k]) => !deLead.has(k)).map(([k, ms]) => avulso(k, ms)),
      ia: this.ia(porTel), estados: new Map(this.estados), equipe: ["Gabriel", "Thalita", "Vitor"],
      vendas: this.achadas.filter(v => !this.d.leads.some(l => l.id === v.lead_id && l.status === "fechado")).map(v => ({ ...v })) };
  }
  /** na demonstração a IA cuida de todo mundo que a equipe não assumiu (?ia=desligada apaga, ?ia=teste simula o modo teste) */
  private ia(porTel: Map<string, Msg[]>) {
    const modo = new URLSearchParams(location.search).get("ia"), ligada = modo !== "desligada";
    const todas = [...this.d.leads.filter(l => !l.agente_pausado).map(l => chaveTel(l.tel)), ...[...porTel.keys()].filter(k => !this.d.leads.some(l => chaveTel(l.tel) === k))];
    const teste = modo === "teste" ? [chaveTel(this.lead("l-larissa")?.tel)] : [];
    return lerEstadoIa({ ligada, teste: modo === "teste", chaves: modo === "teste" ? todas.filter(k => teste.includes(k)) : todas, chaves_teste: teste });
  }
  editar(lid: string, c: EdicaoLead & Partial<LeadV>) { const l = this.lead(lid); if (l) { Object.assign(l, c); this.avisar(); } }
  criar(c: EdicaoLead & { nome: string; status?: string }): string {
    const novo: LeadV = { id: id("l-mao"), tel: null, expert: "Cindy", status: "novo", posicao: null, created_at: new Date().toISOString(), agente_pausado: false, atendente: null, ticket: null, proximo_passo: null, reabordar_em: null, data_call: null, ...c };
    this.d.leads.unshift(novo); this.avisar(); return novo.id;
  }
  resolver(t: string, quem: string | null) { if (quem) this.estados.set(chaveTel(t), new Date().toISOString()); else this.estados.delete(chaveTel(t)); this.avisar(); }
  lerNotas(lid: string): Nota[] { return this.notas.get(lid) ?? []; }
  anotar(lid: string, texto: string, por: string) { this.notas.set(lid, [{ texto, em: new Date().toISOString(), por }, ...this.lerNotas(lid)]); }
  ouvir(f: () => void) { this.ouvintes.add(f); if (!this.timer) this.timer = setInterval(() => this.tique(), 2600); return () => { this.ouvintes.delete(f); if (!this.ouvintes.size) { clearInterval(this.timer); this.timer = undefined; } }; }
  private avisar() { this.ouvintes.forEach(f => f()); }
  private lead(lid: string) { return this.d.leads.find(l => l.id === lid); }

  mover(lid: string, para: string, por: string) {
    const l = this.lead(lid); if (!l || l.status === para) return;
    this.d.movs.unshift({ id: id("h"), lead_id: lid, de: l.status, para, at: new Date().toISOString(), por });
    l.status = para; this.avisar();
  }
  falar(lid: string, autor: Msg["autor"], texto: string, por: string | null = null) { const l = this.lead(lid); if (l?.tel) this.falarTel(l.tel, autor, texto, por); }
  falarTel(t: string, autor: Msg["autor"], texto: string, por: string | null = null) {
    const tel = this.d.msgs.find(m => mesmoTel(m.tel, t))?.tel ?? t;
    this.d.msgs.push({ id: id("m"), n: this.d.msgs.length + 1, tel, autor, por, texto, em: new Date().toISOString() });
    this.avisar();
  }
  assumir(lid: string, quem: string) { const l = this.lead(lid); if (l) { l.agente_pausado = true; l.atendente = quem; this.avisar(); } }
  devolver(lid: string) { const l = this.lead(lid); if (l) { l.agente_pausado = false; l.atendente = null; this.avisar(); } }

  /** Um passo da operação: conversa avança, lead novo chega ou a pipeline automática move um follow-up. */
  private tique() {
    this.passo++;
    if (this.passo % 9 === 0 && this.novos < NOVOS.length) {      // lead novo chega pelo anúncio
      const nome = NOVOS[this.novos], lid = "l-novo" + this.novos++;
      this.d.leads.unshift({ id: lid, nome, tel: tel(90 + this.novos), expert: "Cindy", status: "novo", posicao: null, created_at: new Date().toISOString(), agente_pausado: false, atendente: null, ticket: null, proximo_passo: null, reabordar_em: null, data_call: null });
      this.d.roteiro[lid] = { linhas: [["lead", ABERTURAS[this.novos % ABERTURAS.length]], ["agente", `Oi, ${nome.split(" ")[0]}! Que bom te ver por aqui 😊 Você tem ótica ou está pensando em abrir?`], ["mover", "contato"], ["lead", "tenho sim, uma loja"], ["agente", "Ótimo! Me conta: o que mais te tira o sono na loja hoje?"]], i: 0 };
      this.avisar(); return;
    }
    if (this.passo % 13 === 0) {                                   // pipeline automática: follow-up sem resposta avança
      const f = this.d.leads.find(l => l.status === "fup1" || l.status === "fup2");
      if (f) { this.mover(f.id, f.status === "fup1" ? "fup2" : "fup3", "pipeline-auto"); return; }
    }
    const vivos = Object.entries(this.d.roteiro).filter(([lid, r]) => r.i < r.linhas.length && this.lead(lid) && !(this.lead(lid)!.agente_pausado && r.linhas[r.i][0] !== "lead"));
    if (!vivos.length) return;
    // fica na mesma conversa por alguns passos (como uma conversa de verdade) antes de ir para a próxima
    let atual = vivos.find(([lid]) => lid === this.foco);
    if (!atual || this.seguidos >= 4) { const i = (vivos.findIndex(([lid]) => lid === this.foco) + 1) % vivos.length; atual = vivos[i]; this.seguidos = 0; }
    this.foco = atual[0]; this.seguidos++;
    const [lid, r] = atual;
    const l = this.lead(lid)!;
    const [tipo, valor] = r.linhas[r.i];
    if (tipo === "agente") {
      if (l.agente_pausado) return;                                // assumido: a IA não responde mais este lead
      if (!this.digitando.has(lid)) { this.digitando.add(lid); this.avisar(); return; }   // primeiro "digitando…", depois a mensagem
      this.digitando.delete(lid); r.i++; this.falar(lid, "agente", valor); return;
    }
    r.i++;
    if (tipo === "mover") { if (!l.agente_pausado) this.mover(lid, valor, "agente-sdr"); return; }
    this.falar(lid, "lead", valor);
  }
}

let unica: SalaDemo | null = null;
export const salaDemo = () => (unica ??= new SalaDemo());
