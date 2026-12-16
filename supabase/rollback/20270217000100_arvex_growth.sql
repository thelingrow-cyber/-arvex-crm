-- Volta da 20270217000100_arvex_growth.sql: apaga a Arvex Growth inteira (tarefas GR, frente, funcionários, rotinas, ligações, salas, diretores e a conta).
-- Atenção: tarefas GR editadas depois da gravação também somem (apagadas de verdade: a exclusão lógica é desligada só aqui).
alter table public.projetos_tarefas disable trigger trg_projetos_tarefas_excluir;
delete from public.projetos_tarefas where frente = 'GR';
alter table public.projetos_tarefas enable trigger trg_projetos_tarefas_excluir;
delete from public.salas_trilhas where frente = 'GR';
delete from public.projetos_frentes where key = 'GR';
delete from public.ligacoes where conta_id = (select id from public.contas where slug = 'growth');
delete from public.rotinas where conta_id = (select id from public.contas where slug = 'growth');
delete from public.funcionarios_ia where conta_id = (select id from public.contas where slug = 'growth');
delete from public.salas where conta_id = (select id from public.contas where slug = 'growth');
delete from public.membros where conta_id = (select id from public.contas where slug = 'growth');
delete from public.contas where slug = 'growth';
