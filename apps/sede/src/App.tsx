import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { sb } from "./lib/supabase";
import { emDemo, minhasContas } from "./dados/fonte";
import type { Conta } from "./dados/tipos";
import Entrar, { NovaSenha } from "./telas/Entrar";
import SemConta from "./telas/SemConta";
import SeletorContas from "./telas/SeletorContas";
import TelaConta from "./telas/Conta";
import "./prototipo.css";
import "./estilo.css";

// Casca do app /sede (SA-2). Rotas por hash: #/ (contas), #/conta/<conta> (sede ou tela simples) e #/conta/<conta>/(sala/<sala>|mesa|ficha/<funcionário>) (SA-3, SA-4).
const rota = () => location.hash.replace(/^#\/?/, "");

export default function App() {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [pronto, setPronto] = useState(false);
  const [contas, setContas] = useState<Conta[] | null>(null);
  const [erro, setErro] = useState("");
  const [r, setR] = useState(rota());
  const [recuperando, setRecuperando] = useState(false);   // chegou pelo link de "esqueci a senha"

  useEffect(() => {
    const aoMudar = () => setR(rota()); addEventListener("hashchange", aoMudar);
    if (emDemo) { setPronto(true); return () => removeEventListener("hashchange", aoMudar); }
    sb.auth.getSession().then(({ data }) => { setSessao(data.session); setPronto(true); });
    const { data } = sb.auth.onAuthStateChange((evento, s) => { setSessao(s); if (evento === "PASSWORD_RECOVERY") setRecuperando(true); });
    return () => { data.subscription.unsubscribe(); removeEventListener("hashchange", aoMudar); };
  }, []);

  const logado = emDemo || !!sessao;
  // ordem do seletor: a sede (ARVEX), as empresas próprias, os clientes, os projetos pessoais
  const ORDEM = { arvex: 0, produto: 1, cliente: 2, pessoal: 3 } as const;
  useEffect(() => { if (!logado) { setContas(null); return; } minhasContas().then(cs => setContas([...cs].sort((a, b) => ORDEM[a.tipo] - ORDEM[b.tipo] || a.nome.localeCompare(b.nome)))).catch(e => setErro(String(e.message || e))); }, [logado, sessao?.user.id]);

  // uma conta só: entra direto nela
  useEffect(() => { if (contas?.length === 1 && !r.startsWith("conta/")) location.hash = `#/conta/${contas[0].slug}`; }, [contas, r]);

  const m = r.match(/^conta\/([^/]+)(?:\/(.*))?$/);
  const aberta = m ? contas?.find(c => c.slug === decodeURIComponent(m[1])) : undefined;
  const sair = sessao ? () => { sb.auth.signOut(); } : undefined;
  const moldura = (filho: ReactNode) => (
    <main className="pagina">
      <header className="topo">
        <span className="marca">ARVEX <small>sede{emDemo ? " · demonstração" : ""}</small></span>
        {contas && contas.length > 1 && aberta && <a className="botao leve" href="#/">Trocar de empresa</a>}
        {sair && <button className="botao leve" onClick={sair}>Sair</button>}
      </header>
      {filho}
    </main>
  );
  if (!pronto) return moldura(<p className="fraco">Lendo a sessão…</p>);
  if (recuperando) return moldura(<NovaSenha aoTerminar={() => setRecuperando(false)} />);
  if (!logado) return moldura(<Entrar />);
  if (erro) return moldura(<p className="erro" role="alert">Não carregou as contas: {erro}</p>);
  if (!contas) return moldura(<p className="fraco">Carregando suas contas…</p>);
  if (!contas.length) return moldura(<SemConta email={sessao?.user.email} />);
  if (aberta) return <TelaConta key={aberta.id} conta={aberta} contas={contas} resto={m?.[2] ? decodeURIComponent(m[2]) : ""} onSair={sair} moldura={moldura} />;
  return moldura(<SeletorContas contas={contas} />);
}
