# Ponto de retomada

## Marca pessoal: Ataque, 10 vídeos por dia até 31/12 (17/12/2026, Orion · Nina/Téo/Halbert)
- **Pedido do Vitor:** o EP01 foi ruim e ele quer atacar o perfil com 10 vídeos por dia até o fim do ano. O sistema de conteúdo precisa virar o melhor de viral e posicionamento que vende.
- **Diagnóstico pelo placar (Zernio, 116 reels):**
  - O que compartilha é Identidade e figura histórica curta, de 14 a 24 compartilhamentos por mil.
  - Os reels de 20/11 a 17/12 tiveram de 0 a 5 compartilhamentos por mil, com 45 a 62 s.
  - EP01: 57% pularam logo no começo.
- **Plano v3** no topo de `docs/conteudo/maquina/SISTEMA-DE-ROTEIROS.md`:
  - Grade: 4 Lente, 3 Identidade, 1 Notícia e 2 "Eu construo" com CTA SISTEMA.
  - Decisões do Vitor: 8 ou mais takes por dia, **só voz real** e CTA para a ARVEX implementação.
  - Portão do 1 segundo em `_regras/checklists/roteiro.md`.
- **Lote do dia 1** (18/12): `02-Rascunhos/2026-12-18-ataque-d1/ROTEIROS.md`, com 10 roteiros que passaram no `checar_voz.py` e têm fontes.
- **Falta:**
  - O Vitor aprovar o texto da DM do SISTEMA. Depois disso, criar a automação de comentário com DM no Zernio (conta `6ada8cccf527246cdb4441da`).
  - O Vitor gravar o bloco.
  - Editar em lote durante a madrugada.
  - Agendar os 10 horários.
  - Lote do dia 2.

## Carteira do CS da Sabrina arrumada (16/12/2026, Orion · @dev)
- A Sabrina dizia que não conseguia mexer na Carteira do CS da Sede. A permissão no banco estava certa (papel `cs`); o problema era a tela.
- Feito e publicado (main `b4ed304`, origem master `27d3aeb`, SA-9a):
  - arrastar o cartão muda a etapa;
  - busca por aluno;
  - "Para hoje" mostra um aviso por aluno;
  - 7 colunas no notebook;
  - link fixo "Carteira do CS" no menu da conta Cindy para os diretores.
- A carteira estava parada desde 27/07. Há 26 contatos de campanha atrasados (4 alunos, desde maio). Não apaguei nada.
- A passagem P2 do CS Viziom foi fechada.

## Arvex Growth: gestor de tráfego + sede própria (16/12/2026, Orion)
- Decisões do Vitor (16/12):
  - A Arvex Growth é a operação de tráfego para óticas. A aula do gestor da tutoria prevalece sobre o mercado, a política e a lei.
  - Uma chave da Meta da ARVEX serve todas as óticas.
  - **A Growth é uma área da ARVEX com sede própria, com todas as salas e os funcionários trabalhando dentro dela.**
- Cérebro e código em `tools/gestor-trafego/`: `agente.md`, `onboarding.md`, `meta_ads.py`, `conectar_meta.py`, `leitura.py`, `EQUIPE.md`. O conhecimento das aulas fica fora do git.
- **SA-16 (`docs/stories/sistema-arvex/SA-16.story.md`):**
  - A fonte única é `supabase/seed/gera-growth.cjs`. Ela gera:
    - a migration `20270217000100_arvex_growth.sql`;
    - a volta;
    - as 15 fichas em `docs/organizacao/growth/`.
  - Conta `growth` (empresa), dirigida pelos diretores da ARVEX.
  - 6 salas: Comercial, Onboarding, Tráfego, Criativos, Relacionamento e Financeiro.
  - 15 funcionários, com as rotinas desligadas. O Gerente da Growth fica no centro; o Gestor de tráfego, na sala Tráfego. Entram também o CS, o Auditor do atendimento, a Ficha do Google e o Radar.
  - Frente GR com 18 tarefas, incluindo o **piloto** decidido em 16/12: 10 óticas grátis por 30 dias, sem call. Os 30 dias contam da campanha no ar, a verba é do dono e a entrada é em 3 levas. Os 6 vídeos de tela (V1 a V6) estão em `tools/gestor-trafego/onboarding.md`.
  - Ensaio na produção verde: é idempotente, a volta devolve o estado de antes e os leads não mudam.
- **GRAVADO na produção (16/12, pelo Vitor)** e conferido: 15 funcionários, 24 rotinas desligadas, 19 ligações, 18 tarefas GR.
- Depois:
  - GR-01/02: app da Meta e token (`conectar_meta.py`).
  - GR-04: vigia diário sem IA.
  - GR-14: cartão de cada ótica, que é cliente da Growth e não conta.
- O backup do WhatsApp está em `Documents/Backup WhatsApp`, commit local `28e0dd9`, sem remoto. Falta o Vitor criar o repositório privado `backup-whatsapp` no GitHub.

## Viziom área por área, começando pela IA das óticas (15/12/2026, noite, Orion → Dex)
- Pedido do Vitor: pôr a Viziom inteira para funcionar, área por área, começando pela mais adiantada, "para não parar mais".
- **Área 1, IA das óticas (SAASOPTICO `788405f`):** o core saiu dos modelos que a OpenAI desliga. Padrão e leitura de imagem passam para `gpt-5.4-mini` (o `gpt-4.1-mini` sai em 14/01/2027). Ficha com modelo desligado vira o atual. O preço do `gpt-5.4-mini` entrou na tabela de custo. 445 testes passando.
- O publicador novo é `tools/virada/publicar_core.py`: monta a partir do último commit e guarda a imagem antiga. Com `--alarme-grupo` e `--alarme-conexao` ele também liga o alarme.
- **Bloqueado para o Claude** (o banco e o servidor da Viziom ficam travados no modo automático). Quem roda é o Vitor, nesta ordem:
  1. `trocar_chave_openai.py --trocar`
  2. `liberar_falha_ia.py --liberar`
  3. `publicar_core.py --publicar`
- Falta o Vitor dizer qual grupo recebe o alarme e qual conexão envia.
- Áudio (`whisper-1`) sai em 26/02/2027: trocar em janeiro, depois de confirmar o substituto na OpenAI.
- **Funcionários no jeito do Alan (16/12, `8e96776`, main `17de33a`, no ar):** relido o site equipe.lendario.ai. O Alan NÃO dá nome de gente: usa nome de função, um lema curto, card com 1 frase, 3 entregas e "Não faz", "Pedidos que você pode fazer" com Copiar, "O que ainda não foi testado" e status honesto. A Sede ganhou a vista Equipe (por time) e a ficha nova. A ficha lê sem a coluna nova, então continua funcionando antes de ela ser gravada.
  - Dados: lema e "não testado" dos 20 funcionários da Viziom em `supabase/seed/gera-funcionarios-viziom.cjs`; a v3 foi regerada.
  - **Falta gravar `20270216000100_funcionarios_nao_testado.sql`.** O auto mode bloqueou a gravação. Depois dela, a v3 grava pelo `ligar.ps1`, que já tinha a ordem: ensaio e depois gravar.
  - O teste de tela "ao vivo (SA-6)" falha antes das 6h, porque a linha do tempo só conta eventos a partir das 6h. Não tem relação com esta mudança.
