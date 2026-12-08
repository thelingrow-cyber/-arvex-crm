-- Volta da SA-15 · 10.1. Funcionários instalados cadastrados se perdem (o tipo deixa de existir).
drop function if exists public.resumo_instalados();
drop trigger if exists trg_funcionario_instalado_confere on public.funcionarios_ia;
drop function if exists public.funcionario_instalado_confere();
delete from public.funcionarios_ia where tipo = 'instalado';
alter table public.funcionarios_ia drop constraint funcionarios_ia_tipo_check;
alter table public.funcionarios_ia add constraint funcionarios_ia_tipo_check check (tipo in ('bot', 'especialista'));