-- Lead arquivado com data de retorno (ou call marcada): quando a data chega, o card volta para o quadro junto com a etapa.
create or replace function public._pipeline_mover(p_lead uuid, p_para text, p_fonte text, p_motivo text, p_proximo text default null, p_reabordar date default null, p_motivo_perda text default null)
returns void language plpgsql security definer set search_path to '' as $function$
declare v_de text;
begin
  select l.status into v_de from public.leads l where l.id = p_lead;
  perform set_config('request.jwt.claim.email', 'pipeline-auto', true);
  update public.leads l set
    status = p_para,
    proximo_passo = coalesce(nullif(p_proximo, ''), l.proximo_passo),
    reabordar_em = case when p_para = 'volta_depois' then coalesce(p_reabordar, l.reabordar_em) when p_para = 'contato' and v_de = 'volta_depois' then null else l.reabordar_em end,
    motivo_perda = case when p_para = 'perdido' then coalesce(p_motivo_perda, l.motivo_perda) else l.motivo_perda end,
    arquivado_em = case when p_fonte = 'fato' and p_para in ('contato', 'call') then null else l.arquivado_em end,
    arquivado_por = case when p_fonte = 'fato' and p_para in ('contato', 'call') then null else l.arquivado_por end
  where l.id = p_lead;
  insert into public.pipeline_mudancas (lead_id, de, para, fonte, estado, motivo) values (p_lead, v_de, p_para, p_fonte, 'aplicada', p_motivo);
end $function$;
