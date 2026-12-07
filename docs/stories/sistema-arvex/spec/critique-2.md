# Segunda crítica da especificação (v2) — sistema-arvex

> @qa (Quinn) · 07/12/2026 · task `spec-critique`, segunda rodada, sobre `spec.md` v2 (commit 451a92c), confrontada com a crítica v1 (commit 39be6f9). Detalhe completo em `critique-2.json`.

## Veredito: NEEDS_REVISION · nota 3,8 de 5

| Dimensão | v1 | v2 |
|---|---|---|
| Precisão | 4 | 4 |
| Completude | 3 | 4 |
| Consistência | 3 | 3 |
| Viabilidade | 3 | 4 |
| Alinhamento | 4 | 4 |
| **Média ponderada** | **3,4** | **3,8** |

O bloqueio caiu: o problema grave da v1 (registros da Cindy sumindo na migração) está fechado. Das 15 questões da v1, 14 foram fechadas e 1 ficou parcial. A revisão abriu **3 problemas médios novos**, todos estreitos e corrigíveis no texto. Pela regra da task, problema médio pede revisão antes do plano.

## O que a v2 fechou

CRIT-1 a CRIT-15 tratados. Destaques: invariante "toda linha tem conta" com volta por passo; ensaio por cópia do banco (32 MB) e backup antes de cada passo; teste de acesso cruzado que pergunta ao próprio banco o que está exposto; token por funcionário, preso à conta; Realtime com prazo de 10 s; recepção e órbita viraram requisito com teste; órbita acessível no celular. A CRIT-8 ficou parcial (ver CRIT-17).

## Problemas novos médios (MEDIUM)

- **CRIT-16 · O carimbo automático "conta Cindy" pega o que não é da Cindy.** No passo 1 da migração, tudo o que chega sem conta é carimbado como Cindy. Isso inclui um lead da própria ARVEX registrado no CRM antigo, ou o formulário do futuro site da ARVEX. E esse carimbo continua valendo até a fatia 4, quando a equipe da Cindy passa a logar: o lead da ARVEX ficaria visível para ela, e o teste de acesso cruzado não percebe, porque a linha "é" da Cindy. **Correção:** marcar quando a conta veio do carimbo automático; definir onde o comercial da ARVEX grava até ter sala própria; e, no portão da fatia 4, exigir o carimbo removido ou restrito e zero linhas não-Cindy carimbadas nos últimos 14 dias. → @architect + @pm.
- **CRIT-17 · A conta nas tarefas (fatia 0) não diz como é preenchida.** O Projetos antigo e os scripts continuam criando tarefas; um valor fixo não serve, porque as frentes vão para 3 contas. **Correção:** gatilho que tira a conta da frente (OF/MP → ARVEX, CD → Cindy, LG/VZ/PS → outros projetos); regras novas convivendo com as antigas; o escopo atual do Gabriel segue no CRM antigo até a OQ-12. → @architect.
- **CRIT-18 · "Área = trilha" não bate com os dados.** As trilhas de hoje não são as 6 salas (OF: Definir/Construir/Distribuir; MP: Base/Produção/Escala/Newsletter). Pela sua decisão, a marca pessoal fica na sala Marketing, mas nada liga as trilhas de MP a ela. **Correção:** uma coluna "área" separada da trilha (MP → Marketing), usada pela sede, pelas passagens e pelo esfriamento. → @pm + @architect.

## Pequenos (LOW)

- **CRIT-19** · A DEC-7 diz "fatia 0 só ARVEX" e a spec cria 3 contas: registrar a mudança e pedir o seu ok. OQ-12 (Gabriel no Viziom) deve travar a fatia 0.
- **CRIT-20** · No Realtime, exclusões não passam pela regra de acesso (chega só o id): usar exclusão lógica ou documentar. Confirmar na documentação no spike.
- **CRIT-21** · O hook de commit atribui todo commit a um funcionário só: atribuir pelo trailer do commit ou pelo responsável da tarefa.
- **CRIT-22** · Frase da recepção: montada por modelo de texto (sem IA) para ser testável; sala sem nenhum histórico fica no mínimo, com "ninguém aqui".
- **CRIT-23** · Rastreio: origem do limite de 200 KB e a CON-8 fora do requirements.json.

## Risco externo (fora da spec)

As 4 funções do CRM atual que gravam em leads, CS e parcelas pela chave pública, sem login, continuam abertas em produção hoje. **A spec não depende da correção delas para funcionar**, e o teste do catálogo as barraria no portão da fatia 4. Seguem como story de segurança separada e imediata, com a sua aprovação.

## Próximo passo

Fase 5b de novo, curta: @architect resolve CRIT-16, 17, 20 e 21; @pm aplica as correções (7 são de texto), atualiza a DEC-7 com o seu ok e gera a v3; @qa faz a terceira crítica só sobre CRIT-16 a CRIT-23. Aprovada, segue para a fase 6 (plano do @architect).
