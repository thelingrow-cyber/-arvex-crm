-- Volta da 20270202000100_atendente.sql (não toca em agente_sdr_historico: as cópias já gravadas ficam, como qualquer conversa)
begin;
drop trigger if exists atend_mensagens_historico on public.atend_mensagens;
drop function if exists public.caixa_saida_reconciliar(bigint, text, text, text), public.caixa_saida_marcar_incertas(),
  public.caixa_saida_concluir(bigint, text, text, text, jsonb, text, bigint, integer), public.caixa_saida_reservar(text, integer, interval),
  public.caixa_saida_gravar_resposta(bigint, text, bigint, text, jsonb), public.fila_atendimento_concluir(bigint, text, bigint, text),
  public.fila_atendimento_reservar(text, integer, interval), public.fila_atendimento_cancelar(bigint, text),
  public.fila_atendimento_agendar(bigint, bigint, interval), public.caixa_entrada_concluir(bigint, text, text, jsonb, text, integer),
  public.caixa_entrada_reservar(text, integer, interval), public.caixa_entrada_registrar(text, bigint, text, text, text, jsonb),
  public.atend_copiar_para_historico(), public.atend_ingerir(bigint, text, text, text, boolean, text, text, text, jsonb), public.atend_mover_lead(bigint, text, text);
drop table if exists public.eventos_atendimento, public.caixa_saida, public.fila_atendimento, public.caixa_entrada,
  public.atend_mensagens, public.atend_conversas, public.atend_conexoes;
commit;
