-- ============================================================================
-- seguranca-funcoes-anon-v1.sql
-- Story: docs/stories/seguranca-funcoes-anon.story.md
-- Fecha a execução anônima (chave pública, sem login) de 4 funções
-- SECURITY DEFINER que gravam em leads, CS e parcelas, e fixa o search_path
-- das 6 funções SECURITY DEFINER que estavam sem caminho fixo.
--
-- Estado capturado em 07/12/2026 (somente leitura):
--   ACL das 6 funções = {=X/postgres, postgres, anon, authenticated, service_role}
--   (PUBLIC tem EXECUTE; por isso revogar só de anon não basta)
--   proconfig = NULL nas 6 (sem search_path fixo)
--
-- Quem chama (mapeado no repo):
--   registrar_evento_lead      → Edge Functions sdr-webhook, lembrete-call,
--                                respondi-webhook, evolution-proxy (service_role)
--                                e fluxos n8n do agente SDR (credencial Supabase
--                                = service_role, AD-2 do VIZIOM-INTEGRATION-PLAN).
--                                O front NÃO chama.
--   mover_lead_para_cs         → CRM logado (index.html, botão "→ CS")
--   registrar_tentativa        → CRM logado (index.html, módulo CS)
--   atualizar_status_parcelas  → CRM logado (index.html, ao abrir o Financeiro)
--   Nenhuma página pública, nenhum job do pg_cron (0 jobs) e nenhuma outra
--   função do banco chama as quatro.
--
-- search_path: os corpos usam tabelas sem schema (leads, clientes_cs,
-- cs_checks, parcelas, profiles) e disparam gatilhos de clientes_cs SEM
-- search_path próprio. Por isso o caminho fixado é "public, extensions,
-- pg_temp" (equivalente ao padrão atual, sem "$user" e com pg_temp por último),
-- e não ''. Com '' os gatilhos de clientes_cs quebrariam.
--
-- Volta: docs/crm/seguranca-funcoes-anon-v1-rollback.sql
-- ============================================================================

begin;

-- 1) registrar_evento_lead: só servidor (service_role). Sem anon, sem usuário logado.
revoke execute on function public.registrar_evento_lead(text, text, text, text, text) from public, anon, authenticated;
grant  execute on function public.registrar_evento_lead(text, text, text, text, text) to service_role;

-- 2) Funções do CRM logado: fecha anon/public, mantém authenticated e service_role.
revoke execute on function public.mover_lead_para_cs(uuid)                    from public, anon;
revoke execute on function public.registrar_tentativa(uuid, text, text, text)  from public, anon;
revoke execute on function public.atualizar_status_parcelas()                  from public, anon;
grant  execute on function public.mover_lead_para_cs(uuid)                    to authenticated, service_role;
grant  execute on function public.registrar_tentativa(uuid, text, text, text)  to authenticated, service_role;
grant  execute on function public.atualizar_status_parcelas()                  to authenticated, service_role;

-- 3) search_path fixo nas 6 (is_admin e is_cs_or_admin mantêm os grants:
--    só leem profiles por auth.uid() e devolvem false para quem não está logado;
--    são usadas em 19 políticas do papel authenticated).
alter function public.registrar_evento_lead(text, text, text, text, text) set search_path = public, extensions, pg_temp;
alter function public.mover_lead_para_cs(uuid)                            set search_path = public, extensions, pg_temp;
alter function public.registrar_tentativa(uuid, text, text, text)         set search_path = public, extensions, pg_temp;
alter function public.atualizar_status_parcelas()                         set search_path = public, extensions, pg_temp;
alter function public.is_admin()                                          set search_path = public, extensions, pg_temp;
alter function public.is_cs_or_admin()                                    set search_path = public, extensions, pg_temp;

commit;
