-- Volta da 20261208000200 (SA-1 · 2.2)
delete from public.membros where conta_id in (select id from public.contas where slug in ('arvex', 'cindy', 'outros-projetos'));
delete from public.contas where slug in ('arvex', 'cindy', 'outros-projetos');
