drop function if exists public.registrar_placar(text, text);
alter table public.funcionarios_ia drop constraint if exists funcionarios_ia_placar_curto;
alter table public.funcionarios_ia drop column if exists placar_em, drop column if exists placar;
