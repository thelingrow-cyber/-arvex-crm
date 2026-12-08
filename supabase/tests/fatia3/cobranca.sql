-- Cobrança: leitura das parcelas abertas só com o crachá da Cobrança
begin;
select plan(5);
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_cobranca_teste', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'cobranca';
insert into public.funcionarios_ia_tokens (conta_id, funcionario_id, hash)
select conta_id, id, encode(sha256(convert_to('arvx_followup_teste2', 'UTF8')), 'hex') from public.funcionarios_ia where slug = 'follow-up';
with v as (insert into public.vendas (cliente, valor_total, responsavel_cobranca) values ('Cliente Teste', 3000, 'Thalita') returning id)
insert into public.parcelas (venda_id, numero, total_parcelas, valor, vencimento, status, pago_em)
select v.id, x.n, 3, 1000, x.venc, x.st, x.pago from v, (values
  (1, current_date - 40, 'pago', current_date - 40), (2, current_date - 10, 'pendente', null::date), (3, current_date + 2, 'pendente', null::date)) as x (n, venc, st, pago);
with v as (insert into public.vendas (cliente, valor_total) values ('Cliente Longe', 500) returning id)
insert into public.parcelas (venda_id, numero, total_parcelas, valor, vencimento, status) select id, 1, 1, 500, current_date + 20, 'pendente' from v;
set local role anon;
select throws_ok('select public.cobranca_do_dia(''arvx_falso'')', 'AX401', null, 'sem crachá, não lê parcela');
select throws_ok('select public.cobranca_do_dia(''arvx_followup_teste2'')', 'AX401', null, 'crachá de outro funcionário (Follow-up) não lê o financeiro');
select is((select count(*)::int from jsonb_array_elements(public.cobranca_do_dia('arvx_cobranca_teste')) x where x->>'cliente' = 'Cliente Teste'), 2, 'traz a vencida e a que vence em 3 dias; não traz a paga');
select is((select (x->>'dias_atraso')::int from jsonb_array_elements(public.cobranca_do_dia('arvx_cobranca_teste')) x where x->>'numero' = '2' and x->>'cliente' = 'Cliente Teste'), 10, 'calcula os dias de atraso');
select ok(not exists (select 1 from jsonb_array_elements(public.cobranca_do_dia('arvx_cobranca_teste')) x where x->>'cliente' = 'Cliente Longe'), 'parcela que vence daqui a 20 dias fica fora');
reset role;
select * from finish();
rollback;