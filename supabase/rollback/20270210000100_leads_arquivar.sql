-- Volta da 20270210000100_leads_arquivar.sql (todos os cards voltam a aparecer)
begin;
alter table public.leads drop column if exists arquivado_por;
alter table public.leads drop column if exists arquivado_em;
commit;
