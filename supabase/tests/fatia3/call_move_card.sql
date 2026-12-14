-- A call do plugin leva o card para "Call feita", só para a frente; call importada ou sem lead não mexe em nada.
begin;
select plan(5);
insert into public.leads (nome, tel, status, expert) values ('CM Agendado', '5521911110001', 'call', 'Cindy'), ('CM Fechado', '5521911110002', 'fechado', 'Cindy'), ('CM Importada', '5521911110003', 'call', 'Cindy');
insert into public.meetings (client_key, lead_id, transcript) select 'call:teste-1', id, 't' from public.leads where nome = 'CM Agendado';
select is((select status from public.leads where nome = 'CM Agendado'), 'quente', 'agendado vai para Call feita');
select is((select proximo_passo from public.leads where nome = 'CM Agendado'), 'Mandar a mensagem de retorno da call', 'com o próximo passo escrito');
insert into public.meetings (client_key, lead_id, transcript) select 'call:teste-2', id, 't' from public.leads where nome = 'CM Fechado';
select is((select status from public.leads where nome = 'CM Fechado'), 'fechado', 'quem já fechou não volta');
insert into public.meetings (client_key, lead_id, transcript) select 'drive:teste-3', id, 't' from public.leads where nome = 'CM Importada';
select is((select status from public.leads where nome = 'CM Importada'), 'call', 'call importada não move');
select lives_ok($$ insert into public.meetings (client_key, transcript) values ('call:teste-4', 't') $$, 'call sem lead entra normalmente');
select * from finish();
rollback;
