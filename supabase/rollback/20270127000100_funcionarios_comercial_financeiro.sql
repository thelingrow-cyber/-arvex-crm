-- Volta dos funcionários novos do Comercial e do Financeiro (rotinas, ligações e eventos vão junto, por cascata).
delete from public.funcionarios_ia
 where slug in ('follow-up', 'coach-call', 'cobranca', 'caixa', 'contas-fixas')
   and conta_id = (select id from public.contas where slug = 'arvex');
