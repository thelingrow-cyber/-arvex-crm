-- SA-6 · 4.9 — Realtime: o assinante da conta A não recebe evento da conta B.
-- O Realtime do Supabase entrega postgres_changes só das linhas que a política de SELECT deixa o assinante ler;
-- aqui se confere essa política para cada perfil, e que a tabela está na publicação (onde houver Realtime).
begin;
select plan(6);
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000c') on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000a', 'diretor' from public.contas where slug = 'arvex' on conflict do nothing;
insert into public.membros (conta_id, user_id, papel) select id, '00000000-0000-0000-0000-00000000000c', 'equipe' from public.contas where slug = 'cindy' on conflict do nothing;
insert into public.funcionarios_ia (conta_id, slug, nome, tipo) select id, 'rt-cindy', 'RT Cindy', 'bot' from public.contas where slug = 'cindy';
insert into public.eventos_trabalho (conta_id, funcionario_id, tipo, resumo)
select f.conta_id, f.id, 'nota', 'evento ' || f.slug from public.funcionarios_ia f where f.slug in ('maestro', 'rt-cindy');
select ok(case when exists (select 1 from pg_publication where pubname = 'supabase_realtime')
               then exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'eventos_trabalho')
               else true end, 'eventos_trabalho está na publicação do Realtime (onde há Realtime)');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true); set local role authenticated;
select is((select string_agg(resumo, ',') from public.eventos_trabalho), 'evento maestro', 'assinante da ARVEX recebe só o evento da ARVEX');
select is((select count(*)::int from public.eventos_trabalho e join public.contas c on c.id = e.conta_id where c.slug = 'cindy'), 0, 'assinante da ARVEX não recebe a Cindy nem filtrando por ela');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true); set local role authenticated;
select is((select string_agg(resumo, ',') from public.eventos_trabalho), 'evento rt-cindy', 'assinante da Cindy recebe só o evento da Cindy');
reset role;
set local role anon;
select throws_ok('select count(*) from public.eventos_trabalho', '42501', null, 'sem login, nem chega a ler eventos');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000ff', true); set local role authenticated;
select is((select count(*)::int from public.eventos_trabalho), 0, 'logado sem conta, nenhum evento');
reset role;
select * from finish();
rollback;