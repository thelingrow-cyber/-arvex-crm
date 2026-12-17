# Sistema de roteiros para a marca pessoal

## Plano v3 — Ataque 18–31/12/2026 (VIGENTE; o Plano v2 abaixo vira histórico)

**Meta (Vitor, 17/12):** 10 vídeos por dia até 31/12, o que dá 140 vídeos em 14 dias. O objetivo é alcance que construa posicionamento e venda.

**O que o placar mostra (Zernio, 116 reels, 17/12)**

| Tipo | Exemplos | Compartilhamentos por mil views | Duração |
|---|---|---|---|
| Identidade e figura histórica, que é o que compartilha | Criar e conquistar | 24 | curtos, de 16 a 34 s |
| | Alexandre | 22 | |
| | Ambição | 18 | |
| | Comer sal | 16 | |
| | Codex fingir | 14 | |
| Reels de 20/11 a 17/12 | maioria | 0 a 5 | de 45 a 62 s |

- A entrega base da conta caiu para algo entre 130 e 500 views. É volume que devolve essa base.
- **EP01 da série (17/12):** 57% pularam logo no começo e a média assistida foi de 8 s em 57 s. Faltou a abertura dizer o que a pessoa perde se rolar o feed.

**Decisões do Vitor (17/12)**
- Grava 8 ou mais takes por dia, em 1 bloco.
- **Só voz real**: a voz clonada não entra no perfil dele.
- O CTA leva para a **ARVEX implementação de IA**, que é horizontal.

**Grade diária (10)**

| Trilha | Por dia | Regra |
|---|---|---|
| Lente | 4 | figura histórica ou ideia clássica aplicada a quem decide; uma cena e não a biografia; 25 a 40 s; fecho em primeira pessoa |
| Identidade | 3 | confronta uma crença, nunca a pessoa; 20 a 30 s; abertura aberta (comportamento que qualquer um reconhece) |
| Notícia com opinião | 1 | só com posição dele; o ângulo é negócio, não tecnologia; cerca de 1 min (decisão de 22/10) |
| Eu construo, olha | 2 | bastidor real com tela (Sede, sistema rodando, caso resolvido); nicho borrado; agente sem nome de gente; **único com CTA**: "comenta SISTEMA" |

- A série "Ideia idiota ou milionária" entra 2 vezes por semana no lugar de uma Lente, com a abertura refeita (ver memória do EP01).

**Como roda**
1. **Inventário antes de escrever.** O `banco-pautas/` tem roteiros de Identidade e Lente nunca gravados. Primeiro reaproveita (reescreve na régua atual), depois cria.
2. **Lote na noite anterior.** Os 10 roteiros ficam em `02-Rascunhos/AAAA-MM-DD-ataque-dN/ROTEIROS.md`, todos passados no `checar_voz.py`. O Vitor recebe o texto inteiro no chat.
3. **Gravação em 1 bloco.** Ordem pela energia: Identidade, depois Lentes, depois notícia, e por fim o bastidor na frente da tela.
4. **Edição em lote durante a madrugada.** O molde da casa vai por roteiro (`montar.py`), com x264 veryfast e 1 thread, porque a RAM é curta.
5. **Postagem espalhada.** São 10 horários por dia pelo Zernio, com a legenda só com @ e hashtags. A prévia passa pelo Vitor antes de ir ao ar.
6. **Placar diário.** Rodar `python tools/radar/placar.py` às 9h. Compartilhamentos e salvamentos por mil views em 24 h decidem o lote seguinte: a trilha que passar de 10 compartilhamentos por mil ganha uma vaga, e a que ficar abaixo de 2 perde.
7. **Captura.** Automação de comentário com DM no Zernio: a palavra SISTEMA dispara a DM da ARVEX implementação. O texto da DM só liga depois que o Vitor aprovar.

**Portão novo, o do 1 segundo:** a primeira frase diz o que a pessoa perde se rolar o feed. Ele está em `_regras/checklists/roteiro.md`.

---

## Plano v2 — 07/12/2026 (histórico desde 17/12; substituído pelo Plano v3)

**Por que mudou.** Os números dos 80 reels (Zernio, 14/09–05/12) mostram que o reel típico fica em ~1,6 mil views e que o sinal de posicionamento é o **compartilhamento por mil views**. Figura histórica ou ideia clássica aplicada a quem decide: Alexandre 169 mil (22 compart./mil), Criar e conquistar 60 mil (24), Ambição 3,3 mil (18), Comer sal 4,5 mil (16). Curiosidade de negócio e notícia/IA como assunto: 0–5 compart./mil. Créditos são limitados, então o gasto vai para o que o placar mostra que funciona.

