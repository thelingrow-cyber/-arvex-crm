-- Volta da SA-9a: a SDR sai da conta Cindy (arquiva, não apaga) e o Pipeline volta a atualizar só pela releitura.
update public.membros m set arquivado_em = now()
 where m.papel = 'equipe' and m.arquivado_em is null
   and m.conta_id = (select id from public.contas where slug = 'cindy')
   and m.user_id in (select id from public.profiles where display_name = 'Thalita' and role = 'sdr');
do $$
declare t text;
begin
  foreach t in array array['leads', 'status_history'] loop
    if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime drop table public.%I', t);
    end if;
  end loop;
end $$;
