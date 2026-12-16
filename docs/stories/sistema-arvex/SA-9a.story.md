# SA-9a: Comercial da Cindy pronto para a Thalita trabalhar (Pipeline, Conversas e acesso)

**Status:** InReview (acesso gravado em 14/12; falta a Thalita conectar o número e testar)
**Épico:** [EPIC-SA](../../epics/EPIC-SA-sistema-arvex.md) · **Plano:** `plan/crm-para-sede.md` (ordem 1 a 3) · **Tamanho:** G
**Executor:** @dev (Dex) na tela · @data-engineer (Dara) no acesso · @qa (Quinn) na revisão
**Pedido:** Vitor, 14/12/2026 — "focar na Cindy a parte da Sede, principalmente do CRM em si, o chat, a parte comercial; a Thalita que usa já tá querendo".

## O que a produção mostrou (só leitura, 14/12)
- A Thalita não é membro de nenhuma conta: entraria na Sede e veria "você ainda não faz parte de nenhuma conta".
- O número do atendimento está desconectado desde 09/12 e a Sede não tinha onde ler o QR.
- Quem busca as mensagens no WhatsApp é a tela do CRM (`sync_out` a cada 25 s). A Sede não fazia isso: com o CRM fechado, nenhuma mensagem nova chegaria.
- A hora da mensagem é número no banco e a Sede esperava texto: a aba Conversas quebraria com dado real (a demonstração escondia).
- O Agente SDR está desligado, mas a Sede dizia "Agente SDR cuidando" em 841 leads.
- Toda leitura parava em 1.000 linhas sem avisar (há 6.433 mensagens), e 51 conversas sem lead não apareciam.
- `leads` e `status_history` não estão no Realtime: o "ao vivo" dependia da releitura de 60 s.

## Critérios de aceite
- [x] **AC-1 Conversas:** todas as conversas, com ou sem lead, com hora certa, busca por nome e telefone, não lidas, resolver/reabrir, transferir e nova conversa por telefone.
- [x] **AC-2 WhatsApp:** estado da conexão na tela, QR que se renova sozinho, aviso claro quando desconectado, e a Sede busca as mensagens sem o CRM aberto.
- [x] **AC-3 Mídia:** áudio, imagem, vídeo e documento recebidos abrem na conversa.
- [x] **AC-4 Pipeline:** aba própria com arrastar, ordem na coluna (`posicao`), avisos de parado/sem contato/retomar e as perguntas do CRM em cada etapa (motivo, data da call, próximo passo, retomada, venda com parcelas).
- [x] **AC-5 Leads:** criar, editar e anotar; gravação recusada pelo banco aparece como erro, nunca como sucesso.
- [x] **AC-6 Verdade:** com o Agente SDR desligado, nada na tela diz que a IA está atendendo.
- [x] **AC-7 Acesso:** a Thalita entra e vê só o Comercial da Cindy; soma em R$ e financeiro só para diretor.
- [x] **AC-8:** o CRM atual continua no ar, com os mesmos dados.

## Fora desta story (próximas)
Mandar arquivo e áudio pela Sede (a ponte só envia texto), Reuniões/Coach, Cobranças, carteira do CS, trava de acesso por sala dentro do banco.

## File List
- `apps/sede/src/comercial/`: `Conversas.tsx`, `Pipeline.tsx`, `Ficha.tsx`, `Dialogos.tsx`, `WhatsApp.tsx`, `acoes.ts` (novos) · `dados.ts`, `regras.ts`, `simulacao.ts`, `AoVivo.tsx`, `Sala.tsx`
- `apps/sede/src/telas/Sede.tsx`, `src/dados/{demo,fonte}.ts`, `src/estilo.css`, `index.html`
- `apps/sede/testes/comercial.test.ts`, `apps/sede/e2e/sede-1a.spec.ts`
- `apps/sede/src/cs/regras.ts` (novo), `apps/sede/src/cs/{Carteira.tsx,dados.ts}`, `apps/sede/testes/cs.test.ts` (novo), `supabase/functions/cindy-de-bolso/index.ts` (modo CS)
- `supabase/migrations/20270208000100_comercial_cindy_equipe.sql` e a volta em `supabase/rollback/`

## Como foi conferido
- 39 testes de regra e 44 de tela (1440 e 390 px); pacote com 174 KB gzip (limite 200).
- Migração ensaiada na produção com tudo desfeito no fim: como a SDR, vê só a conta Cindy, cria lead, muda etapa, registra venda e parcela, resolve conversa; lead de outra pessoa não é alterado.
- Telas abertas com uma cópia em memória dos dados reais (854 leads, 6.433 mensagens): 370 conversas, menos de 1 s para abrir, gravação barrada aparece como erro.
- **Não testado:** enviar, receber, ler o QR e abrir mídia com o número real, que está desconectado desde 09/12.

