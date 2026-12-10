// Funcionários da VIZIOM (10/12/2026, pedido do Vitor: "suporte de CS, comercial, marketing e produto" da Viziom primeiro).
// Molde do Alan (docs/organizacao/_moldes/ficha.md): funcionário = rotina + memória + canal; tudo nasce desligado.
// Fontes (repositório SAASOPTICO): docs/operacao/agentes.md (contrato), proposta-arquitetura-agentes-20261204.md (§2 Dots, §4 rotinas),
// backlog-ai-native-20261204.md (A1–A5, C1–C5, P1, P3) e MISSOES.md (status em 10/12). Nada inventado: o que não se sabe fica "a preencher".
// Moram na conta "viziom" (tipo produto); dependem de 20270201000100_contas_cindy_viziom.sql (conta e salas).
// Fonte única: este arquivo. Saída: supabase/migrations/20270204000100_funcionarios_viziom.sql (+ volta) e docs/organizacao/viziom/<slug>/ficha.md
// Uso: node supabase/seed/gera-funcionarios-viziom.cjs
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..", "..");
const NOME_MIG = "20270204000100_funcionarios_viziom.sql";
const FORA_DO_PC = "a preencher · roda fora do PC do Vitor (agente em nuvem ou servidor), regra da Viziom";

const F = [
  // ---- centro ----
  { slug: "visao", nome: "VISÃO", cargo: "Gerente da operação Viziom", tipo: "bot", sala: null, centro: true, status: "desenho",
    faz: "É o gerente da Viziom no centro da Órbita: às 8h manda o placar no grupo Operação (contas ativas, conversas atendidas pela IA das óticas, vencimentos, leads novos) e junta numa fila só o que cada funcionário da Viziom espera do Vitor, com aprovação em lote.",
    entrega: ["Placar diário das 8h no grupo Operação", "Fila do OK da Viziom: funcionário + o que falta, do mais urgente ao travado", "Alerta quando um número passa de 2x a média (custo de API, falhas)"],
    pedidos: ["O que está pendente na Viziom?", "Como estamos hoje?", "Pode os 3 da fila."],
    nunca: ["Mexer na produção, no N8N ou numa conexão de ótica.", "Mandar mensagem a cliente ou lead.", "Inventar número: placar só com dado medido e a fonte."],
    canal: "grupo Operação no WhatsApp (assina VISÃO) + fila do OK na sede", memoria: "MISSOES.md e o placar anterior (SAASOPTICO/docs/operacao)",
    fonte: "contrato SAASOPTICO/docs/operacao/agentes.md §6 · backlog A4 (placar diário)", modelo: "placar sem IA (rotina em código); fila com IA a preencher",
    custo: "a preencher (SAASOPTICO/docs/operacao/custos.md)",
    rotina: ["placar e fila do OK", "todo dia às 8h"], nota: "O Claude já assina como VISÃO no grupo Operação; o placar automático (A4) está TRAVADO: falta acesso ao N8N/VPS." },

  // ---- Suporte (CS das óticas) ----
  { slug: "cs-oticas", nome: "CS das óticas", cargo: "Sucesso do cliente Viziom", tipo: "bot", sala: "suporte", status: "desenho",
    faz: "Cuida só das óticas que são clientes da Viziom. Todo fim de dia lê as conversas das óticas com a Viziom (grupo da turma e WhatsApp), transcreve os áudios, separa pedido novo, dúvida e reclamação e deixa um rascunho de resposta para o Vitor aprovar com um \"manda\". Aponta a ótica em risco (sem uso, reclamação aberta, vencimento perto) e o que as óticas pedem para o Produto.",
    entrega: ["Varredura do dia: pedidos novos por ótica, com rascunho de resposta", "Óticas em risco de cancelar, com o motivo", "Pedidos de melhoria agrupados para o Produto", "Acompanhamento de adaptação depois de virar a ótica para a plataforma nova"],
    pedidos: ["O que as óticas pediram hoje?", "Quem está em risco de cancelar?", "Rascunha a resposta para essa ótica.", "O que mais pedem para o produto este mês?"],
    nunca: ["Enviar mensagem sem o \"manda\" do Vitor.", "Prometer funcionalidade, prazo, desconto ou troca de plano.", "Mexer na IA da ótica, na conexão ou na produção.", "Falar com o cliente final da ótica (quem fala com ele é o atendente da ótica, que é o produto).", "Levar dado pessoal de ótica para fora do Supabase."],
    canal: "fila do OK na sede + grupo Operação (rascunhos)", memoria: "conversas e mensagens no Supabase da Viziom + ficha por ótica (SAASOPTICO/docs/cs-automatico/fichas)",
    fonte: "backlog P1 (varredura de CS agendada) · proposta §4.2 · base de pós-venda SAASOPTICO/docs/agente-ia/05-pos-venda.md", modelo: FORA_DO_PC,
    custo: "a preencher", rotina: ["varredura de CS com rascunhos", "todo dia às 18h"],
    nota: "Desenho. Depende de conta de serviço só de leitura + envio controlado (segredos fora do PC). Não confundir com o atendente de cada ótica: aquele é o produto, este cuida das óticas como clientes." },
  { slug: "monitor-conexoes", nome: "Monitor de conexões", cargo: "Alerta de IA de ótica parada", tipo: "bot", sala: "suporte", status: "desenho",
    faz: "A cada 15 minutos confere a conexão de WhatsApp de cada ótica: caída, ou \"surda\" (sem mensagem recebida há horas em horário comercial). Avisa no grupo Operação antes de a ótica reclamar.",
    entrega: ["Alerta de conexão caída ou surda, com a ótica e há quanto tempo", "Aviso de volta quando a conexão normaliza"],
    pedidos: ["Alguma ótica está fora do ar?", "Quais conexões caíram esta semana?"],
    nunca: ["Reiniciar, virar ou desconectar a conexão de uma ótica.", "Avisar a ótica: quem fala com ela é o CS das óticas, com o OK do Vitor."],
    canal: "grupo Operação no WhatsApp", memoria: "histórico de quedas por ótica (a criar)",
    fonte: "backlog A2 (monitor de conexão no N8N) · contrato §10 (IA de ótica parada)", modelo: "sem IA (rotina em código no N8N)", custo: "sem custo de IA",
    rotina: ["conferir conexões", "a cada 15 minutos"], nota: "Desenho. A2 está TRAVADO: falta acesso ao N8N/VPS." },

  // ---- Comercial ----
  { slug: "scout", nome: "Scout", cargo: "Pesquisador comercial", tipo: "bot", sala: "comercial", status: "desenho",
    faz: "Dono da inteligência de leads: entra informação, sai ótica qualificada na planilha de leads. Enriquece a base quente (óticas com teste vencido, compradores da Máquina Óptica) e prospecta óticas por cidade no Google Maps e no Instagram. Toda semana olha o que os concorrentes (ssOtica, Iotica e parecidos) lançaram. Não fala com ninguém.",
    entrega: ["Óticas qualificadas por dia na planilha (meta inicial: 20 a 30)", "Base quente enriquecida: Instagram, loja viva ou parada, WhatsApp atualizado, sistema que usa", "Monitor de mercado semanal", "Oportunidades quinzenais: feiras, laboratórios, collabs"],
    pedidos: ["Prospecta óticas em <cidade>.", "Enriquece essa lista.", "O que os concorrentes lançaram esta semana?"],
    nunca: ["Enviar mensagem a qualquer pessoa (WhatsApp, direct ou e-mail).", "Acessar o Supabase, o painel das óticas ou o código.", "Entrar em conta de cliente.", "Usar o número de uma ótica ou do Vitor."],
    canal: "planilha de leads + relatório no fim do handoff da missão", memoria: "memória própria do Dots e a planilha de leads",
    fonte: "proposta §2 (Dots) · SAASOPTICO/docs/operacao/onboarding/DOTS.md · scout/LEIA-ME.md", modelo: "Dots (OpenAI, conta A, nuvem própria)",
    custo: "a preencher (SAASOPTICO/docs/operacao/custos.md)", rotina: ["prospecção do dia", "todo dia às 7h"],
    nota: "Desenho. Falta o Vitor configurar o Dots (ON1) e o teste de capacidades (SC0); a planilha de leads v0 (C1) está em andamento." },
  { slug: "sdr-viziom", nome: "SDR da Viziom", cargo: "Abordagem e qualificação", tipo: "bot", sala: "comercial", status: "desenho",
    faz: "Aborda as óticas que o Scout trouxe, num número próprio da Viziom: mensagem-modelo aprovada uma vez pelo Vitor, follow-up dentro do limite de envio, qualifica quem responde e passa para o fechamento (Vitor ou Gabriel) com a conversa e o motivo do interesse.",
    entrega: ["Abordagens do dia dentro do limite (5 a 10 por número aquecido)", "Lead que respondeu vira card para o closer, com a conversa", "Relatório semanal: respostas, demonstrações marcadas, custo por demonstração"],
    pedidos: ["Quantas óticas responderam esta semana?", "Quem está pronto para a demonstração?", "Pausa a campanha."],
    nunca: ["Mandar link na primeira mensagem.", "Passar do limite de envio por número.", "Falar de preço fora da tabela, desconto ou condição.", "Abordar contato sem autorização ou que pediu para parar.", "Usar o número de uma ótica ou do Vitor."],
    canal: "número comercial da Viziom (WhatsApp, API oficial) + fila do OK na sede", memoria: "tabela de leads (prospeccao_leads, a criar) e a conversa de cada lead",
    fonte: "backlog C4–C5 · SAASOPTICO/docs/onboarding-pilotos/lista-prospeccao.md · reaproveitar o atendente (Desktop/arvex-atendente)",
    modelo: FORA_DO_PC, custo: "a preencher", rotina: ["abordagem e follow-up", "dias úteis, das 9h às 18h"],
    nota: "Desenho (previsto para 14 a 18/12). Depende da tabela de leads (C2) e do número com API oficial (C4: verificação da Meta)." },

  // ---- Marketing ----
  { slug: "social-viziom", nome: "Social media da Viziom", cargo: "Conteúdo do @viziom.io", tipo: "bot", sala: "marketing", status: "desenho",
    faz: "Toda segunda monta a pauta da semana do Instagram da Viziom a partir do calendário, pede as artes ao Codex por handoff, revisa e entrega a semana inteira para o Vitor aprovar de uma vez. Aprovada, agenda no Zernio e depois lê as métricas.",
    entrega: ["Pauta da semana com legenda por post", "Handoff das artes para o Codex", "Semana pronta para aprovar de uma vez", "Leitura das métricas da semana anterior"],
    pedidos: ["O que vamos postar esta semana?", "Como foram os posts da semana passada?", "Faz um post sobre <tema>."],
    nunca: ["Publicar ou agendar sem o \"pode publicar\" do Vitor.", "Usar caso, print ou número de ótica sem autorização.", "Inventar resultado de cliente.", "Responder comentário ou direct em nome da marca."],
    canal: "fila do OK na sede (semana para aprovar)", memoria: "calendário de conteúdo (SAASOPTICO/docs/marketing) e métricas do Zernio",
    fonte: "backlog P3 (conteúdo semanal) · SAASOPTICO/docs/marketing/calendario-institucional-dez2026.md · Zernio (@viziom.io)",
    modelo: FORA_DO_PC, custo: "a preencher", rotina: ["pauta e semana para aprovar", "segunda às 9h"],
    nota: "Desenho. A publicação pelo Zernio já funciona; falta a rotina semanal." },

  // ---- Produto ----
  { slug: "produto-viziom", nome: "Produto", cargo: "Pedidos, incidentes e prioridades", tipo: "bot", sala: "produto", status: "desenho",
    faz: "Toda sexta junta o que as óticas pediram (vindo do CS), os incidentes da semana (vindo do Monitor) e o que está no quadro de missões, e devolve ao Vitor uma lista curta para decidir o que entra. Para o que ele aprova, escreve a missão com critério de pronto e o handoff para o Codex, e confere a entrega contra esse critério antes de chegar ao Vitor.",
    entrega: ["Lista da semana para decidir: pedido, quantas óticas pediram, impacto", "Missão com critério de pronto + handoff para o Codex", "Conferência da entrega do Codex contra o critério"],
    pedidos: ["O que as óticas mais pedem?", "Escreve o handoff dessa melhoria para o Codex.", "A entrega do Codex passou no critério?"],
    nunca: ["Decidir o que entra no produto ou o preço (é do Vitor).", "Mexer na produção, no banco ou na IA de uma ótica.", "Mudar a IA de uma ótica sem teste com o modelo real antes e depois.", "Começar missão sem critério de pronto."],
    canal: "fila do OK na sede + MISSOES.md", memoria: "SAASOPTICO/docs/operacao/MISSOES.md, docs/stories e handoffs",
    fonte: "contrato §4 (fluxo Vitor → missão → dono → revisão) e §9 (critério de pronto)", modelo: FORA_DO_PC, custo: "a preencher",
    rotina: ["lista da semana para decidir", "sexta às 16h"], nota: "Desenho. Hoje esse papel é feito pelo Claude numa sessão." },
  { slug: "codex", nome: "Codex", cargo: "Engenharia por handoff", tipo: "especialista", sala: "produto", status: "existente",
    faz: "Executa em paralelo, a partir de um handoff: lotes de tela, design, testes, manutenção e as artes do Instagram. Trabalha só na branch ou pasta da missão dele; o Claude revisa e integra.",
    entrega: ["Branch codex/<missão> com a entrega", "Resumo \"O que foi feito\" no fim do handoff"],
    pedidos: ["Faz o lote de telas desse handoff.", "Gera as artes da semana."],
    nunca: ["Usar credencial de produção, WhatsApp, Instagram, Supabase ou N8N.", "Mexer em arquivo de outra missão em andamento.", "Integrar na branch principal (quem integra é o Claude)."],
    canal: "handoff (SAASOPTICO/docs/operacao/handoffs)", memoria: "o repositório e o handoff da missão",
    fonte: "contrato agentes.md §1–2 · SAASOPTICO/docs/operacao/onboarding/CODEX.md", modelo: "Codex (OpenAI, conta B)", custo: "a preencher (SAASOPTICO/docs/operacao/custos.md)",
    nota: "Já entregou a partir de handoffs (HANDOFF-CODEX-*.md). Falta configurar a conta B com as instruções de entrada (ON2)." },
];

