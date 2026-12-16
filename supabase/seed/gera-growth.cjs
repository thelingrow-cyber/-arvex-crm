// ARVEX GROWTH na Sede (16/12/2026). Pedido do Vitor: "a Growth é uma área dentro da ARVEX, com os funcionários trabalhando
// dentro dela; vai ter todas as áreas necessárias, todas as salas. Já vamos organizar isso logo."
//
// O que este arquivo cria (fonte única; edite aqui e rode de novo):
//   • conta 'growth' (tipo 'produto' = empresa com sede própria, como a Viziom), dirigida pelos diretores da ARVEX;
//   • 6 salas: Comercial · Onboarding · Tráfego · Criativos · Relacionamento · Financeiro;
//   • 15 funcionários (Gerente no centro; equipe de tools/gestor-trafego/EQUIPE.md + CS, auditor do atendimento, ficha do Google e radar), todos em desenho e com rotina DESLIGADA;
//   • o editor de vídeo é a máquina de edição da ARVEX (Rui), usada pelo Diretor de criativos; não é funcionário da Growth;
//   • a frente de projeto GR (Arvex Growth) com as tarefas que faltam para a 1ª ótica, e o mapa trilha → sala.
// Cada ótica cliente NÃO é conta: entra como cliente da Growth na próxima etapa (cartão por ótica), quando houver a 1ª.
//
// Fontes: tools/gestor-trafego/{agente.md, onboarding.md, EQUIPE.md, README.md, meta_ads.py, leitura.py} e as decisões do Vitor
// de 16/12 (aula do gestor da tutoria prevalece; uma chave da ARVEX para todas as óticas; você aprova com "pode N").
// Nada inventado: o que não se sabe fica "a preencher".
//
// Saída: supabase/migrations/20270217000100_arvex_growth.sql (+ volta em supabase/rollback/) e docs/organizacao/growth/<slug>/ficha.md
// Uso: node supabase/seed/gera-growth.cjs
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..", "..");
const NOME_MIG = "20270217000100_arvex_growth.sql";
const NA_MAQUINA = "Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado";
const SEM_IA = "sem IA (código), na máquina do Vitor";
const CEREBRO = "tools/gestor-trafego/agente.md + conhecimento/ (112 regras das aulas do gestor da tutoria; fora do git)";
const SILENCIO = "Silêncio não é sim: proposta sem resposta continua esperando.";

const SALAS = [
  ["comercial", "Comercial", "#79A8E0", "O closer faz a call e fecha; o Vitor decide preço e condição."],
  ["onboarding", "Onboarding", "#9CC97F", "O dono da ótica cria a conta e dá os acessos; o Vitor confere antes da 1ª campanha."],
  ["trafego", "Tráfego", "#A99BE0", "O Vitor aprova toda mudança de verba, pausa e campanha nova (\"pode N\")."],
  ["criativos", "Criativos", "#D9A3C4", "O dono da ótica grava; o Vitor aprova o criativo antes de subir."],
  ["relacionamento", "Relacionamento", "#8FB5B5", "O Vitor conversa com o dono na renovação e em reclamação."],
  ["financeiro", "Financeiro", "#C9C27F", "Cobrar e dar baixa."],
];

