-- SA-9a: a SDR da Cindy entra na Sede (só a conta Cindy) e o Pipeline passa a ser ao vivo.
-- Sem e-mail aqui (repositório público): a pessoa é achada pelo perfil, que já existe no CRM.
-- Papel "equipe": não decide a fila de outros, não abre semana, não vê as outras empresas. A tela mostra só o Comercial.
do $$
declare v_user uuid; v_n int; v_conta uuid; v_sala uuid;
begin
  select count(*), (array_agg(id))[1] into v_n, v_user
    from public.profiles where display_name = 'Thalita' and role = 'sdr';
  select id into v_conta from public.contas where slug = 'cindy';
  select id into v_sala from public.salas where conta_id = v_conta and slug = 'comercial' and arquivada_em is null;
  if v_n > 1 then raise exception 'mais de um perfil Thalita/sdr: escolher à mão'; end if;
  if v_n = 0 or v_conta is null then
    raise notice 'perfil da SDR não existe neste banco: nenhum membro criado';   -- bancos de teste
  else
    insert into public.membros (conta_id, user_id, papel, salas_permitidas)
    values (v_conta, v_user, 'equipe', case when v_sala is null then null else array[v_sala] end)
    on conflict (conta_id, user_id) do update set arquivado_em = null;
  end if;
end $$;

-- card que anda e lead novo aparecem na hora para todos (quem recebe é decidido pela RLS de leitura de cada tabela)
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['leads', 'status_history'] loop
      if to_regclass('public.' || t) is not null
         and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;
