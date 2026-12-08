import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { sb } from "./lib/supabase";
import { emDemo, minhasContas } from "./dados/fonte";
import type { Conta } from "./dados/tipos";
import Entrar from "./telas/Entrar";
import SemConta from "./telas/SemConta";
import SeletorContas from "./telas/SeletorContas";
import ContaSimples from "./telas/ContaSimples";
import "./estilo.css";

// SA-2: casca do app /sede. Rotas por hash (#/ e #/conta/<slug>), seletor mínimo de contas e a tela simples da conta.
const rota = () => location.hash.replace(/^#\/?/, "");

export default function App() {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [pronto, setPronto] = useState(false);
  const [contas, setContas] = useState<Conta[] | null>(null);
  const [erro, setErro] = useState("");
  const [r, setR] = useState(rota());

  useEffect(() => {
    const aoMudar = () => setR(rota()); addEventListener("hashchange", aoMudar);
    if (emDemo) { setPronto(true); return () => removeEventListener("hashchange", aoMudar); }
    sb.auth.getSession().then(({ data }) => { setSessao(data.session); setPronto(true); });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSessao(s));
    return () => { data.subscription.unsubscribe(); removeEventListener("hashchange", aoMudar); };
  }, []);

  const logado = emDemo || !!sessao;
  useEffect(() => { if (!logado) { setContas(null); return; } minhasContas().then(setContas).catch(e => setErro(String(e.message || e))); }, [logado, sessao?.user.id]);

  // uma conta só: entra direto nela
  useEffect(() => { if (contas?.length === 1 && !r.startsWith("conta/")) location.hash = `#/conta/${contas[0].slug}`; }, [contas, r]);

  const aberta = r.startsWith("conta/") ? contas?.find(c => c.slug === r.slice(6)) : undefined;
  let corpo;
  if (!pronto) corpo = <p className="fraco">Lendo a sessão…</p>;
  else if (!logado) corpo = <Entrar />;
  else if (erro) corpo = <p className="erro" role="alert">Não carregou as contas: {erro}</p>;
  else if (!contas) corpo = <p className="fraco">Carregando suas contas…</p>;
  else if (!contas.length) corpo = <SemConta email={sessao?.user.email} />;
  else if (aberta) corpo = <ContaSimples conta={aberta} varias={contas.length > 1} />;
  else corpo = <SeletorContas contas={contas} />;

  return (
    <main className="pagina">
      <header className="topo">
        <span className="marca">ARVEX <small>sede{emDemo ? " · demonstração" : ""}</small></span>
        {sessao && <button className="botao leve" onClick={() => sb.auth.signOut()}>Sair</button>}
      </header>
      {corpo}
    </main>
  );
}
