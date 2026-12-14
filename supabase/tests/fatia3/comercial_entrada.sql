-- Formulário não repete card nem perde gente; mensagem nova tira do arquivo; a SDR vira dona do card sem dono.
begin;
select plan(17);
select is(public.lead_do_formulario('CE Nova', '5521922220001', 'Faturamento: 30 mil', 'Aplicação X'), 'novo', 'número novo vira lead');
select is((select status || '/' || origem || '/' || expert || '/' || obs from public.leads where nome = 'CE Nova'), 'novo/Respondi/Cindy Batista/Formulário: Aplicação X | Faturamento: 30 mil', 'na coluna Novo, com as respostas');
select is(public.lead_do_formulario('CE Nova', '5521922220001', 'Faturamento: 30 mil', 'Aplicação X'), 'repetido', 'o mesmo envio duas vezes não duplica');
insert into public.leads (nome, tel, status, expert, obs, arquivado_em, arquivado_por) values
 ('CE Perdida', '(21) 92222-0002', 'perdido', 'Cindy', 'antiga', now(), 'lote'), ('CE Call', '5521922220003', 'call', null, null, now(), 'lote'), ('CE Outro', '5521922220004', 'contato', 'Dr. Alex', null, now(), 'lote');
select is(public.lead_do_formulario('Outro Nome', '552122220002', 'x: y', 'F'), 'atualizado', 'já existe (sem o nono dígito): atualiza');
select is((select status from public.leads where nome = 'CE Perdida'), 'novo', 'perdido que aplica de novo volta para Novo');
select ok((select obs like 'antiga%Preencheu o formulário de novo.%x: y' and arquivado_em is null from public.leads where nome = 'CE Perdida'), 'guarda o que havia e sai do arquivo');
select is((select public.lead_do_formulario('z', '5521922220003', 'a', null) || '/' || (select status from public.leads where nome = 'CE Call')), 'atualizado/call', 'quem tem call marcada não perde a etapa');
select is(public.lead_do_formulario('De outro expert', '5521922220004', 'a', null), 'novo', 'lead de outro expert não é reaproveitado');
select is(public.lead_do_formulario('Sem telefone', '', 'a', null), 'novo', 'sem telefone entra do mesmo jeito');
select ok(not has_function_privilege('anon', 'public.lead_do_formulario(text,text,text,text)', 'execute') and not has_function_privilege('authenticated', 'public.lead_do_formulario(text,text,text,text)', 'execute'), 'só o servidor chama');
-- arquivo
update public.leads set arquivado_em = now() - interval '1 hour', arquivado_por = 'lote' where nome = 'CE Call';
select public.atend_ingerir((select id from public.atend_conexoes where instancia = 'arvex-agente-sdr'), '5521922220003', 'oi', 'texto', false, 'Teste', 'CE-1');
select is((select arquivado_em from public.leads where nome = 'CE Call'), null, 'mensagem nova tira do arquivo no banco');
update public.leads set arquivado_em = now() + interval '1 hour' where nome = 'CE Call';
select public.atend_ingerir((select id from public.atend_conexoes where instancia = 'arvex-agente-sdr'), '5521922220003', 'atrasada', 'texto', false, 'Teste', 'CE-2');
select ok((select arquivado_em is not null from public.leads where nome = 'CE Call'), 'mensagem anterior ao arquivamento não desarquiva');
-- dono do card
insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000ce001', 'ce-sdr@teste.local'), ('00000000-0000-4000-8000-0000000ce002', 'ce-dir@teste.local') on conflict do nothing;
insert into public.profiles (id, role, display_name) values ('00000000-0000-4000-8000-0000000ce001', 'sdr', 'Sdr Teste'), ('00000000-0000-4000-8000-0000000ce002', 'admin', 'Dir Teste') on conflict (id) do update set role = excluded.role, display_name = excluded.display_name;
insert into public.leads (nome, tel, status, resp) values ('CE A', '1', 'novo', null), ('CE B', '2', 'quente', 'Fulano'), ('CE C', '3', 'novo', null);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000ce001","role":"authenticated"}', true), set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000ce001', true);
update public.leads set status = 'contato' where nome = 'CE A';
select is((select resp || '/' || coalesce(closer, '-') from public.leads where nome = 'CE A'), 'Sdr Teste/-', 'a SDR moveu: o card é dela, sem closer ainda');
update public.leads set status = 'fechado' where nome = 'CE B';
select is((select resp || '/' || closer from public.leads where nome = 'CE B'), 'Fulano/Sdr Teste', 'fechou: closer é ela; quem já atendia não muda');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000ce002","role":"authenticated"}', true), set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000ce002', true);
update public.leads set status = 'contato' where nome = 'CE C';
select is((select resp from public.leads where nome = 'CE C'), null, 'diretor mover não vira dono');
select set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);
update public.leads set status = 'call' where nome = 'CE C';
select is((select resp from public.leads where nome = 'CE C'), null, 'robô mover não vira dono');
select ok(not has_function_privilege('authenticated', 'public.leads_dono_da_acao()', 'execute') and not has_function_privilege('authenticated', 'public.atend_desarquiva()', 'execute'), 'gatilhos não são chamáveis');
select * from finish();
rollback;
