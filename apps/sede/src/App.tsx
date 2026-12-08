import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { sb } from "./lib/supabase";

// Spike SA-0: prova login único com o CRM, login dentro do app instalado e o
// escopo do service worker. Não é a sede; a sede começa na SA-3.
const estilo = {
  pagina: { minHeight: "100dvh", margin: 0, padding: "max(24px, env(safe-area-inset-top)) 20px 24px", background: "#030706", color: "#E6EAE8", font: "15px/1.5 system-ui, sans-serif" },
  cartao: { maxWidth: 520, margin: "0 auto", display: "grid", gap: 14 },
  campo: { padding: "12px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,.12)", background: "#0F1412", color: "inherit", font: "inherit" },
  botao: { padding: "12px 14px", borderRadius: 10, border: 0, background: "#C8A96E", color: "#17140D", font: "500 15px system-ui, sans-serif", minHeight: 44 },
  linha: { display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderTop: "1px solid rgba(255,255,255,.08)" },
  fraco: { color: "#9AA39F" },
} as const;

export default function App() {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [escopos, setEscopos] = useState<string[]>([]);
  const instalado = typeof window !== "undefined" && (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => { setSessao(data.session); setCarregando(false); });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSessao(s));
    const lerEscopos = () => navigator.serviceWorker?.getRegistrations().then(rs => setEscopos(rs.map(r => new URL(r.scope).pathname)));
    lerEscopos(); const t = setTimeout(lerEscopos, 2500);
    return () => { data.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  async function entrar(e: FormEvent) {
    e.preventDefault(); setErro("");
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (error) setErro("Não entrou: " + error.message);
  }

  return (
    <main style={estilo.pagina}>
      <div style={estilo.cartao}>
        <h1 style={{ margin: 0, font: "400 28px Georgia, serif" }}>Sede ARVEX <small style={{ ...estilo.fraco, font: "13px system-ui" }}>spike SA-0</small></h1>
        {carregando ? <p style={estilo.fraco}>Lendo a sessão…</p> : sessao ? (
          <>
            <p style={{ margin: 0 }}>Logado como <b>{sessao.user.email}</b></p>
            <button style={{ ...estilo.botao, background: "rgba(255,255,255,.08)", color: "inherit" }} onClick={() => sb.auth.signOut()}>Sair</button>
          </>
        ) : (
          <form onSubmit={entrar} style={{ display: "grid", gap: 10 }}>
            <p style={{ margin: 0, ...estilo.fraco }}>Sem sessão aqui. Entre com o mesmo e-mail e senha do CRM.</p>
            <input style={estilo.campo} type="email" autoComplete="username" placeholder="e-mail" value={email} onChange={e => setEmail(e.target.value)} required />
            <input style={estilo.campo} type="password" autoComplete="current-password" placeholder="senha" value={senha} onChange={e => setSenha(e.target.value)} required />
            <button style={estilo.botao} type="submit">Entrar</button>
            {erro && <p style={{ margin: 0, color: "#E59A72" }}>{erro}</p>}
          </form>
        )}
        <section>
          <div style={estilo.linha}><span style={estilo.fraco}>Aberto como app instalado</span><span>{instalado ? "sim" : "não"}</span></div>
          <div style={estilo.linha}><span style={estilo.fraco}>Service worker (escopo)</span><span data-teste="escopos">{escopos.length ? escopos.join(", ") : "nenhum ainda"}</span></div>
          <div style={estilo.linha}><span style={estilo.fraco}>Origem</span><span>{location.origin}</span></div>
        </section>
      </div>
    </main>
  );
}
