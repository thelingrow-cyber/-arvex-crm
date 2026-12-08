-- Volta da SA-8 · 6.2 (fechar funções para anon): devolve o EXECUTE padrão (PUBLIC).
do $$
declare f text;
begin
  foreach f in array array[
    'public.conta_e_sala_da_tarefa()', 'public.frente_mudou_de_conta()', 'public.salas_trilhas_confere()',
    'public.salas_trilhas_recalcula()', 'public.sala_arquivada_recalcula()', 'public.projetos_tarefas_excluir()',
    'public.rotina_confere()', 'public.ligacao_confere()', 'public.semana_item_confere()', 'public.funcionario_instalado_confere()',
    'public.pode_frente(text)'
  ] loop
    if to_regprocedure(f) is not null then
      execute format('grant execute on function %s to public', f);
    end if;
  end loop;
end $$;