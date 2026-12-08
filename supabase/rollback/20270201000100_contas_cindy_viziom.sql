-- Volta: Viziom volta para "outros projetos"; tiram-se as salas, o mapa e os diretores da Cindy e da Viziom; some o tipo 'produto'.
alter table public.projetos_tarefas disable trigger trg_projetos_touch;
update public.funcionarios_ia set sala_id = null where slug = 'agente-sdr' and conta_id = (select id from public.contas where slug = 'cindy');
delete from public.salas_trilhas where frente in ('CD', 'VZ');
update public.projetos_frentes set conta_id = (select id from public.contas where slug = 'outros-projetos') where key = 'VZ';
update public.projetos_tarefas set sala_id = null where sala_id in (select s.id from public.salas s join public.contas c on c.id = s.conta_id where c.slug in ('cindy', 'viziom'));
alter table public.projetos_tarefas enable trigger trg_projetos_touch;
delete from public.salas where conta_id in (select id from public.contas where slug in ('cindy', 'viziom'));
delete from public.membros where conta_id in (select id from public.contas where slug in ('cindy', 'viziom')) and papel = 'diretor';
delete from public.contas where slug = 'viziom';
alter table public.contas drop constraint contas_tipo_check;
alter table public.contas add constraint contas_tipo_check check (tipo in ('arvex', 'cliente', 'pessoal'));