const F = [
  // ===================== CENTRO =====================
  // Decisão do Vitor (16/12): o gestor de tráfego é UMA das partes (sala Tráfego); no centro fica o gerente da Growth inteira.
  { slug: "gerente-growth", nome: "Gerente da Growth", cargo: "Placar da Growth e a sua fila do OK", etiqueta: "Placar e fila do OK", sala: null, centro: true,
    faz: "É o gerente no centro da Growth. Todo dia às 8h manda o placar da operação inteira (óticas no ar, onboardings em andamento, alertas, renovações e cobranças) e a fila do OK com tudo o que as salas esperam de você, do mais urgente ao travado, com aprovação em lote (\"pode os 3\"). Vermelho de qualquer sala chega na hora, não espera o placar.",
    entrega: ["Placar das 8h da Growth: óticas no ar, em onboarding, em risco; gasto total da semana; propostas esperando", "Fila do OK única, de todas as salas, com aprovação em lote", "Vermelho na hora (conta caída, dono reclamando, cancelamento)", "Lembrete às 17h do que ficou sem resposta"],
    pedidos: ["Como está a Growth hoje?", "O que está esperando por mim?", "Pode os 3 da fila.", "O que está travado e por quê?"],
    nunca: ["Aprovar no seu lugar.", "Mexer em campanha, verba ou anúncio.", "Falar com o dono da ótica.", "Inventar número: placar só com dado medido e a fonte.", "Tratar silêncio como aprovação."],
    canal: "WhatsApp \"Você\" + fila do OK na Sede", memoria: "placares anteriores e a fila do OK (Sede)",
    fonte: "molde do Gerente da ARVEX e da VISÃO da Viziom (fila única, lote, vermelho na hora) · regra do gerente do Alan", modelo: "placar sem IA (código); fila com " + NA_MAQUINA, custo: "a preencher",
    rotinas: [["placar e fila do OK", "todo dia às 8h"], ["vermelho na hora", "quando uma sala marca vermelho"], ["relembrar o que ficou sem resposta", "todo dia às 17h"]],
    nota: "Desenho. " + SILENCIO },

  // ===================== TRÁFEGO =====================
  { slug: "gestor-growth", nome: "Gestor de tráfego", cargo: "Lê as contas de todas as óticas e propõe as decisões", etiqueta: "O cérebro do tráfego", sala: "trafego", centro: false,
    faz: "Na segunda lê a conta de anúncios de cada ótica com as 112 regras das aulas do gestor da tutoria e manda as propostas numeradas para a fila do OK, pelo Gerente: pausar, replicar, mudar verba, pedir criativo. Fora da segunda só entra quando o Vigia levanta um alerta. Cita a regra em cada proposta e coordena a sala Tráfego.",
    entrega: ["Leitura semanal de cada ótica (segunda): gasto, conversas, custo por conversa na régua da ótica e custo por venda", "Propostas numeradas para aprovar com \"pode N\" / \"não N\", cada uma com a regra que sustenta", "Alerta explicado quando o Vigia acusa algo", "Pedido de criativos para o Diretor de criativos"],
    pedidos: ["Como estão as óticas hoje?", "O que você propõe para a ótica X?", "Por que pausar esse anúncio?", "Pode 1 e 3, não 2."],
    nunca: ["Gastar, publicar ou mudar orçamento: só propõe; quem executa é o Operador, com o seu \"pode\".", "Inventar número: sem dado, escreve \"sem dado\".", "Prometer resultado ao dono da ótica.", "Misturar dados de uma ótica com outra.", "Pedir senha ou token no chat."],
    canal: "WhatsApp \"Você\" (máquina) + fila do OK na Sede", memoria: "leituras salvas por ótica (%LOCALAPPDATA%\\ARVEX\\gestor-trafego\\leituras) + " + CEREBRO,
    fonte: "tools/gestor-trafego/agente.md · leitura.py · EQUIPE.md (Leitor)", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["leitura semanal de todas as óticas", "segunda às 9h"], ["leitura de alerta", "quando o Vigia acusa algo"]],
    nota: "Construído (tools/gestor-trafego/leitura.py) e testado no papel com uma ótica fictícia; falta a chave da Meta (conectar_meta.py). " + SILENCIO,
    naoTestado: ["Nunca leu uma conta de anúncios real: falta a chave da Meta.", "O teste no papel usou 58 regras; o novo, com as 112, não foi feito."] },
  { slug: "vigia-contas", nome: "Vigia das contas", cargo: "Confere todo dia se alguma conta precisa de atenção", etiqueta: "Sem IA, todo dia", sala: "trafego",
    faz: "Todo dia às 9h confere cada conta sem gastar IA: conta caiu ou foi restrita, anúncio reprovado, verba do mês acabando, e o corte do 3º dia (anúncio com 3 dias e menos de 100 pessoas, ou sem nenhuma conversa). Se está tudo normal, fica em silêncio. Se algo pede decisão, chama o Gestor.",
    entrega: ["Silêncio quando está tudo normal", "Alerta por ótica: o que aconteceu e desde quando", "Lista do corte do 3º dia para o Gestor propor"],
    pedidos: ["Alguma conta caiu?", "Tem anúncio reprovado?", "Quanto da verba do mês já foi?"],
    nunca: ["Pausar, ligar ou mudar nada.", "Falar com o dono da ótica."],
    canal: "aviso para o Gestor (e WhatsApp \"Você\" se a conta cair)", memoria: "último estado de cada conta (na máquina)",
    fonte: "proposta de 16/12 (separar a vigilância diária sem IA) · regras D20/X4/X8 do agente.md", modelo: SEM_IA, custo: "sem custo de IA",
    rotinas: [["vigiar as contas", "todo dia às 9h"]],
    nota: "A construir (tools/gestor-trafego/vigia.py), usando o meta_ads.py que já existe." },
  { slug: "operador-meta", nome: "Operador", cargo: "Executa na Meta o que você aprovou", etiqueta: "Só com \"pode N\"", sala: "trafego",
    faz: "Quando você responde \"pode N\", executa a proposta N na Meta: pausa, ativa ou muda o orçamento do conjunto. Respeita a trava de mudanças por hora e registra quem aprovou, o quê e quando.",
    entrega: ["Mudança feita na Meta, com confirmação", "Registro de cada escrita (quem aprovou, o quê, quando)", "Aviso se a Meta recusar ou se a trava por hora segurar"],
    pedidos: ["O que foi feito hoje nas contas?", "Desfaz a mudança de ontem na ótica X."],
    nunca: ["Mexer em qualquer coisa sem \"pode N\".", "Passar de 3 mudanças de orçamento por hora no mesmo conjunto.", "Criar campanha ou publicar anúncio novo."],
    canal: "Meta Marketing API + registro em %LOCALAPPDATA%\\ARVEX\\gestor-trafego\\escritas.jsonl", memoria: "escritas.jsonl",
    fonte: "tools/gestor-trafego/meta_ads.py (mudar_status, orcamento_diario)", modelo: SEM_IA, custo: "sem custo de IA",
    rotinas: [["executar o que foi aprovado", "quando o diretor responde \"pode N\""]],
    nota: "Código pronto (meta_ads.py, recusa sem aprovação); falta ligar ao \"pode N\" do maestro e a chave da Meta." },
  { slug: "elo-viziom", nome: "Elo Viziom", cargo: "Liga a conversa do anúncio à venda", etiqueta: "Custo por venda", sala: "trafego",
    faz: "Junta, para cada ótica, as conversas que chegaram por anúncio na Viziom (a Viziom grava o ID do anúncio) com as vendas, e devolve ao Gestor o custo por venda de cada anúncio, que é a métrica principal do método.",
    entrega: ["Conversas e vendas por anúncio, por ótica", "Custo por venda de cada anúncio para a leitura de segunda"],
    pedidos: ["Quantas vendas o anúncio X trouxe?", "Qual o custo por venda da ótica X?"],
    nunca: ["Escrever no banco da Viziom.", "Levar dado de cliente final para fora da Viziom."],
    canal: "banco da Viziom (só leitura)", memoria: "nenhuma (recalcula toda vez)",
    fonte: "SAASOPTICO viziom-core (origem='anuncio', origem_referral.source_id = ID do anúncio) · regra D95", modelo: SEM_IA, custo: "sem custo de IA",
    rotinas: [["juntar vendas por anúncio", "segunda às 8h"]],
    nota: "A construir. A ótica precisa atender pela Viziom (etapa 7 do onboarding) e marcar a venda com a etiqueta \"Pago\" (D46)." },

  // ===================== ONBOARDING =====================
  { slug: "recepcionista", nome: "Recepcionista", cargo: "Coloca a ótica nova no ar", etiqueta: "11 etapas com portão", sala: "onboarding",
    faz: "Quando uma ótica fecha, conduz o dono pelas 11 etapas do onboarding: briefing, conta no CNPJ, gerenciador verificado, pagamento, acesso da ARVEX como parceira, WhatsApp ligado à página, atendimento na Viziom, oferta com regulamento, criativos, estrutura aprovada e campanha no ar. Só passa de etapa quando o portão está fechado.",
    entrega: ["Mensagem do passo da vez para o dono, com o modelo de onboarding.md", "Conferência de cada portão (pela API quando der)", "Aviso ao Vitor se a ótica travar 48 h na mesma etapa", "Ótica pronta passada ao Gestor"],
    pedidos: ["Em que etapa está a ótica X?", "O que falta para a ótica X subir a campanha?"],
    nunca: ["Pedir senha ou token no chat.", "Subir campanha antes da etapa 10 aprovada.", "Prometer resultado."],
    canal: "WhatsApp da ótica + projeto de onboarding na Sede", memoria: "etapa de cada ótica",
    fonte: "tools/gestor-trafego/onboarding.md (regras D01, D02, D03, D45)", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["conduzir o onboarding", "quando uma ótica nova fecha"]],
    nota: "Desenhado (onboarding.md com mensagens-modelo e os 6 vídeos de tela, V1 a V6: um por etapa, mais o print da tela final). Entra na 1ª leva do piloto." },

  // ===================== CRIATIVOS =====================
  { slug: "diretor-criativos", nome: "Diretor de criativos", cargo: "Pede, roteiriza e revisa os criativos de cada ótica", etiqueta: "5 a 10 por conjunto", sala: "criativos",
    faz: "Transforma o pedido de criativos do Gestor em briefing e roteiro para o dono da ótica gravar, manda para a edição e revisa antes de subir: sem logo de grife, sem música protegida e com regulamento quando há oferta. Mantém 5 a 10 criativos em pelo menos 3 formatos por conjunto.",
    entrega: ["Pedido de criativos da semana para o dono, com roteiro", "Pedido de edição para a máquina de vídeo", "Revisão antes de subir (grife, música, regulamento)"],
    pedidos: ["Quantos criativos faltam para a ótica X?", "Faz o roteiro do próximo criativo da ótica X."],
    nunca: ["Aprovar criativo com logo de grife (D05), música protegida (D04) ou oferta sem regulamento (D03).", "Publicar sem o OK do Vitor."],
    canal: "WhatsApp da ótica + máquina de roteiro e edição", memoria: "criativos de cada ótica e o que funcionou",
    fonte: "conhecimento/criativos.md · regras D03, D04, D05, D07 · roteiro pelo roteirista/copy-chief (regra agente-da-funcao)", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["pedido de criativos da semana", "segunda às 10h"]],
    nota: "A ligar quando o 1º cliente entrar. Usa a mesma máquina de roteiro e edição da ARVEX." },

  // ===================== RELACIONAMENTO =====================
  { slug: "relator", nome: "Relator", cargo: "Conta ao dono da ótica o que aconteceu", etiqueta: "Linguagem de loja", sala: "relacionamento",
    faz: "Toda sexta escreve o relatório da semana para o dono de cada ótica, em linguagem de loja: quanto investiu, quantas conversas e vendas vieram, o que mudou e o que vem. No fim do mês faz o relatório mensal. Você aprova antes de enviar.",
    entrega: ["Relatório da semana por ótica (sexta)", "Relatório do mês (dia 1)"],
    pedidos: ["Mostra o relatório da ótica X.", "Como explico ao dono por que o custo subiu?"],
    nunca: ["Enviar sem o OK do Vitor.", "Prometer resultado ou esconder semana ruim."],
    canal: "WhatsApp da ótica (depois do OK)", memoria: "leituras salvas + relatórios enviados",
    fonte: "agente.md (formato Relatório para o dono) · aula 08", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["relatório da semana ao dono", "sexta às 10h"], ["relatório do mês", "dia 1 às 10h"], ["relatório final do piloto", "dia 30 de cada ótica"]],
    nota: "A ligar quando a 1ª leva do piloto entrar. O relatório do dia 30 vira case e abre a conversa de continuidade." },

  { slug: "suporte-growth", nome: "Suporte da Growth", cargo: "Responde o dono da ótica quando ele escreve", etiqueta: "Linha de frente", sala: "relacionamento",
    faz: "Atende o dono da ótica no WhatsApp da Growth: \"por que o anúncio parou?\", \"quantas conversas vieram ontem?\", \"posso aumentar a verba?\". Classifica cada mensagem: no verde responde com o dado da última leitura e da Meta; no amarelo deixa o rascunho para você aprovar; no vermelho (reclamação, cancelamento, dinheiro, pedido de mudança na campanha) chama você na hora com o resumo pronto. Pedido de mudança vira proposta do Gestor, nunca ação direta.",
    entrega: ["Resposta no verde com o número e de onde ele veio", "Rascunho no amarelo, com a pergunta e a fonte", "Vermelho na hora para o Vitor, com resumo (ótica, o que aconteceu, o que já foi dito)", "Pedido do dono passado ao Gestor como proposta"],
    pedidos: ["O que os donos perguntaram hoje?", "Rascunha a resposta para a ótica X.", "Quais perguntas ficaram sem resposta?"],
    nunca: ["Mudar campanha, verba ou anúncio (vira proposta do Gestor).", "Prometer resultado ou prazo de resultado.", "Falar de preço, desconto, contrato ou cancelamento (vermelho).", "Fingir ser pessoa: se perguntarem, é a assistente da Growth.", "Responder quando o Vitor falou na conversa nas últimas 2 h (uma voz por conversa)."],
    canal: "WhatsApp da Growth (a preencher: número) + fila do OK na Sede", memoria: "conversas por ótica + leituras do Gestor",
    fonte: "molde do Suporte da Viziom (SAASOPTICO/tools/cs/suporte.py: verde/amarelo/vermelho, uma voz por conversa) · leituras do Gestor", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["responder o dono", "quando um dono de ótica escreve"], ["fechamento do dia", "todo dia às 18h"]],
    nota: "Desenho. Na 1ª ótica o Vitor faz o suporte, para aprender o que o dono pergunta; isso vira a base de respostas." },
  { slug: "sucesso-growth", nome: "Sucesso das óticas", cargo: "Cuida da saúde de cada ótica e avisa antes de cancelar", etiqueta: "Retenção e renovação", sala: "relacionamento",
    faz: "Toda segunda, depois da leitura, mede a saúde de cada ótica: o resultado está dentro do esperado, o dono gravou os criativos no prazo, ele responde, o custo por venda está subindo. Marca verde, amarelo ou vermelho com o motivo e avisa antes do cancelamento. Acompanha os primeiros 30 dias e prepara a conversa de renovação.",
    entrega: ["Termômetro semanal da carteira, com o motivo de cada cor", "Check-ins dos primeiros 30 dias em rascunho (D7, D15, D30)", "Ótica em risco com o que fazer, para o Vitor", "Lista de renovações do mês"],
    pedidos: ["Quem está em risco de cancelar?", "Como está a carteira?", "Quem renova este mês?"],
    nunca: ["Oferecer desconto, mês grátis ou condição para segurar cliente.", "Enviar check-in sem o OK (até haver modelo aprovado)."],
    canal: "fila do OK na Sede + WhatsApp \"Você\" (vermelho)", memoria: "termômetro de cada ótica, semana a semana",
    fonte: "molde do Sucesso das óticas da Viziom (SAASOPTICO/tools/cs/sucesso.py) · Sucesso do Cliente do Alan (primeiros 30 dias, termômetro)", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["termômetro da carteira", "segunda às 11h"], ["check-ins dos primeiros 30 dias", "D7 e D15 de cada ótica"], ["conversa de continuidade do piloto", "dia 25 de cada ótica"]],
    nota: "Desenho. O termômetro usa as leituras do Gestor, o Diretor de criativos (gravou no prazo?) e o Suporte (o dono responde?)." },
  { slug: "auditor-atendimento", nome: "Auditor do atendimento", cargo: "Mede se a loja converte as conversas que o anúncio traz", etiqueta: "A culpa certa", sala: "relacionamento",
    faz: "Toda segunda lê na Viziom, para cada ótica, quanto tempo a loja levou para responder quem veio do anúncio, quantas conversas ficaram sem resposta e quantas viraram venda. Quando o anúncio traz conversa e a loja não converte, avisa o Gestor (segurar a escala) e põe o número no relatório do dono, para a culpa não cair no anúncio.",
    entrega: ["Tempo de resposta da loja às conversas do anúncio", "Conversas sem resposta e conversas que viraram venda", "Alerta ao Gestor quando o atendimento segura o resultado", "Trecho para o relatório do dono, com o número"],
    pedidos: ["A ótica X está respondendo rápido?", "Quantas conversas do anúncio ficaram sem resposta?"],
    nunca: ["Escrever no banco da Viziom.", "Mostrar ao dono a conversa de um cliente final; só números.", "Culpar funcionário da loja pelo nome."],
    canal: "banco da Viziom (só leitura) → Gestor e Relator", memoria: "atendimento de cada ótica, semana a semana",
    fonte: "aulas do gestor da tutoria (segurar a escala quando o atendimento está lento; teste no papel de 16/12: 11 min) · Viziom (origem='anuncio')", modelo: SEM_IA, custo: "sem custo de IA",
    rotinas: [["medir o atendimento da loja", "segunda às 8h30"]],
    nota: "Desenho. Só a Growth consegue: a ótica atende pela Viziom (etapa 7 do onboarding)." },

  // ===================== TRÁFEGO (grátis) e CRIATIVOS (referência) =====================
  { slug: "ficha-google", nome: "Ficha do Google", cargo: "Cuida do perfil da ótica no Google", etiqueta: "Tráfego grátis", sala: "trafego",
    faz: "Arruma e mantém o perfil da ótica no Google como a aula 11 ensina: palavra-chave e bairro no nome, categorias, fotos novas, respostas às avaliações e pedido de avaliação para o cliente depois da venda.",
    entrega: ["Checklist da ficha na entrada da ótica", "Resposta às avaliações em rascunho", "Lembrete de foto nova", "Pedido de avaliação depois da venda (modelo aprovado)"],
    pedidos: ["Como está a ficha do Google da ótica X?", "Rascunha a resposta para essa avaliação."],
    nunca: ["Publicar ou responder no Google sem o OK.", "Pedir avaliação em troca de desconto ou brinde.", "Escrever avaliação falsa."],
    canal: "Google (perfil da empresa; acesso a preencher) + WhatsApp da ótica", memoria: "estado da ficha de cada ótica",
    fonte: "aula 11 do gestor da tutoria · regra X14 do agente.md", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["cuidar da ficha do Google", "terça às 10h"], ["pedir avaliação depois da venda", "quando a venda é marcada"]],
    nota: "Desenho. Falta decidir como a ARVEX acessa o perfil da ótica no Google (gerente do perfil)." },
  { slug: "radar-concorrencia", nome: "Radar da concorrência", cargo: "Vê o que as óticas da cidade estão anunciando", etiqueta: "Copiar o gancho", sala: "criativos",
    faz: "Toda quinta olha na Biblioteca de Anúncios da Meta o que as óticas da mesma cidade de cada cliente estão anunciando (oferta, gancho, formato, há quanto tempo está no ar) e leva as melhores ideias ao Diretor de criativos: copiar o gancho, melhorar o resto.",
    entrega: ["Anúncios dos concorrentes de cada ótica, com há quanto tempo estão no ar", "3 ideias por semana para o Diretor de criativos"],
    pedidos: ["O que os concorrentes da ótica X estão anunciando?", "Algum concorrente mudou a oferta?"],
    nunca: ["Copiar criativo inteiro, logo ou foto de outra ótica.", "Falar mal de concorrente em anúncio."],
    canal: "Biblioteca de Anúncios da Meta → Diretor de criativos", memoria: "concorrentes de cada ótica",
    fonte: "regra da casa: referência pelo gancho (feedback_copiar_so_gringo / modelar_nao_transpor) · Oráculo da ARVEX (espionagem)", modelo: NA_MAQUINA, custo: "a preencher",
    rotinas: [["radar da concorrência", "quinta às 10h"]],
    nota: "Desenho. A Biblioteca de Anúncios é consultada pelo site; a API dela não traz anúncio comum no Brasil." },

  // ===================== COMERCIAL =====================
  { slug: "sdr-growth", nome: "SDR da Growth", cargo: "Conversa com as óticas interessadas e marca a call", etiqueta: "Base da mentoria", sala: "comercial",
    faz: "Conversa com os donos de ótica interessados no serviço de tráfego, qualifica (verba mínima, atendimento pelo WhatsApp, quer gravar) e marca a call com o closer.",
    entrega: ["Lista de interessados qualificados", "Call marcada com o closer, com o resumo da conversa"],
    pedidos: ["Quem está interessado esta semana?", "Quem não tem a verba mínima?"],
    nunca: ["Falar preço fora da oferta aprovada.", "Prometer resultado.", "Abordar a base da Cindy antes de combinar com ela."],
    canal: "a preencher", memoria: "a preencher",
    fonte: "plano do portfólio (16/12): Growth para a base da Cindy · regra X5 (mínimo R$ 50/dia)", modelo: "a preencher", custo: "a preencher",
    rotinas: [["conversar com os interessados", "a preencher"]],
    nota: "Desenho. No piloto (16/12: 10 óticas grátis por 30 dias) ele escolhe as 10 pelo WhatsApp, sem call. Depois do piloto: oferta e contrato e a conversa com a Cindy sobre a comissão." },

  // ===================== FINANCEIRO =====================
  { slug: "cobranca-growth", nome: "Cobrança da Growth", cargo: "Lembra a mensalidade de cada ótica", etiqueta: "Lembrete por modelo fixo", sala: "financeiro",
    faz: "Lembra o dono da ótica da mensalidade da Growth perto do vencimento, por modelo fixo, e avisa o Vitor de quem atrasou. Não cobra nem dá baixa.",
    entrega: ["Lembrete antes do vencimento", "Lista de atrasados para o Vitor"],
    pedidos: ["Quem vence esta semana?", "Quem está atrasado?"],
    nunca: ["Dar desconto ou prazo.", "Dar baixa no financeiro.", "Pausar a campanha de quem atrasou (é decisão do Vitor)."],
    canal: "WhatsApp da ótica", memoria: "vencimentos por ótica",
    fonte: "molde de tools/maquina/cobranca.py (Cobrança da ARVEX)", modelo: SEM_IA, custo: "sem custo de IA",
    rotinas: [["lembrete da mensalidade", "todo dia às 10h"]],
    nota: "Desenho. Desligada no piloto (30 dias grátis). Depende da oferta e do contrato (valor e vencimento)." },
];

