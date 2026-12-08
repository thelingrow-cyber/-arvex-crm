# Plano do Sistema ARVEX, em uma página

> Resumo do `implementation.yaml` (fase 6, @architect). A spec v4 foi aprovada na quarta crítica (nota 4,0).
> Status: **aprovado em 07/12/2026**, com a [emenda-01](emenda-01-visual-v4.md) (visual v4) e a [emenda-02](emenda-02-reaproveitamento.md) (reaproveitar o que funciona; sala Clientes antes da migração). Toda escrita no banco de produção e toda publicação continuam passando pelo seu OK na hora.

## A ordem

| # | Fatia | O que você vê quando ela termina | Tamanho |
|---|---|---|---|
| — | **Spike (1 dia)** | uma prévia de `/sede` ao lado do CRM, com o mesmo login, instalada no seu iPhone. Prova que dá certo antes de construir | 1 dia |
| 0 | **Fundação** | nada novo na tela ainda; o Projetos continua igual, o Gabriel passa a ver as frentes combinadas e tarefa excluída não volta | 2–3 dias |
| 1a | **A sede** (código da v4 reaproveitado) | a Órbita de entrada com a frase do dia, as 6 salas como esferas com os funcionários como luas, as passagens travadas, as salas que esfriam, o zoom para dentro de cada sala, a Mesa com o fluxo da semana, as fichas e o atalho para o Conteúdo, no celular e no computador | ~2–3 dias |
| 1b | **Funcionários de IA ao vivo** | "trabalhando", "esperando OK" e "sem notícia" mudando sozinhos, sem ninguém digitar; as sessões na Mesa e a aba Estrutura com o trabalho passando | 3 dias |
| 1c | **Semana e fila do OK** | você e o Gabriel abrindo a semana na segunda e fechando na sexta dentro da sede; a fila do OK de cada um no balcão | 3 dias |
| 3 | **Sala Clientes** | da sede, um cartão por cliente com o que está sendo feito e o que travou; **a Cindy entra aqui como cliente** | 1–2 dias |
| 5 | **Funcionários instalados** | os funcionários de IA de cada cliente resumidos no cartão dele | 1–2 dias |
| — | **Preparação da migração** | nada na tela; o ensaio da migração, o teste de segurança no CI e a lista das grafias do expert | 2–3 dias |
| 2 | **Conta Cindy** | a operação da Cindy vira a conta dela, em 4 passos com volta, sem parar; a equipe dela deixa de ver a ARVEX; o seletor de contas completo | 2–3 semanas (inclui 7 dias de observação) |
| 4 | **Chaves e login de cliente** | você e o Gabriel criando contas e convidando pessoas; o cliente entrando por uma **tela nova**, vendo só a conta dele. Só abre depois de o teste de segurança passar | 4–5 dias |

Cada fatia vai ao ar antes da próxima começar. Quem executa: @data-engineer no banco, @dev no app, @devops no deploy e no CI.

## O que depende de você

| Antes de | O que |
|---|---|
| Spike | aprovar o que liberar no disco do computador; instalar a prévia no iPhone |
| Fatia 0 | ~~aprovar este plano~~ (feito); dizer se o CI roda no GitHub do repositório |
| Fatia 1a | ~~aprovar o protótipo da sede~~ (feito: v4) |
| Fatia 1c | combinar com o Gabriel o ritual de segunda e sexta |
| Fatia 2 | **papéis e lista nominal da equipe da Cindy**; aprovar a lista de grafias do expert; combinar a janela de cada passo com a operação dela |
| Fatia 4 | qual cliente recebe login primeiro |
| Fatia 5 | quais funcionários estão instalados em qual cliente |
| Sempre | toda escrita no banco de produção e toda publicação passam pelo seu OK na hora |

## Três cuidados que o plano já carrega

- **A equipe da Cindy nunca vê a ARVEX**, nem pela tela, nem pelas funções que respondem ao CRM, desde o primeiro passo da migração.
- **A Cindy não para**: cada passo é ensaiado antes, com backup e volta pronta, e 7 fluxos do dia a dia dela são conferidos antes e depois.
- **Seu computador não carrega o peso**: build, testes e prévias rodam na Vercel e no CI.

**Andamento:** épico criado em `docs/epics/EPIC-SA-sistema-arvex.md`; SA-0 (spike) desenhada em `docs/stories/sistema-arvex/SA-0.story.md`.