- **16/12, meio-dia (SAASOPTICO `f59aaa3`): CS das óticas parado das 8h às 12h.** O Suporte quebrava em toda passada (o `monitor_respostas` lia o argv "rodar"), o Ouvir quebrava em mensagem sem texto e uma queda da Evolution derrubava a passada inteira. Óticas que responderam ao check-in das 9h ficaram sem resposta (Ricardo/DB27). Corrigido; às 12h02 saíram DB27, Studio Óptico, Kamyly e Dioouse (essa refeita à mão). A passada das 12h15 rodou limpa. Os 4 são vermelhos: a resposta foi só de espera, e o assunto de verdade é com o Vitor. Log: `%LOCALAPPDATA%\VIZIOM\cs-2026-12.log`.
- **16/12, tarde (`93b5854`): "respostas mais burras".** O Suporte não abria foto (só "[imagem]", e pedia print já mandado), transcrevia no whisper local pequeno, não sabia o que o Monitor via e no vermelho só podia dizer "vou olhar". Agora ele lê a foto pelo Claude, transcreve no Groq large-v3 (com o whisper local de reserva), recebe a SITUAÇÃO DA CONTA do Monitor e manda o passo a passo da base também no vermelho. Testado sem enviar, com a Studio e a DB27. A foto da Studio mostra 2 instâncias com o mesmo número (nova "Studio Óptico Eucênia" de 16/12 + "Loja" de 04/11): o Vitor precisa apagar a sobrando. O 3º áudio do Ricardo foi "mandado enganado" (palavras dele).
- **16/12, tarde (`63d93d0`, `f3d5ff8`, `ff499a3`): passagens entre áreas** (pedido do Vitor: "responder e já mandar para quem vai mexer"). O Suporte responde e abre uma passagem (tabela `passagens` no `cs.db`) para Ajustes, Conexões, Produto e/ou Vitor; no prompt entra "EM ANDAMENTO" para não prometer duas vezes. **Ajustes** pega, prepara, testa e aplica sozinho o verde com teste limpo (decisão de 10/12), e o resto vai para o Vitor. **Monitor** confere a conexão a cada 15 min: se está ok, avisa a ótica; se não volta em 45 min, chama o Vitor com o diagnóstico (inclui duas conexões na mesma conta). **Produto/Vitor** ficam abertas até fechar. Vitor: `cs passagens` e `cs feito 12 <texto>` pelo WhatsApp (ou `cs.py passagens` / `cs.py feito`); o card mostra "Passado para". 43 testes. Rodou ao vivo às 13h25.
  - **Furo achado ao vivo:** a Sabrina (contato "Ótica Única Manaus") mandou foto da Carteira do CS da **Sede ARVEX**, dizendo "não consigo mexer nada", e o Suporte da Viziom respondeu "essa não parece ser a tela". Agora assunto da ARVEX (arvex, carteira do cs, cindy de bolso) não recebe resposta e vai para o Vitor (P2 aberta). Falta: o Vitor falar com ela e ver por que ela não consegue mexer na Carteira.
  - **Investigação antes de responder (`289ee95`, `8ca1fb9`, pedido do Vitor: "como era antes"):** `tools/cs/investigar.py` (só leitura) monta um dossiê da ótica: conta/plano, lojas, conexões no banco × Evolution (número duplicado, apagada, sem atendente), atendente (modelo, ficha), eventos do core em 24 h, conversas pausadas, caixa de saída presa e o que o CS já sabe. No fim vem a LEITURA, com as causas. O Suporte recebe isso no prompt e responde com a causa, como o Vitor fazia. O Conexões usa a mesma leitura: duplicada/sem atendente/conta vencida vai NA HORA para o Vitor. A conta é achada pelos usuários (`SAAS_Usuarios` e-mail/telefone), porque o e-mail da planilha não bate (caso DB27). `python tools/cs/investigar.py "Studio"`. 48 testes.
  - **Achados reais:** Studio e Style NÃO estão quebradas, a IA sai da conversa quando a loja responde pelo celular (149 conversas no total em 24 h). A Studio criou às 12h23 uma 2ª conexão no mesmo número, sem atendente ("Studio Óptico Eucênia"): o Vitor decide apagar. Antes da investigação entrar (13h45–14h00), a Studio recebeu "faz teste de outro número" e "está tudo certo 👍".
  - **Investigador (`6f13ee4`, pedido do Vitor: "funcionários eficientes, sem resposta genérica, que resolvam como antes"):** o suporte "de antes" era um Claude Opus numa sessão aberta no SAASOPTICO (medido: 14–29/11, 172 consultas ao banco, 127 envios, ~1,4 bi tokens lidos, cerca de 11 mi por mensagem enviada). Agora `tools/cs/aprofundar.py` chama um Claude Opus DENTRO do SAASOPTICO (só leitura: Read/Grep/Glob + `python tools/cs/consultar.py`) quando a resposta ia sair genérica, quando já respondemos 2+ vezes em 24 h ou quando a investigação rápida não acha a causa. São no máx. 2 por passada e 1 por ótica por hora, e o consumo vai para o log. Genérico sem Investigador não sai sozinho (vai para o Vitor). Ensaio na Studio: 1m23s, causa achada (a 2ª conexão duplica cada conversa no Chat; Maria respondendo), resposta boa e pedido exato para Conexões (remover SAAS_Conexões id 61, manter a 27). Chamada mínima: 132 mil tokens ≈ US$ 0,22; caso completo ≈ US$ 1–2. 52 testes.
  - **Contatos agrupados por loja (`043fcb2`, `bd9dad6`, `8899985`, pedido do Vitor):** a funcionária que escreve do número dela é atendida como da loja (tabela `contatos_loja` no `cs.db`, fora do git). Fontes: Vitor (`loja <ótica>` em cima do card, `cs.py agrupar`), automático quando a mensagem diz a loja (Delis → Bella Mix agrupada sozinha às 15h25), usuários da conta 1×/dia. Número novo sem certeza vira card para o Vitor; conversa pessoal fica em paz. A equipe ARVEX/Cindy nunca é ótica. O Suporte entende vídeo (4 quadros com ffmpeg). Agradecimento, ok, encerramento e figurinha não recebem resposta nem chamam o Investigador (caso Studio: "obrigado" chamou o Opus). Uma voz por conversa: se o Vitor digitou do celular, o Suporte espera 2 h. 60 testes.
  - **Achado do Investigador (Letícia, 15h30):** "Valor em vendas R$ 0" = DEFEITO DO PRODUTO. O modelo "Funil da ótica" cria as etapas com `tipoEtapa` nulo (só os quadros 1, 4 e 6 têm). Conserto: marcar venda/perda/agendamento nos quadros (ex.: quadro 21 de Parnaíba, etapa 189; quadro 18 da Dioouse, etapa 156), corrigir o modelo e varrer os quadros. Precisa gravar no banco: Vitor/Codex. **A Letícia é provavelmente da Ótica Kamyly (Parnaíba)**, não da Dioouse (o Vitor disse "Daliane"; a dona da Kamyly é Dalyany). Está agrupada na Dioouse até o Vitor confirmar.
  - **Carteira separada no Sucesso (`4aa760e`, pedido do Vitor):** tabela `carteira` no `cs.db` com os grupos Máquina Óptica (aluno em teste), Cliente, Teste grátis e Conta nossa. O banco da Viziom não diz quem paga: os planos Ilimitado/Free têm preço 0. Automático: "aluna Máquina Óptica" na planilha → Máquina; Mateus/victor.eder → conta nossa. O resto vira card "conta sem grupo" (resposta `grupo cliente` em cima). O Sucesso faz o resumo por grupo, e 7 dias antes de acabar o teste (Máquina ou grátis) passa para o Vitor a conversa de conversão. O grupo aparece no dossiê da investigação. `cs carteira`, `cs grupo <ótica> <grupo>`. Hoje: 7 Máquina (validade ~05–08/02/2027), 4 nossas, **6 a classificar: K&V, Montezuma, Refletto, janaynafbpinto, ricardornmais (DB27/Style), Ótica Única Manaus (loja da Cindy)**. Espera de 2 min depois que o Vitor digita do celular (`a85880f`). A Letícia foi movida para a Kamyly (o vídeo é da conta de Parnaíba). 64 testes.
  - **Carteira classificada pelos docs do SAASOPTICO (16/12, 15h50):** Clientes = Refletto (Nay), Style (Ricardo, conta ricardornmais), Montezuma (Leo), K&V (Katyane, 2 lojas), Kamyly conta Parnaíba (R$ 99). Fontes: `plano-dezembro-2026.md` e `kit-ruben/estrategia-alunos-dez2026.md`. Teste grátis = SOW Óculos (Janayna, mentorada nova, 30 dias até 08/01) e Ótica Única Manaus (loja da Cindy). Máquina = 6. Jéssica (equipe da Kamyly, linha solta da planilha) agrupada na Kamyly. Sucesso rodado à mão às 15h52: **os pagantes estão pior** (K&V 🔴 desconectado; Montezuma 45→13, Style 48→20, Refletto 12→2 conversas/semana) e San Francisco (Máquina) está há 9 dias sem atendente conectada. Fechamento das 18h nunca tinha rodado; a primeira é hoje. 65 testes.
  - **Sucesso investiga sozinho (`5cfcb78`, Vitor: "já tem que fazer isso sem perguntar"):** depois do termômetro, quem piora (vermelho em qualquer grupo; cliente com uso caindo ou parado) passa pelo Investigador no modo Sucesso (`aprofundar.diagnosticar`, Opus no SAASOPTICO, só leitura, com o id da conta). A causa e o conserto vão para a área (passagem); a dona só recebe mensagem com certeza alta e sem promessa. São no máx. 4 por dia, cliente e vermelho primeiro, e a mesma ótica só de novo depois de 3 dias. O resumo ganha "Investigado hoje". 68 testes. Rodado à mão às 16h para os 4 clientes; o San Francisco fica para 17/12 9h.
  - **Resultado do Sucesso (16/12, 16h):** K&V: Eusébio desconectada desde 13/11 (código 401, 33 dias sem alerta); a dona foi avisada com o passo do QR (P7, P8). Montezuma: o anúncio "armação Vênus" parou por volta de 08/12 e a Sofia está ok; perguntado ao Léo (P9). Refletto: OUTRO robô no mesmo número responde antes da Nay desde 09/12 (provável IA da Meta/WhatsApp Business); com o Vitor (P10, P11). Style: não investigada. **O limite do plano Pro (login thelingrow) acabou às 16h e volta às 19h; até lá o Suporte e o Investigador ficam sem Claude** (as mensagens viram item sem rascunho para o Vitor). Decidir a conta do CS (Pro × plano maior).
  - **16h35, Claude de volta (novo /login, ainda plano Pro):** Kamyly e Montezuma, que ficaram sem resposta no apagão, foram refeitas. **BUG CRÍTICO do core achado pelo Investigador:** a IA da Kamyly Parnaíba (agente 18 "Clara", conexão 52) mandou ao cliente o JSON da ferramenta `marcar_oportunidade` (`{"tipo":"intencao_compra",...}`) em 3 conversas (SAAS_Mensagens 83005, 85827…). O validador de saída do core não barra esse formato. Pode afetar todas as óticas. Passagem P12 com o Vitor; o conserto é no código do `viziom-core` e depois publicar o core. K&V Itaitinga: a atendente (Sofya) está desligada e há 138 mensagens ignoradas (card #59).
  - **17h, conserto do core + Sustentação (pedido do Vitor: "pode fazer e já criar o funcionário de produto"):** (1) `viziom-core/src/agente/validarSaida.ts` tira o argumento de ferramenta escrito no texto (caso Kamyly) e barra quando sobra só ele. São 448 testes e os tipos ok (SAASOPTICO `b03d986`). **PUBLICADO 16/12 17h27 a pedido do Vitor** (imagem `viziom-core:producao-202612161726-0b18f6c`; volta = imagem `...202612160231-788405f` + `stack.producao.yml.antes-0b18f6c`). Nos 14 min seguintes: 12 mensagens recebidas, todas em conversa em que a loja falou, a IA estava pausada ou não havia atendente, então 0 respostas esperadas, 0 falhas, 0 código vazando. A 1ª resposta real ainda está por conferir. (2) Funcionário novo **Sustentação** (`tools/cs/sustentacao.py`, `0b18f6c`): pega a passagem "produto" (defeito do sistema), trabalha num git worktree no ramo `sustentacao/p<N>` com Claude Opus (edita, roda vitest e tsc), o código confere de novo e grava o ramo, e a passagem vai para o Vitor com como publicar. Conserto de dado vira `docs/sustentacao/P<N>.sql`, nunca executado. Nunca publica nem grava banco. Tarefa "VIZIOM CS - sustentacao" CRIADA e ligada às 17h20 (de 30 em 30 min, das 8h30 às 19h30). **Ensaio P6 (painel zerado) ok: ramo `sustentacao/p6` (aea6912)**: causa = `tools/virada/ativar_conta_core.py` cria o funil sem tipoEtapa (12 funis, quadros 15–26); migration `020_funil_nasce_marcado.sql` + teste + `docs/sustentacao/P6.sql` (não executado). 7 min ≈ US$ 3,25. O Vitor roda a 020 (staging → produção) e o P6.sql bloco a bloco, e decide follow_up/Comparecimentos/quadro 6. Antes: ("VIZIOM CS - sustentacao", de 30 em 30 min das 8h30, um defeito por vez). O Suporte agora manda defeito de sistema para produto, e não para ajuste. Nome: "Sustentação" (conserta) ≠ "Produto" (prioriza). Falta: a ficha da Sustentação na Sede (seed `gera-funcionarios-viziom.cjs` + migration).
  - **Pendente do Vitor:** apagar a conexão duplicada da Studio (id 61, "Studio Óptico Eucênia", de 16/12); a passagem P4 e o card #48 estão com ele.
  - **Limite que fica (corrigido: `ia_fichas` está VAZIA, nenhuma loja usa a ficha nova, então o Ajustes funciona para todas):** o Ajustes só mexe na ficha antiga (`SAAS_AgentesIA`). Para loja com ficha nova publicada (`ia_fichas`, campos versionados), ele prepara, mas o pedido vai para o Vitor. Próximo passo: Ajustes criar rascunho e publicar no `ia_fichas`.
- Próximas áreas, nesta ordem: CS (`tools/cs/ligar.ps1`, nível 0) → Comercial (fila do Ruben + aula com a Cindy) → Marketing (carrossel) → Produto.
- Thalita (15/12): a dúvida dela era sobre follow-up antes da call. Explicação mandada em 9 mensagens curtas. Opcional, não feito: marca "sem resposta há X dias" no cartão de Conversando.
- CS da Cindy (15/12): só 2 alunas entraram sozinhas, e incompletas. As 7 vendas de 05/11 e as compras do checkout da Black não chegam ao CS. Há 26 tarefas antigas atrasadas. A Sabrina não entra desde 27/07. Propostas A/B/C esperando o Vitor.

## Grupos viram "Novo Mercado Óptico #N" + chamada da live (15/12/2026, Orion)
- Pedido do Vitor: os 73 grupos antigos "Os Novos Donos" (que estavam "⚠️ ÚLTIMA OPORTUNIDADE · MÁQUINA ÓPTICA") renomeados sem aviso para "Novo Mercado Óptico #1…#72", do maior grupo para o menor (`tools/maquina/renomear_black.py "Novo Mercado Óptico #{n}"`). #71 e #73 não existem: são grupos de 2 pessoas ligados ao #2 e ao #14 (mesmo nome, trocar um troca o outro). OFICIAL e o grupo "O NOVO MERCADO ÓPTICO" ficaram como estavam.
- Imagem + texto da live de hoje (20h), vindos do grupo ARVEX, com negritos aprovados pelo Vitor, enviados com marcação de todos em 70 grupos (`tools/maquina/grupos_novo_mercado.py`; log em `grupos-black.log`).

## Venda → financeiro → CS e a Sabrina na Sede (15/12/2026, Orion → Dex/Dara)
- Commit 157e150. IA acha venda na conversa e sugere (não grava sozinha ainda); venda registrada vai para o CS por gatilho; Carteira do CS na sala Mentoria; Sabrina entra só lá. Detalhes na SA-9a.
- **15/12 (`4600b20`):** "Responder com a Cindy de Bolso" na ficha do CS: a Sabrina cola a dúvida da aluna e recebe mensagem curta no método da Cindy (nada sai sozinho). Função `cindy-de-bolso` publicada com o modo CS; recusas conferidas. Os 2 testes de 390 px passaram.
- **15/12, depois do OK do Vitor:** migrations 20270214 e 20270215 GRAVADAS (Sabrina só na Mentoria; CS com 42 alunos), `respondi-webhook` publicada, Sede no ar (main `79c1acc`). Mensagens enviadas no privado pelo WhatsApp do Vitor: Sabrina (sistema novo + Cindy de Bolso) e Thalita (senha provisória nova, login testado). Números achados pelo histórico dos grupos TEAM COMERCIAL e Vendas - Cindy Batista.
- **Falta:** ver a 1ª resposta real do modo CS quando a Sabrina usar (`cdb_conversas`, `funcao = cs`); conferir no Respondi o formulário "Aplicação Máquina Óptica" e importar as respostas desde 26/11; rotina do `tools/maquina/vendas_conversa.py`.

## Comercial da Cindy: porta de entrada (14/12/2026, noite, Orion → Dex/Dara)
- Achado: aplicações do formulário novo da Black não entram no CRM desde 18/11 (função lia códigos do formulário antigo). Corrigido no código e ensaiado; **falta gravar** `20270214000100_comercial_entrada.sql` e publicar `respondi-webhook` (OK do Vitor), conferir o webhook no Respondi e importar as respostas perdidas.
- A Thalita já usa a Sede (2 vendas de R$ 2.597 em 14/12; WhatsApp do comercial conectado em 14/12 à tarde).
- Abertos com o Vitor: lembrete de call (pronto, desligado e sem rotina agendada), aviso de escalada da IA sem número, retorno automático (cadência), passagem de venda para o CS (CS parado desde 08/06), parcelas a confirmar.

## Cofre do Obsidian separado por negócio (14/12/2026, noite, Claude Code, Orion)

- Pedido do Vitor: cada negócio separado. 8 negócios no vault `Documents/SecondBrain`, cada um com Painel, Inteligência, Voz e Comandos. Começar pela nota de Comandos do negócio.
- **Negócios OS** (plugin no próprio vault, `.obsidian/plugins/negocios-os`): escolhe o negócio, pede e clica em Gerar. Roda `claude -p --restricted` com a pasta do negócio como raiz, só leitura; quem grava é o plugin. Cada botão é uma nota de `Skills/`.
- **Rotina de segunda, 8h:** `tools/cofre/semana.py --gravar` (tarefa `ARVEX Cofre - segunda 8h`; liga/desliga em `tools/cofre/agendar.ps1`). Atualiza o estado dos painéis e o índice, e manda o resumo no WhatsApp do Vitor. Testes: `python -m unittest discover -s tools/cofre -p "teste_*.py"`. Registro em `%LOCALAPPDATA%\ARVEX\cofre-semana.log`.
- Fora de propósito: trocar o motor por Codex ou Gemini, porque a trava de pasta por negócio só foi provada com o Claude.
- Vitor decide: metas novas (o placar de 90 dias venceu em 06/12), os 12 conflitos da marca e a oferta da ARVEX.

## Calls na Sede + plugin ARVEX Call 1.0.0 (14/12/2026, noite, Claude Code, Orion → Dex/Dara/Gage)

- Pedido do Vitor: melhorar o coach de call inteiro e criar o plugin para mandar à SDR. Story `SA-9a`, seção "Calls e plugin".
- **No ar:** aba Calls na Sede (main `52c0390`), plugin em `/sede/plugin/arvex-call.zip`, passo a passo em Calls → Instalar no Chrome. Gatilho `20270212000100_call_move_card` gravado (volta em `supabase/rollback/`).
- Captura nova: canal de dados do Meet (`captions_v2`), tela só como plano B. Sem chave dentro do plugin: login da Sede. Testes e como publicar versão: `docs/plugin-meet-transcriber/README.md`.
- **Coach com conversa e memória (14/12, noite):** chat em cada call NO AR (main `44d0213`). Memória por pessoa: tabela `coach_memoria` gravada (`20270213000100`), código em `supabase/functions/_shared/coach-memoria.ts`, usado por `coach-chat` e `analyze-meeting`, **funções publicadas em 14/12** (`npx supabase functions deploy <nome> --no-verify-jwt --use-api --remote=sgeoikzyahhdrncesbpn --yes`). Provado na produção: a análise usa a ficha; reanalisar a mesma call não mexe nela. Falta ver a ficha aprender com uma conversa real no chat e apagar a call "TESTE · Marina (fictícia)" quando o Vitor liberar. O texto de instalação do plugin foi enviado à SDR no grupo da equipe. Corrigido: teste local do banco quebrava no `call_move_card` (faltava a tabela de calls na base de teste).
- **Plugin 1.0.1 no ar (14/12, noite):** nasceu da 1ª call real do Vitor. O canal de dados do Meet provavelmente NÃO trouxe nada (a captura veio da tela): o cabeçalho da transcrição agora diz "lida da tela" quando for o plano B. Conferir isso na próxima call real antes de mexer.
- **Falta:** (1) o Vitor testar 5 min numa call real no Meet (a captura só foi provada num Meet simulado); (2) com isso certo, mandar o texto à SDR (só com o OK do Vitor no texto); (3) construir o follow-up com a cadência proposta (abaixo), em teste só no número do Vitor.

## SDR IA ligada em teste e acesso da SDR liberado (14/12/2026, fim da tarde, Claude Code, Orion → Dara/Dex/Gage)

- Pedido do Vitor: ligar a SDR IA e mandar o acesso para a SDR no grupo.
- **Gravado na produção:** `20270208000100` (acesso da SDR à conta Cindy + Pipeline ao vivo) e `20270209000100_atendente_so_novos` (regra única `atend_ia_estado`: a IA só responde lead novo ou devolvido; lead casado por DDD + 8 dígitos; `comercial_ia()` é o que a Sede mostra). 23 testes de banco, ida e volta verdes.
- **IA:** repo privado `arvex-atendente` (`c825560`), imagem `arvex-atendente:2` no VPS (a `:1` ficou para volta). Webhook da instância `arvex-agente-sdr` trocado da ponte n8n para o atendente; o anterior está em `/root/arvex-atendente-v2/webhook-anterior.json` (VPS). `ia_ativa` e `agente_sdr.ativo` ligados, **com trava: só o número do Vitor recebe resposta**. Conversa simulada aprovada (preço, call, pedir pessoa, reclamação).
- **Sede publicada** (main `be1b6c2`): "precisa de você", "confirmar call", aviso de IA em teste, "Passar para a IA".
- **Falta:** (1) ~~mandar o acesso no grupo TEAM COMERCIAL~~ enviado em 14/12 com o OK do Vitor; (2) a SDR ler o QR em Conversas → Conectar (número fora desde 09/12); (3) Vitor conversar com a IA como lead; (4) aprovado, abrir para leads novos: `update atend_conexoes set trava_telefones = '{}'` e `docker service update --force arvex-atendente_api`.
- **Desligar na hora:** `update atend_conexoes set ia_ativa = false where instancia = 'arvex-agente-sdr'`.
- Não testado com o número de verdade: envio, recebimento, áudio.
- **Cards arquivados (pedido do Vitor, 14/12):** os 854 leads saíram do quadro da Sede (`leads.arquivado_em`, migration `20270210000100`, main `e9fb49f`). Nada apagado; CRM antigo e Relatório mostram tudo. Card volta sozinho com mensagem nova, ou no botão "Voltar para o quadro". Desfazer tudo: `update leads set arquivado_em = null, arquivado_por = null where arquivado_por = 'lote 14/12/2026 (pedido do Vitor)'`. Ficaram 21 conversas de números sem card.
- Retorno marcado de lead arquivado volta ao quadro na data (`20270211000100`, gravada).
- **Follow-up (decidir cadência com o Vitor antes de construir):** medido no histórico, com 666 toques feitos à mão. Quem já conversou e recebe o 1º toque em 4–24 h responde 54%, depois disso 31–39%; 2º e 3º toques ~22%; do 4º em diante ~10%. Quem nunca respondeu: 23% / 8% / 13% / 6%. 10–12 h responde 43%, demais faixas 17–30%. 87 de 171 conversas sem venda em que a última fala foi nossa ficaram sem nenhum toque. Venda: mediana 3,5 dias, 41 de 44 em até 14.
- **Coach de call:** feito, ver a seção de cima.

## Comercial da Cindy na Sede, publicado (14/12/2026, tarde, Claude Code, Orion → Dex/Dara/Gage)

- Pedido do Vitor: focar na Cindy dentro da Sede (CRM, chat, comercial); a Thalita já quer usar. Story `docs/stories/sistema-arvex/SA-9a.story.md`.
- **No ar:** https://arvex-crm.vercel.app/sede/ (branch `main`, c791d2b; origem `master` 2596372). Primeira vez da Sede em produção. O CRM na raiz não mudou. Para publicar de novo: `npm run build` em `apps/sede`, copiar `dist` para `sede/` na worktree da `main`, commit e push.
- Feito: aba Pipeline (arrastar, perguntas por etapa, venda com parcelas, avisos de parado), Conversas (com e sem lead, não lidas, resolver, passar, nova, mídia, QR), ficha editável com notas, e a equipe entra só no Comercial.
- Corrigido, só aparecia com dado real: hora da mensagem em número, corte de 1.000 linhas, "IA cuidando" com o agente desligado, mensagens que só chegavam com o CRM aberto.
- **Falta:** (1) ~~gravar a migration de acesso~~ feito; (2) a SDR ler o QR: o número está desconectado desde 09/12; (3) testar envio, recebimento e mídia com o número ligado.
- Próximas da fila: mandar arquivo/áudio pela Sede, Reuniões, Cobranças, CS da Cindy, trava por sala no banco.
- A demonstração tinha dois nomes de leads reais, trocados por inventados. Os antigos continuam no histórico do Git, que é público.

## CS da Viziom pronto para ligar + v3 ajustada (14/12/2026, madrugada, Claude Code, Orion)

- Pedido do Vitor: deixar redondos os funcionários da Viziom, principalmente o CS; Cindy fica para depois.
- **CS construído** em `SAASOPTICO/tools/cs/` (Suporte, Sucesso, Ajustes, Monitor; fila única de OK; nível 0; tudo DESLIGADO). 27 testes e 16 de 16 na prova com o Claude. Sucesso e Monitor ainda não rodaram com dado real.
- **v3 (`20270207000100`)**: entrou a lista de especialistas que cada funcionário consulta; só SDR e VISÃO ficam no servidor, o resto roda na máquina pelo plano do Vitor. Testes locais verdes. **NÃO gravada**: o `SAASOPTICO/tools/cs/ligar.ps1` ensaia e grava.
- `supabase/aplicar/token.mjs` aceita `--conta viziom` (antes só ARVEX).
- **Memória da empresa (`20270203000100`)**: as funções estavam abertas para anon; agora só service_role. 16 testes verdes. NÃO gravada; faltam a rota na Edge Function e o exportador do Obsidian.
- **Incidente na Viziom:** IA das óticas do core só responde "Já te respondo"; causa provável = chave da OpenAI vencida. Passo a passo em `SAASOPTICO/docs/missoes/2026-12-14-ia-parada-e-cs-no-ar.md`.
- **Correção (14/12, manhã):** a causa mais provável é o `gpt-5-mini`, que a OpenAI desligou em 11/12, e não a chave. Script `SAASOPTICO/tools/virada/trocar_modelo_ia.py --trocar` passa as atendentes para `gpt-5.4-mini` (testado com a ficha da Style). A chave nova já está em `OPENAI_PROD_KEY`; ela passou pelo chat, então trocar por outra depois. `gpt-4.1-mini` sai em 14/01/2027.
- **RESOLVIDO 14/12, 10h34:** 22 atendentes no `gpt-5.4-mini` e a IA respondeu cliente real. Falta soltar 19 conversas mudas, confirmar a chave no servidor e ver a Sofya da K&V Itaitinga (desligada desde a manhã de 14/12).
- Próximo: confirmar `trocar_chave_openai.py --trocar` → `liberar_falha_ia.py --liberar` → `ligar.ps1`. Depois: publicar o core com o alarme; Carrossel; acesso por sala e CS da Cindy.
- Comercial, Marketing e Produto da Viziom continuam como fichas: nenhum deles tem programa rodando.

## Funcionários da Viziom na sede (10/12/2026, Claude Code, Orion)

- Pedido do Vitor: mapear funcionários por empresa no molde do Alan (ex.: CS da Cindy acessado só pela Sabrina; CS só das óticas na Viziom) e criar primeiro os da Viziom: suporte/CS, comercial, marketing e produto.
- Feito: `supabase/seed/gera-funcionarios-viziom.cjs` → `supabase/migrations/20270204000100_funcionarios_viziom.sql` (+ rollback) e 8 fichas em `docs/organizacao/viziom/`: VISÃO (centro), CS das óticas, Monitor de conexões, Scout, SDR da Viziom, Social media, Produto, Codex; 9 ligações; rotinas todas desligadas. `docs/organizacao/MAPA.md` §8.
- Ensaio na produção VERDE junto com `20270201000100_contas_cindy_viziom.sql` (8 funcionários, 0 rotinas ligadas, ARVEX e leads intactos, volta ok). **GRAVADO na produção pelo Vitor (10/12):** conta Viziom (5 salas) + Cindy (4 salas) e os 8 funcionários; conferido por fora: VISÃO no centro, 9 ligações, 0 rotinas ligadas.
- **v2 (10/12, "melhorar cada um para trabalhar todo dia", modelando as regras do Alan lidas em equipe.lendario.ai):** 12 funcionários (novos: Sucesso das óticas, Ajustes da Vizi, Carrossel, Gestor de tráfego da Viziom; cs-oticas virou "Suporte das óticas"), 22 rotinas desligadas, 24 ligações. Suporte e SDR têm barreira verde/amarelo/vermelho + níveis (2 semanas em rascunho, sobe com 90% aprovado sem edição em 30 conversas). Carrossel diário só no padrão do Codex (posts_v2.py, G1–G10). Migration `20270205000100_funcionarios_viziom_v2.sql` (upsert; volta regrava a v1): ensaio na produção VERDE e idempotente. **GRAVADA na produção em 10/12 pelo Vitor** (conferido: 12 funcionários, 22 rotinas, 0 ligadas, 24 ligações, centro VISÃO, ARVEX com 69). Sala `suporte` da Viziom renomeada para **CS** (migration 20270206, gravada e conferida): reúne Suporte, Sucesso, Ajustes e Monitor. Próximo: avaliar funcionário por funcionário com o Vitor e ligar um de cada vez (proposta: Carrossel → Ajustes → Produto na semana 1). **Comercial v3 (10/12, decisão do Vitor):** base orgânica com o Ruben; Scout vira "Base de leads" (organiza alunos/ex-alunos/testes/inscritos, lotes A–D, roda no Claude); SDR manda mensagem, acompanha D0–D7, qualifica, marca demonstração na agenda do Ruben e manda para ligação quem não responde (Ruben hoje, IA na fase 2). Migration `20270207000100_funcionarios_viziom_v3.sql` (upsert; volta apaga os novos e regrava a v2). **Marketing na mesma v3 (11/12, correção do Vitor: "só da Viziom… o criador de carrossel e depois o funcionário de análise, um monte, o time de marketing"):** time da marca Viziom no modelo do Alan, sem nada da Cindy (Aulas e eventos saiu): Chefe de marketing distribui para Redator, Designer, Carrossel, Vídeos e Reels, Social media, Páginas e site e Tráfego; Analista de métricas (as métricas saíram do Social media) e Referências e pautas alimentam; Casos reais dá a prova. Sala Marketing: Gabriel fala com o Chefe e aprova; Vitor decide marca, oferta e verba. Ensaio 11/12 verde: 20 funcionários (11 no marketing), 37 rotinas, 0 ligadas, 59 ligações, idempotente, volta == antes, ARVEX 69, leads 854. **Falta gravar** (`node supabase/aplicar/uma.mjs 20270207000100_funcionarios_viziom_v3.sql --gravar`). Proposta comercial (mensagens, áudio da Cindy, ligação do Ruben com 7 dias só na ligação) em PDF no SAASOPTICO (fb545c5), enviada ao grupo Operação CS em 10/12; aguarda o OK do Vitor. MAPA §8 reescrito. **Decisão 10/12 (depois):** erro da IA da ótica com cliente final não chama o Vitor (Suporte avisa a ótica e registra); Ajustes da Vizi aplica sozinho o que não é arriscado e vale só para aquela ótica, e registra no banco de melhorias gerais (a criar); Produto faz o crivo de sexta do que replicar para todas.
- Próximo: acesso por sala (membro → salas; Sabrina só no CS da Cindy) com @data-engineer; sala CS da Cindy + funcionário "CS da Mentoria" (fonte: `docs/crm/MODULO-CS.md`); Financeiro da Viziom (A1/A3). Em aberto desde 09/12: migration da memória da empresa (`20270203000100`, sem commit, falta o exportador do Obsidian).

## Referências externas no centro do painel (07/12/2026, tarde · Orion → Bia/roteirista → Uma/Dex)

- Decisão do Vitor: o centro do sistema são as **referências externas para replicar** (copiar o gancho, melhorar o resto); brasileiras só para modelar. O painel vira software interno da ARVEX para servir fundadores (multi-cliente depois).
- Grupos em `docs/conteudo/maquina/05-Concorrentes/concorrentes.json` (campo `grupo`): replicar = jettfranzen, bitterbuilds, kolbykirschner, moneymindnews, alliekmiller · testar (2 semanas) = herman.1ind, diewithoutregretss, alexbsidhu, nick_saraev · modelar = 6 BR · fora = 12 (`tools/maquina/coletar.py` pula esses).
- Estudos curtos em `docs/conteudo/banco-roteiros/players/externos/`; nosso gancho para os 17 virais (15 adaptados, 2 não) em `docs/conteudo/maquina/07-Radar/ganchos_adaptados.json`. Só dados já coletados: 16 de 17 virais sem transcrição.
- Painel: 4 telas — Viralizou · Gravar hoje · Placar · Biblioteca (Referências, Marca, Roteiros, Ideias idiotas, Moldes, Notícias, Minhas). Commit cbf8e88, publicado e conferido com senha.
- Próximo: Vitor aprovar religar a manhã; mandar mais gringos; transcrever os virais quando a coleta voltar.

## Sistema de conteúdo v2 + Painel (07/12/2026, Claude Code, Orion → Branding → Uma/Dex → Quinn → Gage)

- **Plano v2** em `docs/conteudo/maquina/SISTEMA-DE-ROTEIROS.md`: Lente 1/dia + Notícia comentada 2/dia + série "Ideias idiotas que talvez funcionem" 2/semana. Métrica-mãe = compartilhamentos por mil views (placar). Créditos limitados: nada de coleta em massa.
- **Painel no ar com senha:** https://radar-vs.vercel.app (conta Vercel da ARVEX). 9 abas: Marca · Hoje · Virais · Notícias · Roteiros · Ideias idiotas · Moldes · Placar · Minhas. Senha em `~/.arvex-secrets/painel_senha.txt` (fora do repo) e na env `PAINEL_SENHA` da Vercel. Build: `python tools/radar/painel.py --publicar`; placar: `python tools/radar/placar.py`.
- **Marca (fonte única):** `docs/conteudo/marca/MARCA.md` + `CONFLITOS.md` (12 decisões pendentes do Vitor). Série em `docs/conteudo/series/ideias-idiotas/`. Story `docs/stories/painel-sistema-conteudo.story.md` (Done), commit c9094f9.
- **Próximo:** (1) Vitor decide os 12 conflitos; (2) etiquetar quadro/molde no `08-Placar/etiquetas.json`; (3) app da Meta "ARVEX Radar" (15 min) → coleta dos players com download ≤5/perfil/dia + ficha "por que funcionou"; (4) religar só `noticias.py` + curadoria 2 Notícias + 1 Lente no WhatsApp (aba Hoje); (5) roteiro do ep. 01 Immersion Pod com Téo + Halbert. Radar diário e roteiro da manhã seguem DESLIGADOS.

## Semana 07–13/12/2026 — ARVEX por área (Claude Code, Orion · `/semana abrir`)

- Sessão focada na ARVEX implementação. Executor: Vitor + IA, sem time humano. Frentes da semana: ARVEX e marca pessoal (como canal); Viziom, Lingrow e Cindy fora.
- Backlog: a seção ARVEX virou 6 trilhas por área (oferta, comercial, marketing, social media, entrega/clientes, organização). Novos: OF-13 a OF-23 e MP-14.
- Semana em `docs/semanas/AGENDA-semana-2026-12-07.md` (+ `arvex-` e `marca-pessoal-semana-2026-12-07.md`). Entregas: OF-01/OF-09 decididas, demonstração + kit comercial, 2 carrosséis publicados, 3 conversas de venda marcadas.
- Próximo: segunda → Offer Strategist monta a folha de decisões da OF-01. Pendente do Vitor: congelar ou não OF-10/11/12 (vídeo de posicionamento, em `[>]` desde 14/10).
- ⚠️ A fonte viva de tarefas é o módulo Projetos do arvex-crm (banco), não o BACKLOG.md: passar OF-13..OF-23 e MP-14 para o banco.
- Sócios: Vitor e Gabriel, 50% cada, diretores sem CEO. Rascunho de cargos em `docs/organizacao/socios-cargos-rascunho.md` (levar à call com o Gabriel).
- **Sistema ARVEX (sede + contas por cliente)** — Spec Pipeline COMPLETO em `docs/stories/sistema-arvex/spec/`: requisitos → complexidade (COMPLEX 22/25) → conceitos (base C com órbita + sala do A; B fora) → pesquisa → spec v4 APROVADA (4ª crítica, 4.0) → plano `implementation.yaml` + `plano.md` (commit 38665db): spike + fatias 0–5, stories SA-0 a SA-15. Decisões do Vitor 07/12: cliente loga; Cindy vira conta própria (equipe dela só lá; leads sem expert → Cindy; Dr. Alex/Outro → ARVEX histórico); Lingrow/Viziom em 'outros projetos' com o Gabriel membro; marca pessoal na sala Marketing. Próximo: Vitor aprova o plano → @pm cria o épico → @sm desenha a SA-0 (spike). Pendentes dele: disco antes do spike, onde roda o CI (OQ-9), referências visuais, papéis da equipe Cindy (OQ-6/7).
- Segurança CRM: 4 funções security definer expostas ao anon FECHADAS em produção em 07/12 (commit 10a918a). Observar a Carol: se parar de registrar eventos, rodar o rollback e trocar a credencial do n8n.
- Semana 07/12 gravada no Projetos do CRM (frente OF = ARVEX, 6 áreas como trilhas).
- **Visual da sede em revisão com o Vitor:** v1 (recepção + órbita) reprovada como "slide"; v2 (sistema com menu lateral) "feia, datada"; pesquisa de referências top em `docs/stories/sistema-arvex/referencias/REFERENCIAS-TOP.md`; **v3** (Sistema / Órbita / Mapa em cascata, inspirado no mapa "company brain" do Alan só como ideia) em `docs/stories/sistema-arvex/prototipo-v3/` (commit ef2438e), publicada como página privada na conta atual: https://claude.ai/artifact/2q1VpRW2DiiS1AJ8R4yFeZ. Decisão 07/12 (ref. visual agencymachine, só o acabamento): as 3 vistas ficam, cada uma com seu papel — **Órbita = entrada** (o que acontece agora), **Mesa = onde trabalha** (ex-Sistema), **Estrutura = consulta** (ex-Mapa); sai a tecla V; navegação por zoom empresa → sala → funcionário. **v4** em `docs/stories/sistema-arvex/prototipo-v4/` (commit 17107e4): Órbita em canvas (esferas de partículas, órbitas inclinadas, luas por sala, pulso do trabalho, travas em latão) e zoom por sala (#sala-x: dono, funcionários, portais de trava/espera). Publicada no MESMO link acima (versão 2). **CONSTRUÇÃO COMEÇOU (07/12, "vamos começar"):** plano aprovado com `spec/emenda-01-visual-v4.md` (recepção sai; Órbita de entrada, zoom por sala, Mesa, Estrutura); épico `docs/epics/EPIC-SA-sistema-arvex.md`; story `docs/stories/sistema-arvex/SA-0.story.md` (spike) InProgress: disco ok (11,7 GB livres), esqueleto `apps/sede/` (Vite 8 + React 19 + PWA, 122 KB gzip, orçamento 200 KB), `vercel.json` só no master (prévia com CRM na raiz + /sede; main/produção intocado), SW restrito a /sede/ verificado em headless. Resultados em `plan/spike-resultado.md`. ⚠️ O repo tem 2 projetos Vercel (arvex-crm e cindy-de-bolso), ambos com produção no main. Faltam com o Vitor: login real na prévia (AC-2), instalar no iPhone (AC-4), projeto de ensaio Supabase para o Realtime/RLS (OQ-13, AC-5), CI no GitHub Actions (OQ-9). Depois: SA-1 (@data-engineer, contas e membros). **Emenda-02 (08/12):** `spec/emenda-02-reaproveitamento.md` — reaproveitar só o que funciona: código da v4 (SA-3/4), MODELO de contas/usuários/auth da Viziom (viziom-core, sem copiar em bloco nem misturar bancos) em SA-1/13/14, modelo do CS em SA-12; login de cliente = tela nova no padrão v4; a Cindy entra como CLIENTE na sala Clientes; ordem nova SA-0→7 → SA-12 → SA-15 → SA-8→11 (migração Cindy) → SA-13 → SA-14. SA-15 só mostra os funcionários instalados no cartão do cliente (não usa o motor da Viziom). **Emenda-03 (08/12):** salas viram cadastro por conta (tabelas salas + salas_trilhas na SA-1, Órbita para 1–9 salas, arquivar em vez de apagar); funcionário novo = ficha + chave + registrar-evento no lugar onde ele roda. Adendo: funcionários de mensagem (Rui editor, Disparo nos grupos, Suporte/Ester) registram evento pela camada da Evolution, sem o texto das conversas. **Emenda-04 (08/12, "pode implementar da forma que ele recomenda"):** organização no modelo do Alan — funcionário = rotina+memória+canal; bots (Gerente no CENTRO da Órbita, Maestro, Radar, Revisor-auditor, Rui, Disparo [serve a Cindy], Ester-desenho) são luas fixas; agentes AIOX = banco de especialistas na Estrutura (aparecem só enquanto trabalham); rotinas nascem desligadas; 3 ligações (coordenação, passagem, parecer independente). Cadastro inicial `docs/organizacao/MAPA.md`, moldes `docs/organizacao/_moldes/`, `spec/emenda-04-modelo-alan.md`. Protótipo v4.1 publicado no mesmo link (versão 3). Próximo time no molde: Comercial da implementação (depois da OF-01). Pendências do Vitor: Gabriel coordenador de Comercial/Financeiro; sala Tecnologia?; Ester em Entrega ou Suporte. **08/12:** Gabriel coordena Comercial e Financeiro (decidido). **SA-1 InProgress:** story `docs/stories/sistema-arvex/SA-1.story.md` (GO 10/10); 6 migrations em `supabase/migrations/` + voltas em `supabase/rollback/`; 36 testes pgTAP em `supabase/tests/fatia0/` verdes num Postgres local (PGlite: `node supabase/tests/_local/rodar.mjs`). Nada aplicado em produção (só leitura do esquema). Falta: rodar no ensaio (OQ-13) e a SA-2 (aplicar com backup + OK do Vitor, membros via e-mail em variável de ambiente, nunca no repo público). **Gestor de tráfego (08/12, pedido do Vitor):** bot novo em Marketing, status desenho, ficha `docs/organizacao/gestor-trafego/ficha.md` (base media-buyer/Buck); nunca gasta, liga/pausa campanha ou publica anúncio sozinho. Ensaio Supabase: Vitor autorizou criar, mas o Chrome não está logado no Supabase → ensaio CRIADO em 08/12 (`arvex-crm-ensaio`, ref sfmernwozkrkbdhkekyi, us-west-2, Free); a variável SUPABASE_ENSAIO_DB_URL guarda só a SENHA (o script `supabase/tests/_local/rodar-ensaio.mjs` monta o endereço e recusa a produção). **SA-1 InReview:** 38 testes pgTAP verdes no ensaio; QA CONCERNS (achado alto corrigido: código de tarefa excluída fica livre); liberada para a SA-2 (aplicar em produção com backup + OK do Vitor; membros via e-mail em variável de ambiente). Pendente SA-0: login real (AC-2), iPhone (AC-4), Realtime 1.7 (usuários de teste no ensaio). **SA-2 InProgress (08/12):** casca do app /sede (seletor de contas, tela simples da conta, ?demo=1, 123 KB gzip) + CI `.github/workflows/sistema-arvex.yml`; ensaio da fatia 0 DENTRO da produção verde (95 tarefas, Gabriel vê as 6 frentes; 2 logins "Gabriel" entram como diretores, coordenador = o de login mais recente); **FATIA 0 GRAVADA NA PRODUÇÃO em 08/12 10h46** (a pedido do Vitor; backup em %LOCALAPPDATA%\ARVEX\backups): 3 contas, 6 vínculos de diretor, 95/95 tarefas com conta, 35 com sala (as da ARVEX), 6 salas. Falta a regressão do board antigo com Vitor e Gabriel (excluir e recarregar, criar na mesma frente, trocar trilha) e confirmar qual login é o Gabriel de verdade. **SA-3 InProgress:** 3.1 feita — migrations 20261210000100 (funcionarios_ia, rotinas, ligacoes; RLS; rotina nova nasce desligada) e 0200 (57 funcionários: 8 bots + 49 especialistas, gerado por supabase/seed/gera-funcionarios-arvex.cjs); 51 testes verdes local+ensaio. CI GitHub Actions verde. **SA-3 3.2–3.9 feitas (08/12, InReview):** Órbita da v4.1 portada para apps/sede (`src/orbita/motor.ts` + `modelo.ts`), regras puras com 14 testes (`src/regras/sede.ts`, `npm test`, no CI), recepção com frase de estado do modelo fixo, lista acessível, ficha no molde do Alan, rota `#/conta/<conta>/sala/<sala>`, 134,5 KB gzip; capturas `docs/stories/sistema-arvex/telas/sa3-*.png`. Na produção a Órbita já lê salas/passagens reais ("Oferta segura Comercial e Marketing."); funcionários só depois de aplicar a fatia 1 (migrations 20261210*, precisa OK do Vitor). QA da SA-3: CONCERNS (`qa/SA-3-gate.yaml`, 20 testes). Fatia 1: ensaio dentro da produção VERDE (57 funcionários, RLS ok); gravar bloqueado pelo modo automático → Vitor roda `! powershell -ExecutionPolicy Bypass -File supabase/aplicar/gravar-fatia1.ps1`. **SA-4 InReview (08/12):** menu lateral (celular: barra embaixo), Mesa em 4 colunas com filtro por sala, ficha em `#/conta/<c>/ficha/<slug>`, Conteúdo ↗ radar-vs, lista "sem sala"; 20 testes unitários + 16 de tela (Playwright, Chrome do runner, no CI). Falta: 3.14 publicar no main (OK do Vitor). **SA-5 InReview (08/12):** migration 20261214000100 (eventos_trabalho + funcionarios_ia_tokens, hash SHA-256, registrar_evento só para service_role, 30/min, Realtime), Edge Function `supabase/functions/registrar-evento` (tratar.ts + 9 testes no Node), cliente `tools/sede/registrar.py`, `supabase/aplicar/token.mjs` (listar/gerar/revogar), guia `plan/guia-tokens.md`; 87 pgTAP verdes local e ensaio. `gravar-fatia1.ps1` agora grava fatia 1 + 1b juntas (ensaio na produção verde). Falta: Vitor gravar; @devops publicar a função (`supabase functions deploy registrar-evento --no-verify-jwt`; CLI do Supabase não está instalada). **SA-6 InReview (08/12):** gerente/maestro/montar(Rui)/radar registram eventos por `tools/sede/registrar.py` (registrar_em_fundo; sem token = só log local, nada muda até gerar tokens); hook de commit `.githooks/post-commit` (trailer `Funcionario:`; DESLIGADO até `git config core.hooksPath .githooks`); sede ao vivo (Realtime + 60 s), status por evento, aba Estrutura, feed, sessão na Mesa; 93 pgTAP no ensaio, 20 testes de tela. Ordem para ligar tudo: (1) Vitor `gravar-fatia1.ps1`; (2) @devops publicar `registrar-evento --no-verify-jwt`; (3) gerar token do maestro/gerente/rui (`token.mjs gerar <slug> --gravar`); (4) reiniciar o maestro. **SA-7 InReview (08/12):** migration 20261217000100 (semanas, semana_itens, fila_ok por pessoa; fechar_semana, decidir_ok em lote, registrar_item_ok pelo token), Edge Function aceita `pedido_ok`, Gerente separa a mensagem em itens (`itens_da_fila`) e grava na fila do Vitor, telas Semana (teto 5) e balcão; 111 pgTAP no ensaio, 26 testes de tela. `gravar-fatia1.ps1` agora grava 1 + 1b + 1c (ensaio na produção verde). Roteiro da 1ª semana: `plan/fatia1c-primeira-semana.md`. **SA-12 InReview (08/12):** migration 20270108000100 (`resumo_clientes()` security definer, só diretor da ARVEX; `sou_diretor_arvex()`), sala Clientes no menu da conta ARVEX com saúde (parado/atenção/andando/em dia) e ficha do cliente; na produção (ensaio) a Cindy aparece com 7 abertas e 1 travada. `gravar-fatia1.ps1` agora grava 1, 1b, 1c e a sala Clientes. **SA-15 InReview (08/12):** migration 20270118000100 (tipo `instalado` só em conta de cliente; `resumo_instalados()` sem construção), funcionários no cartão e na ficha do cliente; ensaio na produção: cartão da Cindy com o Disparo. `gravar-fatia1.ps1` grava tudo de uma vez (6 migrations; ensaio verde). **FATIA 1 INTEIRA GRAVADA NA PRODUÇÃO (08/12 14h48, Vitor rodou gravar-fatia1.ps1):** 7 migrations (funcionários, eventos/tokens, semana/fila, sala Clientes, instalados, funções fechadas); conferido por fora: 57 funcionários, 2 rotinas ligadas, 5 ligações, eventos/fila/semanas vazios e no Realtime, 95 tarefas. `registrar-evento` PUBLICADA (08/12; recusas conferidas: 401/401/400/405). Tokens do MAESTRO, GERENTE e RUI gerados (08/12, em %LOCALAPPDATA%\ARVEX\tokens); evento de teste do maestro chegou na conta arvex; maestro REINICIADO 16h53 com o código que registra eventos. Falta medir AC-16 (≤10 s com a sede aberta). **Funcionários novos GRAVADOS (08/12):** Follow-up, Coach de call, Cobrança, Caixa, Contas fixas (62 no total; desenho, rotina desligada, IA pelo plano do Vitor). **Pipeline automática (08/12, pedido do Vitor):** migration 20270128000100 (fatos sem IA pelo pg_cron + conversa com IA via `tools/maquina/pipeline.py`, crachá do Follow-up; perdido só com OK; silêncio não é recusa) — GRAVADA na produção 08/12 17h58 pelo Vitor (backup dos 854 leads antes; cron pipeline-fatos no minuto 15). 18h15: 1ª rodada dos fatos moveu 35 volta_depois → contato (pipeline-auto). Token do follow-up gerado; correção "só preenche próximo passo vazio" gravada; prévia da conversa ok mas trava por falta do lado da equipe (as 30 instâncias da Evolution mandam para a Viziom, nenhuma para o CRM). Pendente do Vitor: por onde o time fala com os leads; rodar `python tools/maquina/pipeline.py --aplicar`. Doc: `plan/pipeline-automatica.md`. Pendente: script da Cobrança (lê parcelas com token, lembrete por modelo fixo). **Fechamento do cadastro (08/12, ref. Alan + agencymachine):** migration 20270130000100 gerada por `supabase/seed/gera-funcionarios-fechamento.cjs` (Disparo/Ester/Follow-up → existente; Clone, Agente SDR instalado na Cindy, Karen na conta pessoal; novos: Social media, Clipador, Auditor de promessas [outro fornecedor], Oráculo = espionagem na sala Oferta; especialistas Imagem [Codex] e Mestre de Skills; Cindy de Bolso FORA — sistema das alunas). GRAVADO na produção pelo Vitor (08/12). **Cobrança (08/12):** `tools/maquina/cobranca.py` (lembrete por modelo fixo, sem IA; até 7 cobranças/dia + resumo na fila do OK; nunca cobra nem mexe no financeiro) + migration 20270131000100 (`cobranca_do_dia`, só leitura, crachá da Cobrança). Leitura GRAVADA e token gerado (08/12). Prévia: R$ 101.223 vencidos em 65 parcelas/42 vendas → só 7 para cobrar (até 60 dias, ~R$ 12,5 mil); 31 vendas com 60+ dias (R$ 80.938) e 4 possíveis duplicadas vão para "revisar no financeiro" (provavelmente pagas sem baixa). **RECOMEÇO (decisão do Vitor 08/12):** marco zero = 08/12/2026; as 65 parcelas vencidas até o marco estão ARQUIVADAS só na Cobrança (constante MARCO em tools/maquina/cobranca.py ou SEDE_COBRANCA_MARCO; nada mudou no financeiro do CRM). A Cobrança cuida só do que vence depois do marco. Próximo: rotina diária dela (tarefa do Windows, precisa OK). **Empresas com sede própria (08/12, pedido do Vitor):** migration 20270201000100 (Viziom vira conta tipo produto; Cindy 4 salas, Viziom 5; mapa trilha→sala; diretores da ARVEX dirigem Cindy e Viziom; atualizado_em preservado) + seletor de empresa no topo do app (mantém a tela) + funcionários da ARVEX que atendem a empresa aparecem na sala de mesmo nome. Ensaio na produção verde; falta o Vitor gravar (`node supabase/aplicar/uma.mjs 20270201000100_contas_cindy_viziom.sql --gravar`). **DECISÃO 08/12 noite: o CRM deixa de existir — tudo acontece e é registrado na Sede.** Sai só a tela (docs/crm/index.html); banco, n8n e funções ficam. Plano módulo a módulo em `docs/stories/sistema-arvex/plan/crm-para-sede.md` (ordem: Pipeline → Leads → Atendimento → Relatório+Desempenho da IA → Reuniões → Cobranças/Clientes → Carteira CS → Mesa editável → desligar o CRM; CRM em paralelo até a equipe validar). Pré-requisitos: aprovar expert_mapa, gravar contas Cindy/Viziom, equipe da Cindy como membros com papel. **ATENDENTE NO AR (08/12 noite):** migration 20270202000100 GRAVADA na produção (conferida: 7 tabelas, 15 funções, anon sem acesso); serviço `arvex-atendente_api` 1/1 no VPS (stack `arvex-atendente`, imagem arvex-atendente:1, 5 Docker secrets; chave do Claude aceita pela Anthropic; saúde 200; webhook sem segredo 401). Ainda NÃO atende: atend_conexoes.ia_ativa=false, sem trava, webhook da instância ainda na ponte F1 do n8n, QR não escaneado, agente_sdr.ativo=false (nome Carol, modelo claude-sonnet-5). Falta: número do Vitor (trava) e da Thalita (aviso) → trocar webhook → QR → ligar. **Agente SDR nas Conversas (08/12 noite):** atendente da Viziom portado para repo PRIVADO `Desktop/arvex-atendente` (sem remoto ainda): peças genéricas + 193 testes; Claude pela API (Opus 5.5 padrão, SDK oficial); grava em atend_* e copia para agente_sdr_historico (a Sede lê). Migration `20270202000100_atendente.sql` (19 testes de banco; ensaio na produção verde, NÃO gravada). Ligar: README do repo privado (gravar migration → Docker secrets + stack no VPS → trava no número do Vitor → webhook da instância → QR da SDR → ia_ativa). Plano: `plan/atendente-sdr.md`. **Sala Comercial por dentro (08/12 noite):** abas na barra de cima — Órbita · Ao vivo · Conversas (caixa do atendimento: esperando resposta / com o Agente SDR / aguardando o lead) · Leads (lista + ficha com o caminho no funil) · Relatório (mesmas definições do CRM + "Trabalho da IA no funil": movidos pela IA, pela equipe e quanto a equipe desfez em 24 h; valores em R$ só para diretor). `apps/sede/src/comercial/Sala.tsx`, regras em `regras.ts` (testadas). **Sala Comercial AO VIVO (08/12 noite, 1º módulo do CRM→Sede):** `#/conta/<empresa>/sala/comercial/ao-vivo` (atalho "Comercial ao vivo" no menu; Órbita/Ao vivo na barra). Pipeline com cards que deslizam ao mudar de etapa (View Transitions) e mostram quem moveu (IA ou pessoa); conversa do lead ao lado (agente_sdr_historico), "seguindo a operação" pula para a conversa mais recente; intervir = Assumir (leads.agente_pausado), Responder (evolution-proxy send), Mover (motivo/data obrigatórios), Devolver para a IA. Código em `apps/sede/src/comercial/` (dados.ts real + Realtime, simulacao.ts só no ?demo=1, regras.ts testado). Leads por empresa até o expert_mapa: sem expert/Cindy → Cindy, resto → ARVEX. Fechar venda segue no CRM. Na produção a conversa só anda quando o Agente SDR voltar a rodar. **Casca refeita igual ao protótipo v4.1 (08/12, noite):** `apps/sede/src/prototipo.css` (cópia literal do protótipo) + fontes Geist/Geist Mono/Instrument Serif em `src/fonts/`; `telas/Sede.tsx` usa as MESMAS classes (`.app/.side/.main/.top/.view`): cartão da empresa com menu (seletor de empresa; no celular o logo do topo abre), Salas · entrar com calor, pessoas no pé; barra de cima com caminho, números e busca Ctrl K; Agora em 3 colunas (Só você decide · Órbita · Operação) + linha do tempo do dia; Mesa (fila, quadro, Sessões); Estrutura em organograma com linhas; Funcionários em tabela; detalhe no inspetor/painel lateral (abas Sessão/Ficha). Peças em `src/casca/ui.tsx`; `estilo.css` ficou só com entrada, Semana e Clientes. Saíram `fila/Balcao.tsx` e `ficha/Ficha.tsx`. 32 testes de tela reescritos e verdes, 150,7 KB gzip. **SA-8 InProgress (08/12):** acesso cruzado gerado do catálogo (`supabase/tests/acesso-cruzado/`, no CI e ensaio) + fecha 11 funções abertas para anon (`20270126000100`, entra no gravar-fatia1); grafias do expert levantadas na produção (só Cindy; 435 leads sem expert) → `plan/expert-grafias.md` + `20270125000100_expert_mapa.sql` (FORA da gravação até o Vitor aprovar); inventário das Edge Functions `plan/edge-functions-saida.md` (evolution-proxy crítico; coach-chat/analyze-meeting liberam por role=admin); `tools/sede/ensaio_restaurar.sh` escrito (falta pg_dump e OK, copia dados pessoais). Pendente do Vitor: aprovar mapa; OK da cópia; usuários de teste no ensaio (6.3). Próximo possível sem o Vitor: SA-13 (chaves dos diretores).

## Gerente — primeiro funcionário no molde do Alan (04/12/2026, Claude Code, Orion → @dev)

- Plano de 3 semanas combinado com o Vitor: (1) gerente + fila do OK → (2) fichas e cada frente anotando pendências → (3) segundo time: comercial da implementação + demonstração da operação para a call. Plataformas de bots (OpenClaw, Hermes etc.), voz e clones ficam para janeiro.
- Feito: `docs/organizacao/gerente/ficha.md` (ficha no molde do Alan, que também serve de página do Claude), `docs/organizacao/pendencias/` (as frentes anotam ali) e `tools/maquina/gerente.py` (dossiê de 5 fontes → `claude -p` sonnet → mensagem). Só PRÉVIA, nada enviado; a fila sai em `docs/organizacao/gerente/filas/` (no .gitignore).
- Próximo: o Vitor aprova o formato; depois o maestro reconhece "pode A" como resposta ao gerente (senão a resposta cai no único item esperando) e a rotina das 8h é ligada.

## Pautas de carrossel da ARVEX (03/12/2026)

- Riemann v2 em `output/branding-arvex/carrossel-riemann-v2/`. Capa com o prêmio de US$ 1 milhão, fac-símile de 1859 ampliado, recorte do anúncio de Alpöge, foto de arquivo de Terence Tao e cena de conciliação gerada com ImageGen. O ZIP contém seis JPGs de 1080 × 1350. Último slide reaproveitado do BIS. Créditos, prompt e legenda acompanham a entrega. Próximo passo: revisão do Vitor.

- Riemann v1 em `output/branding-arvex/carrossel-riemann-v1/`. Seis JPGs, prévia, legenda, ZIP e fontes. Retrato do Smithsonian, fac-símile de 1859 e código publicado mostram o caso. A tese AI NATIVE aplica a verificação à conciliação financeira. Distinção editorial: Lean e Mathlib verificaram a prova formal, o Polymath passou a trabalhar na explicação e o Clay continua com a hipótese listada como ativa. Próximo passo: revisão da primeira versão. Entrega local.

- Três pautas locais em `docs/carrossel-arvex/pautas-2026-12-03.md`. Boticário e Chefe dos Descontinuados, Spotify Wrapped e Audio Twin, TikTok GO e reserva de hotel. Cada pauta tem seis telas planejadas, fontes, material de demonstração localizado e sua aplicação AI NATIVE. Prioridade proposta: Boticário, Spotify e TikTok GO. A reprodução do reel do Boticário e uma captura do TikTok GO no Brasil ficaram pendentes. Sem arte, publicação ou commit nesta rodada.

## Frente paralela — propostas de carrosséis da ARVEX (02/12/2026)

- Guia de produção em `docs/carrossel-arvex/guia-de-producao.md`. Leitura direta de 4 carrosséis da Vinci e 8 do G4, com sequências completas de Cela Lopes, Heineken e cultura de dono. O BIS v7 fornece a arte comercial reutilizável. Na próxima pauta, definir prova, transições e aplicação AI NATIVE antes do layout. Medir tempo até a prévia e rodadas de revisão para verificar o ganho. Trabalho local, sem commit.

- BIS v7 local em `output/branding-arvex/carrossel-bis-ifood-v7/`. Só os slides 5 e 6 foram revisados. A tese AI NATIVE liga o fluxo de compra da campanha a um exemplo de oferta baseada em pedidos, margem e resultado, com aprovação do time. A oferta da ARVEX mantém a maquete e convida a se aplicar a um dos programas pelo link da bio. Inspeção visual, validação do ZIP e comparação binária dos slides 1 a 4 concluídas. Próximo passo: revisão da ARVEX. Sem publicação ou commit.
- BIS v6 local em `output/branding-arvex/carrossel-bis-ifood-v6/`. Slides 3–5 ligados por busca, compra e o que cada pedido desencadeia. Último slide com link da bio para aplicação em uma implementação e imagem original de maquete em três etapas. HyperFrames, decodificação, prévia e ZIP conferidos. Próximo passo: revisão da ARVEX. Sem publicação ou commit.
- BIS v5 local em `output/branding-arvex/carrossel-bis-ifood-v5/`. “Roxo” revisto nas duas telas finais, com tese, convite de aplicação e método. Retirada a página da Rebeca. Slide 2 abre o plano das montanhas e resolve a origem dos 91 km, slide 3 usa a gravação real e slide 4 explica o contador e a meta. Créditos e rótulos retirados das artes; fontes e prompts registrados na story e nos ativos. Tese AI NATIVE exemplificada em estoque, CTA de aplicação via FLUXO no direct. HyperFrames passou, MP4 de 9,75 s decodificado, seis slides e ZIP conferidos. Entrega local, sem commit. Próximo passo: revisão da ARVEX.
- Carrossel BIS v4 em `output/branding-arvex/carrossel-bis-ifood-v4/`. Conferidos no Instagram Buffett, Polímatas e Theranos, e no projeto SAASOPTICO dois carrosséis da Viziom com telas de produto e conversa. A v4 reduziu o conjunto para seis e concentrou material de campanha nas telas 2–4: Rebeca Andrade, gravação do app publicada pela Mondelēz e arte do iFood Ads com o convite à torre. A tela 3 usa o trecho da busca até a vitrine, com 9,75 s e crédito. Prévia navegável, GIF, MP4 e ZIP locais. HyperFrames, quadros e pacote conferidos. Sem commit ou publicação. Próximo passo: revisão da sequência pela ARVEX.
- O Vitor informou que o vídeo não apareceu na entrega. Confirmados os 216 quadros do MP4 e a correspondência da pasta `slides` com o ZIP. O JPG de reserva foi movido para `assets/`. A prévia animada `slide-03-previa-animada.gif` tem 108 quadros e foi criada para mostrar o movimento no chat. O MP4 segue como slide 3 do carrossel.
- Revisão do carrossel iFood e BIS entregue localmente em `output/branding-arvex/carrossel-bis-ifood-v2/`, sem commit ou publicação. Capa em Space Grotesk com traço em latão, slide 4 em marfim sobre a aposta de retorno ao app, tese AI NATIVE e CTA “Mande FLUXO no direct.” no último slide. A captura da campanha ficou indisponível e o slide 3 usa uma simulação editorial de 9 s, identificada. HyperFrames, decodificação, quadros e ZIP validados. Checklist e arquivos em `docs/stories/arvex-instagram-rebrand-v1.story.md`. Próximo passo: revisão do Vitor.
- Carrossel completo do iFood e BIS criado para revisão em `output/branding-arvex/carrossel-bis-ifood/`. Sete JPGs de 1080 × 1350, prévia e ZIP conferidos. A capa usa a headline escolhida no chat. O miolo explica de onde vêm os 91 km, o efeito de um pedido na campanha e a diferença entre participação e vendas incrementais. O penúltimo fecha em **AI NATIVE** e o último apresenta o método da ARVEX. Duas ilustrações geradas com ImageGen. Entrega local, sem publicação. Próximo passo: revisão da peça completa pelo Vitor.
- O Vitor ampliou a linha para negócios em geral e pediu fechamento recorrente em AI NATIVE (grafia confirmada pelo Vitor), seguido de método e convite comercial. Os fechamentos de Dane-se e Roxo foram conferidos no Instagram. A seção mais recente de `docs/carrossel-arvex/sistema-editorial-instagram-v0.md` documenta os dois slides e traz fechamentos específicos para Magalu, BIS/iFood, Motiva e AWS. Magalu passou a ser a primeira pauta sugerida para teste. Nenhuma arte nova nesta rodada.
- Linha editorial registrada em `docs/carrossel-arvex/sistema-editorial-instagram-v0.md`. Quatro abordagens para testar: cultura e negócio, leitura de mercado, demonstração e guia de decisão. Pautas apuradas para revisão: Paysandu e os dois materiais da Espírito Cabano, Cyber Monday pelo dado observado da Adobe, consulta da Motiva e Quick Docs da AWS aplicado ao controle de propostas. Prioridade sugerida para o primeiro teste visual: Paysandu. A demonstração da Motiva ainda precisa ser capturada. Coletas automáticas continuam pausadas conforme o pedido anterior.
- Estudo estético concluído em `docs/carrossel-arvex/direcao-visual-v1-proposta.md`. Foram vistos vários slides de Dane-se e Roxo da Vinci, Corinthians do G4 e Por dentro da plataforma do Viver de IA. A seção registra as fontes do Instagram, proporções aproximadas e aplicações para fotografia, tipografia, cor, textura, recortes e interface. Próximo teste em três telas da mesma pauta original: capa, contexto e evidência.
- O Vitor reprovou as quatro capas enviadas e especificou a referência desejada: engenharia reversa do visual e dos detalhes de composição dos carrosséis que ele forneceu, aplicada a conteúdo original da ARVEX. As propostas enviadas ficam como histórico de uma rodada reprovada.
- O mapa `output/branding-arvex/referencia-composicao-2026-12-02/mapa-de-composicao.png` organiza Capital One, Nike/On/Mbappé, Rafael Milagre e o guia de vendas do G4 a partir do registro escrito das capturas. As capturas originais ainda são necessárias para medir a grade, os cortes de imagem e a hierarquia tipográfica com precisão.
- Atualização visual feita no Instagram. A Vinci alterna fotografia de capa e composição narrativa nos primeiros slides. O Viver de IA usa uma foto do próprio escritório como elemento de abertura. O G4 passa de uma pergunta de capa a números e um recorte de reportagem no segundo slide. Referências: [Vinci](https://www.instagram.com/vinci.society/p/Dga6UT_kpiF/), [Viver de IA](https://www.instagram.com/viverdeia.ai/p/DgYJJ49pZHS/), [G4](https://www.instagram.com/g4.business/p/DgaR31zlft1/). Os registros de Capital One, Rafael Milagre, Nike/On/Mbappé e dos princípios de venda do G4 seguem em `docs/carrossel-arvex/sistema-editorial-instagram-v0.md`.
- Quatro pautas em avaliação: tese sobre descontos presos à aprovação do dono, guia de medição com dez pedidos, bastidor híbrido da Cindy de Bolso e leitura de mercado sobre a Meta AI dentro do WhatsApp. As capas aproveitam fotografia documental, contraste e o wordmark da ARVEX. O retrato ilustrativo de Zuckerberg foi gerado com ImageGen e identificado na própria arte.
- Capas locais em `output/branding-arvex/capas-propostas-2026-12-02/`. Quatro JPGs de 1080 × 1350 revisados em tamanho integral e em miniatura. As quatro imagens sem legenda foram enviadas e conferidas no histórico do grupo ARVEX no WhatsApp. Entrega editorial local, sem commit.
- Próxima revisão com o Vitor: recuperar os originais para conferir os detalhes visuais e testar capa, slide de contexto e slide de evidência como sequência. Usar as referências para composição e ritmo e definir pautas originais da ARVEX.

## Atualização — 01/12/2026 (Claude Code, Orion → Rui): reel "Lei de Parkinson" no molde Anton

- Referência: @itsantonrbk `DgSyPLdhZpX` ("Paradoxo de Salomão", 3,86 mi views), traduzida no chat. O Vitor gravou a versão dele sobre a Lei de Parkinson (Drive `7D9AA188…mp4`) e pediu as inserções no mesmo modelo + a música do telefone de fundo.
- Molde Anton = imagem 4:3 de 480x360 centralizada no topo (y 100–460, acima do boné), trocando por ideia (pinturas/fotos antigas do Commons), legenda curta (TikTok Sans 42, frases equilibradas) logo embaixo, rosto livre, corte seco nos silêncios. Música = `musica-ligacao.flac` (a da "ambição"), voz −15 / música −33 LUFS.
- Pasta `docs/conteudo/maquina/02-Rascunhos/2026-12-01-lei-parkinson/` (`montar.py`, `buscar.py`, `CREDITOS.txt`, `legenda.txt`; mídia fora do git). 35,9 s. Conferido: quadros, volume, retranscrição (Quando/Então inteiros).
- **Publicado com liberação dele** ("tem a liberação de postar assim que finalizar") via Zernio, post `6b0e6dd733f5d6ff232eee72`, 01/12 03h52: https://www.instagram.com/reel/DgZYWj4BJXA/ Cópia no Drive `Prontos/2026-12-01-lei-parkinson.mp4`.
- Próximo: ele ver o reel ao acordar; se gostar, o molde Anton vira opção da casa (script reaproveitável).

## ⏸ 01/12/2026 (Claude Code, Orion): coletas PAUSADAS a pedido do Vitor

- Tarefas `ARVEX Radar - diario` e `ARVEX Maquina - roteiro da manha` **desativadas** (as duas rodam `coletar.py`). Não religar nem rodar coleta até ele confirmar e revisar o plano do sistema de conteúdo.
- Apify voltou (ciclo 01/12, US$ 0 de 5). O maestro segue ligado (um link de reel mandado por ele no WhatsApp ainda aciona `radar.py --so-fila`).
- Pendente na revisão: Hokusai não postado; roteiros de 27–28/11 aguardando decisão; checador de duração (`checar_voz.py:59`, faixa 20–45 s contra 50–70 s da notícia); app da Meta; AC9.

## Atualização — 30/11/2026 (Claude Code, Orion → @analyst): aula do Alan "A empresa que roda sozinha" (live 28/11)

- **Feito no repo:**
  - Transcrição em `docs/aprendizados-ia/inbox/2026-11-30/x8Qyp0us3yM.txt`.
  - Destilado em `aulas/2026-11-28-alan-empresa-que-roda-sozinha.md`, com 104 frames vistos: notas exatas das 7 oportunidades, preços da oferta, objeções em slide, card do Clipador e a lista de 29 pendências do bot gerente.
- **Feito no vault:** RESUMO + TRANSCRIÇÃO + linha no Painel de IA + log de 30/11, com 13 frames em `A03 Banco de Imagens/IA - Alan 2026-11-28 empresa que roda sozinha/`.
- **10 sinais na seção 2 do destilado.** Os principais:
  - manutenção mensal na oferta de implementação;
  - demonstração da operação na call de venda;
  - "fila do meu OK" diária;
  - ficha faz/entrega/não faz (molde Clipador);
  - bloco de objeções da Máquina Óptica.
- **Próximo:** o Vitor escolhe quais sinais executar. As 5 ações da aula de 21/11 seguem abertas.

## Atualização — 29/11/2026 (Claude Code): aula de boas-vindas da Máquina Óptica (seg 30/11, 20h, aberta a todos)

- 73 grupos do Resgate renomeados para "🎓 BOAS-VINDAS AMANHÃ · MÁQUINA ÓPTICA" (71 ok de primeira; #10 e #18 aparecem 2× na lista e um de cada par dá 500, provável perda de admin). VIP e Turma 1 sem mudança.
- Vídeo da Cindy (IMG_6627, Líderes Mentoria 29/11 18:37) transcrito; legenda aprovada em `tools/maquina/boasvindas_29.txt`. Enviado com marcação no VIP e nos 73 grupos (log `disparo_boasvindas.log`, 73/73).
- No Líderes Mentoria (29/11): Gabriel e Cindy combinaram acesso de 90 dias à Cindy de Bolso, com controle de uso.
- **30/11:** grupos renomeados para "🔴 É HOJE 20H · BOAS-VINDAS MÁQUINA ÓPTICA" (71/73, mesmos #10/#18 com 500). Aviso "É hoje" (com Cindy de Bolso na prática) aprovado e enviado no VIP + 73/73 com marcação (`aviso_hoje_30.txt`).
- Grupo dos alunos = "MÁQUINA ÓPTICA" (`120363433161604639@g.us`, 14 pessoas; o "OS NOVOS DONOS - OFICIAL" é de leads). Boas-vindas de alunos aprovada e enviada com marcação (`boasvindas_turma_30.txt`).
- Grupo dos alunos renomeado para "BOAS-VINDAS HOJE - MÁQUINA ÓPTICA" (voltar para "MÁQUINA ÓPTICA" depois da aula).
- **Deck da aula:** `docs/lancamento-black-maquina-optica/slide-boas-vindas/` (index.html herda o CSS do slide-oferta; PDF 25 slides/55 páginas). Formato: parte 1 aberta (entregáveis + showroom "por dentro" área de membros → Cindy de Bolso → VIZIOM) → pitch (último dia, R$ 15.736, bônus, 12x 246,68/R$ 2.597, pré-inscrição R$ 50 dá acesso à parte 2) → parte 2 só alunos em outra sala (e-mails p/ criar contas, dúvidas). Estrutura + PDF enviados no Líderes Mentoria (`estrutura_aula_boasvindas_30.txt`).
- **Pendentes de confirmação:** preço/pré-inscrição, vagas dos bônus de site/gestor, datas da agenda, link do checkout, link da sala da parte 2.
- **Próximo:** disparar o link da aula às 20h e o link da pré-inscrição no pitch (textos a aprovar).

## Atualização — 26–28/11/2026 (Claude Code): edições no molde da casa (Hokusai e peixe seco)

- **Hokusai** (`docs/conteudo/maquina/02-Rascunhos/2026-11-26-hokusai/`): decupagem em `decupar.py` (keep do limpar.cjs menos as repetições). Na v2 o gancho "nada antes dos 70" ficou e saiu a reformulação dele. Título "VOCÊ ACHA QUE PERDEU O BONDE?", 41,4 s. Enviado no WhatsApp e salvo no Drive Prontos. **Não postado.**
- **Peixe seco (Samsung/Nintendo)** (`2026-11-27-peixe-seco/`): título "VOCÊ AINDA VENDE PEIXE SECO?", topo seq com imagens do Wikimedia em alta. **Publicado em 27/11** com aprovação: https://www.instagram.com/reel/DgP7CsPp_6G/
- **Fluxo usado:** limpar.cjs → `decupar.py` (FORA = 1ª versão das repetições) → re-transcrição large-v3 do limpo para conferir → `montar.py` (10–15 min, rodar em background).
- **Pendente:** frames do reel do Fabiano (DgLPNrQtesA) precisam de login. O Chrome está sem a extensão conectada e o banco de cookies está travado, então é preciso conectar a extensão ou fechar o Chrome. A versão APInex com rosto centralizado só sai se ele pedir.
- **Bloqueio:** disco C: com cerca de 2 GB livres.

## ▶ Radar de referências — 28/11/2026 (Claude Code): saída do Apify pela API oficial do Instagram

- **Problema:** o crédito grátis do Apify (US$ 5/mês) acabou em 21/11 e a coleta dá 403 até 01/12. O Vitor não quer pagar agora.
- **Feito:** coletor pela **API oficial (Graph API · Business Discovery)**, que é grátis e não tem views (o viral desses perfis é medido por curtidas ÷ mediana do perfil). Arquivos: `tools/maquina/ig_oficial.py`, `tools/maquina/meta_sessao.py` (guarda a chave em `%LOCALAPPDATA%\ARVEX\meta.json`, fora do repo); `coletar.py` tenta oficial → Apify; `radar.py` escolhe a métrica por perfil (`metrica`); site mostra "curtidas" ou "views". Testado com os dados atuais (906 itens, 65 virais, igual a antes).
- **Descartado:** Instaloader e API web com cookie (endpoints fechados; fingir o app mobile foi bloqueado e fere as regras); várias contas grátis no Apify (contra os termos). Sessão da vieweua apagada; o Vitor deve trocar a senha dela (vazou no chat).
- **Falta (Vitor):** criar o app "ARVEX Radar" em developers.facebook.com (Outro → Empresa), gerar o token no Graph API Explorer (`instagram_basic`, `pages_show_list`, `pages_read_engagement`, `business_management`) e rodar `python tools/maquina/meta_sessao.py`. Parou no passo 1 (criar o app).
- **Também:** rotina diária corrigida (log travado → `diario.out`); radar movido para a Vercel da ARVEX (`radar-vs.vercel.app`, conta `compromissiondigital`); cópia antiga `radar-vs-9o8ca3` ainda na conta Viziom para o Vitor apagar; +@nick_saraev (27 perfis). AC9 (gerador) continua aberto.

## ▶ RETOMAR AQUI — 25–26/11/2026 (Claude Code): Black Máquina Óptica, pós-live + Cindy de Bolso

- **Live de 25/11 (Meet):** 45 → 55 pessoas ao vivo; **10 pré-inscrições de R$ 50** (18% de quem assistiu). VIP foi de 236 para 383 em 3 dias. Os 71 grupos antigos foram renomeados para "🔴 AO VIVO · MAIOR BLACK ÓPTICA" (o OFICIAL ficou de fora). O disparo do AO VIVO foi feito pelo Vitor no DDO.
- **Oferta:** registrada em `docs/lancamento-black-maquina-optica/OFERTA.md`. Slide em `slide-oferta/`. Valor da live: R$ 2.597 à vista ou 12x de R$ 246,68. **Depois da live: R$ 2.697 via aplicação** (formulário de candidatura; o link vem do Vitor). O "Estrategista Óptico" passou a se chamar Máquina Óptica. A Cindy de Bolso faz parte da oferta (não é bônus).
- **26/11:** o contato com os 10 pré-inscritos já foi feito. Missões de quinta enviadas no grupo ARVEX. Grupo **MÁQUINA ÓPTICA · TURMA 1** criado (logo `slide-oferta/logo-maquina.jpg`, Gabriel como admin, só admins falam, descrição de boas-vindas). O **calendário** vai no fim do dia, depois de a Cindy confirmar as datas (proposta: terças com a Cindy e quintas com os extras, às 20h, de 01/12 a 12/01).
- **Página de vendas:** v1 em `pagina-vendas/index.html`, parada e não publicada; o botão espera o link.
- **Cindy de Bolso** (`tools/cindy-de-bolso/`): aulas da Kiwify lidas pelo Chrome (sem DRM), só o áudio, transcrito pelo Groq e apagado em seguida. A pasta `base/` (gitignored, conteúdo pago) tem 58 arquivos: 44 aulas gravadas (Restart + Formação, cerca de 88 mil palavras), 13 encontros e os exemplos do @oticas_unica (16 reels mais vistos + 5 roteiros falados). Faltam cerca de 23 encontros, que só precisam rodar se houver necessidade. Decisões: só conteúdo da Cindy, 4 funções (diagnóstico do IG, calendário, roteiro, legenda), tirar nomes de alunos e clientes. **NO AR desde 26/11 ~19h:** https://cindy-de-bolso.vercel.app (Edge Function `cindy-de-bolso` no arvex-crm, tabelas `cdb_*`, Opus 5.5 com cache). Login de teste `teste@maquinaoptica.app`. Bateria de 20 perguntas ok (`tools/cindy-de-bolso/testes/2026-11-26-1857.md`, fora do git). Segredo do webhook em `~/.arvex-secrets/cdb_webhook_token` (URL = função + `?kiwify=<token>`). Pendente: Cindy aprovar as respostas, webhook na Kiwify, link na área de membros, depois testar Sonnet/Haiku para baratear. Revisão de voz (6/10: respostas longas, molde repetido, bordões) e fronteira clone × implementação ARVEX ficaram para depois da Black.
- **26/11 noite:** "falta 1h" e "A maior Black está aberta" (vídeo + link da aplicação) disparados no VIP e nos 73 grupos com marcação. Formulário de aplicação publicado: Respondi "Aplicação Máquina Óptica" (https://form.respondi.app/H8HJRPjl, cópia do FORM - WEBNARIO + pergunta de condição de investir). Kiwify: área "Máquina Óptica" (tipo Completa) criada vazia; Formação e Restart não importam (cursos de dentro de outras áreas). Suporte (IA) disse para recriar os cursos com "Reutilizar de outras aulas" e ligar por Grupos → Controle de Acesso. Produto Máquina Óptica ainda não criado.
- **27–28/11:** estudada a página black.lendario.ai (Alan vende o kit inteiro por R$ 9.888 ancorado na implementação sob medida de R$ 24–28 mil e forma implementadores com licença white-label). Análise registrada na memória de concorrência (G4/Lendária). Ideias para a Máquina Óptica: pilha de valor peça por peça, preço por dia, garantia dupla, showroom com telas reais.
- **⚠️ Máquina do Vitor (28/11):** Lenovo 81V7, Ryzen 5 3500U, 8 GB (5,9 utilizáveis), sem placa dedicada. **SSD com só 1 GB livre** e memória virtual em 19,3 de 23,9 GB: risco de travar renderização e scripts. Próximo: levantar o que ocupa o disco (sem apagar nada sem aprovação), reiniciar (16 dias ligado) e trocar um pente de 4 GB por 8 GB (máx. 12 GB).
- **Próximo:** refazer a contagem de temas para confirmar que as lacunas fecharam, escrever os moldes das 4 funções, montar o chat de teste e a Cindy aprovar 20 respostas. Também: mensagem de aplicação nos grupos (falta o link do formulário), 3 criativos de anúncio, área de membros na Kiwify juntando os cursos e o calendário no grupo da turma.
- **Bloqueios:** Apify sem crédito até 01/12; RAM e disco C: no limite (a transcrição foi derrubada uma vez por falta de memória).

## Atualização — 25/11/2026 (Claude Code, Orion → @analyst): aula do Alan "time de marketing com IA"

- Live de 21/11 (2h09) transcrita e destilada, com 12 frames vistos: `docs/aprendizados-ia/aulas/2026-11-21-alan-time-de-marketing-ia.md` + `inbox/2026-11-25/OIHYA_xXyuY.txt` (commit `cdcad22`). No vault: RESUMO e TRANSCRIÇÃO + linha no Painel de IA (commit `70c7219`).
- Sinal: o Alan disse que o AIOX open source não terá mais atualizações (migrou para "funcionários" no OpenBot/Grok Bot). A cópia do ARVEX segue funcionando; manutenção passa a ser nossa. Sem migração decidida.
- Próximo: o Vitor vai assistir à live (roteiro de trechos dado no chat) e mandar o que chamou atenção; cruzar com o ARVEX e devolver o que dá para aplicar já. Relatório anterior: `docs/aprendizados-ia/RELATORIO-APLICACAO-2026-11-21.md`.

## Atualização — 03/12/2026 (Codex): Chevrolet Joy EV entregue ao Amigo do Carro

- Bruto de 02/12 editado no molde do cliente a pedido do Vitor. Conteúdo da fala e legendas nativas preservados, voz nivelada e 13 planos de Joy EV, Spark EUV e Dolphin Mini. Vídeo de 40,63 s, 1080 × 1920; revisão visual, medição de áudio e decodificação integral aprovadas.
- Versão completa em `Carros/Prontos/2026-12-03 Chevrolet Joy EV - rival dos eletricos.mp4`, ID `1E6fb3ZYZ-_bBoBxkXl7CuQ36qn34FTRt`; MD5 remoto igual ao local, conferido por download completo. Vídeo nativo de 4,9 MB e link enviados pelo WhatsApp após avisos de início/andamento. Envio localizado no histórico e primeiro retorno conferido sem nova mensagem após a entrega.
- Trabalho e recibos em `tools/video-recut/work/2026-12-03-amigo-carro/`; montagem, planos, fontes e validação preservados em `docs/clientes/amigo-carro/molde/edicoes/2026-12-03/`. Story `docs/stories/amigo-carro-edicao-2026-12-03.story.md` em Ready for Review. Cursor local atualizado, mantendo o marco inicial BMW M4.
- Bruto SDR bt709 sem conversão HDR; retirado somente o comentário fora do encerramento após 40,63 s. Upload direto à pasta conhecida; link identificado pela listagem pública. `npm test` passou; lint/typecheck ausentes no package.json. Alterações locais, sem commit. Próximo passo: acompanhar somente novas respostas e retomar eventual revisão clara. Demais iniciativas preservadas.

## Atualização — 01/12/2026 (Codex): Fiat Strada entregue ao Amigo do Carro

- IMG_3568.MOV de 01/12 editado no molde do cliente a pedido do Vitor. Fala completa preservada, HDR HLG convertido, rosto reenquadrado, legendas sincronizadas e 15 planos da Strada. MP4 de 49,23 s, 1080 × 1920; revisão visual, medição de voz e decodificação completa aprovadas.
- Versão completa em `Carros/Prontos/2026-12-01 Fiat Strada - por que vende tanto.mp4`, ID `1ISKnhqNLWVFrzfBEij3vAGbgkWLqLqun`; MD5 remoto igual ao local. Vídeo nativo de 7,2 MB e link enviados pelo WhatsApp após avisos de início/andamento. Envio localizado no histórico e primeiro retorno conferido, sem nova mensagem após a entrega.
- Montagem, validação e recibos em `tools/video-recut/work/2026-12-01-amigo-carro/`; scripts, planos, fontes e legendas preservados em `docs/clientes/amigo-carro/molde/edicoes/2026-12-01/`. Story `docs/stories/amigo-carro-edicao-2026-12-01.story.md` em Ready for Review. Cursor local atualizado; manter marco inicial BMW M4.
- Consulta Drive limitada por quota: upload direto à pasta conhecida, ID obtido da listagem pública de Prontos e MD5 validado por download completo. `npm test` passou; lint/typecheck ausentes no package.json. Alterações locais, sem commit. Próximo passo: acompanhar somente novas respostas e retomar eventual revisão clara. Outras iniciativas preservadas.

## Atualização — 28/11/2026 (Codex): Denza Bao 3 entregue ao Amigo do Carro

- Último bruto de Crus, enviado em 27/11, editado no molde do cliente a pedido do Vitor. Fala e legendas preservadas, imagem SDR ajustada, voz nivelada e 15 planos oficiais do Bao 3. Vídeo de 51,27 s, 1080 × 1920; revisão visual e decodificação completa aprovadas.
- Versão completa em `Carros/Prontos/2026-11-28 Denza Bao 3 - recarga em 9 minutos.mp4`, ID `13waMCVwrB0KRD0TMgiRh_poUJh6kZvl3`; MD5 remoto igual ao local. Vídeo nativo de 6,7 MB e link enviados pelo WhatsApp após avisos de início/andamento; envio confirmado no histórico e primeiro retorno conferido, sem nova mensagem.
- Montagem e recibos em `tools/video-recut/work/2026-11-28-amigo-carro/`; scripts, planos e fontes preservados em `docs/clientes/amigo-carro/molde/edicoes/2026-11-28/`. Story `docs/stories/amigo-carro-edicao-2026-11-28.story.md` em Ready for Review. Cursor local atualizado, mantendo o marco inicial BMW M4.
- Drive com limite intermitente nas consultas: upload direto à pasta conhecida concluiu, metadata e MD5 conferidos depois. `npm test` e `git diff --check` passaram; lint/typecheck ausentes no package.json. Alterações locais, sem commit. Próximo passo: acompanhar somente novas respostas e retomar eventual revisão clara. Outras iniciativas seguem preservadas.

## Atualização — 26/11/2026 (Codex): Niagara entregue ao Amigo do Carro

- Novo bruto de 25/11 editado no molde do cliente. Fala e legendas originais preservadas, HDR convertido, voz nivelada e imagens da Niagara, Oroch, Toro, Montana e Rampage sincronizadas com a fala.
- MP4 de 77,73 s, 1080 × 1920, validado por quadros e decodificação completa. Entregue em `Carros/Prontos/2026-11-26 Renault Niagara - nova picape.mp4`, MD5 remoto igual ao local. Vídeo nativo e link completo enviados pelo WhatsApp após avisos de andamento; envio confirmado no histórico e retorno conferido.
- Fontes preservadas fora do cache em `docs/clientes/amigo-carro/molde/edicoes/2026-11-26/`; trabalho e recibos em `tools/video-recut/work/2026-11-26-amigo-carro/`. Story `docs/stories/amigo-carro-edicao-2026-11-26.story.md` em Ready for Review. Alterações locais, sem commit.
- Entrega anterior Renault/Geely encerrada: o cliente confirmou a publicação e o link completo foi comunicado em 26/11, com MD5 remoto conferido. Story anterior atualizada.
- A API do Drive continua intermitente por quota compartilhada; o download direto do bruto por ID e o acesso às pastas por ID permitiram concluir. O controle de navegador falhou por sessão expirada; não foi necessário para a entrega.
- Cursor de retornos migrado para `.aiox/handoffs/amigo-carro-retornos.json`, com IDs de Carros/Crus e Carros/Prontos. Próximo passo: consultar somente novas respostas e retomar a montagem se houver revisão clara. Lint/typecheck ausentes no package.json; verificações do handoff no encerramento. Outras iniciativas seguem abaixo.


## Atualização — 24/11/2026 (Codex): Captiva PHEV entregue ao Amigo do Carro

- Novo bruto de 23/11 editado no molde do cliente: abertura direta sobre a Captiva, fala principal preservada, fotos oficiais brasileiras com movimentos suaves, headline vermelha e legendas conferidas abaixo da boca. Projeto em `tools/video-recut/work/2026-11-23-amigo-carro/`.
- MP4 de 39,67 s, 1080 × 1920, validado por quadros e decodificação completa. Salvo em `Carros/Prontos/2026-11-23 Chevrolet Captiva PHEV - menos de 200 mil.mp4`, com MD5 remoto conferido. Cópia leve e link completo enviados diretamente pelo WhatsApp, após avisos de início e andamento.
- Pendência da entrega Jetour de 20/11 encerrada: upload completo teve MD5 igual ao local e link foi comunicado. Fonte e final preservados; apenas intermediários regeneráveis foram limpos para liberar espaço.
- Stories `amigo-carro-edicao-2026-11-23.story.md` e `amigo-carro-edicao-2026-11-20.story.md`, em `docs/stories/`; registro do cliente atualizado. Alterações locais, sem commit. O package.json raiz não define lint/typecheck. `npm test` e `git diff --check` passaram. Vídeo nativo localizado no histórico; retorno conferido, sem novo pedido de alteração; cursor local atualizado.
- Bloqueio operacional: pouco espaço em C:, evitar novos downloads grandes. Próximo passo: acompanhar somente novas respostas sobre as entregas, usando o cursor local do projeto BMW, e incorporar eventual ajuste. As retomadas das outras iniciativas seguem abaixo.



## ▶ RETOMAR AQUI — 23/11/2026 noite (Claude Code): trailer da Black PRONTO e ENVIADO

- **Trailer feito e mandado pelo Vitor nos grupos** (23/11 ~22h). Arquivo final no Drive: `Cindy - Black Máquina Óptica/TRAILER BLACK MAQUINA OPTICA.mp4` (50,5 s; o `TRAILER-BLACK-PREVIA.mp4` lá é a versão velha, sem legenda).
- Montagem: `tools/video-recut/videos/2026-11-cindy-black-trailer/build.cjs` (HyperFrames; `node build.cjs` → `render.sh` em 4 pedaços, ~14 min, RAM no limite → `node build.cjs --mix`). Voz = "Audio Cindy cinema .m4a" do Drive recortada em 8 falas (tabela V). Planos de IA gerados pelo Vitor no Higgsfield (claude.ai) com foto de referência da Cindy, em `ia/`; trilha e efeitos sintetizados no próprio build (Kie.ai está com saldo 0). Legenda de cinema palavra a palavra, título BLACK dourado, relógio regressivo com tique-taque, ENTRE NO GRUPO VIP + setas "TOQUE NO LINK ABAIXO".
- **Grupos:** 74 grupos "AULA: OS NOVOS DONOS" (4.050 pessoas únicas) mapeados em `docs/lancamento-black-maquina-optica/grupos-novos-donos.json`; 72 renomeados para "🔒 A MÁQUINA ABRE QUARTA · 20H" (`tools/maquina/renomear_black.py`). Ficou de fora "OS NOVOS DONOS - OFICIAL" (23, pode ser de alunos — perguntar).
- **Pendências:** depois da live, renomear os grupos de volta/novo nome se ele quiser; Pixel e política de privacidade da página.

## 23/11/2026 (Claude Code): página nova + trailer da Black Máquina Óptica (planejamento)

- **Página** (`docs/lancamento-black-maquina-optica/pagina/`): virou capa de uma dobra, preto + amarelo #FFD000, Archivo larga na logo e Inter na headline, foto da Cindy de fundo. H1 "A maior Black Friday do mercado óptico." · sub "Vou liberar a máquina completa para a sua ótica ficar imbatível em 2027." · prova "Uma condição que eu nunca ofereci. Pela primeira e última vez." Vitor cola o `embed-elementor.html` no Elementor (cópia em Desktop/BLACK-CAPA-AMARELA-v3.txt). Commits 3ef4e1c → 14cfb88. Aviso de página nova mandado no grupo "Tráfego mentoria Cindy" (20/11).
- **Trailer de antecipação** (para grupos de lançamentos antigos; live quarta 25/11 20h): pasta `tools/video-recut/videos/2026-11-cindy-black-trailer/` (copy.txt + tts.cjs). Texto do Vitor, lapidado: "Existe uma razão pra algumas óticas venderem o ano inteiro… e a maioria dos donos nunca vai descobrir qual é. Até agora. Nessa quarta-feira, eu vou abrir essa máquina… [pilares só em cartela] completa, pela primeira vez. Algo que eu nunca entreguei… uma Black nunca antes vista, que você nunca mais vai ver." Fim = contagem regressiva até QUARTA · 25/11 · 20H + "entre no grupo VIP". Direção: suspense (3 atos: segredo → revelação → clímax), letterbox, preto/amarelo, grão, silêncio de 1 s antes do "nunca mais vai ver".
- **Bloqueios:** (1) ElevenLabs recusou por pagamento pendente → pagar ou Cindy grava o áudio; Vitor vai mandar novos cortes da Cindy. (2) Disco C: ~1,5 GB livres → limpar Temp/caches antes de renderizar. (3) Higgsfield (3 dias grátis, conector https://claude-mcp.higgsfield.ai/mcp) não autenticou: erros "Server not found" e "incompatibilidade de conta"; Claude Code agora na conta Lingrow, login feito em janela anônima; falta reconectar pelo /mcp ou reiniciar. Plano B: gerar planos de cinema pelo Kie.ai.
- **Próximo:** confirmar Higgsfield → gerar plano de teste (lente macro no escuro) → voz → montar trailer → prévia ao Vitor antes de mandar nos grupos (BLACK RECORDE #04, IMERSÃO BLACK 100K, BLACK Tiger Liberada x2, CAMPANHA BLACK FRIDAY — ele decide quais).

## Atualização — 19/11/2026 (Claude Code, Orion → @analyst): 5 aulas de IA estudadas
- Vídeos do Alan Nicolas (sites com IA 28/10, parar de pagar software 09/11, segurança 11/11) e do Léo Soares (Black Friday com IA 04/11, IA no time comercial 11/11).
- Transcrições completas em `docs/aprendizados-ia/inbox/2026-11-19/` (yt-dlp, legenda automática). Resumos em `docs/aprendizados-ia/aulas/` (molde da aula do REA). Frames usados em segurança e software; nos outros 3 o download travou.
- Segundo Cérebro: 5 RESUMO em `B03/IA`, 5 TRANSCRIÇÃO em `B04/<autor> (transcrições)`, painel e log de 19/11 (commits do vault `b5164c2` → `fbf0a9a`).
- Ações sugeridas, nenhuma executada: (1) Black Máquina Óptica até 25/11: reativar base, plantão noturno no WhatsApp, mais ganchos nos criativos, auditoria mobile da página; (2) segurança: ataque simulado no arvex-crm/Viziom + trocar chaves da Railway + teto de gasto; (3) gatilho da Carol e recuperar perdidos de 90 dias; (4) prompt "Auditor da fatura".

## Atualização — 19/11/2026 (Claude Code, Orion → @dev): Radar de referências

- Pedido do Vitor: acompanhar todo dia os virais americanos e brasileiros por linha editorial, puxar os produtores de notícia, avisar notícia quente, mapear as referências que ele manda e mostrar tudo num site.
- No ar: https://radar-vs.vercel.app (abas Virais, Notícias, Minhas, Banco; filtros de linha e de país). Story `docs/stories/radar-referencias.story.md` (AC1–AC8 feitos).
- Peças: `concorrentes.json` com 26 perfis (13 BR, 13 EUA; campos pais/papel/linha) → `coletar.py` diário → `tools/radar/radar.py` (score = views ÷ mediana do perfil, classificação via `claude -p` sonnet, frescor inédito/batida, alerta WhatsApp máx. 2/dia, deploy Vercel). Tarefa `ARVEX Radar - diario` às 05:00. O maestro grava link de reel do Vitor em `07-Radar/fila.json` e o radar mapeia e responde.
- Próximo: AC9 (gerador: referência escolhida → roteiro no roteiro da manhã); acompanhar o 1º alerta real; Vitor corta ou acrescenta perfis.
- Disco C: com 3,9 GB livres. O radar apaga a mídia da coleta com mais de 3 dias.

## Atualização — 18/11/2026 (Claude Code): criativos da Black Máquina Óptica (Cindy)

- Live quarta 25/11 20h; página em `docs/lancamento-black-maquina-optica/pagina/` (sem VIZIOM por ora; adicionar depois).
- 3 criativos em vídeo com voz clonada da Cindy, todos na pasta do Drive "Cindy - Black Máquina Óptica" e enviados ao grupo "Tráfego mentoria Cindy": (1) máquinas/cinejornal 39 s; (2) "só mais um curso com desconto" 57 s (copy do sócio); (3) "essa Black Friday é pra você" 43 s.
- Molde do criativo 3 (`tools/video-recut/videos/2026-11-cindy-black-pra-voce/`): takes nativos sem upscale, push de câmera no render via `meta.json`, legenda frase a frase com quebras manuais. Commits e553ab2, 70d558c.
- Bloqueio recorrente: disco C: e RAM (6 GB) no limite; render com `--workers 1`, rodar em primeiro plano e fechar o Chrome. Apagar o cache `hyperframes-extract-cache` força novo download do Chrome.
- Pendente: Pixel e política de privacidade na página; confirmar com a Cindy a "condição que nunca ofereci antes".

## Atualização — 17/11/2026 (Claude Code): Ester abre a Viziom com a Cindy

- Tarefa do Windows `ARVEX - Cindy Viziom` (17/11 09:00, desperta o PC da suspensão) roda `tools/maquina/cindy_viziom.py`: 3 mensagens espaçadas para a Cindy (pergunta quem cria a conta), vigia as respostas por ~35 h, repassa cada uma ao Vitor na conversa "Você" e, se vier um número (texto, áudio ou cartão de contato), agradece a Cindy e escreve para a pessoa indicada. Estado e log locais (`.cindy-viziom.json`, `cindy-viziom.log`, gitignored).
- 11h03: Cindy respondeu "vai ser uma atendente" e mandou o cartão da Ótica Única (559293821887); a Ester já escreveu para ela. O script virou condutor (`claude -p` decide cada resposta: responder/aguardar/chamar o Vitor/concluído com nome+e-mail), roda ao logar, para ao concluir ou em 7 dias.
- 18/11: atendente disse ontem que a loja estava sem internet; Ester mandou retorno às 13h03. Vigia segue rodando (PID muda a cada login).
- 18/11: relatório de uso da Viziom (27 contas, 15 lojas novas desde 03/11, 9 ativas em 24 h) enviado ao grupo "Operação — VIZIOM" com planilha `SAASOPTICO/docs/relatorios/viziom-uso-2026-11-18.xlsx`. Achado: Josilene e Marinez vencidas em 17/11 seguem recebendo mensagens (bloqueio por vencimento a conferir); 5 vencem 18–19/11.
- Pendente do dia anterior: vídeo do Drive `DA8FBFDD…mp4` (Rick Rubin, bom gosto) não baixou por falta de RAM; pasta `02-Rascunhos/2026-11-16-video-drive/`.

## Atualização — 16/11/2026 (Codex): Evoque e Velar para o Amigo do Carro

- Bruto `Carros/Crus/IMG_3286.MOV` editado no molde vertical do cliente. Pausas encurtadas, fala preservada, exposição tratada a partir do HDR, clipes dos dois modelos e nota visual sobre o início da produção global do Evoque.
- MP4 de 51,87 s entregue em `Carros/Prontos/2026-11-16 Range Rover Evoque e Velar - fim de linha.mp4`. Conferidos quadros, fala, decodificação e MD5 remoto. Aviso de início e link final enviados pelo WhatsApp.
- Montagem em `tools/video-recut/work/2026-11-16-amigo-carro/` e story `docs/stories/amigo-carro-3286-2026-11-16.story.md`. Alterações locais, sem commit. Próximo passo: acompanhar o retorno sobre a entrega.

## Atualização — 13/11/2026 (Codex): Reel da BMW M4

- Revisão de luz solicitada pelo cliente. A conversão dos originais HDR recuperou detalhe no exterior e manteve a cabine legível. Os flashes foram suavizados. Versão de 23,6 s verificada por quadros e decodificação, atualizada no mesmo link com MD5 conferido e reenviada pelo WhatsApp. O cliente respondeu positivamente à mensagem da revisão, sem novo pedido de alteração.
- Briefing da venda verificado no WhatsApp. Reel vertical de 23,6 s com 18 planos dos 11 takes curtos, transições na batida, trilha instrumental e chamada para direct. O primeiro vídeo de 34 s foi deixado fora conforme o pedido.
- Entregue em `Carros/Prontos/2026-11-13 BMW M4 - Reel.mp4`. Decodificação, amostragem visual, áudio e MD5 remoto conferidos. O link foi enviado ao cliente pelo WhatsApp.
- Projeto editável em `tools/video-recut/work/2026-11-13-amigo-bmw/` e story `docs/stories/amigo-carro-bmw-2026-11-13.story.md`. Registro local, sem commit.
- A automação local Retornos do Amigo do Carro consulta a conversa a cada 30 min nesta sessão. Próximo passo: incorporar eventual pedido, verificar a versão, atualizar o arquivo e responder pelo WhatsApp.

## Atualização — 12/11/2026 (Codex): sistema de roteiros

- Pesquisa, desenho e curadoria inicial em `docs/conteudo/maquina/SISTEMA-DE-ROTEIROS.md`. Reaproveitar Maestro, coletor, fichas de referência e checagem de voz.
- Seis perfis para o piloto. O ranking histórico usa desempenho relativo ao próprio perfil e a seleção considera aderência a Negócios AI Native. Links enviados pelo WhatsApp têm prioridade editorial.
- Trabalho local. `npm test` e `git diff --check` passaram na revisão inicial. O projeto não define `lint` nem `typecheck`.
- Próximo passo: abrir story de implementação para ingestão de links e primeira leva de roteiros usando as referências salvas. Coleta diária e integração com WhatsApp ainda pendentes.

## Atualização — 10/11/2026 (Codex): revisão do financiamento CDC para o Amigo do Carro

- O cliente pediu a volta do exemplo de valores e da sequência de pagar a parcela do mês e antecipar a última. A revisão de 111,77 s preserva a fala completa e destaca os valores confirmados nas legendas originais.
- O arquivo de `Carros/Prontos` foi atualizado no mesmo link. Quadros, decodificação completa e MD5 conferidos. A versão corrigida foi enviada por WhatsApp depois das atualizações de andamento.
- Montagem em `tools/video-recut/work/2026-11-10-amigo-carro-2/revisao.py`, story e fluxo do cliente atualizados localmente, sem commit. Próximo passo: conferir o retorno no WhatsApp nas próximas revisões ou entregas.

## Atualização — 10/11/2026 (Codex): primeira versão do financiamento CDC

- Novo bruto de `Carros/Crus` editado no molde da Oroch, com transcrição local, clipes do acervo e cartões para o exemplo de antecipação. Foram cortadas as estimativas de desconto que variam por contrato.
- MP4 de 30,83 s entregue em `Carros/Prontos/2026-11-10 Financiamento CDC - antecipar parcelas.mp4`. Validação por quadros, decodificação completa e comparação do MD5 local e remoto.
- Aviso com o link enviado ao cliente pelo WhatsApp e localizado no histórico da conversa.
- Montagem e mídia em `tools/video-recut/work/2026-11-10-amigo-carro-2/`. Story `docs/stories/amigo-carro-cdc-2026-11-10.story.md` e registro do cliente atualizados localmente, sem commit. Próximo passo: revisar a entrega se houver pedido de ajuste.

## Atualização — 10/11/2026 (Codex): Oroch para o Amigo do Carro

- `Carros/Crus/IMG_3121.MOV` editado com o molde GWM/Jetour. Transcrição local, legenda reconstruída e imagens oficiais da Oroch e da Niagara. A comparação com a Strada saiu para concentrar o corte na despedida da Oroch.
- Entregue em `Carros/Prontos/2026-11-10 Renault Oroch - fim de linha.mp4`. MP4 de 40,10 s, vertical 1080 × 1920, conferido por quadros e decodificação completa. MD5 local e remoto coincidem.
- Montagem e mídia em `tools/video-recut/work/2026-11-10-amigo-carro/`. Registro em `docs/clientes/amigo-carro/README.md` e story `docs/stories/amigo-carro-edicao-2026-11-10.story.md`. Alterações do repositório locais, sem commit.
- O aviso com o link foi enviado pelo WhatsApp cadastrado e consta no histórico da conversa. Aguardar retorno.
- Próximo passo: revisar a entrega no Drive se houver pedido de ajuste.

## Atualização — 09/11/2026 (Codex): prioridades da Karen

- O radar agora usa a ordem de grupos da configuração local antes de limitar o WhatsApp a seis resultados. As duas prioridades e a ficha ficam em `docs/pessoal/`, fora do Git.
- A Karen passou a incluir o Skyscanner na comparação pelo navegador. Foram consultadas uma busca com datas e uma página pública de rota. Os alertas automáticos continuam usando as fontes já configuradas.
- Validação: ordem e limite confirmados com envio simulado. O log de hoje registra as duas rotinas. Alterações locais, sem commit. Story `docs/stories/karen-prioridade-domestica.story.md`.
- Próximo passo: definir origem, janela e tipo de viagem da segunda rota para monitorá-la por data.

## Atualização — 09/11/2026 (Codex): automações sem sessões retomáveis

- Objetivo: manter a Máquina de Conteúdo e o clone do WhatsApp em operação sem criar novas sessões automáticas para o Codex importar.
- Aplicado localmente: `tools/maquina/maquina.py` e `tools/maquina/clone/clone.py` passam `--no-session-persistence` nas quatro chamadas `claude -p`. Story `docs/stories/automatic-claude-session-persistence.story.md` em Ready for Review. Sem commit ou publicação.
- Validação: a CLI instalada reconhece a opção, os arquivos Python compilam e a simulação das quatro chamadas preservou os retornos, os demais argumentos e a repetição da pesquisa. `npm test` e `git diff --check` passaram. Os scripts npm `lint`, `typecheck` e `build` não existem no projeto.
- Operação: as duas tarefas existentes do Windows foram reiniciadas fora de processamento com subprocessos e confirmadas em execução com novos processos. Não foi disparada rodada manual para teste.
- Próximo passo: seguir usando os chats de trabalho e consultar os arquivos de saída ou os logs das automações quando necessário. Se reaparecerem entradas na lateral, conferir se são sessões históricas importadas ou se têm outra origem.

## Diagnóstico — 09/11/2026 (Codex): sessões repetidas do clone

- Objetivo: explicar as entradas repetidas no histórico mostradas pelo usuário.
- Confirmado: `tools/maquina/clone/clone.py` inicia `claude -p` em `decidir`, `abertura` e `puxar_assunto`, sem desativar persistência ou retomar sessão. Os dois prefixos de prompt coincidem com os títulos da captura. `puxar_assunto` permite até três tentativas.
- Validação somente de leitura: código e `claude --help` local; a CLI oferece `--no-session-persistence` para o modo print. Nenhuma automação ou envio foi executado nesta análise.
- Decisão: somente diagnóstico solicitado; código e histórico preservados. Sem commit e sem bloqueio para a explicação.
- Próximo passo possível: caso solicitado, desativar a persistência dessas chamadas automáticas para evitar novas entradas no histórico.
- Complemento: o clone inicia o Claude na pasta temporária `clone-vitor`, fora de ARVEX. A inspeção local encontrou 95 arquivos de sessão nessa pasta de projeto no histórico do Claude. O seletor `/resume` filtra pelo diretório por padrão e `Ctrl+A` amplia a lista para todos os projetos, conforme a documentação oficial. Validação somente de leitura, sem alteração no clone.
- Barra lateral do Codex: 41 entradas com título do clone e diretório `clone-vitor` foram arquivadas e conferidas no histórico arquivado. Os IDs foram gerados em uma janela de aproximadamente três segundos em 30/10, e há sessões posteriores só no Claude. A evidência é compatível com uma importação em lote. Sem alteração de código ou commit. Próximo passo apenas se novas entradas reaparecerem: investigar o gatilho de importação antes de mexer na persistência do clone.
- Organização acordada para a continuidade: concentrar ajustes e acompanhamento no chat existente, renomeado para `Clone do WhatsApp` e conferido na seção de fixados do Codex. Usar o arquivo de log do clone para as execuções automáticas. Nenhuma mudança na automação.
- Conferência após relato de itens ainda visíveis: a lista ativa do Codex tem apenas o chat fixado para o clone, as 41 entradas repetidas constam no arquivo e não há títulos correspondentes nos chats ativos do ChatGPT. A tela ainda não foi confirmada. Próximo passo: reabrir o aplicativo e, se persistir, identificar o título ou a seção que aparece na barra lateral.
- Limpeza ampliada após novas capturas: arquivadas 179 rodadas importadas da Máquina de Conteúdo com o título `Quem executa esta etapa`, identificado em `tools/maquina/maquina.py`, e uma ativação vazia do AIOX. Oito chats importados com trabalho foram renomeados por assunto. Conferido no Codex: 180 arquivos, oito novos títulos, nenhum dos títulos genéricos na lista ativa e `Clone do WhatsApp` fixado. Sem alteração de código, automação ou commit. Se novas rodadas voltarem à lateral, investigar a importação e decidir se as chamadas automáticas precisam manter histórico no Claude.

## ▶ RETOMAR AQUI — 03–09/11/2026 (Claude Code, Orion): gestão, Segundo Cérebro e oferta Viziom

- **Missões escritas para as sessões de cada repositório:** `SAASOPTICO/docs/missoes/2026-11-03-contas-teste-onda1.md` (contas de teste e WhatsApp, com o gate de RLS) e `AIOX/lingrow-app/docs/missoes/2026-11-03-idiomas-e-pagamento.md` (pagamento e KO/ES).
- **Segundo Cérebro** (`Documents/SecondBrain`, repo git local, commits feitos):
  - Cada projeto tem 📍 Painel + 🧠 Inteligência.
  - Projeto EUA criado. Placar 90 dias em `A02/🧭`.
  - B03 e B04 divididos em subpastas por tema. Dr. Alex arquivado.
  - Log: `C01 Claude Obsidian/logs/2026-11-05.md` e `2026-11-06.md`.
- **Decisão do Vitor (06/11, "a princípio"):** o SaaS VIZIOM é a captação e a oferta é a implementação ARVEX na ótica. Registrada no vault e nas memórias.
- **Oferta "Ótica Nativa"** em `SAASOPTICO/docs/comercial/oferta-ai-native-2026-11/` (01-mercado = Competitive Intel, 02-oferta = Offer Strategist):
  - Degrau 1: SaaS a R$397/mês (Black: 1º mês R$1).
  - Degrau 2: implantação R$2.500.
  - Degrau 3: operação R$997/mês.
  - Garantia de entrega: IA no ar em 48h e reativação em 7 dias.
- **Pendentes do Vitor:**
  - Oferta: (a) Black com trava de 20 vagas, (b) quem entrega (recomendação: IA + Vitor), (c) Cindy só no software, (d) divisão de receita VIZIOM × ARVEX.
  - Revisão binária do conteúdo amplo marcada para 11/11.
- **Próximo:**
  - Construir as 3 peças que faltam (resumo da manhã → follow-up de orçamento → pós-venda), estimativa de 3–5 dias. Ofereci escrever a missão para a sessão do Viziom; ele ainda não respondeu.
  - Em paralelo, 3 conversas de validação com donas de ótica.
  - Pré-requisitos da Black até 20/11: falha de segurança fechada, API oficial testada, confirmação com o BSP.

## ▶ RETOMAR AQUI — 06–09/11/2026 (Claude Code, Orion → Karen): assistente pessoal

- **Estado:** Karen (`/Pessoal:agents:karen`, `squads/pessoal`) no ar. Tarefas do Windows `Karen-radar` (30 min) e `Karen-passagens` (8h/14h/20h) rodando sem erro; log em `docs/pessoal/karen.log` (dados pessoais só em `docs/pessoal/`, gitignored).
- **Ferramentas:** `tools/pessoal/passagens.py`, `hospedagem.py` (busca `rio-hostel` nova, com termos excluídos), `radar.py`; aviso por `tools/maquina/zap.py`.
- **Limites:** Skyscanner e API do Hostelworld bloqueiam robô (não contornar); contas de milhas só consulta com o Vitor logado.
- **Pendentes:** confirmar se o WhatsApp de queda do Canadá (20h de 06/11) chegou; Vitor ainda vai confirmar a "demanda real" (leitura: turnê EUA → Canadá → Europa com orçamento baixo + assistente da vida pessoal). Ele recusou, por ora, MCO e vigilância de hospedagem.

## ▶ RETOMAR AQUI — 06–09/11/2026 (Claude Code, Orion → Téo/editor): conteúdo da semana

- **Publicados:**
  - Story "Errei, é que é tanta coisa, meu chefe" (áudio + player): `02-Rascunhos/2026-11-05-errei-chefe/`.
  - Story "O segredo é só não largar o osso" (foto P&B dele): `02-Rascunhos/2026-11-06-nao-largar-o-osso/`.
  - Reel Thiel/Girard (arquivo dele, edição no formato da referência): https://www.instagram.com/reel/DfY5iWkDxhS/ — `02-Rascunhos/2026-11-06-thiel-competicao/`.
  - Story Batman jazz (take + trilha "Batman's Solitude", sem frase): `02-Rascunhos/2026-11-06-batman-jazz/`.
  - Reel "Ambição obsessiva + leveza é rara" (ref. Jude Fredman, Verstappen): https://www.instagram.com/reel/DfeLvwkiQwS/ — `02-Rascunhos/2026-11-07-ambicao-brincadeira/` (`montar.py C`, música da ligação em loop, voz −15 LUFS / música −33).
  - Reel sem voz "Agradeço o conselho, mas eu vi aonde ele te levou." (take 8AE6 + faixa branca): https://www.instagram.com/reel/DfgIsoyme3d/ — `02-Rascunhos/2026-11-09-agradeco-conselho/`.
- **Decisões/lições:**
  - Story = 1080×1920 exato, texto em y 250–1670.
  - Título no estilo da casa (Arial fina caixa alta); na ambição ele quis 2 linhas "AMBIÇÃO OBSESSIVA + LEVEZA / É RARA".
  - Imagens de terceiros: Commons com licença + CREDITOS.txt; nada de nudez (Atlas cortado).
  - Legenda padrão: só @vitorsimoesb + hashtags.
  - Sem voz: referências boas em @fealvessn e @viniciusareb (vídeos 5–15 s, frase na tela). Frases guardadas: "Esse mês eu não saio… Me chamaram:", "Quando perguntam o que eu faço… trabalho com internet", "POV: teus amigos também têm empresa…".
- **Pendentes:**
  - Proposta de escala (3 faixas: Revelação 3/sem, Fala rápida 2/dia, Sem voz/story 1–2/dia; gravação em lote 2×/sem; gerador a partir de referência) — esperando as 3 decisões dele.
  - Plano Instagram + newsletter (`docs/conteudo/PLANO-INSTAGRAM-NEWSLETTER-2026-11.md`) — 5 decisões dele.
  - Métricas dos reels da semana; Costco sem voz sem take; apagar 2 stories antigos da API.
  - Aviso: o client_id compartilhado do rclone vai parar de funcionar em 2026.

## ▶ RETOMAR AQUI — 01/11/2026 (Claude Code, Orion → Rui/Halbert): Rockefeller + story

- **Publicados:**
  - Story "Esse é abençoado." (foto da TV com F1, `Imagens stories /IMG_6166.JPG`): https://www.instagram.com/stories/vitorsimoesb/4021130105333509392. Notas em `02-Rascunhos/2026-11-01-story-abencoado/NOTAS.md`. Postado já em 1080×1920 (redução feita por nós, Lanczos q95).
  - Reel "Rockefeller" (01/11 23h24): https://www.instagram.com/reel/DfOOtEGkjue/. Publicado o arquivo DELE, `Prontos/4BED0D44…mp4` (nossa v4 + som de fundo que ele pôs).
- **Lição do Vitor:** "o vídeo de ontem (apetite, edição zero) não funcionou, foi muito ruim sem edição". Voltar ao **molde tradicional** (`montar.py` + `edicao.json`):
  - topo `seq` começando na foto da pessoa citada e trocando por foto e vídeo;
  - frase fina em cima;
  - legenda palavra por palavra;
  - laterais em dupla.
- **Ajustes que ele pediu no Rockefeller (vale para os próximos):**
  - sem tela cheia;
  - sem música (o som de fundo ele mesmo põe);
  - imagem do topo tem que ser forte (servidor cheio de disco = fraco; trocou por Larry e Sergey jovens);
  - frase menor, sem ir de ponta a ponta: chave nova `"titulo_tam": 42` no `edicao.json` (commit 4726d8e).
- **Headline:** quando ele pergunta ("e se for X?"), só opinar, NÃO aplicar. A escolhida foi "O MAIS RICO DO PETRÓLEO NÃO CAVAVA POÇO." (padrão paradoxo; "não cavava" em vez de "nunca cavou", por precisão).
- **Legenda de post nova:** `Siga: @vitorsimoesb` + linha em branco + `#empreendedorismo #empreender #negocios #founder`.
- **Arquivos:**
  - pasta `02-Rascunhos/2026-11-01-rockefeller/` (edicao.json, edicao-v1.json, CREDITOS.txt, legenda.txt);
  - mídia em `tools/video-recut/videos/2026-11-rockefeller/`;
  - transcrição corrigida em `tools/video-recut/work/2026-11-01-rockefeller/limpeza/palavras-editado.json` (backup `-turbo`).
- **Pendentes:**
  - 07/11: comparar métricas de sal × apetite × Rockefeller.
  - Roteiro Jobs (não gravado).
  - Disco C com ~6 GB livres.
  - Avisar o Vitor que o client_id compartilhado do rclone vai parar de funcionar em 2026.

## ▶ 29/10/2026 (Claude Code, Orion): estudo de IA — aulas do Alan

- **Onde fica:** `docs/aprendizados-ia/`. O ciclo é: material cru em `inbox/` → resumo em `aulas/` (resumo + o que muda para o Vitor + 1 ação). Nome dos arquivos: `AAAA-MM-DD-alan-tema.md`.
- **Nova:** `aulas/2026-10-29-alan-engenharia-reversa-rea.md`, live de engenharia reversa com REA. Tem 5 formas de fazer engenharia reversa; para o Vitor serve "modelar o padrão, não copiar". As táticas de driblar recusa da IA estão marcadas como "não adotar".
- **Ações pendentes:**
  - (1) Gerar de novo as chaves que passaram pela Railway, que vazou (Carol/Epic 3). Precisa do Vitor no painel.
  - (2) VZ-18: o Vitor escolhe 1 CRM de ótica concorrente para a 1ª análise com o REA.
  - Obs.: o MCP `rea` deu timeout em 29/10; reconectar antes.
- **Próximo:** o Vitor vai mandar mais aulas do Alan. Seguir o mesmo formato.

## ▶ 30-31/10/2026 (Claude Code, Orion → Téo/Halbert/Rui): marca pessoal

- **Publicados:**
  - "Comer sal" (Aristóteles, edição pesada): https://www.instagram.com/reel/DfI3JlZjXLL/
  - Frase "nível de informação" (arquivo dele): https://www.instagram.com/reel/DfI79QMD1TS/
  - Story "Sexta flui melhor"
  - "Apetite pelo impossível" (formato Luana: tomada única + frase fixa, sem música, sem imagem): https://www.instagram.com/reel/DfLpcgNDiwV/
- **Em 07/11:** comparar "sal" (edição pesada) × "apetite" (edição zero) com `insta.py posts`, olhando tempo médio assistido, compartilhamentos/salvamentos e views contra a mediana.
- **Roteiros em `banco-pautas/`:**
  - `roteiro-jobs-apple-hoje.md`: série "visão", ainda não gravado.
  - `roteiro-comer-sal-junto.md`: gravado e publicado.
  - `roteiro-apetite-impossivel.md`: v3 vigente, gravado e publicado.
- **Regras novas:**
  - O formato "visão/especulação" aceita IA como assunto. Ver memória `feedback_visao_especulativa_ia`.
  - Quando ele pede para comentar, eu só comento.
  - Story de foto: preto puro, texto dentro da foto e foto sem retoque. Prévia vai como documento no WhatsApp.
  - Layout "Alexandre": imagem fixa em cima à esquerda e frase fixa no peito.

## ▶ 30/10/2026: reels publicados

- **"Arquivos chatos":** https://www.instagram.com/reel/DfHAuX0giis/ (04h08).
- **Zappos sem voz:** https://www.instagram.com/reel/DfH4jQXgbOo/ (~12h). Notas em `02-Rascunhos/2026-10-30-zappos-pagar-pra-sair/NOTAS.md`.
- **Temas sem voz ainda livres:** Southwest (salada), Nordstrom (pneu), Ferrari (um carro a menos), Costco (legenda narrativa pronta em `banco-pautas/sem-voz-costco-cachorro-quente.md`, precisa ir para texto corrido).

## ▶ RETOMAR AQUI — 30/10/2026 (Claude Code, Orion): Cindy pós-evento + clone no WhatsApp

- **Acelerador Ótica Magnética** (vendido no fim da Black Recorde, 28/10): mensagem de abertura das aplicações enviada nos grupos com foto da Cindy. Texto final e cadência até o fechamento na seção 7 de `docs/lancamento-black-recorde/mensagens-grupos-evento.md`. Usar "aplicação", nunca "candidatura". Pendentes: data de fechamento e próximas mensagens (30/10 12h objeção "já paguei mentoria"; 20h decisão em dupla).
- **Clone do Vitor nos grupos** (`tools/maquina/clone/`, atualizado 31/10): tarefa "ARVEX Clone - grupos" rodando. Teste de 30/10 no Times Square: abertura 8h12, respostas curtas, 1 erro ("Gandaia de segunda a sexta", o Vitor apagou → regras novas: rolê combinado = chamar; sem piada que insinua fato; 30 min entre respostas; máx 2/hora; 3 espontâneas/dia). Novo: **puxar assunto** 1x/dia (13–22h, grupo parado 3h) com gancho real pesquisado na web (Palmeiras primeiro), estilo cru — estudo de 217 quebras de silêncio dele. **O Vitor SAIU do Times Square em 31/10**: o clone "puxou assunto" às 20h41 sem entregar (a API não dá erro fora do grupo) → Times Square DESLIGADO no config. Líderes Mentoria também desligado. Hoje o clone roda sem nenhum grupo ativo.
- **Pendências do clone:** detectar "não estou mais no grupo" antes de enviar (evitar aviso falso); decidir com o Vitor se volta a algum grupo; mover para a VPS.
- **WhatsApp no SAASOPTICO:** `SAASOPTICO/tools/whatsapp/zap.py` (cópia do zap.py, mesma chave via setx), commit `f2d82e7` lá + memória do projeto.
- **Disco C: encheu em 30/10** (0 MB): limpos Temp + cache Chrome/npm → 6,7 GB livres. Não mexido: Downloads (36 GB) e a imagem da VM do app Claude (9,2 GB). Mídias grandes do repo (mp4/wav em `output/` e `tools/video-recut/videos/`) ficam fora do git, só no disco.

## ▶ RETOMAR AQUI — 29/10/2026 noite (Claude Code, Orion → Rui): reel "arquivos chatos"

**Roteiro aprovado e gravado.** Arquivo: `docs/conteudo/banco-pautas/roteiro-arquivos-chatos.md`, versão v5 vigente.
- Gancho: "Tem laboratório de IA pagando até quatro milhões de dólares por aquela pasta que ninguém abre na tua empresa".
- Fonte: blog oficial da Handshake, US$ 100K a US$ 4M.
- Fecho: "você vendia?". Não tem "comenta MANUAL" em nenhum lugar.
- Pauta veio do Bernardo Precht (`De1Z2vHE5ni`). O Vitor reprovou antes: "três coisas que o Claude faz pra mim" e "três assistentes".
- Regra nova: roteiro sem as obras dele como prova (`memory/feedback_roteiro_sem_feitos_dele.md`).

**Edição (Rui), no estilo do reel do Fabiano `DfFSOeODLJV`:** tela dividida + pixel art + pílula de legenda monoespaçada.
- Estratégia: `02-Rascunhos/2026-10-29-arquivos-chatos/ESTRATEGIA-EDICAO.md`.
- Bruto do Drive `6E31C50B…mp4` (134 s) → decupagem manual de 89,8 s em `tools/video-recut/work/2026-10-29-arquivos-chatos/corte/cortar.py`, ficando sempre a última tentativa. Validada retranscrevendo com large-v3.
- Montador: `build.py` no mesmo diretório (`previa <tempos>` / `render`). Final em `02-Rascunhos/2026-10-29-arquivos-chatos/final.mp4`.
- Fontes novas em `tools/video-recut/assets/fontes`: JetBrains Mono, Silkscreen e Press Start 2P (todas OFL).

**v2 (30/10, enviada no WhatsApp e no Drive `Prontos/2026-10-29-arquivos-chatos-v2.mp4`):**
- Os 7 cortes do Vitor (repetições que eu não tinha pegado), aplicados por alinhamento de áudio. Ficaram em `corte/cortes-vitor.json` e `corte/limpo2.mp4`.
- Headline na abertura: "4 MILHÕES PRA VOCÊ LIBERAR O ACESSO À SUA EMPRESA".
- Tela dividida estilo Elias: sombra de 280 px, sem linha.
- Mídia híbrida: vídeos reais em `reais/` (The Office, Anthropic, Google, CBS/OpenAI), interfaces e 5 cenas de pixel.
- Legenda da casa: Segoe UI Semibold 68, y 1470.
- Montador: `build2.py`.

**v3 (30/10, enviada no WhatsApp e no Drive `Prontos/…-v3.mp4`, 80,6 s):**
- Abertura no molde da casa: inserção 540×400 + título fino.
- Decupagem nova a partir do bruto (`corte/cortar3.py` + respiros, gerando `limpo4.mp4`): não engole fim de frase e não deixa espera.
- Fora: "É sério, quatro milhões", o "Quatro milhões" solto e a comparação do funcionário.
- Cenas ancoradas na fala. Montador: `build3.py`.

**PUBLICADO 30/10 04h08:** https://www.instagram.com/reel/DfHAuX0giis/ (v6 com a música dele). Aprendizados em `02-Rascunhos/2026-10-29-arquivos-chatos/NOTAS.md`.
- Disco C: com ~0,7 GB livre. A limpeza do cache npm/temp foi bloqueada pelo auto mode, e o Vitor autorizou liberar espaço.

## ▶ RETOMAR AQUI — 29/10/2026 (Claude Code, Orion + Téo/Halbert/Rui): marca pessoal

**Publicados 27-28/10** (notas em `docs/conteudo/maquina/03-Publicados/`):
- Reel Toyota andon (formato Fabiano: take sem fala P&B + fato na tela + "(o motivo tá na legenda)") — DfAyQmOH1FI.
- Reel "fingir" v3 — DfDXrQ8EyS5.
- Reel "cinco anos" (custo afundado, Arkes e Blumer 1985) — DfDlYTDDtmv. Editado no molde da casa (montar.py + edicao.json); a v1 simplificada foi reprovada → regra em `memory/feedback_edicao_usar_molde_casa.md`. Arquivo final com música foi do próprio Vitor.
- Stories: futebol e misericórdias.

**Em andamento:** novo reel formato Fabiano SEM voz. O Vitor escolhe o take; ofereci 3 temas para a frase de tela + legenda longa terminando em pergunta: (1) Costco, combo US$ 1,50 desde 1985 + Jim Sinegal (recomendado); (2) Ferrari, "um carro a menos"; (3) McDonald's, imóveis/Harry Sonneborn. **Sem escolha.** Conferir fonte primária de todo número antes de escrever. Modelo de legenda: `03-Publicados/2026-10-27-toyota-andon/legenda.txt`. Hashtags atuais: #empreendedorismo #empreender #negocios #founder.

**Abertos:** escolha A/B do roteiro Ford ($5/dia; conferir a cena da mangueira); POV B da varanda; roteiro Lincoln/Darwin/Franklin; rotina da manhã (@dev); registro de DMs/calls para revisão de 11/11; ponte WhatsApp↔Claude esperando o "sim"; trocar client_id do rclone; apagar do Drive as v1/v2 de "cinco anos" só se ele pedir.

## ▶ RETOMAR AQUI — 27-29/10/2026 (Claude Code, Orion → Gage): QG do ecossistema

**Feito:**
- Recap das frentes (marca pessoal, ARVEX, Lingrow, Viziom) e respostas sobre GitHub (conta `thelingrow-cyber`, repos de terceiros usados).
- Briefing "Operação Black Recorde" analisado; 5 entregáveis oferecidos (landing, criativos, roteiro do workshop, checagem do nome, comercial pós-evento), **sem escolha do Vitor**. Alerta: o pilar "ferramenta de disparos" conversa com o Viziom.
- Limpeza de disco: ~9,6 GB movidos para a Lixeira (vídeos soltos de Downloads > 3 dias + `Downloads/Instaladores`). **O Vitor precisa esvaziar a Lixeira.** Ainda dá para limpar: Compactados (4,8 GB), Downloads/Videos (24 GB), Temp (0,9 GB), `.wav` em `output/`.

**Em andamento — item 4 (@devops), NADA aplicado ainda:**
- (a) Troca da chave global da Evolution: chave nova gerada e guardada na env var do usuário `EVOLUTION_API_KEY_NEW` (nunca impressa). Falta o Vitor rodar no terminal da Hostinger `docker service update --env-add AUTHENTICATION_API_KEY=<nova> evolution_evolution_api` (antes confirmar o nome da env). Depois, eu: testar a chave, atualizar o secret `EVOLUTION_API_KEY` do Supabase (`sgeoikzyahhdrncesbpn`, via Management API), copiar `_NEW` → `EVOLUTION_API_KEY` local, testar `zap.py`; o Vitor cola a chave na credencial do n8n. Atualizar também o arquivo da stack, senão um redeploy volta a chave antiga.
- (b) Repos `thelingrow-cyber/-arvex-crm` e `thelingrow-cyber/lin` → privados: o Vitor faz no GitHub (Chrome não está logado). Não mexer em `privacy-policy` (App Store). Depois conferir arvex-crm.vercel.app.

**Pendentes do Vitor:** escolher entregáveis da Black Recorde; sincronizar BACKLOG/OF-10; 2 respostas do Viziom (aprovar mensagem; quem agenda as conversas).

## Black Recorde (Cindy) — 29/10/2026, sessão Claude encerrada

- Evento foi ajustado de 27/10 para **28/10, 20h**, e já aconteceu. A aula vende um acompanhamento (não prometer "plano pronto" nas mensagens).
- Mensagens de grupo do evento (prova R$ 103.679,68, amanhã, hoje, 1 hora, ao vivo) em `docs/lancamento-black-recorde/mensagens-grupos-evento.md`.
- Criativos B16, B17, B19 e B20 no Drive "Cindy - Black Recorde - Criativos"; B17/B19/B20 falam "dia vinte e sete" na narração (desatualizados após a mudança de data).
- Voz clonada: padrão em `memory/feedback_voz_clonada_natural.md` (bloco único, sem acelerar). Dashboard Looker com 9 de 12 cartões quebrados (sem gasto/CPL).
- Pendências: claims da Cindy (B16, B17, B19), preço nas etiquetas dos takes, Kie.ai sem saldo, push via @devops.

## Objetivo ativo — 28/10/2026: dossiê Fábio Hansen

Estudar o autor do Reel `DdbwbqdKmil`, no padrão dos dossiês anteriores, e extrair estrutura aplicável à marca pessoal. A iniciativa anterior de edição foi encerrada com a v3 publicada; histórico preservado abaixo.

## Estado atual — pesquisa entregue

- Dossiê em `docs/conteudo/banco-roteiros/players/fabio-hansen/ESTUDO.md`; inventário dos 16 em `ANEXOS.md`; fontes/método em `FONTES.md`. Todos os 16 lidos/classificados; nove folhas visuais inspecionadas. Story `docs/stories/dossie-fabio-hansen-2026-10-28.story.md` Ready for Review, amostra limitada explícita.
- Identificado @fabiohansen, consultoria de marca pessoal. Principal mecanismo candidato: decisão ou observação concreta antes da explicação, depois aplicação profissional. Três quizzes semelhantes tiveram 233.151, 12.155 e 1.613 views; não há garantia de repetição. A Origem 158.055; academia 69.317. Três maiores concentram 91,8% das views observadas.
- Três briefings para o Vitor na seção 8: escolha entre fluxos para revelar dependência do dono, auditoria de gargalo real, referência cultural para execução versus decisão. Sem mudança automática da grade.

## Decisões — pesquisa Fábio

- Alvo de 50 não atingido: coletor retornou 16; nova tentativa de ampliar recebeu HTTP 402 de cobrança. Nenhum pico histórico independente obtido. Dossiê não afirma varredura completa nem pede nova cobrança.
- Mediana bruta 1.905; 2.675 nos 13 com pelo menos três dias; sensibilidade de versões 2.846,5 em 12. Views baixas não identificam trial reprovado; post antigo de 396 permanece na base. Usar `resumo-auditado.json`, não as inferências automáticas de `resumo.json`.
- Corrigida no estudo de ganchos a proibição absoluta de relato pessoal: descoberta própria com evidência visual é contraexemplo. Separar estilo de mecanismo e contagens observadas de causalidade.
- Quiz público PERCEP inspecionado sem envio de formulário; preço, atendimento e conversão não verificados. Não reproduzir roteiros completos na entrega.

## Commits relevantes — pesquisa Fábio

Sem commit/push; HEAD observado `baded79`; alterações preexistentes preservadas. Além da pasta do player e ficha do Reel, atualizados `DOSSIE-ROTEIROS.md`, `ESTUDO-GANCHOS.md`, `players/SINTESE-FORMATOS.md`, story e este handoff. Nenhuma afirmação de recebimento no Cloud.

## Validação — pesquisa Fábio

Auditoria confirmou cobertura 16/16, transcrições, métricas recalculadas, nove folhas, ficha preenchida e links locais dos documentos. `npm run lint` e `npm run typecheck` tentados: scripts ausentes na raiz. `npm test` passou: integridade do handoff, referências e ausência de padrões de segredo. Nenhum código de produto alterado.

## Bloqueios e riscos — pesquisa Fábio

Coleta maior limitada pelo HTTP 402; entrega disponível com 16. Sem retenção, mídia paga, compartilhamentos, vendas ou alcance com mesma idade. Versões semelhantes não são observações independentes. Fontes de alegações científicas dos Reels não foram auditadas como fatos; verificar antes de reutilizar essas alegações.

## Próximo passo recomendado — pesquisa Fábio

Vitor ler as comparações e os três briefings. Se escolher uma direção, escrever um roteiro próprio a partir de artefato/fato verificável e medir no sétimo dia. Nenhuma publicação ou mensagem externa solicitada por esta pesquisa.

## Como retomar — pesquisa Fábio

Abrir o ESTUDO.md e FONTES.md na pasta `fabio-hansen`. Dados em reels/perfil/classificacao/resumo-auditado JSON; scripts locais auditam métricas e geram anexos. Folhas e coleta bruta no cache `tools/roteiros/work/estudo/fabiohansen/`. Não repetir chamadas pagas para ampliar sem necessidade definida.

## Retomada Codex — 28/10/2026: vídeo do Drive com limpeza de pausas

- **V3 PUBLICADA:** usuário pediu reduzir imagens/headline e autorizou postar nesta conversa. Reduzidos largura das imagens 900→800 px e headline 68→60 px. Música/voz mantidas com hash idêntico. Reel confirmado published por consulta GET da Zernio: https://www.instagram.com/reel/DfDXrQ8EyS5/ (post ID `6ae26538191365efca60876a`). Final `videos/2026-10-28-fingir-v2/2026-10-28-fingir-musica-headline-v3.mp4`, 35,572 s, 29.968.638 bytes, 1080×1920/30 fps. Validado e salvo também em Prontos no Drive. Arquivos `publication-v3.json`, `publication-request-v3.json`, `publish_v3.py`, `validate_v3.py`, `validation-v3.json` e `contact-v3.jpg` no projeto. Item R90 substituído no fluxo local para impedir publicação duplicada; próxima ação somente se usuário solicitar ajuste. Story marcada Done. Sem commit/push.

- Revisão v2 concluída: fonte correta encontrada em `Prontos/8E65D8F0-627B-4A82-AAA3-D1A616F81A6B.mp4`, 35,566667 s, enviada às 16h22, com música e legendas incorporadas. Usuário confirmou tratar-se do vídeo sobre fingir. O arquivo de 56 s era outro roteiro e não foi usado. Projeto `videos/2026-10-28-fingir-v2/`: scripts vigentes `prepare_top.py`, `render_v2.py`, `validate_v2.py`; os scripts copiados `build.py/plan_cuts.py/validate.py` não são usados nesta revisão.
- Visual v2: duas imagens fornecidas lado a lado cobrem integralmente atleta; headline literal “quanto mais você finge, menos você finge.” abaixo delas e sobre o alto do boné (posição autorizada), rosto livre. Música/voz/cortes/legendas da fonte mantidos. Áudio SHA-256 idêntico ao recebido; MP4 decodificado sem erros, HyperFrames lint zero erros/avisos, quatro quadros finais inspecionados; Rui revisou o layout.
- Entrega v2: `2026-10-28-fingir-musica-headline-v2.mp4`, 35,572 s, 29.310.661 bytes, 1080×1920/30fps H.264/AAC. Drive confirmado com MD5 igual ao local: https://drive.google.com/file/d/1USRa2EwT-9cTxELW99offv85lGmSGdWM/view . Problema observado na própria fonte: distorção do rosto em transição perto de 21 s, também presente na revisão; explicitamente sinalizado ao usuário no WhatsApp antes de aprovar.
- Histórico da aprovação v2: prévia/legenda foram enviadas ao WhatsApp como R90. Autorização posterior no Codex para reduzir e publicar substituiu essa etapa; item antigo desativado e v3 publicada diretamente. Pacote `docs/conteudo/maquina/02-Rascunhos/2026-10-28-codex-fingir-v2/` atualizado com final.mp4 da v3. Nenhum agendamento pendente das versões anteriores.

- Objetivo: editar o vídeo novo do Drive com uma foto no topo e legendas; depois usuário solicitou agentes de edição para depurar pausas, repetições e falsos começos.
- Estado: final local `videos/2026-10-28-drive-insercao-unica/fingir-insercao-legendas-cortado.mp4`, 38,066 s, 1080×1920/30 fps, H.264/AAC, 47.632.860 bytes. Story `docs/stories/video-fingir-insercao-unica-2026-10-28.story.md` Ready for Review.
- Decisões: Rui/editor auditou independentemente; não há frase refeita, gancho repetido é intencional. Retirados 5,3 s em 12 intervalos de pausa/cauda. Todas as palavras da transcrição preservadas; legendas remapeadas, “escolher” realinhado após pausa longa. Uma foto de treino Ali/Rahaman e legenda branca no peito; sem música ou demais inserções.
- Arquivos/commits: projeto na pasta acima, com BRIEF, build.py, plan_cuts.py/cuts.json, transcrições, revisao-rui.md, captions, validate.py/validation.json, contact-sheet.jpg e créditos. Primeira montagem integral e fonte preservadas. Sem commit/push/publicação; alterações preexistentes preservadas, HEAD observado `baded79`.
- Validação: decodificação integral sem erros, duração de áudio/vídeo consistente, oito quadros inspecionados, igualdade textual das 112 palavras em 108 eventos. HyperFrames lint zero erros/avisos; exportação real via FFmpeg. npm lint/typecheck ausentes; npm test no fechamento.
- Bloqueios resolvidos: envio ao Groq rejeitado pela revisão automática; transcrição feita localmente. Atualização de skills HyperFrames sem conexão; cópias existentes consultadas e render leve do projeto usado. Limite temporário da revisão automática interrompeu a primeira validação, retomada e concluída após pedido do usuário.
- Próximo passo: usuário assistir à versão com cortes. Roteiro Halbert segue registrado na seção abaixo, com direção aprovada e texto v2 aguardando revisão.
- Entrega: cópia final também em `C:/Users/Vitor Simões/Downloads/2026-10-28-fingir-editado.mp4`. Upload concluído em 28/10 às 16h09, após usuário confirmar conta/pasta: `Vídeos claude/Prontos/2026-10-28-fingir-editado.mp4`. Link: https://drive.google.com/file/d/1ISl2QU5OH-ZKCc4HNfEaozY79HW36gvL/view . Conferidos tamanho 47.632.860 bytes e MD5 remoto idêntico ao local. Nenhuma alteração de compartilhamento; nenhuma publicação social.
- Integração de postagem verificada pelo Codex neste computador em 28/10: consulta de leitura `python tools/maquina/insta.py contas` respondeu com a conta Instagram da marca pessoal ativa na Zernio. Acesso local disponível para consultar fila e agendar via fluxo existente; esta verificação não publicou nem agendou conteúdo.

## Retomada Codex — 28/10/2026: roteiro para gravação da marca pessoal

- Objetivo: modelar estrutura, formato e mecanismo do vídeo “Capricho tem data”, aplicando a OUTRO tema para aumentar potencial de alcance.
- Estado: direção de `docs/conteudo/banco-pautas/roteiro-mais-cinco-anos.md` aprovada; usuário pediu ativar Halbert (Copy Chief, nome confirmado) e esclarecer a lógica. V2 vigente no mesmo arquivo, v1 preservada. Aprovação do texto final pendente.
- Decisões: transferir tensão pessoal, prova concreta e critério final aplicável; não copiar frase nem assunto capricho/perfeccionismo/medo. Análise da referência e fonte do novo exemplo no arquivo. Não foram localizados dados de retenção/compartilhamento para atribuir causalidade ou prometer viralização.
- Revisão Halbert: ambas as viagens já pagas; escolher a mais cara não recupera dinheiro; ainda se pode escolher como passar o fim de semana. Ponte explícita para tempo investido num projeto. Skill/definição do Copy Chief e fontes Schwartz, Hormozi e heurísticas do usuário consultadas. Persona assumida nesta conversa, sem subagente.
- Arquivos/commits: novo roteiro e este registro; sem commit ou publicação. HEAD observado: `baded79`; alterações preexistentes preservadas.
- Validação editorial: voz v2 e referência gravada consultadas. Novo exemplo verificado no artigo Arkes e Blumer (1985), experimento 1: cenário hipotético, 33 de 61 escolheram a viagem mais cara que esperavam aproveitar menos. Nenhum relato pessoal inventado; aplicação é reflexão editorial. Aprovação e leitura em câmera pendentes. Nenhum código alterado. Checagem anterior do handoff passou; lint/typecheck ausentes no package.json.
- Bloqueios: nenhum para entregar o texto. Próximo passo: revisar/gravar; distribuição externa depende de destino definido.

## ▶ RETOMAR AQUI — 25-26/10/2026 (Claude Code, Orion): marca pessoal @vitorsimoesb

**Publicado (tudo via Zernio, `tools/maquina/insta.py`, com aprovação do Vitor):**
- 25/10 Reel **Napoleão e as cartas** v4: https://www.instagram.com/reel/De6NNIdlKBT/ (`03-Publicados/2026-10-25-napoleao-cartas/`). Head no padrão Luana (ordem curta), abertura com o quadro de Collier, Sonata ao Luar (domínio público).
- 25/10 dois **stories** (dia do 2º turno): olho + texto e vídeo meme (`03-Publicados/2026-10-25-story-comeco-do-fim/NOTAS.md`). Story pela Zernio = `platformSpecificData.contentType="story"`.
- 26/10 Reel **POV permissão** (8 s, sem fala): https://www.instagram.com/reel/De8pK_6jdWt/ (`03-Publicados/2026-10-26-pov-permissao/NOTAS.md`, com o que ele ensinou).

**Regras novas do formato POV (8 s, `tools/maquina/pov.py`):**
- Frase reflexiva, em tom de conversa (molde: "às vezes o que falta é dar um susto na sua realidade…"). POV de piada foi reprovado. Ele mesmo escreveu a frase que foi ao ar.
- Frase no **meio** (`--topo 820`), imagem só levemente escurecida, take HDR do iPhone com tonemap antes.
- Música: **piano clássico conhecido em domínio público** (Satie, Beethoven via Commons/Musopen), baixa (-19 LUFS). As faixas Mixkit 31 e 620 foram chamadas de "horríveis". Eu não consigo ouvir: não escolher pela curva de volume.
- Legenda do post: só `@vitorsimoesb` + `#empreender #negocios #empreendedorismo`.

**Bloqueios / fatos:** Kie.ai sem saldo · Suno bloqueia melodia conhecida (paródia "PT tchau" parada) · PC com pouca RAM: montar vídeo longo em 3 partes.

**Em aberto:**
- Ponte WhatsApp ↔ Claude (conversa livre pelo WhatsApp via `claude -p --resume`): desenho proposto, esperando o "sim" do Vitor para o Dex construir.
- Ligar o POV de 8 s à rotina das 9h e 15h (falta banco de takes parados + frases dele).
- Paródia: FluidSynth + soundfont livre, ou desistir.
- Trocar o client_id do rclone; agentes da Zernio.

## ▶ 22/10/2026 (Claude Code, Rui/editor-video): vídeo "erro aproxima" (efeito Pratfall, Aronson 1966)

- **Bruto:** Drive `31C44BDD-…mp4` (96,6 s) → limpo 54,3 s. O `limpar.cjs` NÃO pegou 3 repetições (gancho dito 2×, "Agora pegadinha", fecho 3×): cortes feitos à mão em `tools/video-recut/work/2026-10-22-erro-aproxima/limpeza/cortes.json`, ficando a última tentativa. Lição: o Whisper funde gancho repetido; conferir com silencedetect.
- **Edição:** `02-Rascunhos/2026-10-22-erro-aproxima/edicao.json` (montar.py): 11 trocas no topo (Lawrence Oscar 2013, College Bowl 1960, caneca 4K, Gates BSOD, SpaceX), 11 laterais (4 duplas), 2 telas cheias (café, explosões SpaceX). Sem cartão de número, sem música. Créditos no `CREDITOS.txt`.
- **v1** (55 s) → Vitor mandou o corte dele pelo WhatsApp; **v2** (50,5 s): cortes dele reproduzidos no bruto por alinhamento de áudio (`cortes.json`, v1 em `cortes-v1.json`), Oscar fora depois do gancho, café no meio, SEM tela cheia (pedido dele). v3 = só título trocado para "BOM DEMAIS PRA MOSTRAR O ERRO?" (Halbert: abre loop com a pegadinha; a lei entregaria a virada). Entregue em Downloads, Drive `Prontos/…-v3.mp4` e WhatsApp. Aguardando aprovação.
- **Manhã mudou (22/10, pedido do Vitor):** tarefa das 04:00 agora roda `maquina.py dia 4 0 --as 07:00 --top 3` → gera 4 notícias e manda às 7h só as **3 de melhor nota**, ~1 min cada (170–230 palavras), notícia do mundo/mercado OU curiosidade, com ideia e opinião; grade R desligada. Tom = texto E de `roteiros-ouro.md` (fala do vídeo do erro). Curadoria aceita curiosidade (`_paginas/curadoria.md` itens 1, 2, 2b). **Conferir em 22/10 o `_regras/manha-saida.log`** (RAM baixa já matou rodada antes).
- **Bloqueios:** Kie.ai sem saldo; disco C: com 1,4 GB livres; RAM ~0,6 GB.

## Retomada Codex — 21/10/2026: entrega final com voz C

- **Objetivo:** concluir anúncio Cindy, aproximadamente 45 segundos, com takes existentes, evento e promessa aprovados.
- **Decisão do usuário:** escolheu C e pediu entrega imediata, sem mais testes. C foi a voz mais parecida segundo ele, ainda com naturalidade limitada; D/E não foram escolhidas.
- **Áudio final:** `docs/lancamento-black-recorde/voz/b2-final-C.mp3`, alinhamento e request JSON na mesma pasta. Clone de teste com referência real de boas-vindas, multilingual v2, stability 0,40, similarity 0,75, style 0, speed 1, speaker boost ativo. Nenhuma desaceleração, mudança de pitch ou filtro na voz; atraso inicial de 100 ms e trilha original baixa. Fala termina em 39,853 s; cartela final permanece até 45 s.
- **Vídeo:** `videos/cindy-black-b2/cindy-black-recorde-FINAL-C.mp4`. Concluído e conferido: 45,000 s, 1080×1920, H.264/AAC, 29,6 MB. Takes da primeira montagem reaproveitados, legendas e títulos sincronizados com a nova fala. Exportador `export_final_c.py`, `timing-C.json`, `delivery-C.ass`, `assets/voice-C.wav` e `assets/mix-C.wav`. HTML anterior preservado como primeira versão; revisão C é renderizada por FFmpeg/ASS.
- **Conteúdo:** Workshop Operação Black Recorde, 27/10 às 20h, ao vivo e gratuito; promessa aspiracional antes do CTA grupo VIP. Texto gerado conferido com a copy aprovada.
- **Histórico:** primeira exportação e A/B rejeitadas; clone original e arquivos anteriores preservados. Referência original de 104,5 s já estava no clone (hash idêntico). Novo clone criado a pedido usando outra gravação real de 65,3 s. Usuário autorizou limpeza: apenas cache npm removido, 1,53 GB liberados.
- **Validação:** MP4 final C decodificado integralmente sem erros; três frames de evento, promessa e CTA inspecionados. Evidências em `validation-final-C.json` e `final-C-contact.jpg`. Checks anteriores HyperFrames sem erros; npm test passou; lint/typecheck ausentes na raiz.
- **Estado Git:** tudo local, sem commit/push/publicação; alterações preexistentes preservadas.
- **Próximo passo:** MP4 final C pronto para o usuário enviar; nenhuma publicação realizada.

## ▶ RETOMAR AQUI — 21/10/2026 (Claude Code, Orion): Cindy · Workshop Operação Black Recorde

**Evento:** terça, 27/10/2026, **20h** (confirmado), online, gratuito. Tudo em `docs/lancamento-black-recorde/` (ver `RETOMAR-AQUI.md`).

**Feito (20–21/10):**
- Roteiros para a Cindy gravar: B10–B14 e B15, este sobre o print de R$ 103.679 da Black 2025 (`roteiro-cindy-print.md`; confirmar com ela o período do número).
- Página v2 (preto + vermelho do suéter, faixa no topo, linha do tempo, faixa de luz no botão). Sub: "O plano do calendário, da oferta e da campanha…". Link do grupo VIP já na página. HTML do Elementor: `pagina/embed-elementor.html` (`node gerar-embed.cjs` regera). Foto no WP confirmada (200).
- Horário 19h30 → 20h em todos os docs do dia da live.
- ElevenLabs Creator: chave em env `ELEVENLABS_API_KEY` (User) funcionando (falta só models_read, não precisa). A 1ª chave vazou no chat: o Vitor deve apagá-la no painel.
- Amostra de voz: `voz/amostra-cindy.mp3` (1:45, vídeos de captação de set/26; fora do Git). Criar o clone e enviar o arquivo para fora foram BLOQUEADOS pelo classificador (consentimento): **o Vitor cria o clone sozinho no site**.

**Próximo passo:** quando a voz "Cindy Batista" existir na conta → pegar o voice_id (GET /v1/voices) → gerar a narração do B2 (`roteiros-video.md`) com eleven_multilingual_v2 → montar um criativo com os takes que o Vitor mandar (Drive "Vídeos claude") via `tools/video-recut`.

**Pendente:** título "Monte comigo" → "Planeje comigo"? (sem resposta) · Pixel · link da política de privacidade · oferta · claims da Cindy · prova do print na página.

## ▶ RETOMAR AQUI — 19-20/10/2026 (Claude Code, Orion): agentes em cada etapa da máquina + meta de 10 vídeos/dia

**Feito em 19/10:**
- **Agente da função em cada etapa** (`maquina.py` → `AGENTES` + `quem()`): Caio cura notícias, Bia+Caio temas, Téo+Halbert roteiro, Halbert revisa, Rui edita. Regra fixa em `.claude/rules/agente-da-funcao.md`.
- Tarefa das 04:00 agora roda `maquina.py dia 4 5 --as 07:00` (4 notícias N + 5 da grade R). **Primeira rodada sozinha ainda não conferida: olhar `_regras/manha-saida.log` em 20/10.**
- `voz.md` §7 com o que a reescrita do Vitor no N4 ensinou; par N4 em `voz-pares.md`.
- `montar.py`: título fino é o padrão; `cheia` (tela inteira); **`topo.trio`** (3 quadros lado a lado, referência do Vitor); cache de imagem pela URL (antes trocar foto não pegava).
- Publicados: N3 Bending Spoons/Buffett e o vídeo do Bezos (regra dos 70%), gravado fora da máquina e editado à mão no molde trio + vídeos laterais + números animados.

**Pendente:**
- Lote da tarde (3 notícias + grade) morreu por falta de RAM; pautas em `02-Rascunhos/2026-10-19-n1-sites-fecham…`, `n2-alice…`, `n3-mede…` (nomes colidem: renomear n5–n7). Só rodar quando o Vitor pedir.
- **Vitor vai mandar a skill "Content Principles"** (vídeo do Fabiano `DesEj7NinpB`: dar princípio e não passo à IA). Plano: ler a skill → página de princípios nossa (a partir do ESTUDO-GANCHOS e dos números dele) → revisor do Halbert audita por princípio.
- Maestro: vídeo gravado fora da máquina não é reconhecido (fica para edição à mão); resposta solta no WhatsApp fica "sem alvo".
- Antigos: trocar chave global da Evolution com @devops; `animacoes.md` "Erros conhecidos" desatualizado.

## ▶ RETOMAR AQUI — 16/10/2026 (Claude Code, Orion): automatizar a máquina de ponta a ponta

**Meta do Vitor:** ele só grava e aprova. Toda manhã recebe os roteiros no WhatsApp → grava → sobe no Drive → a máquina edita no molde certo → manda o vídeo no WhatsApp perguntando "aprovado?" → "pode" = posta/agenda no Instagram, sem ele abrir o app.

**Já ligado (16/10):**
- **Drive:** rclone instalado (winget, v1.75.1), remote `drive:` com escopo **só leitura** na conta thelingrow. Pasta de entrada "Vídeos claude" (nome tem espaço no fim) → usar o ID `1HbNe1b3WuKUBqaosktWyqtrIW3Loedj1` com `--drive-root-folder-id`. ⚠️ O rclone avisou que o client_id compartilhado será desativado em 2026: criar client_id próprio no Google Cloud.
- **WhatsApp:** instância **`maquina-vitor`** criada na Evolution (`wpp.viziom.io`, VPS Hostinger 187.77.206.39, Docker Swarm), conectada ao número pessoal do Vitor, **sem webhook e fora do CRM**. A máquina manda e lê na conversa "Você" (consulta periódica via `chat/findMessages`). A resposta dele chega com `remoteJid` em `@lid`, não no JID do número: o leitor precisa aceitar os dois. Envio e leitura testados.
- Env vars do usuário (Windows): `EVOLUTION_API_URL`, `EVOLUTION_API_KEY` (chave global).
- ⚠️ **Não conectar nada pelo botão de QR do CRM:** o `evolution-proxy` só conhece a instância `arvex-agente-sdr` (da Thalita) e trocaria o número dela.
- ⚠️ A chave global da Evolution passou pelo chat em 16/10: trocar junto com @devops (servidor + secret do Supabase + credencial do n8n, senão a Carol para).

**1º teste de ponta a ponta (16/10, madrugada) — "Efeito IKEA", 6 versões:** Drive → corte → plano de edição → montador → WhatsApp → resposta dele → ajuste → Drive `Vídeos claude/Prontos/`. Funcionou. Final aprovado para subir: `02-Rascunhos/2026-10-16-efeito-ikea/` (topo Rembrandt "O Artista em Seu Ateliê", título "PARE DE AMAR O SEU ORIGAMI TORTO.", gráfico +63% com dado conferido no artigo, sem música). Consertos que o teste exigiu, todos já no código:
- etapa 9 agora grava `edicao.json` (o montador lê sozinho); `tools/maquina/zap.py` = enviar/esperar no WhatsApp;
- legenda e inserções usam `palavras-editado.json` (os tempos do bruto atrasavam a legenda);
- `limpar.cjs` não corta mais a última palavra; o montador deixa 0,6 s de respiro no fim;
- montador aceita `"musica"` (opcional) e inserção local (`"arquivo"`); legenda menor (46) e mais ao centro (y 1300);
- rclone agora com escopo **drive** (escrita), autorizado pelo Vitor; `00-Entrada/`, `bruto/` e `final*.mp4` no `.gitignore`.
- Preferências dele no teste: título é ordem forte (Luana), nada de nudez no topo, música com direito autoral não entra no arquivo (só trilha livre, e ele preferiu sem).
- ⚠️ O bruto continua na raiz da pasta do Drive: o maestro precisa registrar o que já processou para não refazer.

**Gatilho da manhã ligado (16/10, 04h50):** tarefa do Windows "ARVEX Maquina - roteiro da manha", única, em 16/10 às 09:00 → `maquina.py manha 1 --as 10:00`: pega o tema não usado com mais views (fila: 5, 13, 9), escreve, passa no revisor; só manda no WhatsApp se APROVADO (até 3 temas); senão manda aviso. Log: `_regras/manha.log` e `manha-saida.log`. **Conferir às 10h se chegou.** Se der certo e o Vitor quiser, virar diária. Atenção: 3 dos 4 roteiros da máquina em 15/10 saíram REFAZER.

**Combinado para a próxima sessão (16/10):** (a) postar pelo Instagram daqui (Vitor confere conta profissional + Página do Facebook; app na Meta com @devops); (b) 3 moldes curtos de volume, ideia dele no modelo do Fabiano: **Curto** (5 frases numa gravação → a máquina corta em 5 vídeos), **Curto com trilha** (trilha livre; áudio em alta do Instagram só postando à mão) e **Curto com conteúdo na legenda** (vídeo = gancho de 8–15 s, conteúdo escrito no post + pedido de comentário com código). Wake timers na tomada liberados (powercfg) para a tarefa das 9h acordar o notebook.

**Próximo, em ordem:**
1. ~~Ligar a etapa 9 ao montador~~ feito em 16/10.
2. Criar o maestro: roteiros às 6h → WhatsApp; vigiar o Drive → identificar o roteiro pela fala → corte → montagem → WhatsApp "aprovado?" → ler resposta; avisos de falha; trava para não rodar duas etapas na mesma pasta; vídeo limpo dentro da pasta do rascunho, não em Downloads.
3. Agendador do Windows (coleta a cada 2 dias + manhã).
4. Instagram: Graph API (conta profissional + Página do Facebook, ainda não confirmado), app na Meta com @devops.
5. Montadores por molde (Regra primeiro; depois Negócio/Identidade, Tendência; Bastidor e Referência sem receita).

---

## Retomada anterior — 15/10/2026 (Claude Code, Orion)

**Estado:** a máquina foi construída copiando o fluxo do Fabiano Carvalho (reel `DeSN2nhFZr3`, conferido quadro a quadro, mais o guia/PDF que ele entrega no direct). O mapa está em `docs/conteudo/maquina/README.md`.
- **Scripts:**
  - `tools/maquina/coletar.py`: etapas 1 e 3, concorrentes e banco de ganchos.
  - `maquina.py`: comandos `temas`, `roteiro N`, `revisar`, `reescrever`, `corrigir`, `corte`, `edicao`, `legenda`, `arquivar` e `status`.
  - `checar_voz.py`.
  - `guia_pdf.py`.
- **Como os agentes rodam:** cada etapa é uma sessão nova de `claude -p` lendo uma página, com 7 seções, em `_paginas/`. As regras ficam em `_regras/` (`proibido.md`, `nao-fale-assim.md`, `INCIDENTES.md` com a medição).
- **Rodou de verdade:**
  - coleta: 7 perfis e 73 reels;
  - 13 temas;
  - 42 ganchos;
  - 4 roteiros;
  - o guia em PDF do tema 8.
- **Roteiros prontos em `02-Rascunhos/`:**
  - **014 "Quem tá atrasado não pode correr": APROVADO pelo revisor**, é o recomendado.
  - 008 "Quem acerta ganha silêncio": tem capa, legenda e `guia.pdf`.
  - 003 e 004.

**Pendências do Vitor:**
1. Gravar o 014 ou o 008.
2. Aprovar o formato do guia do direct (`Downloads\guia-quem-acerta-ganha-silencio.pdf`).
3. Dar o ok para agendar a coleta a cada 2 dias no Windows.

**Próximo passo técnico, em ordem:**
1. Montagem automática do vídeo a partir do `edicao.md`.
2. Capa em imagem.
3. Postagem e agendamento pela API do Instagram (com @devops, credencial só por env).
4. Corrigir o @ do Speltz, que voltou vazio.
5. Refazer o `voz.md` com os takes de outubro.

**Regras novas (memória):**
- Roteiro avulso não tem IA como assunto, não é historinha e não é preço ou negócio aberto.
- Começa pelas referências do banco, na estrutura da Luana.

**Commits locais (sem push):** de `15918f9` a `8006379`, mais o fechamento desta sessão.

---

# Histórico — sessão 21 a 23/09/2026

> Atualizado em 2026-09-23, fim da sessão. Ferramenta: Claude Code (Opus 5).

## Objetivo da sessão

Construir a máquina de conteúdo da marca pessoal: editar vídeos sem editor, mapear o que funciona
no conteúdo dos players e transformar isso em roteiros graváveis.

## O que ficou pronto

### Os dois arquivos que travavam o squad de conteúdo
- **`squads/conteudo/voz.md`** — como o Vitor fala, extraído da **transcrição literal de 5 takes dele**
  (`tools/video-recut/work/*/words.json`), não de descrição inventada. Traz o ritmo, a assinatura
  (verbo repetido 3×, não tríade abstrata), a ordem obrigatória (admissão danosa antes do diagnóstico),
  o léxico, as palavras proibidas e 6 testes de roteiro.
- **`squads/conteudo/cliente.md`** — para quem o roteiro fala, com **nível de evidência por afirmação**
  (🟢 palavra real de lead · 🟡 hipótese da pesquisa · 🔴 lacuna). Fonte: call real da Letícia + pesquisa.
- ⚠️ Uma primeira versão do `cliente.md` foi montada sobre transcrições de lives da Cindy e **descartada
  a pedido do Vitor** — material de mentoria de terceiro não é fonte, nem para pesquisa interna.
  A regra ficou em `squad.yaml → fontes_proibidas` e no README do squad.

### Banco de pautas (`tools/roteiros/pautas.py`)
Combinatória no molde do método do Hulisses, com a fonte trocada: **fonte própria × 9 famílias de
gancho medidas**. Hoje: 10 livros · 90 capítulos · 11 artefatos · 8 dores · 3 inimigos.
Saída em `docs/conteudo/banco-pautas/` (`BANCO.md`, `GANCHOS-PRONTOS.md`, `INSIGHTS-LIVROS.md`).

### Biblioteca (`docs/conteudo/biblioteca/CURADORIA.md`)
Estante de IA para empresas em 4 tiers, com o que entra, o que fica de fora e por quê.
**Lidos de verdade: 1** ($100M Offers, do PDF, na pesquisa do clone). Faltam do Tier 1:
**Power and Prediction** e **Prediction Machines**. Pasta `.biblioteca/` criada e **gitignorada**
(arquivo de livro nunca vai pro repositório).

### Editor de vídeo — dois recursos novos
- **elemento `lista`** (`camadas.py`): título fixo em faixa no topo + lista numerada que se preenche,
  com os números visíveis desde o primeiro quadro. Sai como `.mov` único (13 PNGs em loop estouravam
  a RAM de 6 GB).
- **correção:** `"legenda": null` derrubava a renderização; agora desliga a legenda corretamente.

### Vídeos entregues
| Arquivo | Estado |
|---|---|
| `2026-09-plano-vs-prova.mp4` | **postado e aprovado** |
| `2026-09-agua-do-mar.mp4` | pronto — 6 cards, 2 em foto real (CC0), adaptação do Jett |
| `2026-09-leis-do-universo.mp4` | pronto — formato lista da Mila, 6 inserções intercaladas |

### Pesquisa de conteúdo (`docs/conteudo/`)
`ESTUDO-GANCHOS.md` (50 aberturas medidas, 9 famílias que funcionam, 5 que afundam) ·
`DOSSIE-ROTEIROS.md` · `banco-roteiros/referencias/` (~70 fichas) · `banco-roteiros/players/`.

## Regras de fonte que passaram a valer

1. **Material de mentoria de terceiro não é fonte** — nem para vocabulário interno.
2. **Foto de terceiro só com licença conferida** (CC0 / domínio público), origem anotada no
   `gerar-artes.py` de cada vídeo.
3. **Livro: título, autor e ano são fato; conteúdo do capítulo não.** Os "insights" em
   `INSIGHTS-LIVROS.md` são leitura própria provocada pelo título — o arquivo abre com a tabela do
   que é real e a lista do que é proibido falar na câmera.
4. **Número inventado não entra em roteiro.** Um mecanismo ("a pessoa teve o resultado primeiro e
   gravou depois") é mais forte que um dado estimado.

## Roteiros prontos para gravar

Em `docs/conteudo/banco-pautas/`: `ROTEIROS-LOTE-2.md` (5 roteiros), `GANCHOS-PRONTOS.md` (25 ganchos)
e `roteiro-dentista-suposicao-fatal.md` (final, com o histórico das 4 correções que o Vitor pediu).

## Próximo passo

1. Comprar **Power and Prediction** e **Prediction Machines**; jogar em `.biblioteca/` para virar
   ficha de leitura real (molde: `docs/clone-hormozi-pesquisa/resumos/livro-100m-offers.md`).
2. Coletar vocabulário real (DMs, transcrição das próximas calls) — hoje o `cliente.md` tem **um**
   lead como fonte verificada.
3. Decidir: oferta vigente (há 2 documentos) e posicionamento vigente (há 3 versões).
4. Regravar a frase "lei do terminal" no vídeo das 11 leis — o nome não existe (erro herdado da
   transcrição do vídeo original em inglês); o conceito é a lei do pensamento dominante.

## Decisões e limites registrados

- **Saída da Cindy é confidencial** — nunca em roteiro público.
- **Ótica é vertical bloqueada** publicamente; bastidor sim, nome do nicho no conteúdo não.
- **Roteiro que ele grava precisa soar falado** (ver `voz.md` e a memória `feedback-roteiros-sem-vicios-ia`).
- **O clone opina, o roteirista escreve.** Clone como consultor dá a lente; se o clone escrevesse,
  sairia o autor traduzido. Provado em `squads/conteudo/EXEMPLO-PIPELINE.md`.
- **Não usar material de terceiro dentro do vídeo publicado.** Arte original ou foto CC0 resolve.

## Frente paralela — carrossel institucional ARVEX (23/09)

Versão vigente para avaliação: `output/branding-arvex/carrossel-ter-ia-nao-basta-v2/`.
Contexto em `docs/carrossel-arvex/direcao-visual-v1-proposta.md` e
`docs/stories/arvex-instagram-rebrand-v1.story.md`. **Bloqueio:** aprovação visual da direção v2
ainda pendente; Georgia e Bahnschrift são fontes de trabalho, não famílias oficiais aprovadas.

## Atualização — novo player brasileiro (24/09)

Primeira referência de **Bruno Belissimo (@brunobelissimo.ai)** coletada pelo pipeline local:
Reel `DdXM4m7jDSF`, sobre Character Sheet para consistência de imagens. A ficha completa está em
`docs/conteudo/banco-roteiros/referencias/ref-brunobelissimo-disney-resolveu-isso-1937-DdXM4m7jDSF.md`
e o mapeamento provisório em `docs/conteudo/banco-roteiros/players/bruno-belissimo/README.md`.

Leitura provisória: educação prática de ferramenta + demonstração visual + captura por entregável.
Métricas observadas: 4.537 curtidas e 2.202 comentários; a taxa alta de comentários é contaminada pelo
CTA de palavra-chave para receber sheet e prompts. Não fechar padrão do player com uma peça. Faltam
grade, bio e 3–5 vídeos misturando fortes e fracos. Mecânicas aproveitáveis: problema visual em três
degraus, analogia histórica operacional e método transformado em objeto. Estado local, sem commit.

Segundo Reel do Bruno coletado: `DdSDX76gcrt`, notícia sobre desaceleração da corrida da IA, mercado
e migração de valor para empresas que aplicam a tecnologia. Ficha em
`docs/conteudo/banco-roteiros/referencias/ref-brunobelissimo-comenta-mentoria-pra-candidatar-DdSDX76gcrt.md`.
Comparação provisória: arquivo gratuito gerou 48,5% de comentários/curtida; candidatura para mentoria,
6,6%. Regra adicionada ao `ESTUDO-GANCHOS.md`: CTA por comentário mede também valor e fricção do
entregável. Checagem factual registrou que a abertura de capital da OpenAI foi descrita nas fontes como
adiada para 2027, não cancelada, e que a causalidade financeira apresentada no Reel é interpretação.
Player permanece provisório com duas peças e sem leitura de grade. Estado local, sem commit.

Terceiro Reel do Bruno coletado: `DdFLZ2CCnbM`, sobre a solução proposta pela OpenAI para
Navier–Stokes. Ficha em `docs/conteudo/banco-roteiros/referencias/ref-brunobelissimo-singularidade-tem-forma-tornado-DdFLZ2CCnbM.md`.
Métricas: 17.759 curtidas e 205 comentários. Primeira separação de função com n=3: visão/escala
histórica lidera em alcance aparente; ativo gratuito lidera comentário; candidatura para mentoria
fica abaixo. Constantes de edição nas três são estilo provável, não causa. Hipótese adicionada ao
`ESTUDO-GANCHOS.md`. Checagem factual: solução foi publicada e verificada formalmente pela OpenAI,
mas ainda dependia da avaliação da comunidade/Clay; evitar dizer "resolvido" como fato encerrado.
Player sobe para 🟡, ainda sem leitura de grade. Estado local, sem commit.

Quarto Reel do Bruno coletado: `Dc7Bc0aES57`, sobre o S1 da Skild AI aprendendo uma tarefa por vídeo.
Ficha em `docs/conteudo/banco-roteiros/referencias/ref-brunobelissimo-robo-nao-copiou-ovo-Dc7Bc0aES57.md`.
Métricas: 441 curtidas e 12 comentários, fundo do lote. O caso corrige a hipótese anterior: futuro
tecnológico sozinho não alcança. Navier–Stokes e S1 têm edição e função semelhantes, mas diferem 40×;
a peça forte liga a ruptura a escala histórica e destino humano, enquanto a fraca fica em produto,
benchmark e previsão setorial. Regra adicionada ao CAFEIA no `ESTUDO-GANCHOS.md`: toda notícia precisa
chegar a uma decisão, identidade ou consequência humana do dono. Estado local, sem commit.

Quinto Reel do Bruno coletado: `Dcw2VRWjgKz`, sobre energia, data centers e Amazônia. Ficha em
`docs/conteudo/banco-roteiros/referencias/ref-brunobelissimo-isso-acontecendo-aqui-enquanto-Dcw2VRWjgKz.md`.
Métricas: 3.445 curtidas e 225 comentários. Com cinco peças, o lote mínimo fecha quatro funções:
alcance (escala histórica), captura (ativo gratuito), conversa (ameaça localizada/dilema), oferta e
boletim técnico. O novo caso mostra 6,5% de comentários/curtida sem isca, sugerindo que polêmica
localizada produz conversa. Foram registradas correções factuais sobre Three Mile Island, Amazon e
projeções de água. Mapeamento ainda 🟡 porque falta a grade de visualizações. Estado local, sem commit.

Perfil geral do Bruno lido no Instagram e nos destinos da bio. Dados públicos em 24/09: 845 mil
seguidores, conta verificada; bio “Ajudo criadores a crescer com IA” + Stanford + “Monte sua Máquina
de Conteúdo”. Arquitetura fechada: `IA + Mente` é mídia ampla de ciência/notícia/ferramenta; a
monetização converge para creators via curso Máquina de Conteúdo, mentoria por aplicação, gratuitos e
afiliados de ferramentas. Nove Reels recentes medidos por curtidas/comentários; mediana 1.148/82.
Sem login, Instagram não expôs views. Contraste registrado: Bruno explica o que a IA está fazendo;
Vitor mostra o que uma empresa deve construir por causa disso. Estado local, sem commit.
## Atualização — CAFEIA episódio 2 (24/09/2026)

- Selecionadas duas pautas para gravação em 25/09/2026, com fontes primárias de 23/09/2026.
- Roteiros salvos em `docs/conteudo/pautas/2026-09-25-cafeia-episodio-2.md`.
- Peça 1: ChatGPT Ads, função conversa, tensão busca × conversa.
- Peça 2: agentes do Claude em pesquisa biológica, função alcance, tensão geração × critério.
- Limites factuais preservados: anúncios não implicam acesso do anunciante à conversa; função do sistema enzimático ainda é desconhecida.
## Atualização — edição CAFEIA Amazon × Muse (24/09/2026)

- Vídeo bruto copiado de Downloads para `videos/cafeia-amazon-muse/input.mp4`; original preservado.
- Transcrição local com timestamps em `videos/cafeia-amazon-muse/transcript.json`.
- Depuração reduziu 74,8s para 50,6s, removendo recomeço do Muse, silêncio entre tomadas e tentativas repetidas do fechamento; a última formulação correta foi preservada.
- Montagem final em `videos/cafeia-amazon-muse/CAFEIA-amazon-muse-final-v2.mp4`.
- Edição: 9:16, tela dividida, demonstração oficial do Muse publicada pela Meta, cards Amazon × Meta, legendas, cortes secos, correção leve de brilho/contraste/saturação e áudio normalizado.
- Validação: H.264 1080×1920, ~30 fps, AAC estéreo 48 kHz, 50,63s; decodificação completa sem erros e revisão por folha de contato.
- Limitação: o scaffold do HyperFrames falhou com erro de acesso no caminho Windows; a renderização foi concluída localmente com FFmpeg usando o plano visual definido.
- Revisão posterior: removida pausa de 2,52s entre “o motivo pode” e “mudar”. Arquivo vigente: `videos/cafeia-amazon-muse/CAFEIA-amazon-muse-final-v3.mp4`, 48,12s. A análise dos 9s iniciais agora encontra apenas uma respiração natural de 0,37s.
- Correção de naming solicitada: selo de abertura e legenda agora usam `COFFEE IA`. Arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final.mp4`.
- Validação final: 48,116s, H.264 1080×1920, uma faixa AAC estéreo 48 kHz e decodificação completa sem erros. O corte da pausa inicial foi preservado.
- Segunda revisão visual e de ritmo: abertura estática substituída por motion editorial sobre retrato desfocado, com entradas separadas de Amazon, Meta, tensão e manchete; removido o aspecto de slide/cartões da abertura.
- Oito respiros internos foram encurtados, preservando pausas naturais de aproximadamente 0,15–0,20s. A duração caiu de 48,116s para 46,167s; não restaram silêncios maiores que 0,30s além de uma pausa natural de 0,319s no fechamento.
- Novo arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final-v2.mp4`. Validado em H.264 1080×1920, AAC 48 kHz e decodificação completa sem erros.
- Terceira revisão: o retrato desfocado/transparente da abertura foi substituído por uma imagem editorial opaca de logística × agente de compras, gerada com a ferramenta nativa de imagem e salva em `videos/cafeia-amazon-muse/opener-background-v2.png`. Motion e tipografia foram preservados sobre a nova base.
- Auditoria de fala refeita no bruto e na montagem: as retomadas de “O Muse...” e as múltiplas tentativas de “porque agora a sua empresa...” foram removidas, mantendo as formulações posteriores completas. A transcrição da versão entregue não contém frase duplicada.
- Arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final-v3.mp4`, 46,20s, H.264 1080×1920, uma faixa AAC 48 kHz; decodificação completa sem erros e abertura revisada por folha de contato.
- Quarta revisão: removido o movimento lateral/senoidal da imagem inicial; a base agora permanece estabilizada e recebe somente as entradas dos elementos gráficos.
- Criado sting de marca `COFFEE IA — Negócios em movimento`, exibido no painel visual superior quando o nome da série é falado, sem cobrir o rosto nem as legendas.
- Arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final-v5.mp4`, 46,20s; abertura e sting revisados em quadros, decodificação completa sem erros.
- Revisão profissional de ritmo e sincronização: a fala foi acelerada em 1,06× sem mudança de tom; 17 intervalos entre palavras foram comprimidos pelas bordas da transcrição e os dois vazios residuais acima de 0,20s foram removidos.
- A assinatura `COFFEE IA` agora começa junto da frase “Esse é o COFFEE IA” e termina antes de “O Muse”; sincronização conferida em quadros.
- Arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final-v7.mp4`, 40,967s, H.264 1080×1920, uma faixa AAC 48 kHz. Não há silêncio detectável acima de 0,20s e a decodificação completa terminou sem erros.
- Revisão pedida pelo usuário: o intervalo sem fala após “o motivo” foi cortado; a primeira ocorrência de “compra” foi removida, mantendo a segunda após “depois”. A transcrição local dos trechos revisados confirma a sequência “e o motivo pode mudar” e uma única ocorrência de “depois compra”.
- O card preto “#1” foi substituído por mapa dos Estados Unidos e uma captura da demonstração oficial do Muse; o trecho anterior usa a demonstração do produto. Arte em `videos/cafeia-amazon-muse/us-muse-rank.png`, gerada a partir de `us-map-background.png` e `muse-phone-list.png`.
- Arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final-v9.mp4`, renderizado localmente com sucesso e confirmado no disco (~20,4 MB). A versão intermediária v8 teve decodificação completa, 39,733s, H.264 1080×1920 e AAC 48 kHz; v9 altera somente uma microtransição de áudio de 12 ms no corte de “compra”. A decodificação adicional de v9 foi impedida por limite de uso na revisão automática de ferramentas, sem avaliação de risco. Próximo passo opcional: reprodução integral de v9 no app pelo usuário.
- Nova revisão: reconstrução da camada do apresentador a partir de `input.mp4`, com mapeamento dos cortes em `videos/cafeia-amazon-muse/timeline_map.py`. Legenda refeita por palavra em `render_v10.py` e `captions-v10-words.json`, com uma ocorrência de “e depois compra com a sua autorização” conferida por ASR local. A transição para o enquadramento inteiro ocorre em 33,03s e o retorno anterior ao plano inteiro em 6,20s. Marca `COFFEE IA` centralizada durante a fala, entre 6,79s e 7,55s; marca antiga fora da transição seguinte. Arquivo vigente: `videos/cafeia-amazon-muse/COFFEE-IA-amazon-muse-final-v10.mp4`, 39,733s, H.264 1080×1920, AAC estéreo, 1192 quadros. Vídeo e áudio decodificados sem erros; áudio tem o mesmo hash de pacotes da versão v9. Entrada/saída da marca e transição em 33,03s conferidas quadro a quadro.

## Atualização — 01 a 03/10/2026 (Claude Code)

**Objetivo:** produção de conteúdo da marca pessoal — análise de players, roteiros e edição.

**Feito:**
- Players analisados: Vitor M. Guerrero (60 reels, `banco-roteiros/players/vitor-guerrero/`), Herman Lind (manifesto, `ref-herman-1ind-…-Dd42Xg8MIEi.md`), Alex Sidhu (3 leituras com página real atrás, `ref-alexbsidhu-…-Dd50M91xspO.md`).
- Postados: manifesto "timidez é covardia" (~5k, público misto); Reagan/sócio que não trabalha (eleição, edição `tools/video-recut/videos/2026-10-reagan-socio/`); "3 leituras de IA" (molde Alex, `videos/2026-10-tres-leituras-ia/montar.py` — recorte desde o início, pessoa se move, páginas reais rolando, gancho em grade 2×2, CTA direct). Postado 03/10 03:30.
- Semana com 2 virais (segundo o Vitor). Ritmo atual: 2–3 vídeos/dia há 3 semanas.

**Decisões:**
- IA é o eixo; filosofia/política entram como lente. Estrutura Elias/Tay: tema aberto → ponte (~75%) → tese com slogan fixo → fecho sem lamento.
- Formato "página real atrás" = captura (medir por directs), 1×/semana; não é formato de alcance.

**Próximo passo (04/10):** estruturar de vez os formatos para subir o volume com qualidade (meta da grade = 5/dia, `docs/conteudo/CALENDARIO-EDITORIAL.md`): fixar 4–6 moldes com roteiro-modelo + receita de edição de baixo custo cada; definir o slogan/tese (3 opções a partir do brand book v2). Pendentes: resumos PT dos 3 textos para os directs; números dos 3 posts.

**Sem commit:** pastas novas em `tools/video-recut/videos/2026-10-*` e fichas novas de referência.

## Objetivo ativo

Preparar para 07/10/2026 um carrossel da marca pessoal do Vitor que complemente o vídeo “Se eu fosse presidente” sobre o Brasil virar potência em IA.

## Estado atual

Sete lâminas 1080 × 1350, contact sheet, fonte de renderização e legenda estão em `output/carrossel-marca-pessoal/presidente-ia-2026-10-07/`. Story em `docs/stories/conteudo-presidente-ia-carrossel-2026-10-07.story.md` está Ready for Review. QA independente revisou os PNGs e considerou conteúdo e visual prontos para revisão do Vitor. Nada foi publicado.

## Commits relevantes

Nenhum commit criado nesta entrega. As alterações locais preexistentes foram preservadas.

## Validação

Os sete PNGs foram gerados, reabertos em tamanho integral e na contact sheet, e confirmados em 1080 × 1350. `node --check` e renderização com `node output/carrossel-marca-pessoal/presidente-ia-2026-10-07/build.cjs` passaram. O dado “entre os três maiores mercados do ChatGPT por usuários ativos semanais” foi checado na publicação oficial da OpenAI de 27/08/2026; ranking composto de 2023 e pesquisas não específicas de IA foram excluídos. `npm test` passou (checagem de integridade do handoff). `npm run lint` e `npm run typecheck` não existem no `package.json`.

## Bloqueios e riscos

A proposta de fundos de pensão é opinião, não política em vigor; a arte explicita parcela limitada, diversificação e controle de risco. Imagens conceituais geradas estão rotuladas sobre as lâminas 4 e 6. A comparação foi feita com roteiro v8 e transcrição do bruto, não com a montagem final publicada; a checagem humana do vídeo publicado permanece aberta.

## Próximo passo recomendado

Vitor revisar a contact sheet e conferir as três propostas com o vídeo publicado; então publicar as lâminas 01–07 na ordem e usar a legenda do README, se aprovada.

## Como retomar

Abrir `output/carrossel-marca-pessoal/presidente-ia-2026-10-07/contact-sheet.png` e `README.md`; qualquer ajuste visual pode ser feito em `build.cjs` e reexportado pelo comando acima. Consultar a story para checklist e limites de verificação.

## Atualização — 08/10/2026 (Claude Code, encerrada por desligamento)

- **Pauta do dia** montada a partir do `BACKLOG.md` (não gravada na AGENDA): 5 vídeos MP (MP-03/MP-13), VZ-02, LG-12; OF-12 se houver roteiro. Pendente: Vitor dizer o que saiu de 05–07/10 para marcar no backlog (3ª semana sem `fechar`); OF-08 (Letícia) candidata a `[~]`.
- **Linha editorial vigente = v3** (`LINHA-EDITORIAL-FORMATOS.md`): 2 formatos — 3× Regra dita como lei + 2× Tendência → negócio. Encaixe do estoque: Regra = César/Rubicão, Muhammad Ali, Yerkes-Dodson; Tendência = CAFEIA "nem quem fez garante" + **1 a escrever**. Platão e "quando estiver pronto" são curtos demais (reserva). Roteiros precisam das 2 frases fixas (dobradiça + assinatura).
- **WhisperFlow:** daemon OK; desde o boot de 08/10 toda gravação é descartada por silêncio. Mic padrão Realtek, não mudo, vol 56%, permissão OK, mas RMS ~0,001 (limiar 0,015). Suspeita: fone/headset de ontem desconectado ou tecla de mudo do notebook. Retomar re-medindo o mic.
- **Commit:** tudo exceto mídia pesada (mp4/mov/m4a/wav/bin) — vídeos ficam só locais.

**Próximo passo:** escrever a 2ª Tendência + ajustar os 5 roteiros à v3; confirmar o mic.

## Atualização — 13/10/2026 (Claude Code): engenharia reversa dos players e grade de 10 por dia

**Objetivo:** fechar a engenharia reversa de Luana, Tay e Elias e definir a grade para a meta da semana, 10 vídeos por dia.

**Feito:**
- `players/{luana-carolina,tay-dantas,elias-maman}/ESTUDO.md` ganharam duas seções cada: a máquina (bio, oferta, funil, onde entra o CTA, crenças que os vídeos instalam) e como gravam (folhas de contato dos maiores, em `tools/roteiros/work/estudo/<usuario>/folhas/`, fora do git).
- Correções no que o estudo afirmava: os dois maiores "cortes" da Luana são tela dividida "19 anos × 25 anos" (falta reclassificar em `classificacao.json` e regerar anexos); a "dobradiça" da Tay aparece literal em só 2 de 50 reels (corrigido no estudo e na `SINTESE-FORMATOS.md`).
- `docs/conteudo/LINHA-EDITORIAL-FORMATOS.md` virou **v4**: 10 por dia = 2 referências + 2 negócio com IA no meio + 2 regras + 2 identidade + 1 tendência + 1 bastidor. Portão ganhou 3 itens (um assunto só, conclusão dita, chegada concreta).

**Decisões do Vitor:**
- Herói = dono de negócio que sente que está sempre atrasado; paralelo = Tay; "AI Native" no fim, não como assunto.
- Sem dobradiça nem frase-assinatura fixa por ora.
- "Você não comprou errado, comprou a peça que vem antes" é brusca como fecho; vira uma Regra inteira.
- Processo: a IA gera o cardápio (~25 linhas), ele aprova por voz e grava.

**Limites do que foi visto:** formulários de aplicação da Tay e do Elias não abriram; stories de nenhum dos três; folhas só dos 6 a 8 maiores de cada um; as tabelas de crenças são leitura do agente.

**Pendências com o Vitor:** o que pode aparecer na tela no Bastidor; o que ele vende hoje, para quem e por quanto; o que está de fato funcionando para mostrar (o dossiê e a memória divergem sobre o agente de atendimento); as 2 referências de cada dia.

**Próximo passo:** montar o primeiro cardápio na grade v4 (lista de crenças do herói → Regras; fatos do dia com fonte → Negócio e Tendência). Matheus Gomes ainda não passou pelo mesmo aprofundamento de funil.

**Estado:** commit local; nada publicado no remoto.

## Atualização — 14/10/2026 (Claude Code): 2 vídeos editados e molde de edição aprovado

**Feito:**
- Roteiro "Chegue atrasado" (Regra, molde Luana) escrito com o Vitor em várias rodadas; ele gravou e o vídeo foi editado: `tools/video-recut/videos/2026-10-chegue-atrasado/montar.py` (topo fixo com título, pares de imagens nas laterais, página do repositório REA no topo no trecho em que ele fala dele).
- Vídeo "Rei do gelo" (Frederic Tudor) editado em 4 versões até ele aprovar ("perfeito"): `tools/video-recut/videos/2026-10-rei-do-gelo/montar.py`. Saídas em `Downloads\` (mídia fica local).
- **Molde aprovado** (registrado na memória): pintura clássica histórica/filosófica FIXA no topo, cantos retos; título em Bebas Neue; legenda uma palavra por vez em Montserrat ExtraBold com contorno; inserções reais nas laterais, alternando. Reprovado: borda redonda, logo em fundo branco, imagem genérica, Segoe de 3 palavras.
- Fontes livres em `tools/video-recut/assets/fontes/` (Bebas Neue, Montserrat).

**Players (14/10, tarde):** `players/CATALOGO-MOLDES.md` (todos os moldes de cada player, com veredito e variantes por vaga); fichas completas dos moldes 3–5 e edição por molde na linha editorial; Luana reclassificada; **novo player Fabiano Carvalho** (`players/fabiano-carvalho/ESTUDO.md`): concorrente direto (vende IA ao dono), ~7 posts/dia num relógio fixo, pedido de comentário em 48/50, e descreve o próprio fluxo de agentes.
**Próximo projeto decidido pelo Vitor:** depois de terminar a estruturação, instalar esse fluxo de agentes de conteúdo (ver seção 1 do estudo do Fabiano).

**Pendências:** créditos das imagens (CREDITOS.txt de cada vídeo) para a legenda do post; no "Chegue atrasado", o Vitor ainda não rodou o REA (primeiro uso pendente); cardápio da grade v4 segue por montar.

## Revisão local da arquitetura da Sede (17/12/2026 · Codex)
- Mapa externo Mapa-ARVEX.html sobre HEAD 3541ad9, com 86 funções e 69 ligações nos cinco geradores. Sem alteração no app ou banco. Produção não verificada.
- 51 testes unitários e typecheck da Sede passaram. Diagnóstico local, sem commit. Próximo passo sugerido: testar leitura e criação por conta no Comercial (regras.ts:53, dados.ts:155), depois destinatário e duplicidade em registrar_item_ok e status por execução.
