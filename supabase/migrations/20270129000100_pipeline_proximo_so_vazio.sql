-- Pipeline automática: quando a IA mantém o lead na etapa, ela só PREENCHE o próximo passo vazio; nunca troca o que uma pessoa escreveu.
-- Achado na revisão antes de aplicar (08/12/2026).
create or replace function public.pipeline_decidir(p_token text, p_lead uuid, p_para text, p_proximo text, p_reabordar date,
                                        p_motivo text, p_confianca numeric, p_aplicar boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare v_f uuid; v_de text; v_nome text; v_pedido uuid; v_vitor uuid; v_conta uuid;
begin
  v_f := public._pipeline_token(p_token);
  if v_f is null then raise exception 'token inválido ou sem permissão na pipeline' using errcode = 'AX401'; end if;
  if not public.pipeline_etapa_valida(p_para) then raise exception 'etapa inválida: %', p_para using errcode = '23514'; end if;
  select l.status, l.nome into v_de, v_nome from public.leads l where l.id = p_lead;
  if v_de is null then return 'lead não existe'; end if;
  if p_aplicar then
    insert into public.pipeline_leituras (lead_id, lida_em, ultima_msg, sugestao, porque, confianca)
    values (p_lead, now(), public.pipeline_ultima_msg(p_lead), p_para, left(p_motivo, 500), p_confianca)
    on conflict (lead_id) do update set lida_em = now(), ultima_msg = excluded.ultima_msg, sugestao = excluded.sugestao, porque = excluded.porque, confianca = excluded.confianca;
  end if;
  if v_de in ('fechado', 'perdido') then return 'mantido: lead já está em ' || v_de; end if;
  if public.pipeline_mexido_por_pessoa(p_lead) then return 'pulado: uma pessoa mexeu nas últimas 24 h'; end if;
  if coalesce(p_confianca, 0) < 0.7 then return 'pulado: dúvida (confiança ' || coalesce(p_confianca, 0) || ')'; end if;
  if p_para = v_de then
    if p_aplicar and nullif(p_proximo, '') is not null then
      -- só preenche o próximo passo vazio: o que uma pessoa escreveu nunca é trocado pela IA
      update public.leads l set proximo_passo = p_proximo where l.id = p_lead and coalesce(l.proximo_passo, '') = '';
    end if;
    return 'mantido em ' || v_de;
  end if;
  v_conta := (select c.id from public.contas c where c.slug = 'arvex');
  v_vitor := public._pipeline_pessoa('vitor');
  if p_para in ('fechado', 'perdido') or (p_para = 'call' and not exists (select 1 from public.calls_agendadas a where a.lead_id = p_lead and a.call_em > now())) then
    if not p_aplicar then
      return case p_para when 'fechado' then 'pediria OK: parece fechado, mas falta registrar a venda'
                         when 'perdido' then 'pediria OK para perder: ' || coalesce(p_motivo, '')
                         else 'avisaria: topou a call, falta marcar no CRM' end;
    end if;
    if v_vitor is not null then
      insert into public.fila_ok (conta_id, para, funcionario_id, tipo, titulo, detalhe)
      values (v_conta, v_vitor, v_f, 'so_voce',
              left(case p_para when 'fechado' then 'Registrar a venda de ' || v_nome when 'perdido' then 'Perder ' || v_nome || '?' else 'Marcar a call de ' || v_nome end, 200),
              left(coalesce(p_motivo, ''), 1000))
      returning id into v_pedido;
    end if;
    insert into public.pipeline_mudancas (lead_id, de, para, fonte, estado, motivo, pedido_ok)
    values (p_lead, v_de, p_para, 'ia', case when p_para = 'perdido' then 'pendente_ok' else 'avisada' end, left(p_motivo, 500), v_pedido);
    return case p_para when 'perdido' then 'pedido OK para perder' else 'avisado na fila do OK' end;
  end if;
  if p_para in ('quente', 'fup1', 'fup2', 'fup3') and nullif(p_proximo, '') is null then return 'pulado: falta o próximo passo'; end if;
  if p_para = 'volta_depois' and p_reabordar is null then return 'pulado: falta a data de abordar de novo'; end if;
  if p_aplicar then perform public._pipeline_mover(p_lead, p_para, 'ia', left(p_motivo, 500), p_proximo, p_reabordar); end if;
  return case when p_aplicar then 'movido' else 'moveria' end || ': ' || v_de || ' → ' || p_para;
end $$;
