-- Volta da 20261210000200 (SA-3 · 3.1): tira o cadastro inicial da ARVEX
do $$ begin
  if to_regclass('public.funcionarios_ia') is not null then
    delete from public.funcionarios_ia where conta_id = (select id from public.contas where slug = 'arvex');
  end if;
end $$;
