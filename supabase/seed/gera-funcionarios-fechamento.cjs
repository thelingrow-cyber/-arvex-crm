// Fechamento do cadastro de funcionários (08/12/2026): o que já roda fora da sede, status honesto e o que falta para a operação.
// Referências: aulas do Alan (molde, revisão cruzada, canal único) e a agencymachine (14 funções em volta de um Orquestrador).
// Fonte única: este arquivo. Saída: supabase/migrations/20270130000100_funcionarios_fechamento.sql (+ volta) e docs/organizacao/<slug>/ficha.md
// Uso: node supabase/seed/gera-funcionarios-fechamento.cjs
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..", "..");
const PLANO = "Claude pelo plano do Vitor (claude -p, Sonnet)";

// status honesto: já trabalham de verdade
const EXISTENTES = [
  ["disparo", "Roda hoje: disparo_aovivo.py e grupos_black.py nos grupos, e o aviso das 8h30 no grupo de tráfego (trafego_black.py)."],
  ["ester", "Roda hoje: conduziu a integração da Viziom com a Cindy pelo WhatsApp do Vitor (cindy_viziom.py, última vez 06/12)."],
  ["follow-up", "Roda hoje: é a pipeline automática do CRM (tools/maquina/pipeline.py), com crachá próprio, desde 08/12."],
];

