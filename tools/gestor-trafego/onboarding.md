# Onboarding da ótica — o agente conduz, o dono clica, o agente confere

> Pedido do Vitor (16/12/2026): o onboarding é do agente. Canal: WhatsApp da loja (o mesmo da Viziom).
> Cada etapa tem um **portão**: a próxima só abre quando o agente confere que a anterior foi feita.
> Regras citadas (D/M) estão em `conhecimento/` (fora do git).

## Visão geral

| # | Etapa | Quem faz | Como o agente confere | Portão |
|---|---|---|---|---|
| 1 | Boas-vindas e briefing | Agente pergunta, dono responde | respostas completas na ficha | briefing completo |
| 2 | Conta de anúncios no CNPJ da ótica | **Dono** (cria, se estiver no CPF) | API: dono da conta, moeda BRL, fuso de São Paulo | D01 |
| 3 | Gerenciador de negócios verificado | **Dono** (envia documentos) | API: status de verificação do negócio | D02 (pode rodar sem, mas não escala) |
| 4 | Forma de pagamento e limite | **Dono** (cadastra o cartão) | API: conta ativa, sem pendência de pagamento | conta ativa |
| 5 | Acesso à ARVEX como parceira | **Dono** (um convite no gerenciador) | API: a conta, a página e o Instagram aparecem para a ARVEX | acesso confirmado |
| 6 | Página, Instagram e WhatsApp ligados | Dono, com o passo a passo | API: WhatsApp ligado à página (necessário para anúncio de mensagem) | ligação confirmada |
| 7 | Atendimento pronto | Dono + Viziom | Viziom ligada no número; teste de resposta em até 3 min | D45 |
| 8 | Oferta com regulamento | Dono aprova o texto | regulamento escrito e salvo | D03 |
| 9 | Primeiros criativos | Time de roteiro/edição | 5 a 10 criativos em 3 formatos, revisados (grife, música, regulamento) | D03, D04, D05, D07 |
| 10 | Estrutura proposta | Agente propõe, diretor aprova | proposta aprovada ("pode") | OK do diretor |
| 11 | Campanha no ar | Diretor (até a API de escrita ser liberada) | primeira leitura do dia em 24 h | — |

## 1. Briefing (o agente pergunta, uma pergunta por vez)

1. Nome da loja e endereço (para o raio).
2. Cidade e se tem mais de 100 mil habitantes (o agente confirma por fonte pública). Muda a estrutura (D11).
3. Quantas lojas.
4. Verba mensal para anúncio (separada da mensalidade da Arvex). Abaixo de R$ 1.500/mês, o agente explica o depósito semanal e o resultado proporcional (D08). Lembra que a Meta cobra 12,15% de imposto em cima (X2).
5. O que mais vende e o ticket médio.
6. Oferta atual ou a próxima campanha. Se não houver, o agente sugere a partir do método (oferta vem primeiro, `criativos.md` 2.1).
7. @ do Instagram e número de seguidores (acima de 20 mil abre remarketing de 60 e 90 dias).
8. Quem atende o WhatsApp e em quanto tempo responde hoje.
9. Fotos e vídeos da loja, da equipe e de clientes (com autorização) para os criativos.

## 2 a 6. Acessos (mensagens-modelo, curtas, com print ou vídeo de tela)

- **Conta no CNPJ**: "Para a campanha não correr risco de bloqueio, a conta de anúncio precisa estar no CNPJ da ótica. Hoje ela está em [CPF/outro CNPJ]. Te mando o passo a passo de 2 minutos para criar a certa."
- **Verificação**: "A Meta está derrubando conta sem verificação em 2026. É mandar um documento da empresa e a foto do documento de quem criou o gerenciador. Faz isso hoje que a análise leva alguns dias."
- **Pagamento**: "Cadastra o cartão da loja aqui: [passo a passo]. A verba é sua e fica na sua conta, a gente só opera."
- **Acesso de parceiro**: "Último clique: adiciona a ARVEX como parceira na conta de anúncio, na página e no Instagram. O código do nosso gerenciador é 804537300180044 (portfólio ARVEX). Com isso a gente enxerga e opera, e você continua dono de tudo."
- **Ao receber o acesso (lado ARVEX, toda vez):** a conta compartilhada chega em Configurações → Contas → Contas de anúncios do portfólio ARVEX, mas ninguém de dentro a vê até ser atribuído. Em "Atribuir pessoas", dar acesso total à Arvex Digital, que é o login do MCP. Repetir na Página e no Instagram. Depois, o agente roda `ads_get_ad_accounts` e confere três coisas: a conta aparece, `is_ads_mcp_enabled` está true (a Meta ainda está liberando o MCP aos poucos; se vier false, a leitura dessa conta fica por print) e `is_queryable` está true (pagamento pendente bloqueia a leitura).
- **WhatsApp ligado à página**: passo a passo para ligar o número à página, necessário para o anúncio levar à conversa.

Se o dono travar numa etapa por 48 h, o agente avisa o diretor ("<ótica> parada na etapa 3 há 2 dias").

## Vídeos de tela (o Vitor grava uma vez e todas as óticas usam)

