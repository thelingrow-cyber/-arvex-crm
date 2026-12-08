import { useCallback, useEffect, useState, type ReactNode } from "react";
import { dadosDaSede, emDemo } from "../dados/fonte";
import { assinarEventos } from "../dados/aoVivo";
import type { Conta as TConta, DadosSede } from "../dados/tipos";
import Sede from "./Sede";
import ContaSimples from "./ContaSimples";

// Abre uma conta: com salas cadastradas, vira sede (Órbita); sem salas, a tela simples de frentes e tarefas (CRIT-8).
// Ao vivo (SA-6): relê quando chega evento pelo Realtime, ao voltar para a aba e a cada 60 s com a aba aberta.
export default function Conta({ conta, contas, resto, onSair, moldura }: { conta: TConta; contas: TConta[]; resto: string; onSair?: () => void; moldura: (filho: ReactNode) => ReactNode }) {
  const [d, setD] = useState<DadosSede | null>(null);
  const [erro, setErro] = useState("");
  const ler = useCallback(() => dadosDaSede(conta.id).then(x => { setD(x); setErro(""); }).catch(e => setErro(String(e.message || e))), [conta.id]);
  useEffect(() => {
    setD(null); ler();
    const vis = () => { if (document.visibilityState === "visible") ler(); };
    document.addEventListener("visibilitychange", vis);
    const id = setInterval(() => { if (document.visibilityState === "visible") ler(); }, 60_000);
    const parar = emDemo ? () => {} : assinarEventos(conta.id, ler);
    return () => { document.removeEventListener("visibilitychange", vis); clearInterval(id); parar(); };
  }, [ler, conta.id]);
  // com salas, a sede ocupa a tela inteira (casca do protótipo); sem salas, a tela simples dentro da moldura da página
  if (erro && !d) return moldura(<p className="erro" role="alert">Não carregou: {erro}</p>);
  if (!d) return moldura(<p className="fraco">Carregando…</p>);
  return d.salas.length ? <Sede conta={conta} contas={contas} d={d} resto={resto} onMudou={ler} onSair={onSair} /> : moldura(<ContaSimples conta={conta} d={d} varias={contas.length > 1} />);
}
