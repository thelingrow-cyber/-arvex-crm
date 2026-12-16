-- ARVEX GROWTH na Sede (16/12/2026). GERADO por supabase/seed/gera-growth.cjs: edite lá.
-- Pedido do Vitor: a Growth é uma área da ARVEX com sede própria, todas as salas e os funcionários trabalhando dentro dela.
-- Cria: conta 'growth' (tipo 'produto'), diretores = os da ARVEX, 6 salas, 15 funcionários em desenho (rotinas DESLIGADAS),
-- 19 passagens, a frente de projeto GR com 18 tarefas e o mapa trilha → sala. Idempotente (pode rodar de novo).
-- Volta: supabase/rollback/20270217000100_arvex_growth.sql

do $$ begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.contas'::regclass and pg_get_constraintdef(oid) like '%produto%') then
    raise exception 'falta o tipo produto: grave antes 20270201000100_contas_cindy_viziom.sql';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'funcionarios_ia' and column_name = 'nao_testado') then
    raise exception 'falta a coluna nao_testado: grave antes 20270216000100_funcionarios_nao_testado.sql';
  end if;
end $$;

insert into public.contas (slug, nome, tipo) values ('growth', 'Arvex Growth', 'produto') on conflict (slug) do nothing;

-- os diretores da ARVEX dirigem a Growth
insert into public.membros (conta_id, user_id, papel)
select (select id from public.contas where slug = 'growth'), m.user_id, 'diretor'
  from public.membros m join public.contas a on a.id = m.conta_id and a.slug = 'arvex'
 where m.papel = 'diretor' and m.arquivado_em is null
on conflict (conta_id, user_id) do nothing;

insert into public.salas (conta_id, slug, nome, cor, ordem, humano)
select c.id, v.slug, v.nome, v.cor, v.ordem, v.humano
from public.contas c cross join (values
  ('comercial', 'Comercial', '#79A8E0', 1, 'O closer faz a call e fecha; o Vitor decide preço e condição.'),
  ('onboarding', 'Onboarding', '#9CC97F', 2, 'O dono da ótica cria a conta e dá os acessos; o Vitor confere antes da 1ª campanha.'),
  ('trafego', 'Tráfego', '#A99BE0', 3, 'O Vitor aprova toda mudança de verba, pausa e campanha nova ("pode N").'),
  ('criativos', 'Criativos', '#D9A3C4', 4, 'O dono da ótica grava; o Vitor aprova o criativo antes de subir.'),
  ('relacionamento', 'Relacionamento', '#8FB5B5', 5, 'O Vitor conversa com o dono na renovação e em reclamação.'),
  ('financeiro', 'Financeiro', '#C9C27F', 6, 'Cobrar e dar baixa.')
) as v (slug, nome, cor, ordem, humano)
where c.slug = 'growth'
on conflict (conta_id, slug) do update set nome = excluded.nome, cor = excluded.cor, ordem = excluded.ordem, humano = excluded.humano;