// ligações dentro da Viziom: [de, para, tipo]
const LIGA = [
  ["monitor-conexoes", "cs-oticas", "passagem"],
  ["cs-oticas", "produto-viziom", "passagem"],
  ["produto-viziom", "codex", "passagem"],
  ["social-viziom", "codex", "passagem"],
  ["scout", "sdr-viziom", "passagem"],
  ["cs-oticas", "visao", "passagem"],
  ["sdr-viziom", "visao", "passagem"],
  ["produto-viziom", "visao", "passagem"],
  ["social-viziom", "visao", "passagem"],
];

const q = s => (s === null || s === undefined ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
const arr = a => (a && a.length ? "array[" + a.map(q).join(", ") + "]" : "null");
const SLUGS = F.map(f => f.slug);
const VZ = "(select id from public.contas where slug = 'viziom')";

const sql = `-- Funcionários da VIZIOM (10/12/2026). GERADO por supabase/seed/gera-funcionarios-viziom.cjs: edite lá.
-- Centro (VISÃO) + Suporte (CS das óticas, Monitor de conexões) + Comercial (Scout, SDR) + Marketing (Social media) + Produto (Produto, Codex).
-- Todas as rotinas nascem DESLIGADAS; quem liga é o diretor. Depende de 20270201000100_contas_cindy_viziom.sql (conta viziom e salas).
-- Idempotente: não duplica se rodar de novo.

do $$ begin
  if not exists (select 1 from public.contas where slug = 'viziom') then
    raise exception 'falta a conta viziom: grave antes 20270201000100_contas_cindy_viziom.sql';
  end if;
end $$;

insert into public.funcionarios_ia (conta_id, slug, nome, cargo, tipo, centro, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota)
select c.id, v.slug, v.nome, v.cargo, v.tipo, v.centro, s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, v.modelo, v.custo, v.fonte, v.status, v.nota
from (values
${F.map(f => `  (${[q(f.slug), q(f.nome), q(f.cargo), q(f.tipo), f.centro ? "true" : "false", q(f.sala), q(f.faz), arr(f.entrega), arr(f.pedidos), arr(f.nunca), q(f.canal), q(f.memoria), q(f.modelo), q(f.custo), q(f.fonte), q(f.status), q(f.nota)].join(", ")})`).join(",\n")}
) as v (slug, nome, cargo, tipo, centro, sala, faz, entrega, pedidos, nunca, canal, memoria, modelo, custo, fonte, status, nota)
join public.contas c on c.slug = 'viziom'
left join public.salas s on s.conta_id = c.id and s.slug = v.sala
where not exists (select 1 from public.funcionarios_ia f where f.conta_id = c.id and f.slug = v.slug);

insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, false
from (values
${F.filter(f => f.rotina).map(f => `  (${q(f.slug)}, ${q(f.rotina[0])}, ${q(f.rotina[1])})`).join(",\n")}
) as v (slug, descricao, quando)
join public.funcionarios_ia f on f.slug = v.slug and f.conta_id = ${VZ}
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id);

insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
${LIGA.map(([a, b, t]) => `  (${q(a)}, ${q(b)}, ${q(t)})`).join(",\n")}
) as v (de, para, tipo)
join public.funcionarios_ia a on a.slug = v.de and a.conta_id = ${VZ}
join public.funcionarios_ia b on b.slug = v.para and b.conta_id = a.conta_id
on conflict do nothing;
`;
fs.writeFileSync(path.join(RAIZ, "supabase", "migrations", NOME_MIG), sql);
fs.writeFileSync(path.join(RAIZ, "supabase", "rollback", NOME_MIG),
  `-- Volta dos funcionários da Viziom: rotinas e ligações vão junto (on delete cascade).\ndelete from public.funcionarios_ia where conta_id = ${VZ} and slug in (${SLUGS.map(q).join(", ")});\n`);

const SALA_NOME = { suporte: "Suporte", comercial: "Comercial", marketing: "Marketing", produto: "Produto" };
const ligTexto = slug => {
  const sai = LIGA.filter(l => l[0] === slug).map(([, b, t]) => `${t === "passagem" ? "entrega para" : t} **${F.find(f => f.slug === b).nome}**`);
  const entra = LIGA.filter(l => l[1] === slug).map(([a]) => `recebe de **${F.find(f => f.slug === a).nome}**`);
  return [...entra, ...sai].map(x => "- " + x).join("\n") || "- (nenhuma ainda)";
};
for (const f of F) {
  const md = `# ${f.nome} — ficha do funcionário

> Molde do Alan (\`docs/organizacao/_moldes/ficha.md\`). **Status: ${f.status === "existente" ? "existe hoje" : "desenho, não testado"}** · ${f.tipo === "especialista" ? "especialista (chamado quando precisa)" : f.centro ? "gerente no centro da Órbita" : "funcionário com rotina"}. Gerado por \`supabase/seed/gera-funcionarios-viziom.cjs\`: edite lá.

**Etiqueta:** ${f.cargo} · **Empresa:** Viziom${f.sala ? ` · **Sala:** ${SALA_NOME[f.sala]}` : " · **Centro da Órbita**"} · **Coordenador:** Vitor

## O que faz
${f.faz}

## No dia a dia, entrega
${f.entrega.map(x => "- " + x).join("\n")}

## Pedidos que você pode fazer
${f.pedidos.map(x => "- \"" + x + "\"").join("\n")}

## O que ele nunca faz sozinho
${f.nunca.map(x => "- " + x).join("\n")}

## Rotina
${f.rotina ? `**${f.rotina[0]}**, ${f.rotina[1]} · desligada (quem liga é o diretor)` : "Sem rotina: é chamado quando precisa."}

## Canal · memória · IA
- **Canal:** ${f.canal}
- **Memória:** ${f.memoria}
- **Modelo e custo:** ${f.modelo}; ${f.custo}
- **De onde vem:** ${f.fonte}

## Ligações
${ligTexto(f.slug)}

## Status
${f.nota}
`;
  const dir = path.join(RAIZ, "docs", "organizacao", "viziom", f.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "ficha.md"), md);
}
console.error(`gerados: ${F.length} (${F.map(f => f.nome).join(", ")}) · ${LIGA.length} ligações`);
