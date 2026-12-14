-- Comercial da Cindy, porta de entrada e dono do card (14/12/2026).

-- 1) Formulário → lead. Quem já está no quadro não vira card repetido: a aplicação nova entra na observação e o card volta.
create or replace function public.lead_do_formulario(p_nome text, p_tel text, p_obs text, p_formulario text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare v_chave text := public.atend_chave_tel(p_tel); v public.leads; v_txt text; v_hoje text := to_char(now() at time zone 'America/Sao_Paulo', 'DD/MM/YYYY');
begin
  v_txt := concat_ws(' | ', case when nullif(trim(p_formulario), '') is not null then 'Formulário: ' || trim(p_formulario) end, nullif(trim(p_obs), ''));
  if length(v_chave) >= 10 then
    perform pg_advisory_xact_lock(hashtext('lead_do_formulario:' || v_chave));   -- o Respondi pode mandar duas vezes ao mesmo tempo
    select * into v from public.leads l where public.atend_chave_tel(l.tel) = v_chave
      and (l.expert is null or trim(l.expert) = '' or l.expert ilike '%cindy%') order by l.created_at desc limit 1;
    if found then
      if v_txt <> '' and position(v_txt in coalesce(v.obs, '')) > 0 and v.created_at > now() - interval '1 day' then return 'repetido'; end if;
      update public.leads l set
        obs = left(concat_ws(E'\n', nullif(v.obs, ''), '[' || v_hoje || '] Preencheu o formulário de novo. ' || v_txt), 8000),
        status = case when v.status in ('perdido', 'volta_depois') then 'novo' else v.status end,
        reabordar_em = case when v.status = 'volta_depois' then null else v.reabordar_em end,
        arquivado_em = null, arquivado_por = null
      where l.id = v.id;
      return 'atualizado';
    end if;
  end if;
  insert into public.leads (nome, tel, expert, origem, status, obs) values (coalesce(nullif(trim(p_nome), ''), 'Aplicação sem nome'), nullif(p_tel, ''), 'Cindy Batista', 'Respondi', 'novo', nullif(v_txt, ''));
  return 'novo';
end $$;
revoke all on function public.lead_do_formulario(text, text, text, text) from public, anon, authenticated;
grant execute on function public.lead_do_formulario(text, text, text, text) to service_role;

-- 2) Mensagem nova tira o lead do arquivo no banco também. A tela já fazia essa conta; o plugin de call e o resto, não.
create or replace function public.atend_desarquiva() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.leads l set arquivado_em = null, arquivado_por = null
    from public.atend_conversas c where c.id = new.conversa_id and l.id = c.lead_id and l.arquivado_em < new.criado_em;
  return null;
end $$;
drop trigger if exists atend_mensagens_desarquiva on public.atend_mensagens;
create trigger atend_mensagens_desarquiva after insert on public.atend_mensagens for each row when (not new.importada) execute function public.atend_desarquiva();
revoke all on function public.atend_desarquiva() from public, anon, authenticated;

-- 3) A SDR mexeu na etapa de um card sem dono: o card passa a ser dela; se fechou, a venda também. Nunca troca quem já está escrito.
create or replace function public.leads_dono_da_acao() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_nome text;
begin
  if auth.uid() is null then return new; end if;   -- robô ou importação
  select nullif(trim(p.display_name), '') into v_nome from public.profiles p where p.id = auth.uid() and p.role = 'sdr';
  if v_nome is null then return new; end if;
  if nullif(trim(new.resp), '') is null then new.resp := v_nome; end if;
  if new.status = 'fechado' and nullif(trim(new.closer), '') is null then new.closer := v_nome; end if;
  return new;
end $$;
drop trigger if exists leads_dono_da_acao on public.leads;
create trigger leads_dono_da_acao before update of status on public.leads for each row when (old.status is distinct from new.status) execute function public.leads_dono_da_acao();
revoke all on function public.leads_dono_da_acao() from public, anon, authenticated;

-- Acerto do que já aconteceu: quem recebeu mensagem depois de arquivado já aparece no quadro; o banco passa a dizer o mesmo.
update public.leads l set arquivado_em = null, arquivado_por = null where l.arquivado_em is not null
  and exists (select 1 from public.atend_conversas c join public.atend_mensagens m on m.conversa_id = c.id where c.lead_id = l.id and not m.importada and m.criado_em > l.arquivado_em);
