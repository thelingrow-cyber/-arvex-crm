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
| 9 | Primeiros criativos | Time de roteiro/edição | 3 a 5 conceitos, revisados contra a política | D04, D05, D07, M24–M26 |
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
- **Acesso de parceiro**: "Último clique: adiciona a ARVEX como parceira na conta de anúncio, na página e no Instagram. O código do nosso gerenciador é [ID]. Com isso a gente enxerga e opera, e você continua dono de tudo."
- **WhatsApp ligado à página**: passo a passo para ligar o número à página, necessário para o anúncio levar à conversa.

Se o dono travar numa etapa por 48 h, o agente avisa o diretor ("<ótica> parada na etapa 3 há 2 dias").

## 7. Atendimento

O agente explica que a Meta mede a resposta e que demora queima a campanha (D45). Com a Viziom no número, o agente pede um teste: manda uma mensagem e mede o tempo de resposta. As etiquetas de venda na Viziom são o que permite medir **venda por anúncio** (a Viziom já grava de qual anúncio veio cada conversa).

## 8 a 10. Oferta, criativos e estrutura

- Regulamento: o agente escreve o rascunho a partir da oferta e o dono aprova.
- Criativos: briefing pelo molde de `criativos.md`; nenhum sai sem revisão de política (exame de vista, pergunta de saúde, grife, música).
- Estrutura: proposta no formato "Proposta para aprovar" de `agente.md`, com verba diária já descontado o imposto.

## O que depende de liberar antes de rodar de verdade

- **Acesso da API à conta de outra empresa** exige acesso avançado a `ads_read`/`ads_management`, que passa por **App Review** da Meta (ver `conhecimento/complemento-mercado.md`, seção d). Até lá, as conferências das etapas 2 a 6 são feitas por print que o dono manda, e o diretor sobe a campanha.
- Código do gerenciador de negócios da ARVEX para o convite de parceiro.
