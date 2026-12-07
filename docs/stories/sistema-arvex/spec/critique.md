# Crítica da especificação v1 — sistema-arvex

> @qa (Quinn) · 07/12/2026 · task `spec-critique` sobre `spec.md` (commit 10dae9e). Detalhe completo em `critique.json`.

## Veredito: BLOCKED · nota 3,4 de 5

| Dimensão | Nota |
|---|---|
| Precisão | 4 |
| Completude | 3 |
| Consistência | 3 |
| Viabilidade | 3 |
| Alinhamento | 4 |

A spec é boa: cobre os 16 requisitos e os 6 não funcionais, tem todas as seções e rastreia quase tudo à origem. O bloqueio vem de **um** problema grave na migração da conta Cindy. A regra da task manda bloquear quando há problema grave, mas o bloqueio é estreito: não é preciso voltar à coleta de requisitos.

## O problema grave (HIGH)

**CRIT-1 · Registros sem conta durante a migração.** Depois do passo 1, o CRM atual (congelado) continua criando leads, vendas, parcelas e clientes de CS sem dizer de qual conta são; Edge Functions e n8n também, até o passo 3. Quando as regras antigas saem no passo 4, esses registros somem para a equipe da Cindy. Isso fere a regra "a operação da Cindy não pode parar".
**Correção:** desde o passo 1, toda gravação recebe a conta automaticamente (padrão ou gatilho no banco); a coluna vira obrigatória antes do passo 4; cada passo só termina com zero registros sem conta. Vai para o @architect.

## Problemas médios (MEDIUM)

- **CRIT-2** · Onde ensaiar a volta de cada passo (sem Docker na máquina): definir branch ou staging com cópia do banco e backup antes de cada passo.
- **CRIT-3** · Funções do banco que gravam em leads, CS e parcelas e ignoram as regras de acesso: inventariar e fechar.
- **CRIT-4** · O teste de acesso cruzado precisa listar sozinho tudo o que a API expõe (tabelas, views, funções), para nada novo escapar.
- **CRIT-5** · Decidir se a sede atualiza ao vivo e em quanto tempo; se usar Realtime, incluir a regra de acesso dele.
- **CRIT-6** · Credencial do comando `registrar` e dos scripts: token por funcionário, preso a uma conta, nunca a chave mestra na máquina.
- **CRIT-7** · "Conteúdo sem novo login" não funciona com um link: o painel está em outro endereço e tem senha própria. Ajustar o critério para "um clique, senha lembrada no aparelho".
- **CRIT-8** · A conta "Vitor · outros projetos" nasce na fatia 0, mas o seletor de contas e a coluna de conta só chegam na fatia 2. Escolher um momento só.
- **CRIT-9** · Recepção, órbita e passagens são decisões suas, mas não viraram requisito com teste.
- **CRIT-10** · Três critérios vagos: "o essencial visível" (AC-2), "esfria em proporção" sem fórmula (AC-7) e "tudo funciona como antes" sem lista de fluxos (AC-9).
- **CRIT-11** · A fatia 1 é grande demais para uma entrega; dividir em 1a, 1b e 1c. A máquina tem pouco disco e RAM para o app novo: build e prévias na Vercel/CI.
- **CRIT-12** · Órbita no celular: toque de pelo menos 44 px, movimento reduzido e uma versão em lista para leitor de tela.

## Pequenos (LOW)

Perguntas OQ-7 a OQ-11 fora do requirements.json · versões do app novo depois do spike · orçamento de peso para a sede abrir rápido no celular.

## Rastreio (Art. IV)

Quase tudo rastreia. Sem origem: o momento de criar a conta "outros projetos" (fatia 0) e as perguntas OQ-7 a OQ-11.

## Segurança multi-conta

| Ponto | Situação |
|---|---|
| Views sem `security_invoker` | coberto (as 3 atuais já têm); falta o teste afirmar para todas |
| Funções `security definer` | parcial (CRIT-3) |
| Edge Functions com `service_role` | coberto |
| Realtime | não coberto (CRIT-5) |
| Teste de acesso cruzado como portão da fatia 4 | coberto; falta abrangência automática (CRIT-4) e onde roda (OQ-9) |

## Próximo passo

@architect fecha CRIT-1 e CRIT-2 → @pm revisa a spec (fase 5b) com o resto → @qa faz a segunda crítica, como prevê o pipeline COMPLEX.