**Fio condutor (Vitor, 07/12):** não é um assunto, é a maneira dele de enxergar o mundo. Audiência interessada em como ele pensa. Criatividade e visão demonstradas, nunca autodeclaradas. Sem postura de guru.

**Grade**

| Quadro | Frequência | Regra |
|---|---|---|
| Lente | 1/dia | figura histórica ou ideia clássica aplicada a quem decide e constrói; fecha na ponte dele (AI Native como consequência, não como assunto) |
| Notícia comentada | 2/dia | só entra com opinião dele que um dono repostaria; notícia sem ângulo não vira vídeo |
| Série "Ideias idiotas que talvez funcionem" | 2/semana | hook recorrente → ideia → problema e solução imaginada → visual (protótipo/imagem) quando ajudar → pergunta aberta. Ep. 1: Immersion Pod |

**Como a máquina roda (econômica de propósito)**

1. **Placar próprio, grátis.** Cada post leva etiqueta de quadro, molde de edição e lente. Toda semana: ranking por compartilhamentos e salvamentos por mil views e tempo assistido (Zernio). O placar decide o que se repete.
2. **Referência sob demanda.** Links que o Vitor manda + no máximo 3–5 outliers/semana de uma lista curta de perfis gringos. Filtra pelo número antes; só transcreve o que passou. Radar diário e roteiro da manhã seguem desligados.
3. **Engenharia reversa do porquê** (Bia): tensão do gancho, mecanismo, por que compartilham, o que é assinatura do player (não copiar), molde de edição.
4. **Roteiro na voz** (Téo + Halbert): uma versão forte, não quatro. Portão: "reforça como o Vitor pensa?" e "alguém do ICP repostaria para parecer sábio?".
5. **Edição por molde catalogado** (Anton, Olivia, Miranda, Kam, casa), cada um com o seu número no placar.
6. **Aprendizado em 72 h**: o número volta ao placar e ajusta as próximas escolhas. Revisão da grade após 2 semanas de placar.

**Fontes da Notícia comentada (07/12)**

- **Nossa, grátis:** `tools/roteiros/noticias.py` (blogs oficiais, TechCrunch, The Verge, Exame, Valor, NeoFeed, Hacker News, Reddit, Google News).
- **Players, só metadado:** lista curta de notícia de IA. BR: Alan Nicolas, Fabiano, @beprecht, @brunobelissimo. EUA: só IA (@alexbsidhu, @nick_saraev, @alliekmiller, @moneymindnews + os que o Vitor indicar). Coleta legenda + curtidas pela API oficial (grátis); outlier = curtidas ÷ mediana do perfil. A legenda já diz qual é a notícia: transcrever só se não disser, no máximo 2–3/dia.
- **Cruzamento:** viral nos EUA e ainda não postado no BR = janela (prioridade). Já postado pelos BR = notícia batida: só entra com ângulo diferente. Fato sempre conferido na fonte primária; nunca reaproveitar o texto de player brasileiro.

---

O WhatsApp é a caixa de entrada. O banco de referências guarda o que merece ser estudado. A máquina entrega roteiros para gravar e usa os resultados dos próprios Reels para melhorar a próxima seleção.

## Da referência ao roteiro