// passagens de trabalho (de → para)
const LIGA = [
  ["sdr-growth", "recepcionista", "passagem"],     // ótica fechou
  ["recepcionista", "gestor-growth", "passagem"],  // ótica pronta para subir
  ["recepcionista", "cobranca-growth", "passagem"],// cliente ativo: começa a cobrança
  ["vigia-contas", "gestor-growth", "passagem"],   // alerta
  ["elo-viziom", "gestor-growth", "passagem"],     // vendas por anúncio
  ["gestor-growth", "operador-meta", "passagem"],  // o que foi aprovado
  ["gestor-growth", "diretor-criativos", "passagem"], // pedido de criativos
  ["gestor-growth", "relator", "passagem"],        // leituras da semana
  ["suporte-growth", "gestor-growth", "passagem"], // pedido do dono vira proposta
  ["suporte-growth", "sucesso-growth", "passagem"],// sinal de insatisfação
  ["recepcionista", "sucesso-growth", "passagem"], // começam os primeiros 30 dias
  ["recepcionista", "ficha-google", "passagem"],   // ótica nova: arrumar a ficha
  ["auditor-atendimento", "gestor-growth", "passagem"], // segurar a escala
  ["auditor-atendimento", "relator", "passagem"],  // número para o relatório
  ["radar-concorrencia", "diretor-criativos", "passagem"], // ideias da semana
  ["gestor-growth", "gerente-growth", "passagem"], // propostas da segunda para a fila do OK
  ["suporte-growth", "gerente-growth", "passagem"],// vermelho do dono
  ["sucesso-growth", "gerente-growth", "passagem"],// ótica em risco
  ["cobranca-growth", "gerente-growth", "passagem"],// atrasados
];

