-- Volta da SA-7 · 5.1: remove funções, fila do OK e semanas. Itens da fila e semanas registrados se perdem.
do $$ begin
  if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fila_ok') then
    alter publication supabase_realtime drop table public.fila_ok;
  end if;
end $$;
drop function if exists public.registrar_item_ok(text, text, text, text, text, text);
drop function if exists public.decidir_ok(uuid[], text, text);
drop function if exists public.fechar_semana(uuid);
drop table if exists public.fila_ok;
drop table if exists public.semana_itens;
drop function if exists public.semana_item_confere();
drop table if exists public.semanas;