-- Volta da 20261210000100 (SA-3 · 3.1)
drop table if exists public.ligacoes;
drop table if exists public.rotinas;
drop table if exists public.funcionarios_ia;
drop function if exists public.ligacao_confere();
drop function if exists public.rotina_confere();
alter table public.salas drop constraint if exists salas_id_conta_unico;
