-- SÓ PARA TESTE LOCAL: o mínimo do pgTAP que os testes da fatia 0 usam (plan, ok, is, throws_ok, lives_ok, finish).
-- No ensaio e no CI roda o pgTAP de verdade (supabase test db).
create schema if not exists tap;
create table tap.res (n serial, ok boolean, descr text);
grant usage on schema tap to authenticated, anon, service_role;
create function tap.registra(p_ok boolean, p_descr text) returns text language plpgsql security definer as $$
begin insert into tap.res (ok, descr) values (coalesce(p_ok, false), p_descr);
  return (case when coalesce(p_ok, false) then 'ok' else 'not ok' end) || ' - ' || p_descr; end $$;
grant execute on function tap.registra(boolean, text) to authenticated, anon, service_role;
create function public.plan(int) returns text language sql as $$ select '1..' || $1 $$;
create function public.ok(boolean, text) returns text language sql as $$ select tap.registra($1, $2) $$;
create function public.is(anyelement, anyelement, text) returns text language sql as $$
  select tap.registra($1 is not distinct from $2, $3 || case when $1 is distinct from $2 then ' (veio ' || coalesce($1::text, 'null') || ', esperado ' || coalesce($2::text, 'null') || ')' else '' end) $$;
create function public.throws_ok(text, text, text, text) returns text language plpgsql as $$
begin execute $1; return tap.registra(false, $4 || ' (não deu erro)');
exception when others then return tap.registra(sqlstate = $2, $4 || case when sqlstate <> $2 then ' (erro ' || sqlstate || ': ' || sqlerrm || ')' else '' end); end $$;
create function public.lives_ok(text, text) returns text language plpgsql as $$
begin execute $1; return tap.registra(true, $2);
exception when others then return tap.registra(false, $2 || ' (' || sqlstate || ': ' || sqlerrm || ')'); end $$;
grant execute on function public.plan(int), public.ok(boolean, text), public.is(anyelement, anyelement, text),
  public.throws_ok(text, text, text, text), public.lives_ok(text, text) to authenticated, anon;
create function public.finish() returns setof text language plpgsql security definer as $$
declare f int; begin
  select count(*) into f from tap.res where not ok;
  if f > 0 then raise exception 'FALHOU % teste(s): %', f, (select string_agg(descr, ' | ') from tap.res where not ok); end if;
  return next (select count(*) || ' testes ok' from tap.res); delete from tap.res; end $$;
grant execute on function public.finish() to authenticated, anon, service_role;