## Limites conhecidos
- O menu curto da equipe é da tela. No banco, quem é da conta Cindy lê as tarefas e salas dessa conta (conferido: nada confidencial); a trava por sala fica para outra story.
- 35 leads estão no nome dos diretores e a SDR não consegue alterá-los (regra antiga do CRM, mantida).
- "Não lida" fica guardada em cada navegador, não por pessoa (igual ao CRM).

## Change Log
| Data | Quem | O quê |
|---|---|---|
| 14/12/2026 | @sm (River) · @po (Pax) | desenhada a partir do plano aprovado em 08/12 e do levantamento da produção |
| 16/12/2026 | @dev (Dex) · @devops (Gage) | Carteira do CS: a Sabrina "não conseguia mexer" (permissão estava certa; era a tela). Cartão arrasta entre etapas, busca por aluno, "Para hoje" com um aviso por aluno (eram 26 avisos de 4 alunos, desde maio), 7 colunas cabem em 1366 px, linha de "como usar"; diretor acha a carteira no menu da Cindy. 51 testes + 66 de tela verdes. Publicada (main `b4ed304`, origem master `27d3aeb`). |
| 14/12/2026 | @dev (Dex) · @data-engineer (Dara) | construído, ensaiado e testado; nomes da demonstração trocados por inventados |

### SDR IA em teste (14/12/2026)
- `supabase/migrations/20270209000100_atendente_so_novos.sql` + rollback + `supabase/tests/fatia3/atendente_so_novos.sql` (23 testes)
- `apps/sede/src/comercial/*`: estado real da IA (`comercial_ia`), "precisa de você", "confirmar call", "Passar para a IA"

### Venda achada → financeiro → CS, e a Sabrina na Sede (15/12/2026)
Pedido do Vitor: ver na conversa se foi venda e quanto, jogar no financeiro e no CS; a Sabrina acompanha como a Thalita.
- [x] Migration `20270215000100_venda_cs.sql` (+rollback, 20 testes): `venda_sugestoes`, `vendas_para_ler`/`venda_sugerir` (crachá do Caixa ou do Follow-up; venda vale pelo telefone, não pelo card), `vendas_sugeridas`/`recusar_venda_sugerida` (equipe da Cindy), gatilho `vendas_para_cs` (toda venda da Cindy vai para o CS em Onboarding), Máquina Óptica desde 25/11 entra no CS, Sabrina membro da Cindy só na sala Mentoria.
- [x] `tools/maquina/vendas_conversa.py` (prévia/--aplicar/--teste). Prévia nas conversas reais (transação desfeita): 2 vendas de 07/12 não registradas (Marcela, Laisa).
- [x] Sede: aviso "A IA acha que fulana pagou" no Comercial (registrar abre o fechamento com valor e forma); Carteira do CS na sala Mentoria (`src/cs/`); equipe vê só as salas de `membros.salas_permitidas`.
- [x] 2 testes de tela no celular (390 px): fluxo da Sabrina e carteira aberta pelo diretor (verdes em 15/12 nos dois tamanhos).
- [x] **Responder com a Cindy de Bolso (15/12, pedido do Vitor: "usar a Cindy de Bolso como conhecimento para respostas no CS, só não precisam ser longas"):** na ficha do aluno, a Sabrina cola o que a aluna mandou e recebe mensagem de WhatsApp curta (2–5 frases, até 80 palavras) com o método da Cindy, escrita como a Sabrina; aviso "Para você" só quando há assunto sensível. Nada sai sozinho: Copiar ou Abrir no WhatsApp com o texto. Rota `acao: "cs"` na Edge Function `cindy-de-bolso` (mesmo conhecimento e mesmo cache das alunas; regras do modo vão na mensagem; login da Sede, só membro da Cindy com a sala Mentoria ou todas; 150/dia; registro em `cdb_conversas` com `funcao = cs`; reserva Gemini). **Função publicada 15/12**; recusas conferidas na produção (sem login e com chave pública → 403) e chat das alunas intacto. `src/cs/regras.ts` + `testes/cs.test.ts` (3) + 1 teste de tela. Falta ver a 1ª resposta real depois de publicar a Sede.
- [x] Gravar `20270214000100` e `20270215000100`, publicar `respondi-webhook` e a Sede (OK do Vitor 15/12): ensaio verde → gravadas; conferido Sabrina só na Mentoria, Thalita só no Comercial, `venda_sugestoes` + gatilho + 3 funções, CS com 42 alunos; `respondi-webhook` publicada; Sede no ar (main `79c1acc`, origem master `eeae814`), 62 testes de tela verdes.
- [x] Texto para a Sabrina aprovado e enviado no privado (15/12). Thalita: senha provisória nova (login testado) enviada no privado.
- [ ] Rotina do robô de vendas (primeiro só sugerindo). Ver a 1ª resposta real do modo CS quando a Sabrina usar (`cdb_conversas`, `funcao = cs`).

