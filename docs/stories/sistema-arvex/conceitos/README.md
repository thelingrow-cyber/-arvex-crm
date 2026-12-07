# Sede ARVEX — 3 conceitos visuais (fase 3a do sistema-arvex)

> 07/12/2026 · @ux-design-expert (Uma) + creative director do squad WebDesign (Leo) + web-designer (Vera).
> Entrada: `../spec/requirements.json`. Dados reais da semana 07–13/12 (IDs OF-xx, MP-xx, datas, funcionários de IA que existem em `squads/*/agents/` e o gerente). O que ainda não existe na fonte (status "trabalhando", calor das salas, passagens) está marcado como **exemplo** na própria tela.
> HTML estático em cada pasta (abrir `sede.html` no navegador). Screenshots em `conceito-*/telas/` (desktop 1440 e celular 390). Fontes e tokens em `_shared/`.

## A · Planta — `conceito-a/`
- **Ideia:** a sede vista de cima, como planta de arquitetura em papel marfim. Cada área é uma sala com paredes e porta; dentro, quem está trabalhando e em quê. A fila do OK fica numa coluna escura à direita.
- **Inova:** a sala parada ganha hachura e perde a cor sozinha, então se vê de longe onde a empresa travou. Entrar numa sala é ver as mesas de cada um.
- **Risco:** a planta é fixa em 6 salas; com mais áreas ou muita gente, a grade aperta. No celular a planta vira grade 2×3 e perde detalhe.
- Tela secundária: `sala-comercial.html` (mesas, cadeia da semana, números da sexta, o que continua humano).

## B · A edição do dia — `conceito-b/`
- **Ideia:** a sede é a capa de um jornal escrito todo dia pelo gerente. Manchete do que mais importa, faixa da fila do OK, uma coluna por sala com a linha do momento e uma barra de quanto tempo está parada.
- **Inova:** troca painel por narrativa: você lê a empresa em 30 segundos, como uma primeira página. Mais próximo do tom editorial dos carrosséis da ARVEX.
- **Risco:** depende de boas manchetes geradas a cada dia; manchete ruim ou genérica derruba o conceito. Mais texto para ler no celular.
- Tela secundária: `ficha-gerente.html` (ficha completa no molde do Alan, com o texto real de `docs/organizacao/gerente/ficha.md`).

## C · Recepção e órbita — `conceito-c/`
- **Ideia:** você chega numa recepção (o gerente cumprimenta e mostra o balcão com o que só você decide) e, ao lado, as 6 salas em órbita em volta da ARVEX, com o trabalho passando de uma sala para outra.
- **Inova:** mostra as **passagens de trabalho** entre áreas (ex.: Oferta → Comercial travada, em coral), que nenhum painel comum mostra. É o conceito com mais sensação de "lugar".
- **Risco:** a órbita fica abstrata com muitas salas e é o mais caro de construir e de manter legível no celular.
- Tela secundária: `sala-comercial.html` (presença na sala + linha do tempo: o que passou, o agora e o que vem).

## Recomendação

Base **C** (recepção + passagens) com a **sala de A** (mesas) e a **ficha de B**. A recepção resolve "o que eu faço agora" ao entrar, e as passagens são a parte inovadora de verdade. Se o custo de construir a órbita pesar na fatia 1, **A** é o caminho mais seguro com a mesma sensação de espaço.

Pendente para a próxima rodada: referências visuais do Vitor, nome do sistema (OQ-5), seletor de prédios (contas) desenhado em tela própria.
