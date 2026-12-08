import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { sb } from "./lib/supabase";
import { emDemo, minhasContas } from "./dados/fonte";
import type { Conta } from "./dados/tipos";
import Entrar, { NovaSenha } from "./telas/Entrar";
import SemConta from "./telas/SemConta";
import SeletorContas from "./telas/SeletorContas";
import TelaConta from "./telas/Conta";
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
  let corpo;
  if (!pronto) corpo = <p className="fraco">Lendo a sessão…</p>;
  else if (recuperando) corpo = <NovaSenha aoTerminar={() => setRecuperando(false)} />;
  else if (!logado) corpo = <Entrar />;
  else if (erro) corpo = <p className="erro" role="alert">Não carregou as contas: {erro}</p>;
  else if (!contas) corpo = <p className="fraco">Carregando suas contas…</p>;
  else if (!contas.length) corpo = <SemConta email={sessao?.user.email} />;
  else if (aberta) corpo = <TelaConta key={aberta.id} conta={aberta} resto={m?.[2] ? decodeURIComponent(m[2]) : ""} varias={contas.length > 1} />;
  else corpo = <SeletorContas contas={contas} />;

  return (
    <main className="pagina">
      <header className="topo">
        <span className="marca">ARVEX <small>sede{emDemo ? " · demonstração" : ""}</small></span>
        {contas && contas.length > 1 && aberta && (
          <select className="seletor-conta" value={aberta.slug} aria-label="Trocar de empresa" onChange={e => {
            // troca de empresa e fica na mesma tela (Agora, Mesa, Semana, Estrutura); sala e ficha são de cada empresa
            const vista = (m?.[2] ?? "").split("/")[0];
            location.hash = `#/conta/${e.target.value}${["mesa", "semana", "estrutura"].includes(vista) ? "/" + vista : ""}`;
          }}>
            {contas.map(c => <option key={c.id} value={c.slug}>{c.nome}</option>)}
          </select>
        )}
        {sessao && <button className="botao leve" onClick={() => sb.auth.signOut()}>Sair</button>}
      </header>
      {corpo}
    </main>
  );
}