### Porta de entrada e dono do card (14/12/2026, noite)
Pedido do Vitor: "do comercial ali da Cindy, tudo encaixado?". Achados na produção: o formulário de aplicação novo da Black não tinha nenhuma das perguntas que a função lia (Respondi caiu de 30–65 leads/mês para zero desde 18/11); a abertura automática da função ignorava a trava de teste da IA; card que volta por mensagem só voltava na tela (o plugin o escondia); venda e etapa mexidas pela SDR ficavam sem dono.
- [x] `_shared/formulario.ts` (+6 testes): lê qualquer formulário pelo tipo e título; nada se perde (vai para a observação). `respondi-webhook` reescrita, sem mensagem automática e sem dado pessoal no registro.
- [x] Migration `20270214000100_comercial_entrada.sql` (+rollback, 17 testes): `lead_do_formulario` (sem card repetido; perdido que aplica de novo volta para Novo), mensagem nova desarquiva no banco, SDR que move card sem dono vira a dona (e closer ao fechar). Ensaio na produção verde e desfeito.
- [ ] Gravar a migration e publicar a `respondi-webhook` (barrado pela checagem automática; precisa do OK do Vitor).
- [ ] Conferir no Respondi se o formulário "Aplicação Máquina Óptica" manda para a `respondi-webhook` e exportar as respostas desde 26/11 para importar.
- [x] Card avisa "call hoje HH:MM" e "a call aconteceu?" quando a hora passou (Sede no ar, main a638ccf).

### Calls e plugin ARVEX Call (14/12/2026)
Pedido do Vitor: melhorar o coach de call e criar o plugin para a SDR.
- [x] Plugin captura a legenda direto do canal do Meet (tela como plano B), só começa no clique e envia sozinho no fim, com nova tentativa se a rede cair.
- [x] Login da Sede no lugar da chave compartilhada; a call nasce ligada ao lead.
- [x] Durante a call: perguntas do roteiro que faltam, quanto cada um falou e 3 dicas por regra fixa (preço cedo, monólogo, falar demais).
- [x] Sede → Calls: lista, análise, medidas contadas, mensagem pronta que cai na conversa, resultado, ligar a um lead, analisar de novo; a ficha do lead mostra as calls.
- [x] O card vai para "Call feita" quando a call chega (`call_move_card`).
- [ ] Call real no Meet conferida pelo Vitor. 1ª tentativa em 14/12 (só uma pessoa falando): chegou na Sede e foi analisada, mas o nome da tela grudou na fala e quem falou saiu sem nome. Corrigido na 1.0.1 (nome em linha própria; legenda liga mesmo se Começar for clicado antes de entrar; lead arquivado sai da lista inicial; teste de som não vira memória). Falta repetir com duas pessoas.
- [x] Conversa com o coach em cada call, salva na call, com treino em que ele faz o papel do lead (`Coach.tsx`, função `coach-chat`).
- [x] Tabela `coach_memoria` gravada na produção: a própria pessoa lê e corrige, a direção só lê.
- [x] `coach-chat` e `analyze-meeting` publicadas com a memória: a análise usa a ficha (provado na produção com a call de teste) e a reanálise da mesma call não conta em dobro. Falta ver a ficha aprender com uma conversa real no chat (exige login).

Arquivos: `docs/plugin-meet-transcriber/*` · `apps/sede/src/comercial/{Calls.tsx,callsDados.ts,callsRegras.ts}` · `apps/sede/testes/calls.test.ts` · `apps/sede/public/plugin/` · `supabase/{migrations,rollback}/20270212000100_call_move_card.sql`.
Conferido: 8 testes do núcleo, 5 do plano B, 9 cenários com a extensão de verdade num Meet simulado, 46 de regra e 52 de tela na Sede; análise de produção com call fictícia (43 s, linha apagada); permissões da SDR ensaiadas e desfeitas (vê só as próprias calls, não grava em nome de outro).
