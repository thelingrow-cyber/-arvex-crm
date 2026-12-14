-- Memória da empresa (09/12/2026, decisão do Vitor: "bora" na recomendação de 08/12).
-- Cada empresa (conta) tem UMA memória com seções fixas e iguais para todas. A fonte é este banco; o Obsidian é só
-- uma janela (tools/sede/memoria_obsidian.py exporta e devolve, conferindo a versão).
--   quem lê:     membros da conta (sede) · funcionários pelo crachá (só a própria conta e o cliente para quem trabalham)
--   quem edita:  diretor da conta (sede ou Obsidian)
--   funcionário: só ACRESCENTA em "decisoes" e "aprendizados" (linha datada e assinada); nunca reescreve o resto
-- Toda mudança guarda a versão anterior em memoria_versoes (desfazer = copiar a versão de volta).
-- Junto: o molde do funcionário ganha GATILHO (o que o acorda) e AVALIAÇÃO (como sabemos que foi bem).

create table public.memoria (
  conta_id        uuid not null references public.contas(id) on delete restrict,
  secao           text not null check (secao in ('quem-somos', 'oferta', 'cliente-ideal', 'voz', 'regras', 'decisoes', 'aprendizados')),
  conteudo        text not null default '',
  versao          int  not null default 1,
  atualizado_por  text,                                  -- e-mail de quem editou ou "funcionario:<slug>"
  atualizado_em   timestamptz not null default now(),
  primary key (conta_id, secao)
);

create table public.memoria_versoes (
  id        bigint generated always as identity primary key,
  conta_id  uuid not null references public.contas(id) on delete restrict,
  secao     text not null,
  versao    int  not null,
  conteudo  text not null,
  por       text,
  em        timestamptz not null,
  unique (conta_id, secao, versao)
);

-- a cada mudança: versão +1, carimbo de quem e quando, e a versão anterior vai para o histórico
create function public._memoria_versionar() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.conteudo is not distinct from old.conteudo then return null; end if;
    insert into public.memoria_versoes (conta_id, secao, versao, conteudo, por, em)
    values (old.conta_id, old.secao, old.versao, old.conteudo, old.atualizado_por, old.atualizado_em);
    new.versao := old.versao + 1;
  end if;
  new.atualizado_em := now();
  new.atualizado_por := coalesce(nullif(current_setting('ax.funcionario', true), ''),
                                 nullif((select auth.email()), ''), new.atualizado_por, 'sistema');
  return new;
end $$;
create trigger memoria_versionar before insert or update on public.memoria
  for each row execute function public._memoria_versionar();

-- toda conta nasce com as 7 seções vazias (e as que já existem ganham agora)
create function public._memoria_secoes_da_conta() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.memoria (conta_id, secao)
  select new.id, s from unnest(array['quem-somos', 'oferta', 'cliente-ideal', 'voz', 'regras', 'decisoes', 'aprendizados']) s
  on conflict do nothing;
  return new;
end $$;
create trigger contas_memoria after insert on public.contas for each row execute function public._memoria_secoes_da_conta();
insert into public.memoria (conta_id, secao, atualizado_por)
select c.id, s, 'sistema' from public.contas c,
       unnest(array['quem-somos', 'oferta', 'cliente-ideal', 'voz', 'regras', 'decisoes', 'aprendizados']) s
on conflict do nothing;

alter table public.memoria enable row level security;
alter table public.memoria_versoes enable row level security;
create policy memoria_ver on public.memoria for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy memoria_diretor on public.memoria for update to authenticated using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));
create policy memoria_versoes_ver on public.memoria_versoes for select to authenticated using (conta_id in (select public.minhas_contas()));
grant select, update (conteudo) on public.memoria to authenticated;      -- seção não se cria nem se apaga pela tela
grant select on public.memoria_versoes to authenticated;
revoke all on public.memoria, public.memoria_versoes from anon;

-- crachá → funcionário (qualquer um); null se o token não vale
create function public._funcionario_do_token(p_token text)
returns table (id uuid, slug text, conta_id uuid, cliente_id uuid)
language sql stable security definer set search_path = '' as $$
  select f.id, f.slug, f.conta_id, f.cliente_id
    from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
     and t.revogado_em is null and f.arquivado_em is null
