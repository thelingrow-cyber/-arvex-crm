import { useState, type FormEvent } from "react";
import { sb } from "../lib/supabase";

// Mesmo e-mail e senha do CRM. Quem já está logado no CRM nem chega aqui (mesma origem, mesma sessão).
export default function Entrar() {
  const [email, setEmail] = useState(""), [senha, setSenha] = useState(""), [erro, setErro] = useState(""), [indo, setIndo] = useState(false);
  async function entrar(e: FormEvent) {
    e.preventDefault(); setErro(""); setIndo(true);
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    setIndo(false); if (error) setErro("Não entrou: confira o e-mail e a senha do CRM.");
  }
  return (
    <form className="form" onSubmit={entrar}>
      <h1>Entrar na sede</h1>
      <p className="sub">Use o mesmo e-mail e senha do CRM.</p>
      <input className="campo" type="email" autoComplete="username" placeholder="e-mail" value={email} onChange={e => setEmail(e.target.value)} required />
      <input className="campo" type="password" autoComplete="current-password" placeholder="senha" value={senha} onChange={e => setSenha(e.target.value)} required />
      <button className="botao" type="submit" disabled={indo}>{indo ? "Entrando…" : "Entrar"}</button>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </form>
  );
}