const F = [
  // ---- já rodam e não estavam no cadastro ----
  { slug: "clone-grupos", nome: "Clone dos grupos", cargo: "Presença do Vitor nos grupos", tipo: "bot", conta: "arvex", sala: "organizacao", cliente: "cindy", status: "existente",
    faz: "Lê os grupos indicados e responde como o Vitor quando cabe, para ele estar presente sem gastar a manhã. Repassa ao Vitor o que pede decisão.",
    entrega: ["Resposta no grupo, na voz do Vitor, quando cabe", "Resumo do que pede decisão, na conversa \"Você\""], pedidos: ["O que rolou no grupo hoje?", "Responde só se me marcarem."],
    nunca: ["Prometer prazo, valor ou entrega em nome do Vitor.", "Falar da saída da Cindy ou de assunto confidencial.", "Responder conversa pessoal."],
    canal: "grupos de WhatsApp (instância maquina-vitor)", memoria: "perfil de voz do Vitor (tools/maquina/clone/perfil-voz-vitor.md)", fonte: "tools/maquina/clone/clone.py · tarefa \"ARVEX Clone - grupos\"",
    rotina: ["leitura dos grupos", "todo dia às 7h50", true], nota: "Tarefa roda todo dia; desde 31/10 sem grupo ativo (o Vitor saiu do grupo de teste).", liga: [["gerente", "passagem"]] },
  { slug: "agente-sdr", nome: "Agente SDR", cargo: "Responde lead no WhatsApp", tipo: "instalado", conta: "cindy", status: "existente",
    faz: "Responderia os leads no WhatsApp na hora e marcaria a call. Hoje está parado: nunca respondeu ninguém em produção.",
    entrega: ["(parado) resposta imediata ao lead", "(parado) call marcada na agenda"], pedidos: [],
    nunca: ["Fechar preço ou condição.", "Falar com lead que pediu para parar."],
    canal: "WhatsApp (sdr-webhook)", memoria: "conversa do lead (agente_sdr_historico)", fonte: "supabase/functions/sdr-webhook",
    rotina: ["responder lead", "quando o lead escreve", false], nota: "Parado: agente_sdr.ativo = false; nunca respondeu (verificado em 15/09).", liga: [] },
  { slug: "karen", nome: "Karen", cargo: "Assistente da vida pessoal", tipo: "bot", conta: "outros-projetos", status: "existente",
    faz: "Cuida da vida pessoal do Vitor: radar de passagens e hospedagem, com aviso no WhatsApp quando aparece preço bom.",
    entrega: ["Aviso de passagem e hospedagem no preço", "Histórico de preços"], pedidos: ["Quanto está a passagem para os EUA?"],
    nunca: ["Comprar passagem ou reservar hospedagem.", "Usar cartão ou senha."],
    canal: "WhatsApp (conversa \"Você\")", memoria: "docs/pessoal (fora do repositório público)", fonte: "squads/pessoal · tools/pessoal · tarefas Karen-radar e Karen-passagens",
    rotina: ["radar de preços", "a cada 30 minutos", true], nota: "Conta pessoal, fora da ARVEX.", liga: [] },
  // ---- novos bots (desenho, rotina desligada) ----
  { slug: "social-media", nome: "Social media", cargo: "Grade e métricas das redes", tipo: "bot", conta: "arvex", sala: "marketing", status: "desenho",
    faz: "Monta a grade de postagem a partir do calendário editorial e dos eventos, lê as métricas toda manhã e adapta cada post à rede. Nada é publicado sem o OK.",
    entrega: ["Grade da semana", "Leitura das métricas da manhã (o que funcionou e por quê)", "Post adaptado por rede, em rascunho"],
    pedidos: ["O que postar esta semana?", "Como foram os posts de ontem?", "Adapta esse reel para o LinkedIn."],
    nunca: ["Publicar ou agendar sem o OK.", "Responder comentário ou DM em nome da marca.", "Inventar número de alcance."],
    canal: "fila do OK na sede", memoria: "calendário editorial (docs/conteudo/CALENDARIO-EDITORIAL.md) e métricas do Zernio",
    fonte: "a construir · base: squads/marketing (social-content-strategist) e o Zernio (posts e métricas do Instagram)",
    rotina: ["leitura das métricas e grade", "todo dia às 8h", false], nota: "Referência: Social Media da agencymachine e da Central de Marketing do Alan.", liga: [["maestro", "passagem"]] },
  { slug: "clipador", nome: "Clipador", cargo: "Cortes de live e vídeo longo", tipo: "bot", conta: "arvex", sala: "marketing", status: "desenho",
    faz: "Depois de cada live ou vídeo longo, escolhe os trechos que viram corte (gancho + fala inteira) e passa para o Rui montar. As promessas feitas ao vivo viram tarefa.",
    entrega: ["Lista de cortes com início, fim e gancho", "Promessas feitas ao vivo, como tarefa"], pedidos: ["Tira 10 cortes da live de ontem.", "O que a Cindy prometeu na live?"],
    nunca: ["Publicar corte.", "Cortar trecho com dado de aluna ou cliente.", "Mudar o sentido da fala."],
    canal: "fila do OK na sede", memoria: "cortes já feitos por live", fonte: "a construir · base: tools/video-recut e HyperFrames (edição de vídeo da casa)",
    rotina: ["cortes depois da live", "quando sai live nova", false], nota: "Referência: Clipador do YouTube do Alan e Vídeo e motion da agencymachine.", liga: [["rui", "passagem"]] },
  { slug: "auditor-promessas", nome: "Auditor de promessas", cargo: "Confere copy, anúncio e disparo", tipo: "bot", conta: "arvex", sala: "marketing", status: "desenho",
    faz: "Antes do OK do Vitor, confere copy, anúncio e mensagem de disparo: promessa que não se cumpre, número inventado, preço ou tática da loja do cliente exposta. Roda em OUTRO fornecedor de IA (revisão cruzada).",
    entrega: ["Parecer por peça: aprovar, ajustar (com o trecho) ou barrar"], pedidos: ["Esse anúncio promete o que não entrega?", "Confere a copy da Black antes de disparar."],
    nunca: ["Aprovar no lugar do Vitor.", "Reescrever a peça: só aponta.", "Revisar a própria peça (fica fora da linha de produção)."],
    canal: "fila do OK na sede", memoria: "regras da casa (criativo da Cindy sem preço nem tática da loja; nada de número inventado)",
    fonte: "a construir · base: squads/research (evidence-auditor)", modelo: "outro fornecedor, pela API, para revisão cruzada (ChatGPT ou Grok, a escolher)",
    custo: "por uso, na API do fornecedor escolhido", rotina: ["parecer antes do OK", "a cada peça nova na fila", false],
    nota: "Referência: Auditor de Promessas do Alan; revisão cruzada (um modelo faz, outro fornecedor revisa).", liga: [["gestor-trafego", "parecer"], ["disparo", "parecer"]] },
  // ---- novos especialistas (chamados quando precisa) ----
  { slug: "imagem", nome: "Imagem", cargo: "Capas, carrossel e criativo", tipo: "especialista", conta: "arvex", sala: "marketing", status: "desenho",
    faz: "Gera capa, slide de carrossel e criativo de anúncio no padrão visual da marca certa.",
    entrega: ["Imagem pronta no tamanho da rede", "Prompt usado, para refazer"], pedidos: ["Faz a capa do reel de hoje.", "Três opções de criativo para a Black."],
    nunca: ["Usar rosto de pessoa real sem autorização.", "Imitar marca de terceiro."],
    canal: "sessão (chamado quando precisa)", memoria: "brand book e padrões visuais", fonte: "skill kieai e ImageGen · base: squads/branding",
    modelo: "Codex (OpenAI), como o time do Alan faz as capas", custo: "pelo plano ou API da OpenAI",
    nota: "Referência: Imagem da agencymachine; o time do Alan faz capa com Codex/ChatGPT (\"é muito melhor\"). Decisão do Vitor, 08/12.", liga: [] },
  { slug: "oraculo", nome: "Oráculo", cargo: "Espionagem de mercado", tipo: "bot", conta: "arvex", sala: "oferta", status: "desenho",
    faz: "Espiona o mercado: anúncios ativos, ofertas, preços, garantias e lançamentos dos concorrentes (biblioteca de anúncios da Meta e páginas de venda). Complementa o Radar, que olha o conteúdo; o Oráculo olha o que eles vendem e como anunciam.",
    entrega: ["Relatório semanal: anúncios novos dos concorrentes, com oferta, preço e promessa", "Alerta de lançamento ou mudança de preço", "Anúncios que estão rodando há mais tempo (sinal de que vendem)"],
    pedidos: ["O que os concorrentes estão anunciando esta semana?", "Qual oferta de mentoria de ótica está rodando há mais tempo?", "Quanto cobram por implementação de IA?"],
    nunca: ["Comprar produto de concorrente ou se cadastrar com dado falso.", "Copiar anúncio de concorrente brasileiro: só a essência (regra da casa).", "Inventar número de investimento em anúncio."],
    canal: "fila do OK na sede (relatório de segunda)", memoria: "histórico de anúncios e ofertas por concorrente (a criar)",
    fonte: "a construir · base: squads/research (competitive-intel) e a biblioteca de anúncios da Meta",
    rotina: ["relatório de espionagem", "segunda às 9h", false], nota: "Referência: Oráculo da agencymachine, usado para espionagem (pedido do Vitor, 08/12).", liga: [["gestor-trafego", "passagem"]] },
  { slug: "mestre-skills", nome: "Mestre de Skills", cargo: "Cria e melhora habilidades", tipo: "especialista", conta: "arvex", sala: "organizacao", status: "desenho",
    faz: "Cria e melhora as habilidades (skills) e as fichas dos funcionários; mede o que cada um entregou. Vira o RH quando houver 3 ou mais times rodando.",
    entrega: ["Skill nova ou ajustada, testada", "Ficha atualizada no molde"], pedidos: ["Melhora a ficha do Follow-up.", "O que o Maestro entregou este mês?"],
    nunca: ["Ligar rotina de funcionário.", "Apagar o que um funcionário produziu."],
    canal: "sessão (chamado quando precisa)", memoria: "fichas em docs/organizacao", fonte: "base: squad-creator (AIOX)",
    nota: "Referência: Mestre de Skills da agencymachine e o RH do Alan. O Vitor confirmou que temos que ter (08/12).", liga: [] },
];

