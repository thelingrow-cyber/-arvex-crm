-- a Sabrina sai da conta; clientes que entraram no CS ficam (são cadastro de gente que comprou)
delete from public.membros m using public.profiles p, public.contas c where m.user_id = p.id and m.conta_id = c.id and c.slug = 'cindy' and p.display_name = 'Sabrina' and p.role = 'cs';
drop trigger if exists vendas_para_cs on public.vendas;
drop function if exists public.venda_para_cs();
drop function if exists public.recusar_venda_sugerida(uuid);
drop function if exists public.vendas_sugeridas();
drop function if exists public.venda_sugerir(text, uuid, numeric, text, text, numeric);
drop function if exists public.vendas_para_ler(text, int, int);
drop function if exists public._ja_comprou(uuid);
drop function if exists public._lead_da_cindy(uuid);
drop function if exists public._venda_equipe();
drop function if exists public._venda_token(text);
drop table if exists public.venda_sugestoes;