1. **Receber.** O Maestro reconhece o link de vídeo na conversa já usada para a Máquina de Conteúdo. Salva o identificador, o link e a observação opcional do Vitor antes de confirmar. Reenvios atualizam a mesma ficha. Um link enviado manualmente tem prioridade de análise mesmo quando as views estão indisponíveis. Se o idioma ou o perfil ficar em dúvida, a ficha fica pendente de classificação.
2. **Descobrir.** Reaproveitar o coletor para olhar os recentes dos seis perfis iniciais diariamente e fazer uma carga histórica separada. Começar com uma amostra de até 30 Reels por perfil e expandir conforme a qualidade da seleção. Comparar views com a mediana de Reels de idade semelhante do mesmo perfil, quando houver amostra suficiente. Guardar views e data da medição. Métrica ausente fica desconhecida. Transcrever os melhores candidatos depois do filtro de marca.
3. **Curar.** A ficha registra o que chamou atenção, que expectativa a abertura cria, o que a resolve e qual parte é reaproveitável. Pode ser só a edição, só o mecanismo narrativo ou uma ideia. Agrupar referências repetidas e registrar o motivo quando uma boa referência fica fora da pauta. No radar brasileiro, concorrentes sinalizam assuntos e fontes primárias sustentam o roteiro.
4. **Escrever.** Recuperar do banco exemplos de voz aprovados, referências pertinentes e pautas próprias parecidas. Escolher uma situação que o dono de empresa reconheça. Escrever a abertura, a prova e o fecho a partir dessa situação. A ficha editorial explica em uma linha o que veio da referência e o que foi criado para o Vitor. Conferir semelhança de texto, exemplo e sequência com o original e repetição com os próprios publicados.
5. **Entregar e aprender.** Testar um lote com três roteiros e uma notícia quando houver notícia forte. Entregar roteiro falado, link de referência e ângulo. Registrar quais o Vitor escolheu, gravou e publicou, e por quê quando houver comentário. Medir views, tempo médio assistido, salvamentos e compartilhamentos com janelas comparáveis. Registrar DMs ou pedidos ligados ao tema quando identificáveis. Cruzar esses sinais para ajustar as fontes e a curadoria.

## Filtro de marca e oferta

O território é Negócios AI Native. O personagem é quem tem que fazer a empresa operar. Filosofia e identidade entram quando iluminam uma decisão que esse público enfrenta. As peças de autoridade mostram um processo, uma demonstração ou um caso com prova. Nas peças próximas de venda, escolher dores que uma futura implantação consegue resolver, como orçamento sem retorno e follow-up que depende da memória da equipe. Usar exemplos genéricos quando a vertical for reservada e guardar claims comerciais para ofertas e resultados já validados.

## Fontes iniciais

Jett Franzen e Herman Lind para identidade e confronto. Jude Fredman para ambição de quem constrói. Kolby Kirschner para ideias apoiadas em autores, com verificação da fonte. Hormozi para regras de negócio. Alex Sidhu para mecanismos de IA aplicados à operação. São candidatos do piloto editorial. A coleta histórica mede quais valem acompanhamento contínuo.

## Primeira curadoria a partir dos links já enviados

| Referência | O que reaproveitar | Pauta na voz do Vitor |
| --- | --- | --- |
| [Jude Fredman, ambição](https://www.instagram.com/p/DcQ0jQXyiCT/) | A tensão entre avançar e perceber o avanço | A adaptação de ambição já foi publicada. No próximo uso, reaproveitar a tensão em outra situação, como a operação que cresce e continua dependendo do dono para tudo. |
| [Yannik Oborn, pescador](https://www.instagram.com/p/DekseSDgFai/) | O diálogo que expõe uma contradição | O dono que compra ferramenta para ganhar tempo e passa a manhã cobrando atualização em três lugares. Mostrar onde o trabalho aumentou. |
| [Kolby Kirschner, Jung](https://www.instagram.com/p/DZqofhfBh9n/) | Um caso que muda a leitura de uma fase incômoda | A primeira semana em que o dono para de responder pela equipe. Abrir numa situação concreta e mostrar o que ela revela sobre a autonomia da operação. Se usar Jung, conferir a fonte da passagem. |

## Ordem de implementação

Primeiro ligar entrada por link, ficha pesquisável e geração de roteiro a partir das referências já salvas. Validar com um lote em português e as regras de voz vigentes. Depois integrar a coleta diária, o histórico dos seis e o radar brasileiro. Por fim ligar o retorno das métricas da conta às referências usadas. A busca inicial pode combinar termos e etiquetas nas fichas. Avaliar busca semântica quando consultas reais deixarem passar referências relevantes.

## Sistemas estudados

- O 1of10 usa desempenho relativo ao padrão do próprio canal para descobrir candidatos. [Método do 1of10](https://www.1of10.com/blog/viral-youtube-video-ideas-outlier-method/)
- O TikTok Creative Center permite estudar os momentos de engajamento de anúncios selecionados. Para referências orgânicas sem curva pública, registrar a leitura da abertura como hipótese editorial. [TikTok Top Ads](https://ads.tiktok.com/resources/help/article/top-ads?lang=en)
- O Instagram oferece Trial Reels para testar com não seguidores primeiro, com métricas após cerca de 24 horas. É uma opção de teste no app para ângulos fora da grade habitual. [Meta sobre Trial Reels](https://about.fb.com/news/2024/12/trial-reels-try-content-non-followers-first-see-what-perfoms-best/)
