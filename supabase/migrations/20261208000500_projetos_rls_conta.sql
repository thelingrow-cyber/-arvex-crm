-- SA-1 · 2.5 — regras por conta SOMADAS às atuais (CRIT-17)
-- As regras antigas (pode_frente) continuam; cada pessoa vê a união. Elas só saem no passo 4 da fatia 2.
-- Leitura para membros da conta; escrita só para diretor da conta (na fatia 0, só há diretores).

create policy projetos_frentes_conta_ver on public.projetos_frentes for select to authenticated
  using (conta_id in (select public.minhas_contas()));
create policy projetos_frentes_conta_diretor on public.projetos_frentes for all to authenticated
  using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));

create policy projetos_tarefas_conta_ver on public.projetos_tarefas for select to authenticated
  using (conta_id in (select public.minhas_contas()));
create policy projetos_tarefas_conta_diretor on public.projetos_tarefas for all to authenticated
  using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));
