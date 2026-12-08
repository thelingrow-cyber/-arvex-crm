// Gera a migration e as fichas dos funcionários novos do Comercial e do Financeiro (08/12/2026, pedido do Vitor).
// Fonte única: este arquivo. Saída: supabase/migrations/20270127000100_funcionarios_comercial_financeiro.sql
//                                    docs/organizacao/<slug>/ficha.md
// Molde do Alan (docs/organizacao/_moldes/ficha.md): nascem em DESENHO, rotina DESLIGADA, nada sai sem o "sim" do Vitor.
// Base dos papéis: squads/comercial (Wolf, closer-coach; playbook de SDR) e squads/financas (Ledger, controller; Sterling, CFO).
// IA: pelo plano do Claude do Vitor (claude -p, Sonnet), decisão dele em 08/12 para o começo.
// Uso: node supabase/seed/gera-funcionarios-novos.cjs
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..", "..");
const PLANO = "Claude pelo plano do Vitor (claude -p, Sonnet)";
const CUSTO = "dentro do plano do Claude do Vitor (sem cobrança por uso no começo)";

const F = [
  {
    slug: "follow-up", nome: "Follow-up", cargo: "Reativa lead parado", sala: "comercial", cliente: "cindy",
    faz: "Toda manhã lê os leads que pararam de responder (sem mensagem há alguns dias e fora de Fechado e Perdido) e escreve a mensagem de retomada de cada um, em rascunho. Os rascunhos vão para a fila do OK; ninguém recebe mensagem sem o sim do Vitor ou do Gabriel.",
    entrega: ["Lista do dia: quem parou de responder e há quantos dias", "Rascunho de mensagem de retomada por lead, no tom da casa", "Relatório semanal: quantos voltaram a responder"],
    pedidos: ["Quem esfriou esta semana?", "Escreve a retomada dos leads que sumiram depois da call.", "Me mostra só os que pediram preço e pararam."],
    nunca: ["Enviar mensagem a lead: só rascunho, o envio vem depois do OK.", "Dar desconto, prazo ou condição fora da tabela da oferta.", "Inventar histórico da conversa: sem dado, escreve \"sem dado\"."],
    canal: "fila do OK na sede; WhatsApp só depois do OK", memoria: "histórico do lead no CRM (leads e conversas do agente SDR)",
    fonte: "a construir: tools/maquina/followup.py · base: squads/comercial (playbook de SDR)",
    rotina: ["rascunhos de retomada", "todo dia às 9h"], nota: "Depende da lista de leads parados no CRM; começa pelos leads da Cindy.",
    liga: [["gerente", "passagem"]],
  },
  {
    slug: "coach-call", nome: "Coach de call", cargo: "Análise de cada call", sala: "comercial", cliente: null,
    faz: "Depois de cada call gravada, roda a análise do cérebro de vendas e manda ao closer e ao Gabriel um resumo curto: onde a venda foi ganha ou perdida e um ponto para treinar.",
    entrega: ["Análise da call em até 1 hora depois de gravada", "Um ponto para treinar por call", "Relatório semanal por closer"],
    pedidos: ["Por que essa venda não fechou?", "Qual objeção mais derrubou vendas este mês?", "Monta um roleplay da objeção de preço."],
    nunca: ["Avaliar closer para bônus ou desligamento: isso é do Gabriel.", "Mandar a análise para fora do time comercial.", "Citar trecho que não está na transcrição."],
    canal: "WhatsApp do closer e do Gabriel, depois do OK do formato", memoria: "calls analisadas e base de conhecimento de vendas (sales_knowledge)",
    fonte: "a análise existe (Edge Function analyze-meeting, cérebro rodou em 10 calls); falta a rotina · base: squads/comercial/agents/closer-coach.md (Wolf)",
    rotina: ["análise depois de cada call", "quando chega call nova"], nota: "A análise já existe; falta virar rotina com canal.",
    liga: [],
  },
  {
    slug: "cobranca", nome: "Cobrança", cargo: "Parcelas vencidas e a vencer", sala: "financeiro", cliente: "cindy",
    faz: "Todo dia lê as parcelas vencidas e as que vencem em 3 dias, junta por responsável pela cobrança e escreve o lembrete de cada uma em rascunho. Vai para a fila do OK: ninguém é cobrado sem o sim de quem responde pela cobrança. Também aponta parcela que venceu e continua marcada como pendente.",
    entrega: ["Lista do dia: vencidas e a vencer, com valor e dias de atraso", "Rascunho de lembrete por parcela", "Lista de parcelas vencidas ainda marcadas como pendentes, para corrigir", "Relatório semanal: previsto × recebido"],
    pedidos: ["Quem está atrasado hoje?", "O que vence esta semana?", "Escreve o lembrete das parcelas com mais de 15 dias de atraso."],
    nunca: ["Enviar cobrança: só rascunho.", "Marcar parcela como paga ou mudar valor e vencimento.", "Negociar, dar desconto ou parcelar de novo.", "Mostrar valor de cliente fora do Financeiro."],
    canal: "fila do OK na sede", memoria: "vendas e parcelas do módulo financeiro do CRM; histórico de lembretes por parcela (a criar)",
    fonte: "a construir: tools/maquina/cobranca.py · base: squads/financas/agents/controller.md (Ledger) e o módulo financeiro do CRM",
    rotina: ["lista e lembretes do dia", "todo dia às 9h"], nota: "Em 08/12: 65 parcelas vencidas sem pagamento (25 atrasadas + 40 ainda marcadas como pendentes).",
    liga: [["gerente", "passagem"]],
  },
  {
    slug: "caixa", nome: "Caixa", cargo: "Fechamento e conferência", sala: "financeiro", cliente: null,
    faz: "Toda sexta fecha a semana do caixa: o que entrou (pela data real do pagamento), o que entra nos próximos 30 dias e o que não bate no cadastro. Dá parecer independente sobre o que a Cobrança reportou.",
    entrega: ["Fechamento semanal: recebido e a receber em 30 dias", "Lista do que não bate, venda a venda (parcelas que não somam o valor da venda, pagamento sem data)", "Relatório mensal no formato do Controller"],
    pedidos: ["Quanto entrou este mês?", "O que entra nos próximos 30 dias?", "Quais vendas estão com o cadastro errado?"],
    nunca: ["Pagar, transferir ou cobrar.", "Alterar lançamento: só aponta o que corrigir.", "Apresentar projeção como se fosse recebido."],
    canal: "fila do OK na sede (relatório de sexta)", memoria: "fechamentos anteriores (um por semana)",
    fonte: "a construir: tools/maquina/caixa.py · base: squads/financas/agents/controller.md (Ledger) e cfo.md (Sterling)",
    rotina: ["fechamento da semana", "sexta às 17h"], nota: "Em 08/12: 13 de 58 vendas com parcelas que não somam o valor da venda.",
    liga: [["cobranca", "parecer"]],
  },
  {
    slug: "contas-fixas", nome: "Contas fixas", cargo: "Assinaturas e contas a pagar", sala: "financeiro", cliente: null,
    faz: "Lista as assinaturas e contas fixas da ARVEX, avisa 3 dias antes de vencer e propõe cortar o que ninguém usa (o caso que o Alan mostrou: 6 assinaturas esquecidas canceladas numa tarde).",
    entrega: ["Lista de assinaturas e contas fixas com valor e vencimento", "Aviso 3 dias antes de cada vencimento", "Proposta mensal do que cortar"],
    pedidos: ["Quanto pagamos de assinatura por mês?", "O que vence esta semana?", "O que dá para cortar?"],
    nunca: ["Pagar, cancelar assinatura ou trocar cartão.", "Entrar em conta de banco ou de serviço.", "Guardar senha ou número de cartão."],
    canal: "fila do OK na sede", memoria: "lista de contas fixas (a criar)",
    fonte: "falta a fonte: extrato do cartão ou planilha de contas fixas", rotina: ["aviso de vencimento", "todo dia às 8h"],
    nota: "Sem fonte de dados ainda; só começa quando houver extrato ou planilha.", liga: [["gerente", "passagem"]],
  },
];