const q = s => (s === null || s === undefined ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
const arr = a => (a && a.length ? "array[" + a.map(q).join(", ") + "]" : "null");
const SLUGS = F.map(f => f.slug);

let sql = `-- Fechamento do cadastro de funcionários (08/12/2026). GERADO por supabase/seed/gera-funcionarios-fechamento.cjs.
-- Status honesto (o que já roda), registro do que roda fora da sede e o que falta (referências: Alan e agencymachine).
-- Rotinas: ligadas só as que rodam de verdade hoje (Clone, Karen); as novas nascem desligadas. Cindy de Bolso fica fora: é sistema das alunas, não funcionário da ARVEX.

${EXISTENTES.map(([s, n]) => `update public.funcionarios_ia set status = 'existente', status_nota = ${q(n)} where slug = ${q(s)} and conta_id = (select id from public.contas where slug = 'arvex');`).join("\n")}

insert into public.funcionarios_ia (conta_id, slug, nome, cargo, tipo, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota, cliente_id)
select c.id, v.slug, v.nome, v.cargo, v.tipo, s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, v.modelo, v.custo, v.fonte, v.status, v.nota, cl.id
from (values
${F.map(f => `  (${[q(f.conta), q(f.slug), q(f.nome), q(f.cargo), q(f.tipo), q(f.sala || null), q(f.faz), arr(f.entrega), arr(f.pedidos), arr(f.nunca), q(f.canal), q(f.memoria), q(f.modelo || PLANO), q(f.custo || "dentro do plano do Claude do Vitor"), q(f.fonte), q(f.status), q(f.nota), q(f.cliente || null)].join(", ")})`).join(",\n")}
) as v (conta, slug, nome, cargo, tipo, sala, faz, entrega, pedidos, nunca, canal, memoria, modelo, custo, fonte, status, nota, cliente)
join public.contas c on c.slug = v.conta
left join public.salas s on s.conta_id = c.id and s.slug = v.sala
left join public.contas cl on cl.slug = v.cliente
where not exists (select 1 from public.funcionarios_ia f where f.conta_id = c.id and f.slug = v.slug);

insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, v.ligada
from (values
${F.filter(f => f.rotina).map(f => `  (${q(f.slug)}, ${q(f.rotina[0])}, ${q(f.rotina[1])}, ${f.rotina[2] ? "true" : "false"})`).join(",\n")}
) as v (slug, descricao, quando, ligada)
join public.funcionarios_ia f on f.slug = v.slug
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id);

insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
${F.flatMap(f => (f.liga || []).map(([para, tipo]) => `  (${q(f.slug)}, ${q(para)}, ${q(tipo)})`)).join(",\n")}
) as v (de, para, tipo)
join public.funcionarios_ia a on a.slug = v.de and a.conta_id = (select id from public.contas where slug = 'arvex')
join public.funcionarios_ia b on b.slug = v.para and b.conta_id = a.conta_id
on conflict do nothing;
`;
fs.writeFileSync(path.join(RAIZ, "supabase", "migrations", "20270130000100_funcionarios_fechamento.sql"), sql);
fs.writeFileSync(path.join(RAIZ, "supabase", "rollback", "20270130000100_funcionarios_fechamento.sql"),
  `-- Volta do fechamento do cadastro: tira os funcionários novos (rotinas e ligações vão junto) e devolve o status "desenho".\ndelete from public.funcionarios_ia where slug in (${SLUGS.map(q).join(", ")});\n` +
  EXISTENTES.map(([s]) => `update public.funcionarios_ia set status = 'desenho', status_nota = null where slug = ${q(s)} and conta_id = (select id from public.contas where slug = 'arvex');`).join("\n") + "\n");

for (const f of F) {
  const md = `# ${f.nome} — ficha do funcionário

> Molde do Alan (\`docs/organizacao/_moldes/ficha.md\`). **Status: ${f.status === "existente" ? "existe hoje" : "desenho"}** · ${f.tipo === "especialista" ? "especialista (chamado quando precisa)" : f.tipo === "instalado" ? "instalado no cliente" : "funcionário com rotina"}. Gerado por \`supabase/seed/gera-funcionarios-fechamento.cjs\`: edite lá.

**Etiqueta:** ${f.cargo} · **Conta:** ${f.conta}${f.sala ? ` · **Sala:** ${f.sala}` : ""}${f.cliente ? ` · **Atende:** ${f.cliente}` : ""}

## O que faz
${f.faz}

## No dia a dia, entrega
${f.entrega.map(x => "- " + x).join("\n")}

## Pedidos que você pode fazer
${f.pedidos.length ? f.pedidos.map(x => "- \"" + x + "\"").join("\n") : "- (nenhum ainda)"}

## O que ele nunca faz sozinho
${f.nunca.map(x => "- " + x).join("\n")}

## Rotina
${f.rotina ? `**${f.rotina[0]}**, ${f.rotina[1]} · ${f.rotina[2] ? "ligada (roda hoje)" : "desligada"}` : "Sem rotina: é chamado quando precisa."}

## Canal · memória · IA
- **Canal:** ${f.canal}
- **Memória:** ${f.memoria}
- **Modelo e custo:** ${f.modelo || PLANO}; ${f.custo || "dentro do plano do Claude do Vitor"}
- **De onde vem:** ${f.fonte}

## Status
${f.nota}
`;
  fs.mkdirSync(path.join(RAIZ, "docs", "organizacao", f.slug), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, "docs", "organizacao", f.slug, "ficha.md"), md);
}
console.error(`gerados: ${F.length} (${F.map(f => f.nome).join(", ")}) + status existente para ${EXISTENTES.map(e => e[0]).join(", ")}`);
