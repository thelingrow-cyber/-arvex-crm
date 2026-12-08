-- SA-3 · 3.1 — cadastro inicial dos funcionários da ARVEX, a partir de docs/organizacao/MAPA.md (emenda-04).
-- Campo sem fonte fica nulo (a tela mostra "a preencher"). Gerado por script; editar o MAPA e regerar.
insert into public.funcionarios_ia (conta_id, slug, nome, cargo, etiqueta, tipo, centro, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, fonte, status, status_nota, cliente_id)
select c.id, v.slug, v.nome, v.cargo, v.etiqueta, v.tipo, v.centro, s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, v.modelo, v.fonte, v.status, v.status_nota, cl.id
from public.contas c
cross join (values
  ('gerente', 'Gerente', 'Fila do seu OK', 'a fila do seu OK', 'bot', true, 'organizacao', 'Lê tudo o que as frentes deixaram esperando pelos diretores e devolve uma mensagem só, curta: o que só eles decidem, o que o gerente resolve se deixarem e onde a lista pode estar errada.', array['Fila do dia: no máximo 7 itens em Só você decide, do mais urgente ao menos.', 'Eu resolvo, com o seu ok: ações pequenas e reversíveis.', 'Ressalvas: o que é suposição e o que ele não enxerga.', 'Aprovação em lote: uma frase no fim (Responda pode os 2).']::text[], array['O que está esperando por mim?', 'Só o que vence hoje.', 'Junta tudo de conteúdo e me diz o que dá para jogar fora.']::text[], array['Enviar, publicar, pagar, apagar ou mandar mensagem para outra pessoa.', 'Inventar pendência ou prazo que não esteja nas fontes.', 'Citar dado pessoal.', 'Repetir item já resolvido.']::text[], 'WhatsApp Você', 'docs/organizacao/gerente/filas/', 'Sonnet via claude -p', 'docs/organizacao/gerente/ficha.md · tools/maquina/gerente.py', 'existente', 'em prévia, nada enviado ainda', null),
  ('maestro', 'Maestro', 'Ponte da máquina de conteúdo', null, 'bot', false, 'marketing', 'Faz a ponte da máquina de conteúdo com o Vitor: ok aprova o roteiro, pode sobe o vídeo e agenda no Instagram; puxa vídeo novo do Drive, corta, monta e manda a prévia.', null::text[], null::text[], array['Agendar ou postar sem o pode do Vitor.']::text[], 'WhatsApp Você e Drive', 'maestro.log · docs/conteudo/maquina/', 'Claude via claude -p', 'tools/maquina/maestro.py', 'existente', null, null),
  ('radar', 'Radar', 'Referências do dia', null, 'bot', false, 'marketing', 'Coleta os reels dos concorrentes, atualiza o banco de ganchos e separa os virais e as notícias do dia.', null::text[], null::text[], null::text[], 'painel radar-vs.vercel.app', 'docs/conteudo/maquina/05-Concorrentes · 07-Radar', null, 'tools/maquina/coletar.py · tools/radar', 'existente', 'desligado desde 01/12', null),
  ('revisor', 'Revisor', 'Auditor dos roteiros', null, 'bot', false, 'marketing', 'Confere cada roteiro antes de chegar ao Vitor e devolve com ajuste, até 2 voltas. Parecer independente: não escreve o roteiro.', null::text[], null::text[], null::text[], 'devolve ao Maestro', 'docs/conteudo/maquina/_regras/', null, 'docs/conteudo/maquina/_paginas/revisor.md', 'existente', null, null),
  ('disparo', 'Disparo', 'Mensagens nos grupos', null, 'bot', false, 'marketing', 'Envia uma copy aprovada nos grupos de WhatsApp, com 4 a 9 s entre grupos, pulando o grupo OFICIAL.', null::text[], null::text[], array['Enviar ou agendar texto que o Vitor não aprovou palavra por palavra.']::text[], 'grupos de WhatsApp (Evolution)', 'logs de disparo', null, 'tools/maquina/disparo_aovivo.py', 'existente', 'hoje trabalha para a Cindy', 'cindy'),
  ('gestor-trafego', 'Gestor de tráfego', 'Tráfego pago', null, 'bot', false, 'marketing', 'Acompanha as campanhas de tráfego pago, aponta o que gasta sem retorno, propõe pausar, escalar ou testar e pede os criativos que faltam. Ele propõe; o diretor decide.', array['Leitura do dia: gasto, resultado e custo por resultado de cada campanha.', 'Alertas: gasto acima do combinado sem resultado, criativo cansado, conta com problema.', 'Propostas com o seu OK: pausar, escalar ou testar, com o número que sustenta.', 'Pedido de criativos da semana.']::text[], array['Como estão as campanhas hoje?', 'O que eu devo pausar?', 'Quantos criativos faltam para esta semana?']::text[], array['Gastar, subir orçamento, ligar ou pausar campanha.', 'Publicar anúncio ou trocar criativo no ar.', 'Inventar número: sem dado, escreve sem dado.']::text[], null, null, null, 'docs/organizacao/gestor-trafego/ficha.md · base: squads/marketing/agents/media-buyer.md', 'desenho', null, null),
  ('rui', 'Rui', 'Editor de vídeo', null, 'bot', false, 'entrega', 'Recebe o bruto do cliente, corta, monta no molde e entrega o vídeo renderizado.', null::text[], null::text[], null::text[], 'Drive Carros/Crus para Prontos; aviso ao cliente pela Ester', 'tools/video-recut · docs/clientes/', null, 'squads/conteudo/agents/editor-video.md · tools/video-recut', 'existente', null, null),
  ('ester', 'Ester', 'Suporte ao cliente', null, 'bot', false, 'entrega', 'Responde o cliente como assistente do Vitor e passa para um diretor o que não resolve.', null::text[], null::text[], array['Escrever como se fosse o Vitor.']::text[], 'WhatsApp do Vitor', null, null, 'docs/organizacao/MAPA.md', 'desenho', null, null),
  ('grand', 'Grand', 'Offer Strategist', null, 'especialista', false, 'oferta', null, null::text[], null::text[], null::text[], null, null, null, 'squads/comercial/agents/offer-strategist.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('costa', 'Costa', 'Pricing Analyst', null, 'especialista', false, 'oferta', null, null::text[], null::text[], null::text[], null, null, null, 'squads/financas/agents/pricing-analyst.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('blake', 'Blake', 'Sales Director', null, 'especialista', false, 'comercial', null, null::text[], null::text[], null::text[], null, null, null, 'squads/comercial/agents/sales-director.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('quill', 'Quill', 'Proposal Writer', null, 'especialista', false, 'comercial', null, null::text[], null::text[], null::text[], null, null, null, 'squads/comercial/agents/proposal-writer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('wolf', 'Wolf', 'Closer Coach', null, 'especialista', false, 'comercial', null, null::text[], null::text[], null::text[], null, null, null, 'squads/comercial/agents/closer-coach.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('cady', 'Cady', 'SDR Playbook Manager', null, 'especialista', false, 'comercial', null, null::text[], null::text[], null::text[], null, null, null, 'squads/comercial/agents/sdr-playbook-manager.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('cso', 'CSO', 'Chief Sales Officer', null, 'especialista', false, 'comercial', null, null::text[], null::text[], null::text[], null, null, null, 'squads/c-level/agents/cso.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('marketing-director', 'Marketing Director', 'Diretor de marketing', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/marketing/agents/marketing-director.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('cmo', 'CMO', 'Chief Marketing Officer', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/c-level/agents/cmo.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('halbert', 'Halbert', 'Copy Chief', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/marketing/agents/copy-chief.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('nina', 'Nina', 'Social Content Strategist', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/marketing/agents/social-content-strategist.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('buck', 'Buck', 'Media Buyer (base do Gestor de tráfego)', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/marketing/agents/media-buyer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('email-crm-marketer', 'E-mail e CRM', 'Email CRM Marketer', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/marketing/agents/email-crm-marketer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('analytics-tracker', 'Analytics', 'Analytics Tracker', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/marketing/agents/analytics-tracker.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('teo', 'Téo', 'Roteirista de Reels', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/conteudo/agents/roteirista.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('caio', 'Caio', 'Pauteiro', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/conteudo/agents/pauteiro.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('bia', 'Bia', 'Analista de referências', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/conteudo/agents/analista-referencias.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('brand-director', 'Brand Director', 'Diretor de marca', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/branding/agents/brand-director.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('identity-keeper', 'Identity Keeper', 'Guardião da identidade', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/branding/agents/identity-keeper.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('positioning-strategist', 'Positioning', 'Estrategista de posicionamento', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/branding/agents/positioning-strategist.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-creative-director', 'Creative Director', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/creative-director.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-web-designer', 'Web Designer', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/web-designer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-frontend-developer', 'Frontend Developer', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/frontend-developer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-copywriter', 'Copywriter', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/copywriter.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-brand-strategist', 'Brand Strategist', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/brand-strategist.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-ux-researcher', 'Ux Researcher', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/ux-researcher.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-cro-analyst', 'Cro Analyst', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/cro-analyst.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-seo-specialist', 'Seo Specialist', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/seo-specialist.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-motion-designer', 'Motion Designer', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/motion-designer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('web-storytelling-expert', 'Storytelling Expert', 'Web design', null, 'especialista', false, 'marketing', null, null::text[], null::text[], null::text[], null, null, null, 'squads/webdesign/agents/storytelling-expert.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('editor-video', 'Editor de vídeo', 'Editor de vídeo (base do Rui)', null, 'especialista', false, 'entrega', null, null::text[], null::text[], null::text[], null, null, null, 'squads/conteudo/agents/editor-video.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('cfo', 'CFO', 'Chief Financial Officer', null, 'especialista', false, 'financeiro', null, null::text[], null::text[], null::text[], null, null, null, 'squads/financas/agents/cfo.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('ledger', 'Ledger', 'Controller', null, 'especialista', false, 'financeiro', null, null::text[], null::text[], null::text[], null, null, null, 'squads/financas/agents/controller.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('coo', 'COO', 'COO Orchestrator', null, 'especialista', false, 'organizacao', null, null::text[], null::text[], null::text[], null, null, null, 'squads/c-level/agents/coo-orchestrator.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('deep-researcher', 'Deep Researcher', 'Pesquisa', null, 'especialista', false, 'organizacao', null, null::text[], null::text[], null::text[], null, null, null, 'squads/research/agents/deep-researcher.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('competitive-intel', 'Competitive Intel', 'Inteligência competitiva', null, 'especialista', false, 'organizacao', null, null::text[], null::text[], null::text[], null, null, null, 'squads/research/agents/competitive-intel.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('evidence-auditor', 'Evidence Auditor', 'Auditor de evidências', null, 'especialista', false, 'organizacao', null, null::text[], null::text[], null::text[], null, null, null, 'squads/research/agents/evidence-auditor.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-dev', '@dev', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/dev.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-qa', '@qa', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/qa.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-architect', '@architect', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/architect.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-pm', '@pm', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/pm.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-po', '@po', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/po.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-sm', '@sm', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/sm.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-analyst', '@analyst', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/analyst.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-data-engineer', '@data-engineer', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/data-engineer.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-ux-design-expert', '@ux-design-expert', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/ux-design-expert.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('aiox-devops', '@devops', 'AIOX', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, '.aiox-core/development/agents/devops.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('appsec-auditor', 'AppSec', 'AppSec Auditor', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, 'squads/security/agents/appsec-auditor.md', 'existente', 'agente do AIOX, chamado numa sessão', null),
  ('opsec-guardian', 'OpSec', 'OpSec Guardian', null, 'especialista', false, null, null, null::text[], null::text[], null::text[], null, null, null, 'squads/security/agents/opsec-guardian.md', 'existente', 'agente do AIOX, chamado numa sessão', null)
) as v (slug, nome, cargo, etiqueta, tipo, centro, sala, faz, entrega, pedidos, nunca, canal, memoria, modelo, fonte, status, status_nota, cliente)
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