Pedido do Vitor (16/12): cada dono recebe um vídeo curto mostrando onde clicar e o que mandar. A Recepcionista manda **um vídeo por vez**, só o da etapa em que a ótica está, junto com a mensagem-modelo. Grave a tela onde o dono vai fazer: de preferência no celular, e no computador onde a Meta não deixa fazer pelo celular. Regrave quando a tela da Meta mudar.

O que as aulas trazem: o gestor da tutoria ensina a conferir se a ótica já tem gerenciador (aula 28) e manda os alunos a um vídeo do YouTube para criar a conta de anúncios e o pagamento (aulas 28 e 44). Ele também prometeu um vídeo próprio para a verificação do gerenciador (aula 29). A parte de dar acesso a um parceiro **não está nas aulas**, porque elas ensinam o aluno a rodar sozinho. Esses vídeos são nossos.

| # | Vídeo | Etapa | O que mostra | Base |
|---|---|---|---|---|
| V1 | Boas-vindas do piloto (o Vitor falando, 1–2 min) | 1 | O que é a Growth. Os 30 dias contam a partir da campanha no ar. A verba de anúncio é do dono: no mínimo R$ 50 por dia, mais os 12,15% de imposto da Meta. O que ele precisa fazer: gravar os vídeos, responder rápido e marcar "Pago". O que acontece no dia 30 | X2, X5, D45, D46 |
| V2 | Você já tem gerenciador? | 2 | Página do Facebook → painel profissional → acesso à página: se aparece "portfólio empresarial", o gerenciador existe. Instagram da ótica vinculado à página | aulas 28 e 44, D59 |
| V3 | Conta de anúncios no CNPJ e pagamento | 2 e 4 | Criar a conta no CNPJ da ótica (moeda real, fuso de São Paulo) e cadastrar o pagamento (Pix ou cartão) | D01, D59 |
| V4 | Verificar o gerenciador | 3 | Onde enviar o documento da empresa e a foto do documento de quem criou o gerenciador | D02, aula 29 |
| V5 | Adicionar a ARVEX como parceira | 5 | Colar o código do gerenciador da ARVEX e liberar a conta de anúncios, a página e o Instagram. Mostra que o dono continua dono de tudo | — (nosso) |
| V6 | WhatsApp pronto para o anúncio | 6 | Ligar o WhatsApp Business à página. Ligar "atividade do cliente" nas ferramentas comerciais. Marcar a etiqueta "Pago" em toda venda | aula 14, D46 |

Depois de cada vídeo, a Recepcionista pede **um print** da tela final, que é o portão da etapa enquanto a API não confere sozinha.

## 7. Atendimento

O agente explica que a Meta mede a resposta e que demora queima a campanha (D45). Com a Viziom no número, o agente pede um teste: manda uma mensagem e mede o tempo de resposta. As etiquetas de venda na Viziom são o que permite medir **venda por anúncio** (a Viziom já grava de qual anúncio veio cada conversa).

## 8 a 10. Oferta, criativos e estrutura

- Regulamento: o agente escreve o rascunho a partir da oferta e o dono aprova.
- Criativos: briefing pelo molde de `criativos.md`; nenhum sai sem revisão de grife, música e regulamento.
- Estrutura: proposta no formato "Proposta para aprovar" de `agente.md`, com verba diária já descontado o imposto.

## O que depende de liberar antes de rodar de verdade

- **Caminho principal desde 16/12: o servidor MCP de anúncios da própria Meta** (Central de Ajuda 1456422242197840). Ele liga o Claude às contas de anúncios **sem app nosso**, com login no Facebook. No portfólio da ARVEX (Darling, verificado) ele já aparece em Integrações → Servidor MCP de anúncios. As travas oficiais ficam por conta: bloquear "criar campanhas" e orçamento acima de um valor. Falta: o perfil do Vitor como administrador, a decisão sobre o acesso do Cadu, o login do conector e o teste com a conta de uma ótica parceira. O app e a API abaixo viram o plano B (rotinas sem ninguém clicando).
  - **16/12 (noite): conector `meta-ads` logado** no Claude Code (projeto ARVEX). Cadu já removido do portfólio. O login vê 4 contas: 3 da Cindy (Mentoria e Alexandre 01 com pagamento pendente e sem leitura; Mentoria 2 sem MCP liberado ainda, a Meta está liberando aos poucos) e 1 conta sem empresa e sem pagamento. Na mesma noite foi criada a conta **ARVEX - Anúncios** (ID 2406092483502897, BRL, America/Sao_Paulo, uso "Minha empresa", único admin Arvex Digital). O Vitor aceitou os termos. Ela apareceu no MCP sem refazer o login, com MCP liberado e leitura OK, testada pela leitura da conta. **Falta:** cartão ou Pix na conta (só o Vitor); o perfil do Vitor como admin; o Leitor rodar numa conta com campanhas, de uma ótica parceira.

- **Acesso da API à conta de outra empresa** exige acesso avançado a `ads_read`/`ads_management`, que passa por **App Review** da Meta (ver `conhecimento/complemento-mercado.md`, seção d). Até lá, as conferências das etapas 2 a 6 são feitas por print que o dono manda, e o diretor sobe a campanha.
- ~~Código do gerenciador de negócios da ARVEX para o convite de parceiro.~~ Resolvido 16/12: **804537300180044**. O portfólio foi renomeado para "ARVEX" e continua verificado.
