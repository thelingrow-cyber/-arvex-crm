-- SA-8 · 6.2 — achado do teste de acesso cruzado: funções security definer executáveis por quem não fez login.
-- As de gatilho não podem ser chamadas direto, mas fecha-se por princípio (o Postgres não confere EXECUTE ao disparar
-- gatilho, então nada muda no funcionamento). pode_frente (CRM antigo) só roda dentro de política para authenticated.
do $$
declare f text;
begin
  foreach f in array array[
    'public.conta_e_sala_da_tarefa()', 'public.frente_mudou_de_conta()', 'public.salas_trilhas_confere()',
    'public.salas_trilhas_recalcula()', 'public.sala_arquivada_recalcula()', 'public.projetos_tarefas_excluir()',
    'public.rotina_confere()', 'public.ligacao_confere()', 'public.semana_item_confere()', 'public.funcionario_instalado_confere()'
  ] loop
    if to_regprocedure(f) is not null then
      execute format('revoke execute on function %s from public, anon, authenticated', f);
    end if;
  end loop;
  if to_regprocedure('public.pode_frente(text)') is not null then
    revoke execute on function public.pode_frente(text) from public, anon;
    grant execute on function public.pode_frente(text) to authenticated;
  end if;
end $$;