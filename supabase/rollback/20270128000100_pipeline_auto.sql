-- Volta da pipeline automática. O histórico das mudanças (pipeline_mudancas) se perde; status_history fica.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    begin perform cron.unschedule('pipeline-fatos'); exception when others then null; end;
  end if;
end $$;
drop function if exists public.pipeline_decidir(text, uuid, text, text, date, text, numeric, boolean);
drop function if exists public.pipeline_para_ler(text, int);
drop function if exists public.pipeline_fatos(boolean);
drop function if exists public.pipeline_ultima_msg(uuid);
drop function if exists public._pipeline_token(text);
drop function if exists public._pipeline_pessoa(text);
drop function if exists public._pipeline_mover(uuid, text, text, text, text, date, text);
drop function if exists public.pipeline_mexido_por_pessoa(uuid);
drop function if exists public.pipeline_etapa_valida(text);
drop table if exists public.pipeline_mudancas;
drop table if exists public.pipeline_leituras;