-- SA-1 · 2.3 — conta e sala em projetos_* (CRIT-8, CRIT-17, CRIT-18, CRIT-26, AC-21)
-- A conta da tarefa vem da frente; a sala vem do mapa salas_trilhas. Trilha fora do mapa = sala nula ("sem sala").
-- Frente nova sem conta é recusada.

-- 1. Frentes ganham conta (mapa explícito: qualquer frente fora dele faz a migration falhar, de propósito)
alter table public.projetos_frentes add column conta_id uuid references public.contas(id) on delete restrict;
update public.projetos_frentes f
set conta_id = c.id
from public.contas c
where c.slug = case f.key
  when 'OF' then 'arvex' when 'MP' then 'arvex'
  when 'CD' then 'cindy'
  when 'LG' then 'outros-projetos' when 'VZ' then 'outros-projetos' when 'PS' then 'outros-projetos'
end;
alter table public.projetos_frentes alter column conta_id set not null;
create index projetos_frentes_conta_idx on public.projetos_frentes (conta_id);

-- 2. Tarefas ganham conta e sala
alter table public.projetos_tarefas
  add column conta_id uuid references public.contas(id) on delete restrict,
  add column sala_id  uuid references public.salas(id) on delete set null;
create index projetos_tarefas_conta_idx on public.projetos_tarefas (conta_id);
create index projetos_tarefas_sala_idx  on public.projetos_tarefas (sala_id);

-- sala de uma (frente, trilha): primeiro a trilha exata, depois a frente inteira; sala arquivada não conta
create function public.sala_da_trilha(p_frente text, p_trilha text) returns uuid
language sql stable security definer set search_path = '' as $$
  select st.sala_id
  from public.salas_trilhas st
  join public.salas s on s.id = st.sala_id and s.arquivada_em is null
  where st.frente = p_frente and (st.trilha = p_trilha or st.trilha is null)
  order by (st.trilha is null)   -- exata antes da frente inteira
  limit 1
$$;
revoke all on function public.sala_da_trilha(text, text) from public, anon;

-- preenche as tarefas atuais sem mexer em atualizado_em (o carimbo do board antigo)
alter table public.projetos_tarefas disable trigger trg_projetos_touch;
update public.projetos_tarefas t
set conta_id = f.conta_id,
    sala_id  = public.sala_da_trilha(t.frente, t.trilha)
from public.projetos_frentes f
where f.key = t.frente;
alter table public.projetos_tarefas enable trigger trg_projetos_touch;
alter table public.projetos_tarefas alter column conta_id set not null;

-- 3. Gatilho: toda gravação recalcula conta e sala (a tela nunca escolhe a conta)
create function public.conta_e_sala_da_tarefa() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select f.conta_id into new.conta_id from public.projetos_frentes f where f.key = new.frente;
  if new.conta_id is null then
    raise exception 'frente % sem conta', new.frente using errcode = '23502';
  end if;
  new.sala_id := public.sala_da_trilha(new.frente, new.trilha);
  return new;
end $$;
create trigger trg_conta_e_sala before insert or update on public.projetos_tarefas
  for each row execute function public.conta_e_sala_da_tarefa();

-- 4. Frente que muda de conta leva as tarefas junto
create function public.frente_mudou_de_conta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.projetos_tarefas set conta_id = new.conta_id where frente = new.key;
  return null;
end $$;
create trigger trg_frente_conta after update of conta_id on public.projetos_frentes
  for each row when (old.conta_id is distinct from new.conta_id)
  execute function public.frente_mudou_de_conta();

-- 5. Mapa de salas: a sala precisa ser da mesma conta da frente; mudar o mapa recalcula as tarefas da frente
create function public.salas_trilhas_confere() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select s.conta_id from public.salas s where s.id = new.sala_id)
     is distinct from (select f.conta_id from public.projetos_frentes f where f.key = new.frente) then
    raise exception 'a sala e a frente % são de contas diferentes', new.frente using errcode = '23514';
  end if;
  return new;
end $$;
create trigger trg_salas_trilhas_confere before insert or update on public.salas_trilhas
  for each row execute function public.salas_trilhas_confere();

create function public.salas_trilhas_recalcula() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.projetos_tarefas t
  set sala_id = public.sala_da_trilha(t.frente, t.trilha)
  where t.frente in (coalesce(new.frente, old.frente), coalesce(old.frente, new.frente));
  return null;
end $$;
create trigger trg_salas_trilhas_recalcula after insert or update or delete on public.salas_trilhas
  for each row execute function public.salas_trilhas_recalcula();

-- 6. Sala arquivada (ou reativada) recalcula as tarefas que apontavam para ela
create function public.sala_arquivada_recalcula() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.projetos_tarefas t
  set sala_id = public.sala_da_trilha(t.frente, t.trilha)
  where t.sala_id = new.id
     or t.frente in (select st.frente from public.salas_trilhas st where st.sala_id = new.id);
  return null;
end $$;
create trigger trg_sala_arquivada after update of arquivada_em on public.salas
  for each row when (old.arquivada_em is distinct from new.arquivada_em)
  execute function public.sala_arquivada_recalcula();
