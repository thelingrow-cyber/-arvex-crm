import { useState, type FormEvent } from "react";
import { sb } from "../lib/supabase";

// Mesmo e-mail e senha do CRM. Quem já está logado no CRM nem chega aqui (mesma origem, mesma sessão).
// "Esqueci a senha": o Supabase manda um link para o e-mail; ao abrir, a sede pede a senha nova (NovaSenha).
export default function Entrar() {
  const [modo, setModo] = useState<"entrar" | "esqueci" | "enviado">("entrar");
  const [email, setEmail] = useState(""), [senha, setSenha] = useState(""), [erro, setErro] = useState(""), [indo, setIndo] = useState(false);
  async function entrar(e: FormEvent) {
    e.preventDefault(); setErro(""); setIndo(true);
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    setIndo(false); if (error) setErro("Não entrou: confira o e-mail e a senha do CRM.");
  }
  async function pedirLink(e: FormEvent) {
    e.preventDefault(); setErro(""); setIndo(true);
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/sede/` });
    setIndo(false);
    if (error) setErro("Não deu para mandar o link agora. Tente de novo em alguns minutos.");
    else setModo("enviado");
  }
  if (modo === "enviado") return (
    <div className="form">
      <h1>Confira o seu e-mail</h1>
      <p className="sub">Se <b>{email}</b> estiver cadastrado, chega um link para criar a senha nova. Abra o link neste aparelho.</p>
      <button className="botao leve" onClick={() => setModo("entrar")}>Voltar</button>
    </div>
  );
  if (modo === "esqueci") return (
    <form className="form" onSubmit={pedirLink}>
      <h1>Esqueci a senha</h1>
      <p className="sub">Digite o e-mail do CRM. Mandamos um link para você criar a senha nova.</p>
      <input className="campo" type="email" autoComplete="username" placeholder="e-mail" value={email} onChange={e => setEmail(e.target.value)} required />
      <button className="botao" type="submit" disabled={indo}>{indo ? "Mandando…" : "Mandar o link"}</button>
      <button className="botao leve" type="button" onClick={() => setModo("entrar")}>Voltar</button>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </form>
  );
  return (
    <form className="form" onSubmit={entrar}>
      <h1>Entrar na sede</h1>
      <p className="sub">Use o mesmo e-mail e senha do CRM.</p>
      <input className="campo" type="email" autoComplete="username" placeholder="e-mail" value={email} onChange={e => setEmail(e.target.value)} required />
      <input className="campo" type="password" autoComplete="current-password" placeholder="senha" value={senha} onChange={e => setSenha(e.target.value)} required />
      <button className="botao" type="submit" disabled={indo}>{indo ? "Entrando…" : "Entrar"}</button>
      <button className="link fraco esqueci" type="button" onClick={() => { setErro(""); setModo("esqueci"); }}>Esqueci a senha</button>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </form>
  );
}

/** Aberta pelo link do e-mail (evento PASSWORD_RECOVERY): a pessoa define a senha nova. */
export function NovaSenha({ aoTerminar }: { aoTerminar: () => void }) {
  const [a, setA] = useState(""), [b, setB] = useState(""), [erro, setErro] = useState(""), [indo, setIndo] = useState(false);
  async function salvar(e: FormEvent) {
    e.preventDefault(); setErro("");
    if (a.length < 8) { setErro("Use pelo menos 8 caracteres."); return; }
    if (a !== b) { setErro("As duas senhas não são iguais."); return; }
    setIndo(true);
    const { error } = await sb.auth.updateUser({ password: a });
    setIndo(false);
    if (error) setErro("Não salvou: o link pode ter vencido. Peça outro em \"Esqueci a senha\".");
    else aoTerminar();
  }
  return (
    <form className="form" onSubmit={salvar}>
      <h1>Senha nova</h1>
      <p className="sub">Vale para a sede e para o CRM.</p>
      <input className="campo" type="password" autoComplete="new-password" placeholder="senha nova (8+ caracteres)" value={a} onChange={e => setA(e.target.value)} required />
      <input className="campo" type="password" autoComplete="new-password" placeholder="repita a senha" value={b} onChange={e => setB(e.target.value)} required />
      <button className="botao" type="submit" disabled={indo}>{indo ? "Salvando…" : "Salvar e entrar"}</button>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </form>
  );
}
