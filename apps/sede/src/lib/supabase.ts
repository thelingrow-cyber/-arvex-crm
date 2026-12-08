import { createClient } from "@supabase/supabase-js";

// Mesmo projeto e mesma chave publicável do CRM (docs/crm/index.html). Com a
// mesma URL, o supabase-js usa a mesma chave de armazenamento da sessão
// (sb-<ref>-auth-token): quem está logado no CRM já chega logado em /sede,
// porque os dois vivem na mesma origem. [SA-0 · AC-2 · CON-1]
const URL_SUPABASE = "https://sgeoikzyahhdrncesbpn.supabase.co";
const CHAVE_PUBLICAVEL = "sb_publishable_awL7tcTl7HMzkvHqYihHKA_JZwO_CKI";

export const sb = createClient(URL_SUPABASE, CHAVE_PUBLICAVEL);
