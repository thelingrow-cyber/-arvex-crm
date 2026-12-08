# Emenda 02: reaproveitar o que já funciona e trazer a sala Clientes para antes da migração

**Data:** 08/12/2026 · **Decisão:** Vitor ("só pegar o que funciona, o que é bom"; "a Cindy tem que ser a parte do cliente, da sala de clientes") · **Registro:** @pm (Morgan), com avaliação técnica de @architect (Aria)

## Regra de reaproveitamento

Entra só o que já roda e tem qualidade. O modelo e o desenho de uma peça podem ser aproveitados. Dois sistemas não são colados um no outro, e os bancos não se misturam.

| Fonte | O que entra | Onde | O que não entra |
|---|---|---|---|
| Protótipo v4 (`prototipo-v4/index.html`) | motor do canvas da Órbita, zoom por sala, Mesa e fichas, levados quase como estão e com os dados fictícios trocados pelos reais | SA-3, SA-4 | — |
| Viziom (`SAASOPTICO/viziom-core`) | **modelo** de contas, usuários com função e super admin; a regra "a conta vem do login, nunca da tela"; conta bloqueada ou vencida. Já roda em produção com óticas | SA-1, SA-13, SA-14 | código copiado em bloco; o banco da Viziom; o motor de agentes (fica na Viziom) |
| CRM, módulo de CS (`clientes_cs`, `cs_checks`) | **modelo** da ficha do cliente, da saúde e dos checks | SA-12 | dados das clientes da mentoria; a tela antiga |
| CRM, Projetos (`projetos_*`) | as tabelas, que a Mesa e a sala Clientes leem | SA-3, SA-4, SA-12 | — |
| CRM, tela (`docs/crm/index.html`) | nada | — | o visual antigo |

## Login de cliente

A tela é **nova e bonita**, no padrão visual da v4. A segurança por trás é o modelo da Viziom, revisto e melhorado. O portão de segurança da SA-13 continua antes de qualquer cliente entrar.

## A Cindy na sala Clientes

A Cindy entra como **cliente**, com cartão e ficha na sala Clientes, já na fatia 3. Isso não depende da migração. O cartão é informação da ARVEX sobre ela, e a frente CD já passa para a conta Cindy na SA-1.

A migração da operação dela (leads, vendas, CS) continua obrigatória **antes do primeiro login de cliente**, porque nesse momento uma pessoa de fora entra no mesmo banco. Ela só muda de lugar na fila.

## Correção registrada

Na conversa, foi dito que a SA-15 usaria o motor de agentes da Viziom. Está errado. A SA-15 apenas **mostra no cartão de cada cliente** quais funcionários de IA a ARVEX instalou nele e como eles estão, por exemplo o agente de WhatsApp da Cindy. Ela não constrói agentes e não depende da Viziom.

## Ordem nova

| Antes | Agora |
|---|---|
| SA-0 → … → SA-7 → SA-8 a SA-11 (migração Cindy) → SA-12 (Clientes) → SA-13 → SA-14 → SA-15 | SA-0 → … → SA-7 → **SA-12 (Clientes, com a Cindy) → SA-15 (funcionários no cartão)** → SA-8 a SA-11 (migração Cindy) → SA-13 → SA-14 (login de cliente) |

Os IDs das stories não mudam, só as dependências.

## Efeito estimado

- SA-3 e SA-4: de 4–6 dias para ~2–3, porque o código da v4 entra pronto.
- Sala Clientes e funcionários no cartão: ~3 semanas antes, porque não esperam a migração.
- SA-1, SA-13 e SA-14: menos desenho e menos risco, porque o modelo de contas da Viziom já foi testado em produção.

## Rastreio

- **DEC-4, DEC-8 e DEC-9 (contas):** continuam. Só muda a origem do desenho, que passa a ser o modelo da Viziom.
- **CRIT da fatia 2 (a equipe da Cindy nunca vê a ARVEX; a Cindy não para):** continuam. A migração não foi encurtada, só mudou de lugar na fila.
- **Portão da fatia 4:** continua antes do login de cliente, e a migração continua sendo pré-requisito dele.
- **A sala Clientes antes da migração:** a sede é vista só por membros da conta ARVEX, porque a conta Cindy não tem membros até a SA-9. Por isso nenhum dado da ARVEX fica exposto à equipe dela.

## O que não muda

Toda escrita no banco de produção e toda publicação continuam passando pelo OK do Vitor. A migração mantém os 4 passos com volta e os 7 dias de observação, e cada fatia vai ao ar antes da próxima.
