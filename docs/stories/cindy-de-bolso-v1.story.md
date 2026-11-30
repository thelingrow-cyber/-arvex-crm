# Story: Cindy de Bolso v1 (IA com o método da Cindy para a Máquina Óptica)

**Status:** InProgress
**Data:** 2026-11-26
**Agentes:** @dev (Dex) · base de conhecimento por subagentes de destilação
**Contexto:** parte da oferta Black Máquina Óptica (não é bônus). Promessa: "a Cindy no seu bolso".

## Objetivo
A aluna da Máquina Óptica conversa com uma IA que responde com o método da Cindy (só o conteúdo dela), com 4 funções prontas: diagnóstico do Instagram (com prints), calendário, roteiro de vídeo e legenda.

## Acceptance criteria
- [x] AC1: base de conhecimento a partir das aulas da Kiwify (Restart + Formação + 13 encontros + exemplos @oticas_unica), transcritas, destiladas e anonimizadas (`tools/cindy-de-bolso/destilado/`, fora do git).
- [x] AC2: regras de comportamento e voz (`conhecimento/persona.md`): só o método da Cindy, não inventa números, diz quando não sabe e encaminha ao encontro ao vivo, sem nomes de alunas.
- [x] AC3: moldes das 4 funções (`conhecimento/moldes.md`) consolidados dos lotes (inclui 20 contradições entre lotes com a versão a usar e os valores de transcrição duvidosos).
- [x] AC4: Edge Function `supabase/functions/cindy-de-bolso` (Claude Opus 5.5, streaming, cache de 1 h no conhecimento, fallback de recusa, limite de 40 msgs/dia por aluna, log das conversas, imagens até 4 por mensagem).
- [x] AC5: acesso pelo e-mail da compra (`cdb_alunas`) + webhook da Kiwify que libera na compra aprovada e bloqueia em reembolso/chargeback.
- [x] AC6: tela do chat (`tools/cindy-de-bolso/app/`), visual Máquina Óptica, 4 botões de função, envio de prints, copiar resposta, celular primeiro.
- [x] AC7: SQL aplicado no Supabase (`setup-cdb-v1.sql`), função publicada, tela publicada na Vercel (https://cindy-de-bolso.vercel.app, 26/11).
- [x] AC9 (30/11): login com e-mail + senha. Senha em PBKDF2-SHA256 (`cdb_alunas.senha_hash`), sessão de 90 dias (`cdb_sessoes`, guarda só o hash do token), chat exige sessão. Contas criadas por `node tools/cindy-de-bolso/criar_acesso.cjs email...` (gera a senha). Compradora que entra pelo webhook da Kiwify fica sem senha até a equipe rodar o script. SQL: `setup-cdb-v2-senha.sql`.
- [ ] AC8: teste com 20 perguntas de aluna; Cindy aprova antes de liberar à turma.

## Decisões
- Chat próprio (link dentro da área de membros da Kiwify), não GPT do ChatGPT.
- Conhecimento inteiro no prompt com cache (≈85 mil tokens), sem busca vetorial na v1.
- Tabelas com RLS ligado e sem policy: só a função (service role) acessa.

## File List
- `supabase/functions/cindy-de-bolso/index.ts`
- `tools/cindy-de-bolso/setup-cdb-v1.sql`
- `tools/cindy-de-bolso/montar.py`
- `tools/cindy-de-bolso/app/index.html`, `tools/cindy-de-bolso/app/cindy.jpg`
- `tools/cindy-de-bolso/transcrever_aulas.py`, `tools/cindy-de-bolso/aulas.tsv`
- `.gitignore` (base, destilado, conhecimento e conhecimento.ts fora do git)
