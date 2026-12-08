// Gera supabase/migrations/20261210000200_funcionarios_arvex.sql a partir do cadastro abaixo (espelho de docs/organizacao/MAPA.md).
// Uso: node supabase/seed/gera-funcionarios-arvex.cjs > supabase/migrations/20261210000200_funcionarios_arvex.sql
const q = v => v == null ? "null" : Array.isArray(v) ? (v.length ? "array[" + v.map(q).join(", ") + "]::text[]" : "null::text[]") : typeof v === "boolean" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const B = (slug, nome, cargo, sala, o = {}) => ({ slug, nome, cargo, sala, tipo: "bot", ...o });
const E = (slug, nome, cargo, sala, fonte) => ({ slug, nome, cargo, sala, tipo: "especialista", fonte, status: "existente", status_nota: "agente do AIOX, chamado numa sessão" });
const F = [
  B("gerente", "Gerente", "Fila do seu OK", "organizacao", { centro: true, etiqueta: "a fila do seu OK", fonte: "docs/organizacao/gerente/ficha.md · tools/maquina/gerente.py",
    faz: "Lê tudo o que as frentes deixaram esperando pelos diretores e devolve uma mensagem só, curta: o que só eles decidem, o que o gerente resolve se deixarem e onde a lista pode estar errada.",
    entrega: ["Fila do dia: no máximo 7 itens em Só você decide, do mais urgente ao menos.", "Eu resolvo, com o seu ok: ações pequenas e reversíveis.", "Ressalvas: o que é suposição e o que ele não enxerga.", "Aprovação em lote: uma frase no fim (Responda pode os 2)."],
    pedidos: ["O que está esperando por mim?", "Só o que vence hoje.", "Junta tudo de conteúdo e me diz o que dá para jogar fora."],
    nunca: ["Enviar, publicar, pagar, apagar ou mandar mensagem para outra pessoa.", "Inventar pendência ou prazo que não esteja nas fontes.", "Citar dado pessoal.", "Repetir item já resolvido."],
    canal: "WhatsApp Você", memoria: "docs/organizacao/gerente/filas/", modelo: "Sonnet via claude -p", status: "existente", status_nota: "em prévia, nada enviado ainda" }),
  B("maestro", "Maestro", "Ponte da máquina de conteúdo", "marketing", { fonte: "tools/maquina/maestro.py", faz: "Faz a ponte da máquina de conteúdo com o Vitor: ok aprova o roteiro, pode sobe o vídeo e agenda no Instagram; puxa vídeo novo do Drive, corta, monta e manda a prévia.",
    nunca: ["Agendar ou postar sem o pode do Vitor."], canal: "WhatsApp Você e Drive", memoria: "maestro.log · docs/conteudo/maquina/", modelo: "Claude via claude -p", status: "existente" }),
  B("radar", "Radar", "Referências do dia", "marketing", { fonte: "tools/maquina/coletar.py · tools/radar", faz: "Coleta os reels dos concorrentes, atualiza o banco de ganchos e separa os virais e as notícias do dia.", canal: "painel radar-vs.vercel.app", memoria: "docs/conteudo/maquina/05-Concorrentes · 07-Radar", status: "existente", status_nota: "desligado desde 01/12" }),
  B("revisor", "Revisor", "Auditor dos roteiros", "marketing", { fonte: "docs/conteudo/maquina/_paginas/revisor.md", faz: "Confere cada roteiro antes de chegar ao Vitor e devolve com ajuste, até 2 voltas. Parecer independente: não escreve o roteiro.", canal: "devolve ao Maestro", memoria: "docs/conteudo/maquina/_regras/", status: "existente" }),
  B("disparo", "Disparo", "Mensagens nos grupos", "marketing", { cliente: "cindy", fonte: "tools/maquina/disparo_aovivo.py", faz: "Envia uma copy aprovada nos grupos de WhatsApp, com 4 a 9 s entre grupos, pulando o grupo OFICIAL.", nunca: ["Enviar ou agendar texto que o Vitor não aprovou palavra por palavra."], canal: "grupos de WhatsApp (Evolution)", memoria: "logs de disparo", status: "existente", status_nota: "hoje trabalha para a Cindy" }),
  B("gestor-trafego", "Gestor de tráfego", "Tráfego pago", "marketing", { fonte: "docs/organizacao/gestor-trafego/ficha.md · base: squads/marketing/agents/media-buyer.md",
    faz: "Acompanha as campanhas de tráfego pago, aponta o que gasta sem retorno, propõe pausar, escalar ou testar e pede os criativos que faltam. Ele propõe; o diretor decide.",
    entrega: ["Leitura do dia: gasto, resultado e custo por resultado de cada campanha.", "Alertas: gasto acima do combinado sem resultado, criativo cansado, conta com problema.", "Propostas com o seu OK: pausar, escalar ou testar, com o número que sustenta.", "Pedido de criativos da semana."],
    pedidos: ["Como estão as campanhas hoje?", "O que eu devo pausar?", "Quantos criativos faltam para esta semana?"],
    nunca: ["Gastar, subir orçamento, ligar ou pausar campanha.", "Publicar anúncio ou trocar criativo no ar.", "Inventar número: sem dado, escreve sem dado."], status: "desenho" }),
  B("rui", "Rui", "Editor de vídeo", "entrega", { fonte: "squads/conteudo/agents/editor-video.md · tools/video-recut", faz: "Recebe o bruto do cliente, corta, monta no molde e entrega o vídeo renderizado.", canal: "Drive Carros/Crus para Prontos; aviso ao cliente pela Ester", memoria: "tools/video-recut · docs/clientes/", status: "existente" }),
  B("ester", "Ester", "Suporte ao cliente", "entrega", { fonte: "docs/organizacao/MAPA.md", faz: "Responde o cliente como assistente do Vitor e passa para um diretor o que não resolve.", nunca: ["Escrever como se fosse o Vitor."], canal: "WhatsApp do Vitor", status: "desenho" }),
  E("grand", "Grand", "Offer Strategist", "oferta", "squads/comercial/agents/offer-strategist.md"),
  E("costa", "Costa", "Pricing Analyst", "oferta", "squads/financas/agents/pricing-analyst.md"),
  E("blake", "Blake", "Sales Director", "comercial", "squads/comercial/agents/sales-director.md"),
  E("quill", "Quill", "Proposal Writer", "comercial", "squads/comercial/agents/proposal-writer.md"),
  E("wolf", "Wolf", "Closer Coach", "comercial", "squads/comercial/agents/closer-coach.md"),
  E("cady", "Cady", "SDR Playbook Manager", "comercial", "squads/comercial/agents/sdr-playbook-manager.md"),
  E("cso", "CSO", "Chief Sales Officer", "comercial", "squads/c-level/agents/cso.md"),
  E("marketing-director", "Marketing Director", "Diretor de marketing", "marketing", "squads/marketing/agents/marketing-director.md"),
  E("cmo", "CMO", "Chief Marketing Officer", "marketing", "squads/c-level/agents/cmo.md"),
  E("halbert", "Halbert", "Copy Chief", "marketing", "squads/marketing/agents/copy-chief.md"),
  E("nina", "Nina", "Social Content Strategist", "marketing", "squads/marketing/agents/social-content-strategist.md"),
  E("buck", "Buck", "Media Buyer (base do Gestor de tráfego)", "marketing", "squads/marketing/agents/media-buyer.md"),
  E("email-crm-marketer", "E-mail e CRM", "Email CRM Marketer", "marketing", "squads/marketing/agents/email-crm-marketer.md"),
  E("analytics-tracker", "Analytics", "Analytics Tracker", "marketing", "squads/marketing/agents/analytics-tracker.md"),
  E("teo", "Téo", "Roteirista de Reels", "marketing", "squads/conteudo/agents/roteirista.md"),
  E("caio", "Caio", "Pauteiro", "marketing", "squads/conteudo/agents/pauteiro.md"),
  E("bia", "Bia", "Analista de referências", "marketing", "squads/conteudo/agents/analista-referencias.md"),
  E("brand-director", "Brand Director", "Diretor de marca", "marketing", "squads/branding/agents/brand-director.md"),
  E("identity-keeper", "Identity Keeper", "Guardião da identidade", "marketing", "squads/branding/agents/identity-keeper.md"),
  E("positioning-strategist", "Positioning", "Estrategista de posicionamento", "marketing", "squads/branding/agents/positioning-strategist.md"),
  ...["creative-director", "web-designer", "frontend-developer", "copywriter", "brand-strategist", "ux-researcher", "cro-analyst", "seo-specialist", "motion-designer", "storytelling-expert"]
    .map(a => E("web-" + a, a.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" "), "Web design", "marketing", "squads/webdesign/agents/" + a + ".md")),
  E("editor-video", "Editor de vídeo", "Editor de vídeo (base do Rui)", "entrega", "squads/conteudo/agents/editor-video.md"),
  E("cfo", "CFO", "Chief Financial Officer", "financeiro", "squads/financas/agents/cfo.md"),
  E("ledger", "Ledger", "Controller", "financeiro", "squads/financas/agents/controller.md"),
  E("coo", "COO", "COO Orchestrator", "organizacao", "squads/c-level/agents/coo-orchestrator.md"),
  E("deep-researcher", "Deep Researcher", "Pesquisa", "organizacao", "squads/research/agents/deep-researcher.md"),
  E("competitive-intel", "Competitive Intel", "Inteligência competitiva", "organizacao", "squads/research/agents/competitive-intel.md"),
  E("evidence-auditor", "Evidence Auditor", "Auditor de evidências", "organizacao", "squads/research/agents/evidence-auditor.md"),
  ...["dev", "qa", "architect", "pm", "po", "sm", "analyst", "data-engineer", "ux-design-expert", "devops"].map(a => E("aiox-" + a, "@" + a, "AIOX", null, ".aiox-core/development/agents/" + a + ".md")),
  E("appsec-auditor", "AppSec", "AppSec Auditor", null, "squads/security/agents/appsec-auditor.md"),
  E("opsec-guardian", "OpSec", "OpSec Guardian", null, "squads/security/agents/opsec-guardian.md"),
];
const col = "conta_id, slug, nome, cargo, etiqueta, tipo, centro, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, fonte, status, status_nota, cliente_id";
let s = `-- SA-3 · 3.1 — cadastro inicial dos funcionários da ARVEX, a partir de docs/organizacao/MAPA.md (emenda-04).
-- Campo sem fonte fica nulo (a tela mostra "a preencher"). Gerado por script; editar o MAPA e regerar.
insert into public.funcionarios_ia (${col})
select c.id, v.slug, v.nome, v.cargo, v.etiqueta, v.tipo, v.centro, s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, v.modelo, v.fonte, v.status, v.status_nota, cl.id
from public.contas c
cross join (values\n`;
s += F.map(f => `  (${[f.slug, f.nome, f.cargo, f.etiqueta, f.tipo, !!f.centro, f.sala, f.faz, f.entrega || null, f.pedidos || null, f.nunca || null, f.canal, f.memoria, f.modelo, f.fonte, f.status || "desenho", f.status_nota, f.cliente].map((x, i) => (i >= 8 && i <= 10) ? (x ? q(x) : "null::text[]") : q(x)).join(", ")})`).join(",\n");
s += `\n) as v (slug, nome, cargo, etiqueta, tipo, centro, sala, faz, entrega, pedidos, nunca, canal, memoria, modelo, fonte, status, status_nota, cliente)
left join public.salas s on s.conta_id = c.id and s.slug = v.sala
left join public.contas cl on cl.slug = v.cliente
where c.slug = 'arvex'
on conflict (conta_id, slug) do nothing;

-- rotinas: o estado real de hoje (Maestro e Rui ligados; o resto desligado)
insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, v.ligada
from (values
  ('gerente', 'fila do OK', 'todo dia às 8h', false),
  ('maestro', 'lê o WhatsApp e o Drive', 'a cada 30 s e 2 min', true),
  ('radar', 'virais e notícias do dia', 'todo dia', false),
  ('revisor', 'parecer sobre cada roteiro', 'junto do roteiro da manhã', false),
  ('disparo', 'disparo nos grupos', 'por campanha, só com o texto exato aprovado', false),
  ('gestor-trafego', 'leitura das campanhas', null, false),
  ('rui', 'edição sob demanda', 'quando chega bruto novo', true),
  ('ester', 'suporte ao cliente', 'quando o cliente escreve', false)
) as v (slug, descricao, quando, ligada)
join public.funcionarios_ia f on f.slug = v.slug
join public.contas c on c.id = f.conta_id and c.slug = 'arvex'
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id);

-- ligações (MAPA, seção 5)
insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
  ('revisor', 'maestro', 'parecer'),
  ('rui', 'ester', 'passagem'),
  ('disparo', 'gerente', 'passagem'),
  ('gestor-trafego', 'gerente', 'passagem'),
  ('ester', 'gerente', 'passagem')
) as v (de, para, tipo)
join public.contas c on c.slug = 'arvex'
join public.funcionarios_ia a on a.conta_id = c.id and a.slug = v.de
join public.funcionarios_ia b on b.conta_id = c.id and b.slug = v.para
on conflict (de_id, para_id, tipo) do nothing;
`;
process.stdout.write(s);
console.error("funcionarios:", F.length, "bots:", F.filter(f => f.tipo === "bot").length);
