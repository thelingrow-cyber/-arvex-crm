-- SA-12 · 8.1 — sala Clientes: um resumo por conta de cliente, legível só por diretores da ARVEX [FR-12, AC-12, CON-5].
-- Decisão (desvio do plano, registrado na story): o plano previa uma view com security_invoker, mas os diretores da ARVEX
-- não são membros das contas de cliente (a conta Cindy não tem membros até a SA-9) e a RLS de contas esconderia tudo.
-- Por isso é uma função security definer que confere "sou diretor da conta ARVEX" e devolve só o resumo:
-- trabalho em andamento, quem está nisso, travas e quando mexeram por último. Nada de detalhe de construção.

create function public.sou_diretor_arvex() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membros m join public.contas c on c.id = m.conta_id
                  where m.user_id = (select auth.uid()) and m.papel = 'diretor' and m.arquivado_em is null
                    and c.tipo = 'arvex' and c.status = 'ativa')
$$;

create function public.resumo_clientes()
returns table (conta_id uuid, slug text, nome text, status text, abertas int, fazendo int, travadas int,
               atualizado_em timestamptz, quem text[], em_andamento jsonb, travas jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.sou_diretor_arvex() then
    raise exception 'só os diretores da ARVEX veem a sala Clientes' using errcode = '42501';
  end if;
  return query
  with t as (
    select pt.*, (pt.status in ('aberto', 'fazendo')) as viva from public.projetos_tarefas pt
     where pt.conta_id in (select c.id from public.contas c where c.tipo = 'cliente')
  ), trav as (
    select t.conta_id, t.codigo, t.titulo, t.bloqueado_por from t
      join public.projetos_tarefas b on b.codigo = t.bloqueado_por and b.status in ('aberto', 'fazendo')
     where t.viva
  )
  select c.id, c.slug, c.nome, c.status,
         (select count(*)::int from t where t.conta_id = c.id and t.viva),
         (select count(*)::int from t where t.conta_id = c.id and t.status = 'fazendo'),
         (select count(*)::int from trav where trav.conta_id = c.id),
         (select max(t.atualizado_em) from t where t.conta_id = c.id),
         (select coalesce(array_agg(distinct case t.executor when 'eu' then 'IA' when 'vitor' then 'Vitor' when 'ambos' then 'Vitor + IA'
                                                       else coalesce(nullif(t.responsavel, ''), 'equipe') end), '{}')
            from t where t.conta_id = c.id and t.viva),
         (select coalesce(jsonb_agg(jsonb_build_object('codigo', x.codigo, 'titulo', x.titulo) order by x.ordem), '[]'::jsonb)
            from (select t.codigo, t.titulo, t.ordem from t where t.conta_id = c.id and t.status = 'fazendo' order by t.ordem limit 5) x),
         (select coalesce(jsonb_agg(jsonb_build_object('codigo', trav.codigo, 'titulo', trav.titulo, 'espera', trav.bloqueado_por)), '[]'::jsonb)
            from trav where trav.conta_id = c.id)
    from public.contas c
   where c.tipo = 'cliente'
   order by c.status, c.nome;
end $$;

revoke execute on function public.sou_diretor_arvex(), public.resumo_clientes() from public, anon;
grant execute on function public.sou_diretor_arvex(), public.resumo_clientes() to authenticated;