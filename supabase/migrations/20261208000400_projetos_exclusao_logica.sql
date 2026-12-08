-- SA-1 · 2.4 — exclusão lógica em projetos_tarefas (AC-22, CRIT-20, CRIT-25)
-- O .delete() do board antigo continua respondendo sucesso: o gatilho troca o DELETE por um carimbo
-- excluido_em, e uma regra restritiva tira a linha da leitura. Nada é apagado de verdade.
-- O código da tarefa excluída ganha um sufixo (~ + 8 letras do id) e fica livre: o board calcula o próximo código
-- pelo maior visível e criaria um repetido (achado do @qa em 08/12). É o mesmo comportamento do DELETE de hoje.
-- Consequência conhecida: uma frente com tarefas não pode mais ser apagada (a cascata é cancelada);
-- frente se arquiva com ativo = false, como o board já faz.

alter table public.projetos_tarefas add column excluido_em timestamptz;
create index projetos_tarefas_vivas_idx on public.projetos_tarefas (frente, ordem) where excluido_em is null;

create function public.projetos_tarefas_excluir() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.projetos_tarefas
  set excluido_em = now(), codigo = old.codigo || '~' || left(old.id::text, 8)
  where id = old.id and excluido_em is null;
  return null;   -- cancela o DELETE físico
end $$;
create trigger trg_projetos_tarefas_excluir before delete on public.projetos_tarefas
  for each row execute function public.projetos_tarefas_excluir();

create policy projetos_tarefas_nao_excluidas on public.projetos_tarefas
  as restrictive for select to authenticated
  using (excluido_em is null);
