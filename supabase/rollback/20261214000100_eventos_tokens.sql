-- Volta da SA-5 · 4.1: remove funções, eventos e tokens (nesta ordem). Eventos registrados se perdem: rode só antes de usar de verdade.
do $$ begin
  if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'eventos_trabalho') then
    alter publication supabase_realtime drop table public.eventos_trabalho;
  end if;
end $$;
drop function if exists public.excluir_evento(uuid);
drop function if exists public.registrar_evento(text, text, text, text);
drop function if exists public.revogar_token_funcionario(uuid);
drop function if exists public.gerar_token_funcionario(uuid, text);
drop table if exists public.eventos_trabalho;
drop table if exists public.funcionarios_ia_tokens;