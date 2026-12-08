import { useCallback, useEffect, useState } from "react";
import { dadosDaSede } from "../dados/fonte";
import type { Conta as TConta, DadosSede } from "../dados/tipos";
import Sede from "./Sede";
import ContaSimples from "./ContaSimples";

// Abre uma conta: com salas cadastradas, vira sede (Órbita); sem salas, a tela simples de frentes e tarefas (CRIT-8).
// Relê ao voltar para a aba e a cada 2 minutos com a aba aberta; o tempo real chega com os eventos (SA-5).
export default function Conta({ conta, salaSlug, varias }: { conta: TConta; salaSlug: string; varias: boolean }) {
  const [d, setD] = useState<DadosSede | null>(null);
  const [erro, setErro] = useState("");
  const ler = useCallback(() => dadosDaSede(conta.id).then(x => { setD(x); setErro(""); }).catch(e => setErro(String(e.message || e))), [conta.id]);
  useEffect(() => {
    setD(null); ler();
    const vis = () => { if (document.visibilityState === "visible") ler(); };
    document.addEventListener("visibilitychange", vis);
    const id = setInterval(() => { if (document.visibilityState === "visible") ler(); }, 120_000);
    return () => { document.removeEventListener("visibilitychange", vis); clearInterval(id); };
  }, [ler]);
  if (erro && !d) return <p className="erro" role="alert">Não carregou: {erro}</p>;
  if (!d) return <p className="fraco">Carregando…</p>;
  return d.salas.length ? <Sede conta={conta} d={d} salaSlug={salaSlug} varias={varias} /> : <ContaSimples conta={conta} d={d} varias={varias} />;
}
