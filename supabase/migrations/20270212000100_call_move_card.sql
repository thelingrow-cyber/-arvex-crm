-- ARVEX Call: quando a call de um lead chega na Sede (plugin do Meet), o card vai sozinho para "Call feita".
-- Só avança (novo, conversando, agendado, abordar no futuro); quem já passou dessa etapa não volta.
create or replace function public.call_move_card() returns trigger language plpgsql security definer set search_path to '' as $$
declare v_status text; v_passo text;
begin
  if new.lead_id is null or new.client_key is null or new.client_key not like 'call:%' then return new; end if;
  if tg_op = 'UPDATE' and new.lead_id is not distinct from old.lead_id then return new; end if;
  select l.status, l.proximo_passo into v_status, v_passo from public.leads l where l.id = new.lead_id;
  if v_status in ('novo', 'contato', 'call', 'volta_depois') then
    perform public._pipeline_mover(new.lead_id, 'quente', 'fato', 'a call aconteceu (ARVEX Call)', case when coalesce(v_passo, '') = '' then 'Mandar a mensagem de retorno da call' end);
    update public.leads set arquivado_em = null, arquivado_por = null where id = new.lead_id and arquivado_em is not null;
  end if;
  return new;
end $$;
revoke all on function public.call_move_card() from public, anon, authenticated;
drop trigger if exists call_move_card on public.meetings;
create trigger call_move_card after insert or update of lead_id on public.meetings for each row execute function public.call_move_card();
