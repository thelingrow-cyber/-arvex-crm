-- SA-15 · 10.1 — funcionários instalados no cliente e o resumo deles para a sala Clientes [FR-14, AC-14, CON-5, DM-5].
-- "instalado" = funcionário de IA que a ARVEX instalou na operação de um cliente: mora na conta do cliente.
-- O cartão do cliente também mostra os funcionários da ARVEX que atendem aquele cliente (cliente_id), como o Disparo.
-- O resumo traz só resultado (nome, função, situação, atividade dos últimos 7 dias): nunca prompt, modelo, custo ou infraestrutura.
-- Quais funcionários estão instalados em qual cliente é decisão do Vitor (EPIC-SA): esta migration não cadastra nenhum.

alter table public.funcionarios_ia drop constraint funcionarios_ia_tipo_check;
alter table public.funcionarios_ia add constraint funcionarios_ia_tipo_check check (tipo in ('bot', 'especialista', 'instalado'));

-- instalado só mora em conta de cliente
create function public.funcionario_instalado_confere() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.tipo = 'instalado' and (select c.tipo from public.contas c where c.id = new.conta_id) is distinct from 'cliente' then
    raise exception 'funcionário instalado mora na conta de um cliente' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger trg_funcionario_instalado_confere before insert or update on public.funcionarios_ia
  for each row execute function public.funcionario_instalado_confere();

create function public.resumo_instalados()
returns table (conta_id uuid, funcionario_id uuid, nome text, cargo text, origem text, status text,
               eventos_7d int, ultimo_em timestamptz, ultimo_tipo text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.sou_diretor_arvex() then
    raise exception 'só os diretores da ARVEX veem a sala Clientes' using errcode = '42501';
  end if;
  return query
  with f as (
    select fi.id, fi.nome, coalesce(fi.etiqueta, fi.cargo) cargo, fi.status,
           case when fi.tipo = 'instalado' then fi.conta_id else fi.cliente_id end as cliente,
           case when fi.tipo = 'instalado' then 'instalado' else 'atende' end as origem
      from public.funcionarios_ia fi
     where fi.arquivado_em is null and (fi.tipo = 'instalado' or fi.cliente_id is not null)
  )
  select f.cliente, f.id, f.nome, f.cargo, f.origem, f.status,
         (select count(*)::int from public.eventos_trabalho e where e.funcionario_id = f.id and e.excluido_em is null and e.criado_em > now() - interval '7 days'),
         u.criado_em, u.tipo
    from f
    join public.contas c on c.id = f.cliente and c.tipo = 'cliente'
    left join lateral (select e.criado_em, e.tipo from public.eventos_trabalho e
                        where e.funcionario_id = f.id and e.excluido_em is null order by e.criado_em desc limit 1) u on true
   order by c.nome, f.origem desc, f.nome;
end $$;

revoke execute on function public.resumo_instalados() from public, anon;
grant execute on function public.resumo_instalados() to authenticated;