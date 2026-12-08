-- Cada empresa com a sua sede: Viziom conta própria; Cindy e Viziom com salas; diretores da ARVEX dirigem as duas
begin;
select plan(8);
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000c') on conflict do nothing;
select is((select tipo from public.contas where slug = 'viziom'), 'produto', 'Viziom é conta própria (tipo produto)');
select is((select c.slug from public.projetos_frentes f join public.contas c on c.id = f.conta_id where f.key = 'VZ'), 'viziom', 'a frente VZ saiu de outros projetos e foi para a Viziom');
select is((select count(*)::int from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where t.frente = 'VZ' and c.slug <> 'viziom'), 0, 'todas as tarefas da Viziom foram junto');
select is((select string_agg(c.slug || ':' || n, ',' order by c.slug) from (select conta_id, count(*) n from public.salas group by 1) x join public.contas c on c.id = x.conta_id), 'arvex:6,cindy:4,viziom:5', 'salas: ARVEX 6, Cindy 4, Viziom 5');
insert into public.projetos_tarefas (frente, codigo, titulo, trilha, status) values ('CD', 'CD-T9', 'Teste CRM', 'CRM', 'aberto'), ('VZ', 'VZ-T9', 'Teste agente', 'Agente de IA', 'aberto');
select is((select string_agg(t.codigo || '@' || s.slug, ',' order by t.codigo) from public.projetos_tarefas t join public.salas s on s.id = t.sala_id where t.codigo in ('CD-T9', 'VZ-T9')), 'CD-T9@comercial,VZ-T9@produto', 'tarefa nova cai na sala certa da própria empresa');
-- quem é diretor da ARVEX passa a dirigir Cindy e Viziom
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug in ('arvex', 'cindy', 'viziom') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select ok((select count(*) from public.contas where slug in ('arvex', 'cindy', 'viziom')) = 3, 'o diretor enxerga ARVEX, Cindy e Viziom no seletor');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select string_agg(slug, ',') from public.contas), 'cindy', 'a equipe da Cindy só vê a Cindy (não vê Viziom nem ARVEX)');
reset role;
select is((select s.slug from public.funcionarios_ia f join public.salas s on s.id = f.sala_id where f.slug = 'agente-sdr'), 'comercial', 'o Agente SDR mora na sala Comercial da Cindy');
select * from finish();
rollback;