// Projeto da Growth: o que falta para a 1ª ótica (pendências reais de 16/12; nada inventado)
const FRENTE = { key: "GR", nome: "Arvex Growth", cor: "#F0883E", ordem: 7, subtitulo: "Tráfego para óticas" };
const TRILHAS = [["Tráfego", "trafego"], ["Comercial", "comercial"], ["Onboarding", "onboarding"], [null, "trafego"]];
const T = [
  // codigo, titulo, trilha, executor, tamanho, bloqueado_por, nota
  ["GR-01", "Criar o app Empresa na Meta com a Marketing API e o usuário do sistema", "Tráfego", "vitor", "M", null, "Gera o token com ads_read, ads_management e business_management. O token nunca vai para o chat."],
  ["GR-02", "Rodar conectar_meta.py e salvar o token", "Tráfego", "vitor", "P", "GR-01", "python tools/gestor-trafego/conectar_meta.py"],
  ["GR-03", "Conferir se o acesso padrão lê a conta de uma ótica parceira ou se precisa de App Review", "Tráfego", "eu", "P", "GR-02", null],
  ["GR-04", "Vigia diário sem IA (vigia.py)", "Tráfego", "eu", "M", null, "Conta caiu, anúncio reprovado, verba acabando e corte do 3º dia."],
  ["GR-05", "Ligar o Operador ao \"pode N\" do maestro", "Tráfego", "eu", "M", "GR-02", null],
  ["GR-06", "Elo Viziom: custo por venda por anúncio", "Tráfego", "eu", "M", null, "Lê origem_referral.source_id na Viziom (só leitura)."],
  ["GR-07", "Novo teste no papel com as 112 regras", "Tráfego", "eu", "P", null, null],
  ["GR-08", "Oferta e contrato para continuar depois do piloto (dia 30)", "Comercial", "ambos", "M", null, "Plano de 16/12: R$ 1.200 por mês. Precisa estar pronto antes do dia 25 da 1ª leva."],
  ["GR-09", "Combinar com a Cindy a comissão antes de vender para a base dela", "Comercial", "vitor", "P", null, null],
  ["GR-10", "Confirmar o nome do serviço", "Comercial", "vitor", "P", null, "Nome em aberto: Traf1?"],
  ["GR-11", "Escolher as 10 óticas do piloto (de preferência clientes da Viziom)", "Comercial", "ambos", "M", "GR-15", "Piloto de 16/12: 10 óticas grátis por 30 dias, sem call. Precisa de verba (mín. R$ 50/dia), CNPJ, dono que grave e alguém respondendo rápido."],
  ["GR-12", "Passar o código do gerenciador de negócios da ARVEX (a ótica adiciona como parceira)", "Onboarding", "vitor", "P", null, null],
  ["GR-13", "Onboarding da 1ª leva do piloto (3 óticas, 11 etapas)", "Onboarding", "eu", "G", "GR-16", "tools/gestor-trafego/onboarding.md. Os 30 dias contam da campanha no ar."],
  ["GR-14", "Cartão de cada ótica na Sede da Growth (clientes da Growth no banco)", "Tráfego", "eu", "G", "GR-11", "Substitui o clientes.json local."],
  ["GR-15", "Mensagem do combinado do piloto", "Comercial", "eu", "P", null, "30 dias grátis a partir da campanha no ar; verba é do dono; ele grava e responde; uso do resultado como case; o que acontece no dia 30."],
  ["GR-16", "Gravar os 6 vídeos de tela do onboarding (V1 a V6)", "Onboarding", "vitor", "M", "GR-12", "Lista e roteiro em tools/gestor-trafego/onboarding.md (Vídeos de tela)."],
  ["GR-17", "Levas 2 e 3 do piloto (3 + 4 óticas, uma por semana)", "Onboarding", "eu", "G", "GR-13", "Só depois de corrigir os furos da 1ª leva."],
  ["GR-18", "Conversa de continuidade no dia 25 de cada ótica", "Comercial", "ambos", "M", "GR-08", "O Sucesso prepara, o Relator fecha o dia 30 com o relatório que vira case."],
];

