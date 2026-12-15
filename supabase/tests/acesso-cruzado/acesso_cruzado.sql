-- SA-8 · 6.2 — acesso cruzado GERADO DO CATÁLOGO [CRIT-3, CRIT-4]. Não lista tabela à mão: varre o esquema public.
-- Toda tabela com conta_id: RLS ligada; quem é de uma conta lê 0 linhas de outra; sem login, 0.
-- Funções security definer não ficam abertas para anon. Exceções: lista versionada abaixo, sempre com o motivo.
begin;
select plan(6);

-- EXCEÇÕES (versionadas aqui; cada uma com motivo e quando sai)
create temp table _excecoes (tipo text, nome text, motivo text);
insert into _excecoes values
  ('leitura', 'projetos_tarefas', 'CRM antigo: pode_frente dá acesso por perfil (profiles.projetos); sai na SA-10'),
  ('leitura', 'projetos_frentes', 'CRM antigo: pode_frente dá acesso por perfil; sai na SA-10'),
  ('leitura', 'expert_mapa', 'configuração da migração (grafia → conta), só diretores da ARVEX; não é dado do cliente'),
  ('funcao_anon', 'auth.uid', 'do Supabase'),
  ('funcao_anon', 'public.finish', 'só no teste local (pgTAP mínimo)'),
  ('funcao_anon', 'public.log_status_change', 'gatilho do CRM antigo (não é chamável direto); fechar na SA-10'),
  ('funcao_anon', 'public.cobranca_do_dia', 'exige o crachá (token) da Cobrança; sem ele, recusa (AX401)'),
  ('funcao_anon', 'public.pipeline_para_ler', 'exige o crachá (token) do Follow-up; sem ele, recusa (AX401)'),
  ('funcao_anon', 'public.vendas_para_ler', 'exige o crachá do Caixa ou do Follow-up; sem ele, recusa (AX401)'),
  ('funcao_anon', 'public.venda_sugerir', 'exige o crachá do Caixa ou do Follow-up; sem ele, recusa (AX401)'),
  ('funcao_anon', 'public.pipeline_decidir', 'exige o crachá (token) do Follow-up; sem ele, recusa (AX401)'),
  ('funcao_anon', 'tap.registra', 'só no teste local (pgTAP mínimo)');

-- catálogo, lido como administrador
create temp table _tabs as
  select c.relname::text as tabela, c.relrowsecurity as rls
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid and a.attname = 'conta_id' and not a.attisdropped
   where n.nspname = 'public' and c.relkind in ('r', 'p');
grant select on _tabs, _excecoes to authenticated, anon;
create temp table _contas as select slug, id from public.contas;
grant select on _contas to authenticated, anon;

-- conta quantas linhas da conta-alvo o papel atual enxerga em cada tabela (sem permissão = 0)
create function public._tap_vaza(p_alvo uuid) returns text[] language plpgsql as $$
declare t record; n int; saida text[] := '{}';
begin
  for t in select tabela from _tabs loop
    begin
      execute format('select count(*) from public.%I where conta_id = $1', t.tabela) into n using p_alvo;
    exception when insufficient_privilege then n := 0;
    end;
    if n > 0 then saida := saida || (t.tabela || ':' || n); end if;
  end loop;
  return saida;
end $$;
grant execute on function public._tap_vaza(uuid) to authenticated, anon;

-- pessoas: C = só equipe da Cindy; X = só diretor da ARVEX, SEM perfil do CRM antigo
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-0000000000a9') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-0000000000a9', 'diretor' from public.contas where slug = 'arvex' on conflict do nothing;

select is((select string_agg(tabela, ', ' order by tabela) from _tabs where not rls), null, 'toda tabela com conta_id tem RLS ligada');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select array_to_string(public._tap_vaza((select id from _contas where slug = 'arvex')) || public._tap_vaza((select id from _contas where slug = 'outros-projetos')), ', ')),
          '', 'equipe da Cindy lê 0 linhas da ARVEX e dos outros projetos em todas as tabelas');
reset role;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a9', true); set local role authenticated;
select is((select array_to_string(array(select x from unnest(public._tap_vaza((select id from _contas where slug = 'cindy'))) x
                                        where split_part(x, ':', 1) not in (select nome from _excecoes where tipo = 'leitura')), ', ')),
          '', 'diretor só da ARVEX lê 0 linhas da Cindy (fora as exceções do CRM antigo)');
reset role;

set local role anon;
select is((select array_to_string(public._tap_vaza((select id from _contas where slug = 'arvex')) || public._tap_vaza((select id from _contas where slug = 'cindy')), ', ')),
          '', 'sem login, 0 linhas de qualquer conta');
reset role;

select is((select string_agg(n.nspname || '.' || p.proname, ', ' order by 1)
             from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where p.prosecdef and n.nspname in ('public', 'tap') and has_function_privilege('anon', p.oid, 'execute')
              and (n.nspname || '.' || p.proname) not in (select nome from _excecoes where tipo = 'funcao_anon')),
          null, 'nenhuma função security definer aberta para quem não fez login');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select throws_ok('insert into public.salas (conta_id, slug, nome) select id, ''invasao'', ''X'' from _contas where slug = ''arvex''', '42501', null, 'equipe da Cindy não escreve sala na ARVEX');
reset role;

select * from finish();
rollback;