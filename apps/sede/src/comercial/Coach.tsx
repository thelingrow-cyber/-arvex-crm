import { useEffect, useRef, useState } from "react";
import { acoes } from "./acoes";
import type { Fala } from "./callsDados";

// A conversa com o coach sobre uma call, e a ficha do que ele já sabe de quem vende.
const ATALHOS = ["Onde a call virou?", "O que eu venho repetindo?", "Como eu respondo essa objeção?", "Treina comigo: faça o papel do lead"];
const hora = (em?: string) => (em ? new Date(em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "");

export function ConversaCoach({ callId, closerId }: { callId: string; closerId: string | null }) {
  const [msgs, setMsgs] = useState<Fala[] | null>(null), [txt, setTxt] = useState(""), [indo, setIndo] = useState(""), [erro, setErro] = useState("");
  const [minha, setMinha] = useState(false);
  useEffect(() => { acoes.souEu(closerId).then(setMinha, () => {}); }, [closerId]);
  const fim = useRef<HTMLDivElement>(null), vivo = useRef(true);
  useEffect(() => { vivo.current = true; acoes.lerConversaCoach(callId).then(x => { if (vivo.current) setMsgs(x); }, e => { if (vivo.current) { setMsgs([]); setErro("Não abriu a conversa: " + (e as Error).message); } }); return () => { vivo.current = false; }; }, [callId]);
  const enviar = async (t: string) => {
    const p = t.trim(); if (!p || indo) return;
    setIndo(p); setTxt(""); setErro(""); requestAnimationFrame(() => fim.current?.scrollIntoView({ block: "nearest" }));
    try { const r = await acoes.perguntarCoach(callId, p); if (!vivo.current) return; const em = new Date().toISOString(); setMsgs(m => [...(m ?? []), { role: "user", content: p, at: em }, { role: "assistant", content: r, at: em }]); }
    catch (e) { if (!vivo.current) return; setErro((e as Error).message); setTxt(a => a || p); }   // a pergunta volta para o campo: ninguém digita duas vezes
    setIndo(""); requestAnimationFrame(() => fim.current?.scrollIntoView({ block: "nearest" }));
  };
  if (!msgs) return null;
  return (
    <section className="coach" id="coach" aria-label="Conversa com o coach">
      <h4>Conversar com o coach</h4>
      {!msgs.length && !indo && <><p className="t2">Ele leu esta call inteira e conhece as anteriores{minha ? "" : " de quem vendeu"}.</p>
        {minha && <div className="btns">{ATALHOS.map(a => <button key={a} className="bt" onClick={() => enviar(a)}>{a}</button>)}</div>}</>}
      <div className="coach-m" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={`bal ${m.role === "user" ? "humano" : "lead"}`}><span>{m.content.replace(/\*\*/g, "").replace(/\n-{3,}\n+/g, "\n")}</span><small>{[m.role === "user" ? (m.por === "direcao" ? "Direção" : "") : "Coach", hora(m.at)].filter(Boolean).join(" · ")}</small></div>)}
        {indo && <><div className="bal humano"><span>{indo}</span></div><div className="bal lead digit"><span><i /><i /><i /></span><small>Coach pensando</small></div></>}
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="composer" ref={fim}>
        <textarea rows={1} value={txt} maxLength={4000} aria-label="Mensagem para o coach" placeholder="Pergunte sobre esta call…" readOnly={!!indo} onChange={e => setTxt(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); enviar(txt); } }} />
        <button className="bt br" disabled={!!indo || !txt.trim()} onClick={() => enviar(txt)}>{indo ? "…" : "Enviar"}</button>
      </div>
      <p className="t3 miudo">A conversa fica salva nesta call. A direção também consegue ler.</p>
    </section>);
}

/** O que o coach já sabe de quem vende. A própria pessoa corrige; a direção só lê. */
export function FichaCoach({ closerId, nome, avisar }: { closerId: string | null; nome: string | null; avisar: (m: string) => void }) {
  const [f, setF] = useState<{ texto: string; em: string; minha: boolean } | null>(null), [aberta, setAberta] = useState(false), [novo, setNovo] = useState<string | null>(null), [erro, setErro] = useState("");
  useEffect(() => { let vale = true; setF(null); setNovo(null); setErro(""); acoes.lerFichaCoach(closerId).then(x => { if (vale) setF(x); }, () => {}); return () => { vale = false; }; }, [closerId]);
  if (!f?.texto) return null;
  const salvar = async () => { setErro(""); try { await acoes.corrigirFichaCoach(novo!.trim()); setF({ ...f, texto: novo!.trim() }); setNovo(null); avisar("Corrigido. O coach já usa na próxima."); } catch (e) { setErro("Não gravou: " + (e as Error).message); } };
  return (
    <div className="tile ficha-coach">
      <button className="abre" aria-expanded={aberta} onClick={() => setAberta(!aberta)}><span>O que o coach sabe de {f.minha ? "você" : nome ?? "quem vende"}</span><span className="mono t3">{aberta ? "fechar" : "ver"}</span></button>
      {aberta && (novo === null ? <><p>{f.texto}</p><div className="btns">{f.minha && <button className="bt" onClick={() => setNovo(f.texto)}>Corrigir</button>}<span className="t3 miudo">Atualizado em {hora(f.em)}</span></div></>
        : <><textarea value={novo} maxLength={4000} rows={12} aria-label="O que o coach sabe de você" onChange={e => setNovo(e.target.value)} /><div className="btns"><button className="bt br" disabled={!novo.trim()} onClick={salvar}>Salvar</button><button className="bt" onClick={() => setNovo(null)}>Cancelar</button></div>{erro && <p className="erro" role="alert">{erro}</p>}</>)}
    </div>);
}