const q = s => (s === null || s === undefined ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
const arr = a => (a && a.length ? "array[" + a.map(q).join(", ") + "]" : "null");

let sql = `-- Funcionários novos do Comercial e do Financeiro (08/12/2026, pedido do Vitor). GERADO por supabase/seed/gera-funcionarios-novos.cjs.
-- Todos em DESENHO, rotina DESLIGADA, IA pelo plano do Claude do Vitor. Nada sai sem o "sim" (fila do OK).

insert into public.funcionarios_ia (conta_id, slug, nome, cargo, tipo, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota, cliente_id)
select c.id, v.slug, v.nome, v.cargo, 'bot', s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, ${q(PLANO)}, ${q(CUSTO)}, v.fonte, 'desenho', v.nota, cl.id
from public.contas c
join (values
${F.map(f => `  (${[q(f.slug), q(f.nome), q(f.cargo), q(f.sala), q(f.faz), arr(f.entrega), arr(f.pedidos), arr(f.nunca), q(f.canal), q(f.memoria), q(f.fonte), q(f.nota), q(f.cliente)].join(", ")})`).join(",\n")}
) as v (slug, nome, cargo, sala, faz, entrega, pedidos, nunca, canal, memoria, fonte, nota, cliente) on true
join public.salas s on s.conta_id = c.id and s.slug = v.sala
left join public.contas cl on cl.slug = v.cliente
where c.slug = 'arvex'
  and not exists (select 1 from public.funcionarios_ia f where f.conta_id = c.id and f.slug = v.slug);

-- rotinas: todas desligadas (regra do molde)
insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, false
from (values
${F.map(f => `  (${q(f.slug)}, ${q(f.rotina[0])}, ${q(f.rotina[1])})`).join(",\n")}
) as v (slug, descricao, quando)
join public.funcionarios_ia f on f.slug = v.slug and f.conta_id = (select id from public.contas where slug = 'arvex')
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id);

-- ligações
insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
${F.flatMap(f => f.liga.map(([para, tipo]) => `  (${q(f.slug)}, ${q(para)}, ${q(tipo)})`)).join(",\n")}
) as v (de, para, tipo)
join public.funcionarios_ia a on a.slug = v.de and a.conta_id = (select id from public.contas where slug = 'arvex')
join public.funcionarios_ia b on b.slug = v.para and b.conta_id = a.conta_id
on conflict do nothing;
`;
fs.writeFileSync(path.join(RAIZ, "supabase", "migrations", "20270127000100_funcionarios_comercial_financeiro.sql"), sql);
fs.writeFileSync(path.join(RAIZ, "supabase", "rollback", "20270127000100_funcionarios_comercial_financeiro.sql"),
  `-- Volta dos funcionários novos do Comercial e do Financeiro (rotinas, ligações e eventos vão junto, por cascata).\ndelete from public.funcionarios_ia\n where slug in (${F.map(f => q(f.slug)).join(", ")})\n   and conta_id = (select id from public.contas where slug = 'arvex');\n`);

for (const f of F) {
  const salaNome = { comercial: "Comercial", financeiro: "Financeiro" }[f.sala];
  const md = `# ${f.nome} — ficha do funcionário

> Molde do Alan (\`docs/organizacao/_moldes/ficha.md\`). **Status: desenho, rotina desligada.** Gerado por \`supabase/seed/gera-funcionarios-novos.cjs\`: edite lá, não aqui.

**Etiqueta:** ${f.cargo} · **Sala:** ${salaNome}${f.cliente ? ` · **Atende:** ${f.cliente === "cindy" ? "Cindy" : f.cliente}` : ""}

## O que faz
${f.faz}

## No dia a dia, entrega
${f.entrega.map(x => "- " + x).join("\n")}

## Pedidos que você pode fazer
${f.pedidos.map(x => "- \"" + x + "\"").join("\n")}

## O que ele nunca faz sozinho
${f.nunca.map(x => "- " + x).join("\n")}

## Rotina
Desligada por padrão. Quando o Vitor ligar: **${f.rotina[0]}**, ${f.rotina[1]}.

## Canal · memória · IA
- **Canal:** ${f.canal}
- **Memória:** ${f.memoria}
- **Modelo e custo:** ${PLANO}; ${CUSTO}
- **De onde vem:** ${f.fonte}

## Status
Desenho. ${f.nota}
`;
  fs.mkdirSync(path.join(RAIZ, "docs", "organizacao", f.slug), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, "docs", "organizacao", f.slug, "ficha.md"), md);
}
console.error(`gerados: ${F.length} funcionários (${F.map(f => f.nome).join(", ")})`);
