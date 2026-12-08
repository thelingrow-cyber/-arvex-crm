-- Volta da 20261208000400 (SA-1 · 2.4). As tarefas marcadas como excluídas voltam a aparecer.
drop policy if exists projetos_tarefas_nao_excluidas on public.projetos_tarefas;
drop trigger if exists trg_projetos_tarefas_excluir on public.projetos_tarefas;
drop function if exists public.projetos_tarefas_excluir();
drop index if exists public.projetos_tarefas_vivas_idx;
alter table public.projetos_tarefas drop column if exists excluido_em;