$$;
revoke execute on function public._funcionario_do_token(text) from public, anon, authenticated;

-- o funcionário lê a memória antes de agir: a da própria conta ou a do cliente para quem trabalha
create function public.memoria_ler(p_token text, p_conta text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare f record; v_conta uuid; v jsonb;
begin
  select * into f from public._funcionario_do_token(p_token) limit 1;
  if f.id is null then raise exception 'token inválido' using errcode = 'AX401'; end if;
  if p_conta is null then v_conta := f.conta_id;
  else select c.id into v_conta from public.contas c where c.slug = p_conta;
  end if;
  if v_conta is null or v_conta not in (f.conta_id, coalesce(f.cliente_id, f.conta_id)) then
    raise exception 'este funcionário não lê a memória dessa empresa' using errcode = 'AX403';
  end if;
  select jsonb_object_agg(m.secao, jsonb_build_object('texto', m.conteudo, 'versao', m.versao, 'em', m.atualizado_em))
    into v from public.memoria m where m.conta_id = v_conta;
  return coalesce(v, '{}'::jsonb);
end $$;
revoke execute on function public.memoria_ler(text, text) from public, anon, authenticated;
grant execute on function public.memoria_ler(text, text) to service_role;   -- como o registrar_evento: só a Edge Function chama, com o crachá

-- o funcionário anota uma decisão ou um aprendizado (linha datada e assinada, no fim da seção)
create function public.memoria_anotar(p_token text, p_secao text, p_texto text, p_conta text default null) returns int
language plpgsql security definer set search_path = '' as $$
declare f record; v_conta uuid; v_versao int; v_linha text;
begin
  select * into f from public._funcionario_do_token(p_token) limit 1;
  if f.id is null then raise exception 'token inválido' using errcode = 'AX401'; end if;
  if p_secao not in ('decisoes', 'aprendizados') then
    raise exception 'funcionário só anota em decisões e aprendizados' using errcode = 'AX403';
  end if;
  v_linha := btrim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g'));
  if length(v_linha) < 5 or length(v_linha) > 600 then
    raise exception 'anotação precisa ter de 5 a 600 caracteres' using errcode = '22023';
  end if;
  if p_conta is null then v_conta := f.conta_id;
  else select c.id into v_conta from public.contas c where c.slug = p_conta;
  end if;
  if v_conta is null or v_conta not in (f.conta_id, coalesce(f.cliente_id, f.conta_id)) then
    raise exception 'este funcionário não anota na memória dessa empresa' using errcode = 'AX403';
  end if;
  perform set_config('ax.funcionario', 'funcionario:' || f.slug, true);
  update public.memoria m
     set conteudo = rtrim(m.conteudo, E'\n') || case when m.conteudo = '' then '' else E'\n' end
                    || '- ' || to_char(now() at time zone 'America/Sao_Paulo', 'DD/MM/YYYY') || ' · ' || f.slug || ': ' || v_linha
   where m.conta_id = v_conta and m.secao = p_secao
  returning m.versao into v_versao;
  perform set_config('ax.funcionario', '', true);
  return v_versao;
end $$;
revoke execute on function public.memoria_anotar(text, text, text, text) from public, anon, authenticated;
grant execute on function public.memoria_anotar(text, text, text, text) to service_role;

-- funções de gatilho não se chamam direto: fecha por princípio (SA-8 · 6.2)
revoke execute on function public._memoria_versionar(), public._memoria_secoes_da_conta() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.memoria;
  end if;
end $$;

-- molde do funcionário completo (padrão de 7 partes): gatilho e avaliação
alter table public.funcionarios_ia add column avaliacao text;            -- como sabemos que ele foi bem (métrica + quem confere)
alter table public.rotinas add column gatilho text not null default 'horario'
  check (gatilho in ('horario', 'evento', 'pedido'));                     -- relógio, algo que acontece, ou alguém pede
alter table public.rotinas add column evento text;                        -- quando gatilho = evento: o que acorda (ex.: "vídeo novo no Drive")
