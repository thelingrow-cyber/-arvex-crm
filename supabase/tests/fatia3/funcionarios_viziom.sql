-- Funcionários da Viziom (v3, 14/12): time completo, tudo desligado, CS com quem ele deve ter, e o token por conta
begin;
select plan(7);
create temp table vz on commit drop as select f.* from public.funcionarios_ia f join public.contas c on c.id = f.conta_id where c.slug = 'viziom';
select is((select count(*)::int from vz), 20, '20 funcionários na Viziom');
select is((select string_agg(slug, ',' order by slug) from vz where sala_id = (select s.id from public.salas s join public.contas c on c.id = s.conta_id where c.slug = 'viziom' and s.slug = 'suporte')),
  'ajuste-ia-oticas,cs-oticas,monitor-conexoes,sucesso-oticas', 'a sala CS tem Suporte, Sucesso, Ajustes e Monitor');
select is((select count(*)::int from public.rotinas r join vz on vz.id = r.funcionario_id where r.ligada), 0, 'nenhuma rotina nasce ligada');
select is((select string_agg(slug, ',' order by slug) from vz where modelo like '%API%'), 'sdr-viziom,visao', 'só SDR e VISÃO ficam no servidor; o resto roda na máquina');
select ok((select fonte like '%Consulta: copy-chief, eugene-schwartz, hormozi%' from vz where slug = 'redator-viziom'), 'a ficha diz quais especialistas o funcionário consulta');
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug = 'viziom' on conflict do nothing;
create temp table alvo on commit drop as select id from vz where slug = 'cs-oticas'; grant select on alvo to authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select ok(public.gerar_token_funcionario((select id from alvo), 'teste') like 'arvx_%', 'o diretor gera o token de um funcionário da Viziom');
reset role;
select is((select c.slug from public.funcionarios_ia_tokens t join public.contas c on c.id = t.conta_id where t.funcionario_id = (select id from alvo)), 'viziom', 'o token pertence à conta Viziom');
select * from finish();
rollback;
