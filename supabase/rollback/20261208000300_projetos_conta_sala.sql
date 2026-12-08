-- Volta da 20261208000300 (SA-1 · 2.3)
drop trigger if exists trg_sala_arquivada on public.salas;
drop function if exists public.sala_arquivada_recalcula();
drop trigger if exists trg_salas_trilhas_recalcula on public.salas_trilhas;
drop trigger if exists trg_salas_trilhas_confere on public.salas_trilhas;
drop trigger if exists trg_frente_conta on public.projetos_frentes;
drop trigger if exists trg_conta_e_sala on public.projetos_tarefas;
drop function if exists public.salas_trilhas_recalcula();
drop function if exists public.salas_trilhas_confere();
drop function if exists public.frente_mudou_de_conta();
drop function if exists public.conta_e_sala_da_tarefa();
alter table public.projetos_tarefas drop column if exists sala_id, drop column if exists conta_id;
drop function if exists public.sala_da_trilha(text, text);
alter table public.projetos_frentes drop column if exists conta_id;
