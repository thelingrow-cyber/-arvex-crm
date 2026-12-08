-- SA-7 · 5.1 — semana e fila do OK (fatia 1c) [FR-5, FR-6, DM-7, DM-8].
-- Semana: o diretor abre na segunda escolhendo tarefas do backlog da conta (por sala e dono) e fecha na sexta;
--   o fechamento tira uma foto do status de cada item e os números por sala. Teto de 5 itens humanos por pessoa = aviso na tela.
-- Fila do OK: o que só uma pessoa decide. Cada item é PARA uma pessoa (Gabriel vê só os dele); aprova em lote.
--   Os itens chegam pelo servidor (registrar-evento, com o token do funcionário que pediu); a pessoa decide pela sede.
-- Exclusão lógica e Realtime na fila, como nos eventos [CRIT-5, CRIT-25].

create table public.semanas (
  id           uuid primary key default gen_random_uuid(),
  conta_id     uuid not null references public.contas(id) on delete restrict,
  inicio       date not null check (extract(isodow from inicio) = 1),   -- sempre uma segunda-feira
  status       text not null default 'aberta' check (status in ('aberta', 'fechada')),
  aberta_por   uuid references auth.users(id) on delete set null,
  aberta_em    timestamptz not null default now(),
  fechada_por  uuid references auth.users(id) on delete set null,
  fechada_em   timestamptz,
  resumo       jsonb,                                                   -- números do fechamento, por sala
  unique (conta_id, inicio)
);

create table public.semana_itens (
  semana_id   uuid not null references public.semanas(id) on delete cascade,
  tarefa_id   uuid not null references public.projetos_tarefas(id) on delete cascade,
  conta_id    uuid not null references public.contas(id) on delete restrict,
  dono        uuid references auth.users(id) on delete set null,       -- a pessoa responsável; null = a IA toca sozinha
  humano      boolean not null default true,                           -- exige a pessoa (gravar, call, decidir): conta no teto de 5
  status_fim  text,                                                    -- foto do status da tarefa no fechamento
  primary key (semana_id, tarefa_id)
);
create index semana_itens_conta_idx on public.semana_itens (conta_id);

-- item da semana: conta igual à da semana e à da tarefa
create function public.semana_item_confere() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select s.conta_id into new.conta_id from public.semanas s where s.id = new.semana_id;
  if (select t.conta_id from public.projetos_tarefas t where t.id = new.tarefa_id) is distinct from new.conta_id then
    raise exception 'tarefa de outra conta não entra nesta semana' using errcode = '23514';
  end if;
  if (select s.status from public.semanas s where s.id = new.semana_id) = 'fechada' and tg_op = 'INSERT' then
    raise exception 'semana fechada não recebe item' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger trg_semana_item_confere before insert or update on public.semana_itens
  for each row execute function public.semana_item_confere();

create table public.fila_ok (
  id              uuid primary key default gen_random_uuid(),
  conta_id        uuid not null references public.contas(id) on delete restrict,
  para            uuid not null references auth.users(id) on delete cascade,
  funcionario_id  uuid references public.funcionarios_ia(id) on delete set null,   -- quem pediu
  tipo            text not null default 'so_voce' check (tipo in ('so_voce', 'ia_resolve')),
  titulo          text not null check (char_length(titulo) between 1 and 200),
  detalhe         text check (char_length(detalhe) <= 1000),
  tarefa_codigo   text,
  status          text not null default 'esperando' check (status in ('esperando', 'aprovado', 'recusado', 'adiado')),
  decidido_por    uuid references auth.users(id) on delete set null,
  decidido_em     timestamptz,
  nota            text check (char_length(nota) <= 500),
  criado_em       timestamptz not null default now(),
  excluido_em     timestamptz
);
create index fila_ok_para_idx on public.fila_ok (para, status) where excluido_em is null;
create index fila_ok_conta_idx on public.fila_ok (conta_id, criado_em desc);

alter table public.semanas      enable row level security;
alter table public.semana_itens enable row level security;
alter table public.fila_ok      enable row level security;

create policy semanas_ver on public.semanas for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy semanas_diretor on public.semanas for all to authenticated using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));
create policy semana_itens_ver on public.semana_itens for select to authenticated using (conta_id in (select public.minhas_contas()));
create policy semana_itens_diretor on public.semana_itens for all to authenticated using (public.sou_diretor(conta_id)) with check (public.sou_diretor(conta_id));
-- fila: cada pessoa vê só os itens dela, mesmo sendo diretor (AC-6); excluído some
create policy fila_ok_ver on public.fila_ok for select to authenticated
  using (para = (select auth.uid()) and conta_id in (select public.minhas_contas()));
create policy fila_ok_sem_excluidos on public.fila_ok as restrictive for select to authenticated using (excluido_em is null);

revoke all on public.semanas, public.semana_itens, public.fila_ok from anon;
revoke insert, update, delete on public.fila_ok from authenticated;                 -- a fila só muda pelas funções
grant select, insert, update, delete on public.semanas, public.semana_itens to authenticated;
grant select on public.fila_ok to authenticated;