// ---------- checagens ----------
const SLUGS = F.map(f => f.slug);
const SALA_SLUGS = SALAS.map(s => s[0]);
for (const f of F) {
  if (f.sala && !SALA_SLUGS.includes(f.sala)) throw new Error("sala inexistente: " + f.sala + " (" + f.slug + ")");
  for (const k of ["faz", "entrega", "pedidos", "nunca", "canal", "memoria", "fonte", "modelo", "custo", "rotinas", "nota", "etiqueta", "cargo"])
    if (!f[k]) throw new Error("falta " + k + " em " + f.slug);
  f.naoTestado = f.naoTestado || ["Tudo: ainda é desenho, não foi construído."];
}
for (const [a, b] of LIGA) if (!SLUGS.includes(a) || !SLUGS.includes(b)) throw new Error("ligação com funcionário inexistente: " + a + " → " + b);
const CODIGOS = T.map(t => t[0]);
for (const t of T) if (t[5] && !CODIGOS.includes(t[5])) throw new Error("bloqueio inexistente: " + t[5]);

const q = s => (s === null || s === undefined ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
const arr = a => (a && a.length ? "array[" + a.map(q).join(", ") + "]::text[]" : "null");
const GR = "(select id from public.contas where slug = 'growth')";
const COLS = ["nome", "cargo", "etiqueta", "tipo", "centro", "sala_id", "faz", "entrega", "pedidos", "nunca_sozinho", "canal", "memoria", "modelo", "custo", "fonte", "status", "status_nota", "nao_testado"];
const fichaDe = f => `docs/organizacao/growth/${f.slug}/ficha.md · ${f.fonte}`;

const sql = `-- ARVEX GROWTH na Sede (16/12/2026). GERADO por supabase/seed/gera-growth.cjs: edite lá.
-- Pedido do Vitor: a Growth é uma área da ARVEX com sede própria, todas as salas e os funcionários trabalhando dentro dela.
-- Cria: conta 'growth' (tipo 'produto'), diretores = os da ARVEX, ${SALAS.length} salas, ${F.length} funcionários em desenho (rotinas DESLIGADAS),
-- ${LIGA.length} passagens, a frente de projeto GR com ${T.length} tarefas e o mapa trilha → sala. Idempotente (pode rodar de novo).
-- Volta: supabase/rollback/${NOME_MIG}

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
select ${GR}, m.user_id, 'diretor'
  from public.membros m join public.contas a on a.id = m.conta_id and a.slug = 'arvex'
 where m.papel = 'diretor' and m.arquivado_em is null
on conflict (conta_id, user_id) do nothing;

insert into public.salas (conta_id, slug, nome, cor, ordem, humano)
select c.id, v.slug, v.nome, v.cor, v.ordem, v.humano
from public.contas c cross join (values
${SALAS.map(([s, n, c, h], i) => `  (${q(s)}, ${q(n)}, ${q(c)}, ${i + 1}, ${q(h)})`).join(",\n")}
) as v (slug, nome, cor, ordem, humano)
where c.slug = 'growth'
on conflict (conta_id, slug) do update set nome = excluded.nome, cor = excluded.cor, ordem = excluded.ordem, humano = excluded.humano;

insert into public.funcionarios_ia (conta_id, slug, ${COLS.join(", ")})
select c.id, v.slug, v.nome, v.cargo, v.etiqueta, 'bot', v.centro, s.id, v.faz, v.entrega, v.pedidos, v.nunca, v.canal, v.memoria, v.modelo, v.custo, v.fonte, 'desenho', v.nota, v.nao_testado
from (values
${F.map(f => `  (${[q(f.slug), q(f.nome), q(f.cargo), q(f.etiqueta), f.centro ? "true" : "false", q(f.sala), q(f.faz), arr(f.entrega), arr(f.pedidos), arr(f.nunca), q(f.canal), q(f.memoria), q(f.modelo), q(f.custo), q(fichaDe(f)), q(f.nota), arr(f.naoTestado)].join(", ")})`).join(",\n")}
) as v (slug, nome, cargo, etiqueta, centro, sala, faz, entrega, pedidos, nunca, canal, memoria, modelo, custo, fonte, nota, nao_testado)
join public.contas c on c.slug = 'growth'
left join public.salas s on s.conta_id = c.id and s.slug = v.sala
on conflict (conta_id, slug) do update set
${COLS.filter(c => c !== "status").map(c => `  ${c} = excluded.${c}`).join(",\n")};

-- rotinas: todas nascem desligadas; rotina já ligada por um diretor nunca é mexida
insert into public.rotinas (funcionario_id, conta_id, descricao, quando, ligada)
select f.id, f.conta_id, v.descricao, v.quando, false
from (values
${F.flatMap(f => f.rotinas.map(([d, w]) => `  (${q(f.slug)}, ${q(d)}, ${q(w)})`)).join(",\n")}
) as v (slug, descricao, quando)
join public.funcionarios_ia f on f.slug = v.slug and f.conta_id = ${GR}
where not exists (select 1 from public.rotinas r where r.funcionario_id = f.id and r.descricao = v.descricao);

insert into public.ligacoes (de_id, para_id, conta_id, tipo)
select a.id, b.id, a.conta_id, v.tipo
from (values
${LIGA.map(([a, b, t]) => `  (${q(a)}, ${q(b)}, ${q(t)})`).join(",\n")}
) as v (de, para, tipo)
join public.funcionarios_ia a on a.slug = v.de and a.conta_id = ${GR}
join public.funcionarios_ia b on b.slug = v.para and b.conta_id = a.conta_id
on conflict do nothing;

-- projeto da Growth: frente GR, mapa trilha → sala e as tarefas que faltam para a 1ª ótica
insert into public.projetos_frentes (key, nome, cor, subtitulo, ordem, ativo, conta_id)
values (${q(FRENTE.key)}, ${q(FRENTE.nome)}, ${q(FRENTE.cor)}, ${q(FRENTE.subtitulo)}, ${FRENTE.ordem}, true, ${GR})
on conflict (key) do nothing;

insert into public.salas_trilhas (frente, trilha, sala_id)
select 'GR', v.trilha, s.id
from (values
${TRILHAS.map(([t, s]) => `  (${t === null ? "null::text" : q(t)}, ${q(s)})`).join(",\n")}
) as v (trilha, sala)
join public.salas s on s.conta_id = ${GR} and s.slug = v.sala
where not exists (select 1 from public.salas_trilhas x where x.frente = 'GR' and coalesce(x.trilha, '') = coalesce(v.trilha, ''));

insert into public.projetos_tarefas (frente, codigo, titulo, trilha, executor, tamanho, bloqueado_por, nota, ordem)
select 'GR', v.codigo, v.titulo, v.trilha, v.executor, v.tamanho, v.bloq, v.nota, v.ordem
from (values
${T.map(([c, ti, tr, ex, tm, bl, no], i) => `  (${[q(c), q(ti), q(tr), q(ex), q(tm), q(bl), q(no), i + 1].join(", ")})`).join(",\n")}
) as v (codigo, titulo, trilha, executor, tamanho, bloq, nota, ordem)
on conflict (codigo) do nothing;
`;
fs.writeFileSync(path.join(RAIZ, "supabase", "migrations", NOME_MIG), sql);

fs.writeFileSync(path.join(RAIZ, "supabase", "rollback", NOME_MIG), `-- Volta da ${NOME_MIG}: apaga a Arvex Growth inteira (tarefas GR, frente, funcionários, rotinas, ligações, salas, diretores e a conta).
-- Atenção: tarefas GR editadas depois da gravação também somem (apagadas de verdade: a exclusão lógica é desligada só aqui).
alter table public.projetos_tarefas disable trigger trg_projetos_tarefas_excluir;
delete from public.projetos_tarefas where frente = 'GR';
alter table public.projetos_tarefas enable trigger trg_projetos_tarefas_excluir;
delete from public.salas_trilhas where frente = 'GR';
delete from public.projetos_frentes where key = 'GR';
delete from public.ligacoes where conta_id = ${GR};
delete from public.rotinas where conta_id = ${GR};
delete from public.funcionarios_ia where conta_id = ${GR};
delete from public.salas where conta_id = ${GR};
delete from public.membros where conta_id = ${GR};
delete from public.contas where slug = 'growth';
`);

// ---------- fichas ----------
const SALA_NOME = Object.fromEntries(SALAS.map(([s, n]) => [s, n]));
const nomeDe = s => F.find(f => f.slug === s).nome;
const lista = a => a.map(x => "- " + x).join("\n");
const ligTexto = slug => [
  ...LIGA.filter(l => l[1] === slug).map(([a]) => `recebe de **${nomeDe(a)}**`),
  ...LIGA.filter(l => l[0] === slug).map(([, b]) => `entrega para **${nomeDe(b)}**`),
].map(x => "- " + x).join("\n") || "- (nenhuma ainda)";
for (const f of F) {
  const md = `# ${f.nome} — ficha do funcionário

> Arvex Growth · molde do Alan (\`docs/organizacao/_moldes/ficha.md\`). **Status: desenho** · ${f.centro ? "gerente no centro da Órbita" : "funcionário com rotina"}. Gerado por \`supabase/seed/gera-growth.cjs\`: edite lá.

**Etiqueta:** ${f.etiqueta} · **Cargo:** ${f.cargo} · **Empresa:** Arvex Growth${f.sala ? ` · **Sala:** ${SALA_NOME[f.sala]}` : " · **Centro da Órbita**"} · **Coordenador:** Vitor

## O que faz
${f.faz}

## No dia a dia, entrega
${lista(f.entrega)}

## Pedidos que você pode fazer
${f.pedidos.map(x => "- \"" + x + "\"").join("\n")}

## O que ele nunca faz sozinho
${lista(f.nunca)}

## Gatilho e rotina
${f.rotinas.map(([d, w]) => `- **${d}**: ${w}`).join("\n")}

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** ${f.canal}
- **Memória:** ${f.memoria}
- **Modelo e custo:** ${f.modelo}; ${f.custo}
- **De onde vem:** ${f.fonte}

## Ligações
${ligTexto(f.slug)}

## O que ainda não foi testado
${lista(f.naoTestado)}

## Status
${f.nota}
`;
  const dir = path.join(RAIZ, "docs", "organizacao", "growth", f.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "ficha.md"), md);
}
console.error(`growth: ${SALAS.length} salas · ${F.length} funcionários · ${F.reduce((n, f) => n + f.rotinas.length, 0)} rotinas · ${LIGA.length} ligações · ${T.length} tarefas`);
