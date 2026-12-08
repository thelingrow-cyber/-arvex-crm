// Sede ao vivo (SA-6 · 4.8): assina os eventos da conta aberta pelo Realtime. A RLS do Realtime filtra pelo usuário
// logado: quem não é da conta não recebe nada (teste no banco: supabase/tests/fatia1/realtime_isolamento.sql).
// Qualquer evento novo (ou excluído) faz a sede reler; a releitura também acontece ao voltar para a aba e a cada 60 s.
import { sb } from "../lib/supabase";

export function assinarEventos(contaId: string, aoMudar: () => void): () => void {
  let espera: ReturnType<typeof setTimeout> | undefined;
  const avisar = () => { clearTimeout(espera); espera = setTimeout(aoMudar, 400); }; // junta rajadas num reler só
  const canal = sb.channel(`eventos-${contaId}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "eventos_trabalho", filter: `conta_id=eq.${contaId}` }, avisar)
    .on("postgres_changes", { event: "*", schema: "public", table: "fila_ok", filter: `conta_id=eq.${contaId}` }, avisar)   // SA-7: a fila do OK
    .subscribe();
  return () => { clearTimeout(espera); sb.removeChannel(canal); };
}