-- fecha a semana: foto do status de cada item e números por sala (só diretor)
create function public.fechar_semana(p_semana uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_conta uuid; v_resumo jsonb;
begin
  select s.conta_id into v_conta from public.semanas s where s.id = p_semana and s.status = 'aberta';
  if v_conta is null or not public.sou_diretor(v_conta) then
    raise exception 'semana não encontrada, já fechada ou sem permissão' using errcode = '42501';
  end if;
  update public.semana_itens i set status_fim = t.status from public.projetos_tarefas t where t.id = i.tarefa_id and i.semana_id = p_semana;
  select coalesce(jsonb_object_agg(sala, jsonb_build_object('total', total, 'feitas', feitas)), '{}'::jsonb) into v_resumo
    from (select coalesce(sl.nome, 'sem sala') sala, count(*)::int total, count(*) filter (where i.status_fim = 'feito')::int feitas
            from public.semana_itens i join public.projetos_tarefas t on t.id = i.tarefa_id
            left join public.salas sl on sl.id = t.sala_id
           where i.semana_id = p_semana group by 1) x;
  update public.semanas set status = 'fechada', fechada_por = (select auth.uid()), fechada_em = now(), resumo = v_resumo where id = p_semana;
  return v_resumo;
end $$;

-- a pessoa decide itens dela, em lote. Devolve quantos mudaram. Itens de outra pessoa ou já decididos são ignorados.
create function public.decidir_ok(p_ids uuid[], p_decisao text, p_nota text default null) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if p_decisao not in ('aprovado', 'recusado', 'adiado') then
    raise exception 'decisão deve ser aprovado, recusado ou adiado' using errcode = '23514';
  end if;
  update public.fila_ok f set status = p_decisao, decidido_por = (select auth.uid()), decidido_em = now(), nota = left(p_nota, 500)
   where f.id = any(p_ids) and f.para = (select auth.uid()) and f.status in ('esperando', 'adiado') and f.excluido_em is null;
  get diagnostics n = row_count;
  return n;
end $$;

-- o servidor grava um pedido de OK a partir do token do funcionário (registrar-evento). A conta sai do token.
-- p_para = primeiro nome da pessoa (ex.: 'vitor'), procurado entre os membros ativos da conta do token;
-- havendo dois logins com o mesmo nome, vai para o de login mais recente. Erros: AX401 token; AX404 pessoa não é da conta.
-- Pedido repetido (mesma pessoa, mesmo título, ainda esperando) não duplica: devolve o item que já existe.
create function public.registrar_item_ok(p_token text, p_para text, p_titulo text, p_detalhe text default null,
                                         p_tarefa text default null, p_tipo text default 'so_voce') returns uuid
language plpgsql security definer set search_path = '' as $$
declare v public.funcionarios_ia_tokens%rowtype; v_para uuid; v_id uuid; v_tarefa text;
begin
  select t.* into v from public.funcionarios_ia_tokens t
    join public.funcionarios_ia f on f.id = t.funcionario_id and f.arquivado_em is null
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null;
  if v.id is null then raise exception 'token inválido ou revogado' using errcode = 'AX401'; end if;
  if (select count(*) from public.fila_ok q where q.funcionario_id = v.funcionario_id and q.criado_em > now() - interval '1 minute') >= 30 then
    raise exception 'limite de 30 pedidos por minuto' using errcode = 'AX429';
  end if;
  select m.user_id into v_para from public.membros m
    join public.profiles p on p.id = m.user_id
    left join auth.users u on u.id = m.user_id
   where m.conta_id = v.conta_id and m.arquivado_em is null
     and lower(split_part(coalesce(p.display_name, ''), ' ', 1)) = lower(trim(p_para))
   order by u.last_sign_in_at desc nulls last limit 1;
  if v_para is null then raise exception 'essa pessoa não é da conta' using errcode = 'AX404'; end if;
  select q.id into v_id from public.fila_ok q
   where q.conta_id = v.conta_id and q.para = v_para and q.titulo = left(p_titulo, 200) and q.status in ('esperando', 'adiado') and q.excluido_em is null
   limit 1;
  if v_id is not null then return v_id; end if;
  select pt.codigo into v_tarefa from public.projetos_tarefas pt where pt.codigo = p_tarefa and pt.conta_id = v.conta_id;
  insert into public.fila_ok (conta_id, para, funcionario_id, tipo, titulo, detalhe, tarefa_codigo)
  values (v.conta_id, v_para, v.funcionario_id, coalesce(p_tipo, 'so_voce'), left(p_titulo, 200), left(p_detalhe, 1000), v_tarefa)
  returning id into v_id;
  update public.funcionarios_ia_tokens set ultimo_uso_em = now() where id = v.id;
  return v_id;
end $$;

revoke execute on function public.fechar_semana(uuid), public.decidir_ok(uuid[], text, text),
  public.registrar_item_ok(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.fechar_semana(uuid), public.decidir_ok(uuid[], text, text) to authenticated;
grant execute on function public.registrar_item_ok(text, text, text, text, text, text) to service_role;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.fila_ok;
  end if;
end $$;