insert into public.funcionarios_ia (conta_id, slug, nome, cargo, etiqueta, tipo, centro, sala_id, faz, entrega, pedidos, nunca_sozinho, canal, memoria, modelo, custo, fonte, status, status_nota, nao_testado)
select c.id, v.slug, v.nome, v.cargo, v.etiqueta, 'bot', v.centro, s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, v.modelo, v.custo, v.fonte, 'desenho', v.nota, v.nao_testado
from (values
  ('gerente-growth', 'Gerente da Growth', 'Placar da Growth e a sua fila do OK', 'Placar e fila do OK', true, null, 'É o gerente no centro da Growth. Todo dia às 8h manda o placar da operação inteira (óticas no ar, onboardings em andamento, alertas, renovações e cobranças) e a fila do OK com tudo o que as salas esperam de você, do mais urgente ao travado, com aprovação em lote ("pode os 3"). Vermelho de qualquer sala chega na hora, não espera o placar.', array['Placar das 8h da Growth: óticas no ar, em onboarding, em risco; gasto total da semana; propostas esperando', 'Fila do OK única, de todas as salas, com aprovação em lote', 'Vermelho na hora (conta caída, dono reclamando, cancelamento)', 'Lembrete às 17h do que ficou sem resposta']::text[], array['Como está a Growth hoje?', 'O que está esperando por mim?', 'Pode os 3 da fila.', 'O que está travado e por quê?']::text[], array['Aprovar no seu lugar.', 'Mexer em campanha, verba ou anúncio.', 'Falar com o dono da ótica.', 'Inventar número: placar só com dado medido e a fonte.', 'Tratar silêncio como aprovação.']::text[], 'WhatsApp "Você" + fila do OK na Sede', 'placares anteriores e a fila do OK (Sede)', 'placar sem IA (código); fila com Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/gerente-growth/ficha.md · molde do Gerente da ARVEX e da VISÃO da Viziom (fila única, lote, vermelho na hora) · regra do gerente do Alan', 'Desenho. Silêncio não é sim: proposta sem resposta continua esperando.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('gestor-growth', 'Gestor de tráfego', 'Lê as contas de todas as óticas e propõe as decisões', 'O cérebro do tráfego', false, 'trafego', 'Na segunda lê a conta de anúncios de cada ótica com as 112 regras das aulas do gestor da tutoria e manda as propostas numeradas para a fila do OK, pelo Gerente: pausar, replicar, mudar verba, pedir criativo. Fora da segunda só entra quando o Vigia levanta um alerta. Cita a regra em cada proposta e coordena a sala Tráfego.', array['Leitura semanal de cada ótica (segunda): gasto, conversas, custo por conversa na régua da ótica e custo por venda', 'Propostas numeradas para aprovar com "pode N" / "não N", cada uma com a regra que sustenta', 'Alerta explicado quando o Vigia acusa algo', 'Pedido de criativos para o Diretor de criativos']::text[], array['Como estão as óticas hoje?', 'O que você propõe para a ótica X?', 'Por que pausar esse anúncio?', 'Pode 1 e 3, não 2.']::text[], array['Gastar, publicar ou mudar orçamento: só propõe; quem executa é o Operador, com o seu "pode".', 'Inventar número: sem dado, escreve "sem dado".', 'Prometer resultado ao dono da ótica.', 'Misturar dados de uma ótica com outra.', 'Pedir senha ou token no chat.']::text[], 'WhatsApp "Você" (máquina) + fila do OK na Sede', 'leituras salvas por ótica (%LOCALAPPDATA%\ARVEX\gestor-trafego\leituras) + tools/gestor-trafego/agente.md + conhecimento/ (112 regras das aulas do gestor da tutoria; fora do git)', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/gestor-growth/ficha.md · tools/gestor-trafego/agente.md · leitura.py · EQUIPE.md (Leitor)', 'Construído (tools/gestor-trafego/leitura.py) e testado no papel com uma ótica fictícia; falta a chave da Meta (conectar_meta.py). Silêncio não é sim: proposta sem resposta continua esperando.', array['Nunca leu uma conta de anúncios real: falta a chave da Meta.', 'O teste no papel usou 58 regras; o novo, com as 112, não foi feito.']::text[]),
  ('vigia-contas', 'Vigia das contas', 'Confere todo dia se alguma conta precisa de atenção', 'Sem IA, todo dia', false, 'trafego', 'Todo dia às 9h confere cada conta sem gastar IA: conta caiu ou foi restrita, anúncio reprovado, verba do mês acabando, e o corte do 3º dia (anúncio com 3 dias e menos de 100 pessoas, ou sem nenhuma conversa). Se está tudo normal, fica em silêncio. Se algo pede decisão, chama o Gestor.', array['Silêncio quando está tudo normal', 'Alerta por ótica: o que aconteceu e desde quando', 'Lista do corte do 3º dia para o Gestor propor']::text[], array['Alguma conta caiu?', 'Tem anúncio reprovado?', 'Quanto da verba do mês já foi?']::text[], array['Pausar, ligar ou mudar nada.', 'Falar com o dono da ótica.']::text[], 'aviso para o Gestor (e WhatsApp "Você" se a conta cair)', 'último estado de cada conta (na máquina)', 'sem IA (código), na máquina do Vitor', 'sem custo de IA', 'docs/organizacao/growth/vigia-contas/ficha.md · proposta de 16/12 (separar a vigilância diária sem IA) · regras D20/X4/X8 do agente.md', 'A construir (tools/gestor-trafego/vigia.py), usando o meta_ads.py que já existe.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('operador-meta', 'Operador', 'Executa na Meta o que você aprovou', 'Só com "pode N"', false, 'trafego', 'Quando você responde "pode N", executa a proposta N na Meta: pausa, ativa ou muda o orçamento do conjunto. Respeita a trava de mudanças por hora e registra quem aprovou, o quê e quando.', array['Mudança feita na Meta, com confirmação', 'Registro de cada escrita (quem aprovou, o quê, quando)', 'Aviso se a Meta recusar ou se a trava por hora segurar']::text[], array['O que foi feito hoje nas contas?', 'Desfaz a mudança de ontem na ótica X.']::text[], array['Mexer em qualquer coisa sem "pode N".', 'Passar de 3 mudanças de orçamento por hora no mesmo conjunto.', 'Criar campanha ou publicar anúncio novo.']::text[], 'Meta Marketing API + registro em %LOCALAPPDATA%\ARVEX\gestor-trafego\escritas.jsonl', 'escritas.jsonl', 'sem IA (código), na máquina do Vitor', 'sem custo de IA', 'docs/organizacao/growth/operador-meta/ficha.md · tools/gestor-trafego/meta_ads.py (mudar_status, orcamento_diario)', 'Código pronto (meta_ads.py, recusa sem aprovação); falta ligar ao "pode N" do maestro e a chave da Meta.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('elo-viziom', 'Elo Viziom', 'Liga a conversa do anúncio à venda', 'Custo por venda', false, 'trafego', 'Junta, para cada ótica, as conversas que chegaram por anúncio na Viziom (a Viziom grava o ID do anúncio) com as vendas, e devolve ao Gestor o custo por venda de cada anúncio, que é a métrica principal do método.', array['Conversas e vendas por anúncio, por ótica', 'Custo por venda de cada anúncio para a leitura de segunda']::text[], array['Quantas vendas o anúncio X trouxe?', 'Qual o custo por venda da ótica X?']::text[], array['Escrever no banco da Viziom.', 'Levar dado de cliente final para fora da Viziom.']::text[], 'banco da Viziom (só leitura)', 'nenhuma (recalcula toda vez)', 'sem IA (código), na máquina do Vitor', 'sem custo de IA', 'docs/organizacao/growth/elo-viziom/ficha.md · SAASOPTICO viziom-core (origem=''anuncio'', origem_referral.source_id = ID do anúncio) · regra D95', 'A construir. A ótica precisa atender pela Viziom (etapa 7 do onboarding) e marcar a venda com a etiqueta "Pago" (D46).', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('recepcionista', 'Recepcionista', 'Coloca a ótica nova no ar', '11 etapas com portão', false, 'onboarding', 'Quando uma ótica fecha, conduz o dono pelas 11 etapas do onboarding: briefing, conta no CNPJ, gerenciador verificado, pagamento, acesso da ARVEX como parceira, WhatsApp ligado à página, atendimento na Viziom, oferta com regulamento, criativos, estrutura aprovada e campanha no ar. Só passa de etapa quando o portão está fechado.', array['Mensagem do passo da vez para o dono, com o modelo de onboarding.md', 'Conferência de cada portão (pela API quando der)', 'Aviso ao Vitor se a ótica travar 48 h na mesma etapa', 'Ótica pronta passada ao Gestor']::text[], array['Em que etapa está a ótica X?', 'O que falta para a ótica X subir a campanha?']::text[], array['Pedir senha ou token no chat.', 'Subir campanha antes da etapa 10 aprovada.', 'Prometer resultado.']::text[], 'WhatsApp da ótica + projeto de onboarding na Sede', 'etapa de cada ótica', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/recepcionista/ficha.md · tools/gestor-trafego/onboarding.md (regras D01, D02, D03, D45)', 'Desenhado (onboarding.md com mensagens-modelo e os 6 vídeos de tela, V1 a V6: um por etapa, mais o print da tela final). Entra na 1ª leva do piloto.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('diretor-criativos', 'Diretor de criativos', 'Pede, roteiriza e revisa os criativos de cada ótica', '5 a 10 por conjunto', false, 'criativos', 'Transforma o pedido de criativos do Gestor em briefing e roteiro para o dono da ótica gravar, manda para a edição e revisa antes de subir: sem logo de grife, sem música protegida e com regulamento quando há oferta. Mantém 5 a 10 criativos em pelo menos 3 formatos por conjunto.', array['Pedido de criativos da semana para o dono, com roteiro', 'Pedido de edição para a máquina de vídeo', 'Revisão antes de subir (grife, música, regulamento)']::text[], array['Quantos criativos faltam para a ótica X?', 'Faz o roteiro do próximo criativo da ótica X.']::text[], array['Aprovar criativo com logo de grife (D05), música protegida (D04) ou oferta sem regulamento (D03).', 'Publicar sem o OK do Vitor.']::text[], 'WhatsApp da ótica + máquina de roteiro e edição', 'criativos de cada ótica e o que funcionou', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/diretor-criativos/ficha.md · conhecimento/criativos.md · regras D03, D04, D05, D07 · roteiro pelo roteirista/copy-chief (regra agente-da-funcao)', 'A ligar quando o 1º cliente entrar. Usa a mesma máquina de roteiro e edição da ARVEX.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('relator', 'Relator', 'Conta ao dono da ótica o que aconteceu', 'Linguagem de loja', false, 'relacionamento', 'Toda sexta escreve o relatório da semana para o dono de cada ótica, em linguagem de loja: quanto investiu, quantas conversas e vendas vieram, o que mudou e o que vem. No fim do mês faz o relatório mensal. Você aprova antes de enviar.', array['Relatório da semana por ótica (sexta)', 'Relatório do mês (dia 1)']::text[], array['Mostra o relatório da ótica X.', 'Como explico ao dono por que o custo subiu?']::text[], array['Enviar sem o OK do Vitor.', 'Prometer resultado ou esconder semana ruim.']::text[], 'WhatsApp da ótica (depois do OK)', 'leituras salvas + relatórios enviados', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/relator/ficha.md · agente.md (formato Relatório para o dono) · aula 08', 'A ligar quando a 1ª leva do piloto entrar. O relatório do dia 30 vira case e abre a conversa de continuidade.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('suporte-growth', 'Suporte da Growth', 'Responde o dono da ótica quando ele escreve', 'Linha de frente', false, 'relacionamento', 'Atende o dono da ótica no WhatsApp da Growth: "por que o anúncio parou?", "quantas conversas vieram ontem?", "posso aumentar a verba?". Classifica cada mensagem: no verde responde com o dado da última leitura e da Meta; no amarelo deixa o rascunho para você aprovar; no vermelho (reclamação, cancelamento, dinheiro, pedido de mudança na campanha) chama você na hora com o resumo pronto. Pedido de mudança vira proposta do Gestor, nunca ação direta.', array['Resposta no verde com o número e de onde ele veio', 'Rascunho no amarelo, com a pergunta e a fonte', 'Vermelho na hora para o Vitor, com resumo (ótica, o que aconteceu, o que já foi dito)', 'Pedido do dono passado ao Gestor como proposta']::text[], array['O que os donos perguntaram hoje?', 'Rascunha a resposta para a ótica X.', 'Quais perguntas ficaram sem resposta?']::text[], array['Mudar campanha, verba ou anúncio (vira proposta do Gestor).', 'Prometer resultado ou prazo de resultado.', 'Falar de preço, desconto, contrato ou cancelamento (vermelho).', 'Fingir ser pessoa: se perguntarem, é a assistente da Growth.', 'Responder quando o Vitor falou na conversa nas últimas 2 h (uma voz por conversa).']::text[], 'WhatsApp da Growth (a preencher: número) + fila do OK na Sede', 'conversas por ótica + leituras do Gestor', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/suporte-growth/ficha.md · molde do Suporte da Viziom (SAASOPTICO/tools/cs/suporte.py: verde/amarelo/vermelho, uma voz por conversa) · leituras do Gestor', 'Desenho. Na 1ª ótica o Vitor faz o suporte, para aprender o que o dono pergunta; isso vira a base de respostas.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('sucesso-growth', 'Sucesso das óticas', 'Cuida da saúde de cada ótica e avisa antes de cancelar', 'Retenção e renovação', false, 'relacionamento', 'Toda segunda, depois da leitura, mede a saúde de cada ótica: o resultado está dentro do esperado, o dono gravou os criativos no prazo, ele responde, o custo por venda está subindo. Marca verde, amarelo ou vermelho com o motivo e avisa antes do cancelamento. Acompanha os primeiros 30 dias e prepara a conversa de renovação.', array['Termômetro semanal da carteira, com o motivo de cada cor', 'Check-ins dos primeiros 30 dias em rascunho (D7, D15, D30)', 'Ótica em risco com o que fazer, para o Vitor', 'Lista de renovações do mês']::text[], array['Quem está em risco de cancelar?', 'Como está a carteira?', 'Quem renova este mês?']::text[], array['Oferecer desconto, mês grátis ou condição para segurar cliente.', 'Enviar check-in sem o OK (até haver modelo aprovado).']::text[], 'fila do OK na Sede + WhatsApp "Você" (vermelho)', 'termômetro de cada ótica, semana a semana', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/sucesso-growth/ficha.md · molde do Sucesso das óticas da Viziom (SAASOPTICO/tools/cs/sucesso.py) · Sucesso do Cliente do Alan (primeiros 30 dias, termômetro)', 'Desenho. O termômetro usa as leituras do Gestor, o Diretor de criativos (gravou no prazo?) e o Suporte (o dono responde?).', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('auditor-atendimento', 'Auditor do atendimento', 'Mede se a loja converte as conversas que o anúncio traz', 'A culpa certa', false, 'relacionamento', 'Toda segunda lê na Viziom, para cada ótica, quanto tempo a loja levou para responder quem veio do anúncio, quantas conversas ficaram sem resposta e quantas viraram venda. Quando o anúncio traz conversa e a loja não converte, avisa o Gestor (segurar a escala) e põe o número no relatório do dono, para a culpa não cair no anúncio.', array['Tempo de resposta da loja às conversas do anúncio', 'Conversas sem resposta e conversas que viraram venda', 'Alerta ao Gestor quando o atendimento segura o resultado', 'Trecho para o relatório do dono, com o número']::text[], array['A ótica X está respondendo rápido?', 'Quantas conversas do anúncio ficaram sem resposta?']::text[], array['Escrever no banco da Viziom.', 'Mostrar ao dono a conversa de um cliente final; só números.', 'Culpar funcionário da loja pelo nome.']::text[], 'banco da Viziom (só leitura) → Gestor e Relator', 'atendimento de cada ótica, semana a semana', 'sem IA (código), na máquina do Vitor', 'sem custo de IA', 'docs/organizacao/growth/auditor-atendimento/ficha.md · aulas do gestor da tutoria (segurar a escala quando o atendimento está lento; teste no papel de 16/12: 11 min) · Viziom (origem=''anuncio'')', 'Desenho. Só a Growth consegue: a ótica atende pela Viziom (etapa 7 do onboarding).', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('ficha-google', 'Ficha do Google', 'Cuida do perfil da ótica no Google', 'Tráfego grátis', false, 'trafego', 'Arruma e mantém o perfil da ótica no Google como a aula 11 ensina: palavra-chave e bairro no nome, categorias, fotos novas, respostas às avaliações e pedido de avaliação para o cliente depois da venda.', array['Checklist da ficha na entrada da ótica', 'Resposta às avaliações em rascunho', 'Lembrete de foto nova', 'Pedido de avaliação depois da venda (modelo aprovado)']::text[], array['Como está a ficha do Google da ótica X?', 'Rascunha a resposta para essa avaliação.']::text[], array['Publicar ou responder no Google sem o OK.', 'Pedir avaliação em troca de desconto ou brinde.', 'Escrever avaliação falsa.']::text[], 'Google (perfil da empresa; acesso a preencher) + WhatsApp da ótica', 'estado da ficha de cada ótica', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/ficha-google/ficha.md · aula 11 do gestor da tutoria · regra X14 do agente.md', 'Desenho. Falta decidir como a ARVEX acessa o perfil da ótica no Google (gerente do perfil).', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('radar-concorrencia', 'Radar da concorrência', 'Vê o que as óticas da cidade estão anunciando', 'Copiar o gancho', false, 'criativos', 'Toda quinta olha na Biblioteca de Anúncios da Meta o que as óticas da mesma cidade de cada cliente estão anunciando (oferta, gancho, formato, há quanto tempo está no ar) e leva as melhores ideias ao Diretor de criativos: copiar o gancho, melhorar o resto.', array['Anúncios dos concorrentes de cada ótica, com há quanto tempo estão no ar', '3 ideias por semana para o Diretor de criativos']::text[], array['O que os concorrentes da ótica X estão anunciando?', 'Algum concorrente mudou a oferta?']::text[], array['Copiar criativo inteiro, logo ou foto de outra ótica.', 'Falar mal de concorrente em anúncio.']::text[], 'Biblioteca de Anúncios da Meta → Diretor de criativos', 'concorrentes de cada ótica', 'Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado', 'a preencher', 'docs/organizacao/growth/radar-concorrencia/ficha.md · regra da casa: referência pelo gancho (feedback_copiar_so_gringo / modelar_nao_transpor) · Oráculo da ARVEX (espionagem)', 'Desenho. A Biblioteca de Anúncios é consultada pelo site; a API dela não traz anúncio comum no Brasil.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('sdr-growth', 'SDR da Growth', 'Conversa com as óticas interessadas e marca a call', 'Base da mentoria', false, 'comercial', 'Conversa com os donos de ótica interessados no serviço de tráfego, qualifica (verba mínima, atendimento pelo WhatsApp, quer gravar) e marca a call com o closer.', array['Lista de interessados qualificados', 'Call marcada com o closer, com o resumo da conversa']::text[], array['Quem está interessado esta semana?', 'Quem não tem a verba mínima?']::text[], array['Falar preço fora da oferta aprovada.', 'Prometer resultado.', 'Abordar a base da Cindy antes de combinar com ela.']::text[], 'a preencher', 'a preencher', 'a preencher', 'a preencher', 'docs/organizacao/growth/sdr-growth/ficha.md · plano do portfólio (16/12): Growth para a base da Cindy · regra X5 (mínimo R$ 50/dia)', 'Desenho. No piloto (16/12: 10 óticas grátis por 30 dias) ele escolhe as 10 pelo WhatsApp, sem call. Depois do piloto: oferta e contrato e a conversa com a Cindy sobre a comissão.', array['Tudo: ainda é desenho, não foi construído.']::text[]),
  ('cobranca-growth', 'Cobrança da Growth', 'Lembra a mensalidade de cada ótica', 'Lembrete por modelo fixo', false, 'financeiro', 'Lembra o dono da ótica da mensalidade da Growth perto do vencimento, por modelo fixo, e avisa o Vitor de quem atrasou. Não cobra nem dá baixa.', array['Lembrete antes do vencimento', 'Lista de atrasados para o Vitor']::text[], array['Quem vence esta semana?', 'Quem está atrasado?']::text[], array['Dar desconto ou prazo.', 'Dar baixa no financeiro.', 'Pausar a campanha de quem atrasou (é decisão do Vitor).']::text[], 'WhatsApp da ótica', 'vencimentos por ótica', 'sem IA (código), na máquina do Vitor', 'sem custo de IA', 'docs/organizacao/growth/cobranca-growth/ficha.md · molde de tools/maquina/cobranca.py (Cobrança da ARVEX)', 'Desenho. Desligada no piloto (30 dias grátis). Depende da oferta e do contrato (valor e vencimento).', array['Tudo: ainda é desenho, não foi construído.']::text[])
) as v (slug, nome, cargo, etiqueta, centro, sala, faz, entrega, pedidos, nunca, canal, memoria, modelo, custo, fonte, nota, nao_testado)
join public.contas c on c.slug = 'growth'
left join public.salas s on s.conta_id = c.id and s.slug = v.sala
on conflict (conta_id, slug) do update set
  nome = excluded.nome,
  cargo = excluded.cargo,
  etiqueta = excluded.etiqueta,
  tipo = excluded.tipo,
  centro = excluded.centro,
  sala_id = excluded.sala_id,
  faz = excluded.faz,
  entrega = excluded.entrega,
  pedidos = excluded.pedidos,
  nunca_sozinho = excluded.nunca_sozinho,
  canal = excluded.canal,
  memoria = excluded.memoria,
  modelo = excluded.modelo,
  custo = excluded.custo,
  fonte = excluded.fonte,
  status_nota = excluded.status_nota,
  nao_testado = excluded.nao_testado;

-- rotinas: todas nascem desligadas; rotina já ligada por um diretor nunca é mexida
insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, false
from (values
  ('gerente-growth', 'placar e fila do OK', 'todo dia às 8h'),
  ('gerente-growth', 'vermelho na hora', 'quando uma sala marca vermelho'),
  ('gerente-growth', 'relembrar o que ficou sem resposta', 'todo dia às 17h'),
  ('gestor-growth', 'leitura semanal de todas as óticas', 'segunda às 9h'),
  ('gestor-growth', 'leitura de alerta', 'quando o Vigia acusa algo'),
  ('vigia-contas', 'vigiar as contas', 'todo dia às 9h'),
  ('operador-meta', 'executar o que foi aprovado', 'quando o diretor responde "pode N"'),
  ('elo-viziom', 'juntar vendas por anúncio', 'segunda às 8h'),
  ('recepcionista', 'conduzir o onboarding', 'quando uma ótica nova fecha'),
  ('diretor-criativos', 'pedido de criativos da semana', 'segunda às 10h'),
  ('relator', 'relatório da semana ao dono', 'sexta às 10h'),
  ('relator', 'relatório do mês', 'dia 1 às 10h'),
  ('relator', 'relatório final do piloto', 'dia 30 de cada ótica'),
  ('suporte-growth', 'responder o dono', 'quando um dono de ótica escreve'),
  ('suporte-growth', 'fechamento do dia', 'todo dia às 18h'),
  ('sucesso-growth', 'termômetro da carteira', 'segunda às 11h'),
  ('sucesso-growth', 'check-ins dos primeiros 30 dias', 'D7 e D15 de cada ótica'),
  ('sucesso-growth', 'conversa de continuidade do piloto', 'dia 25 de cada ótica'),
  ('auditor-atendimento', 'medir o atendimento da loja', 'segunda às 8h30'),
  ('ficha-google', 'cuidar da ficha do Google', 'terça às 10h'),
  ('ficha-google', 'pedir avaliação depois da venda', 'quando a venda é marcada'),
  ('radar-concorrencia', 'radar da concorrência', 'quinta às 10h'),
  ('sdr-growth', 'conversar com os interessados', 'a preencher'),
  ('cobranca-growth', 'lembrete da mensalidade', 'todo dia às 10h')
) as v (slug, descricao, quando)
join public.funcionarios_ia f on f.slug = v.slug and f.conta_id = (select id from public.contas where slug = 'growth')
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id and r.descricao = v.descricao);

insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
  ('sdr-growth', 'recepcionista', 'passagem'),
  ('recepcionista', 'gestor-growth', 'passagem'),
  ('recepcionista', 'cobranca-growth', 'passagem'),
  ('vigia-contas', 'gestor-growth', 'passagem'),
  ('elo-viziom', 'gestor-growth', 'passagem'),
  ('gestor-growth', 'operador-meta', 'passagem'),
  ('gestor-growth', 'diretor-criativos', 'passagem'),
  ('gestor-growth', 'relator', 'passagem'),
  ('suporte-growth', 'gestor-growth', 'passagem'),
  ('suporte-growth', 'sucesso-growth', 'passagem'),
  ('recepcionista', 'sucesso-growth', 'passagem'),
  ('recepcionista', 'ficha-google', 'passagem'),
  ('auditor-atendimento', 'gestor-growth', 'passagem'),
  ('auditor-atendimento', 'relator', 'passagem'),
  ('radar-concorrencia', 'diretor-criativos', 'passagem'),
  ('gestor-growth', 'gerente-growth', 'passagem'),
  ('suporte-growth', 'gerente-growth', 'passagem'),
  ('sucesso-growth', 'gerente-growth', 'passagem'),
  ('cobranca-growth', 'gerente-growth', 'passagem')
) as v (de, para, tipo)
join public.funcionarios_ia a on a.slug = v.de and a.conta_id = (select id from public.contas where slug = 'growth')
join public.funcionarios_ia b on b.slug = v.para and b.conta_id = a.conta_id
on conflict do nothing;

-- projeto da Growth: frente GR, mapa trilha → sala e as tarefas que faltam para a 1ª ótica
insert into public.projetos_frentes (key, nome, cor, subtitulo, ordem, ativo, conta_id)
values ('GR', 'Arvex Growth', '#F0883E', 'Tráfego para óticas', 7, true, (select id from public.contas where slug = 'growth'))
on conflict (key) do nothing;

insert into public.salas_trilhas (frente, trilha, sala_id)
select 'GR', v.trilha, s.id
from (values
  ('Tráfego', 'trafego'),
  ('Comercial', 'comercial'),
  ('Onboarding', 'onboarding'),
  (null::text, 'trafego')
) as v (trilha, sala)
join public.salas s on s.conta_id = (select id from public.contas where slug = 'growth') and s.slug = v.sala
where not exists (select 1 from public.salas_trilhas x where x.frente = 'GR' and coalesce(x.trilha, '') = coalesce(v.trilha, ''));

insert into public.projetos_tarefas (frente, codigo, titulo, trilha, executor, tamanho, bloqueado_por, nota, ordem)
select 'GR', v.codigo, v.titulo, v.trilha, v.executor, v.tamanho, v.bloq, v.nota, v.ordem
from (values
  ('GR-01', 'Criar o app Empresa na Meta com a Marketing API e o usuário do sistema', 'Tráfego', 'vitor', 'M', null, 'Gera o token com ads_read, ads_management e business_management. O token nunca vai para o chat.', 1),
  ('GR-02', 'Rodar conectar_meta.py e salvar o token', 'Tráfego', 'vitor', 'P', 'GR-01', 'python tools/gestor-trafego/conectar_meta.py', 2),
  ('GR-03', 'Conferir se o acesso padrão lê a conta de uma ótica parceira ou se precisa de App Review', 'Tráfego', 'eu', 'P', 'GR-02', null, 3),
  ('GR-04', 'Vigia diário sem IA (vigia.py)', 'Tráfego', 'eu', 'M', null, 'Conta caiu, anúncio reprovado, verba acabando e corte do 3º dia.', 4),
  ('GR-05', 'Ligar o Operador ao "pode N" do maestro', 'Tráfego', 'eu', 'M', 'GR-02', null, 5),
  ('GR-06', 'Elo Viziom: custo por venda por anúncio', 'Tráfego', 'eu', 'M', null, 'Lê origem_referral.source_id na Viziom (só leitura).', 6),
  ('GR-07', 'Novo teste no papel com as 112 regras', 'Tráfego', 'eu', 'P', null, null, 7),
  ('GR-08', 'Oferta e contrato para continuar depois do piloto (dia 30)', 'Comercial', 'ambos', 'M', null, 'Plano de 16/12: R$ 1.200 por mês. Precisa estar pronto antes do dia 25 da 1ª leva.', 8),
  ('GR-09', 'Combinar com a Cindy a comissão antes de vender para a base dela', 'Comercial', 'vitor', 'P', null, null, 9),
  ('GR-10', 'Confirmar o nome do serviço', 'Comercial', 'vitor', 'P', null, 'Nome em aberto: Traf1?', 10),
  ('GR-11', 'Escolher as 10 óticas do piloto (de preferência clientes da Viziom)', 'Comercial', 'ambos', 'M', 'GR-15', 'Piloto de 16/12: 10 óticas grátis por 30 dias, sem call. Precisa de verba (mín. R$ 50/dia), CNPJ, dono que grave e alguém respondendo rápido.', 11),
  ('GR-12', 'Passar o código do gerenciador de negócios da ARVEX (a ótica adiciona como parceira)', 'Onboarding', 'vitor', 'P', null, null, 12),
  ('GR-13', 'Onboarding da 1ª leva do piloto (3 óticas, 11 etapas)', 'Onboarding', 'eu', 'G', 'GR-16', 'tools/gestor-trafego/onboarding.md. Os 30 dias contam da campanha no ar.', 13),
  ('GR-14', 'Cartão de cada ótica na Sede da Growth (clientes da Growth no banco)', 'Tráfego', 'eu', 'G', 'GR-11', 'Substitui o clientes.json local.', 14),
  ('GR-15', 'Mensagem do combinado do piloto', 'Comercial', 'eu', 'P', null, '30 dias grátis a partir da campanha no ar; verba é do dono; ele grava e responde; uso do resultado como case; o que acontece no dia 30.', 15),
  ('GR-16', 'Gravar os 6 vídeos de tela do onboarding (V1 a V6)', 'Onboarding', 'vitor', 'M', 'GR-12', 'Lista e roteiro em tools/gestor-trafego/onboarding.md (Vídeos de tela).', 16),
  ('GR-17', 'Levas 2 e 3 do piloto (3 + 4 óticas, uma por semana)', 'Onboarding', 'eu', 'G', 'GR-13', 'Só depois de corrigir os furos da 1ª leva.', 17),
  ('GR-18', 'Conversa de continuidade no dia 25 de cada ótica', 'Comercial', 'ambos', 'M', 'GR-08', 'O Sucesso prepara, o Relator fecha o dia 30 com o relatório que vira case.', 18)
) as v (codigo, titulo, trilha, executor, tamanho, bloq, nota, ordem)
on conflict (codigo) do nothing;
