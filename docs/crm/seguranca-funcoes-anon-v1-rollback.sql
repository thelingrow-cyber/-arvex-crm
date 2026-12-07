-- ============================================================================
-- seguranca-funcoes-anon-v1-rollback.sql
-- Volta exata ao estado capturado em 07/12/2026, antes da v1:
--   ACL = {=X/postgres, postgres, anon, authenticated, service_role} nas 6 funções
--   proconfig = NULL (sem search_path fixo)
-- Usar só se algum fluxo quebrar depois da v1.
-- ============================================================================

begin;

grant execute on function public.registrar_evento_lead(text, text, text, text, text) to public, anon, authenticated, service_role;
grant execute on function public.mover_lead_para_cs(uuid)                            to public, anon, authenticated, service_role;
grant execute on function public.registrar_tentativa(uuid, text, text, text)         to public, anon, authenticated, service_role;
grant execute on function public.atualizar_status_parcelas()                         to public, anon, authenticated, service_role;

alter function public.registrar_evento_lead(text, text, text, text, text) reset search_path;
alter function public.mover_lead_para_cs(uuid)                            reset search_path;
alter function public.registrar_tentativa(uuid, text, text, text)         reset search_path;
alter function public.atualizar_status_parcelas()                         reset search_path;
alter function public.is_admin()                                          reset search_path;
alter function public.is_cs_or_admin()                                    reset search_path;

commit;
