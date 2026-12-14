-- Volta da memória da empresa (apaga o conteúdo: exportar antes com tools/sede/memoria_obsidian.py baixar)
alter table public.rotinas drop column if exists evento;
alter table public.rotinas drop column if exists gatilho;
alter table public.funcionarios_ia drop column if exists avaliacao;
drop function if exists public.memoria_anotar(text, text, text, text);
drop function if exists public.memoria_ler(text, text);
drop function if exists public._funcionario_do_token(text);
drop trigger if exists contas_memoria on public.contas;
drop function if exists public._memoria_secoes_da_conta();
drop table if exists public.memoria_versoes;
drop table if exists public.memoria;
drop function if exists public._memoria_versionar();
