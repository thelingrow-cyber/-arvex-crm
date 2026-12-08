-- Funcionários novos do Comercial e do Financeiro (08/12): desenho, rotina desligada, nada sai sem o sim
begin;
select plan(7);
select is((select string_agg(f.slug || '@' || s.slug, ',' order by f.slug) from public.funcionarios_ia f join public.salas s on s.id = f.sala_id
           where f.slug in ('follow-up', 'coach-call', 'cobranca', 'caixa', 'contas-fixas')),
          'caixa@financeiro,coach-call@comercial,cobranca@financeiro,contas-fixas@financeiro,follow-up@comercial', 'cinco funcionários novos, cada um na sala certa');
select is((select count(*)::int from public.funcionarios_ia where slug in ('coach-call', 'cobranca', 'caixa', 'contas-fixas') and status = 'desenho' and tipo = 'bot'), 4, 'em desenho (o Follow-up já roda: virou existente no fechamento)');
select is((select count(*)::int from public.rotinas r join public.funcionarios_ia f on f.id = r.funcionario_id where f.slug in ('follow-up', 'coach-call', 'cobranca', 'caixa', 'contas-fixas') and not r.ligada), 5, 'uma rotina cada, todas desligadas');
select is((select string_agg(f.slug, ',' order by f.slug) from public.funcionarios_ia f join public.contas c on c.id = f.cliente_id where c.slug = 'cindy'), 'clone-grupos,cobranca,disparo,follow-up', 'Cobrança, Follow-up e Clone atendem a Cindy (aparecem no cartão dela)');
select ok((select bool_and(array_length(nunca_sozinho, 1) >= 3) from public.funcionarios_ia where slug in ('follow-up', 'coach-call', 'cobranca', 'caixa', 'contas-fixas')), 'toda ficha tem pelo menos 3 coisas que nunca faz sozinho');
select is((select count(*)::int from public.ligacoes l join public.funcionarios_ia a on a.id = l.de_id join public.funcionarios_ia b on b.id = l.para_id where a.slug = 'caixa' and b.slug = 'cobranca' and l.tipo = 'parecer'), 1, 'Caixa dá parecer independente sobre a Cobrança');
select ok((select bool_and(modelo like 'Claude pelo plano do Vitor%') from public.funcionarios_ia where slug in ('follow-up', 'coach-call', 'cobranca', 'caixa', 'contas-fixas')), 'IA pelo plano do Claude do Vitor (decisão de 08/12)');
select * from finish();
rollback;