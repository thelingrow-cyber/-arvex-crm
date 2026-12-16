import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import { emDemo, meuNome } from "../dados/fonte";
import { anotarCs, assinarCs, diasDesde, ETAPAS_CS, feitos, lerCs, marcarPasso, moverCs, NOME_CS, novo, PASSOS, registrarContato, respostaCs, zap, type ClienteCs, type DadosCs } from "./dados";
import { casaNome, MAX_PERGUNTA, pendenciasPorAluno, zapComTexto } from "./regras";

// Carteira do CS (sala Mentoria da Cindy): quem comprou entra sozinho em Onboarding. A Sabrina acompanha e se mete:
// o dia começa pelo que chegou do comercial e pelos contatos da campanha que vencem hoje.
const CHURN: Record<string, string> = { amarelo: "sem resposta", vermelho: "sumiu" };

export default function Carteira() {
  const [d, setD] = useState<DadosCs | null>(null), [erro, setErro] = useState(""), [sel, setSel] = useState<string | null>(null), [aviso, setAviso] = useState(""), [eu, setEu] = useState("CS");
  const [q, setQ] = useState(""), [arr, setArr] = useState<string | null>(null), [alvo, setAlvo] = useState<string | null>(null);
  const ler = useCallback(() => { lerCs().then(x => { setD(x); setErro(""); }).catch(e => setErro((e as Error).message)); }, []);
  useEffect(() => { ler(); const parar = assinarCs(ler), id = setInterval(() => { if (document.visibilityState === "visible") ler(); }, 60_000); return () => { parar(); clearInterval(id); }; }, [ler]);
  useEffect(() => { meuNome().then(n => n && setEu(n)).catch(() => {}); }, []);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(""), 5000); return () => clearTimeout(t); }, [aviso]);
  const porId = useMemo(() => new Map((d?.clientes ?? []).map(c => [c.id, c])), [d]);
  if (erro && !d) return <div className="page"><p className="aviso">Não abriu a carteira do CS: {erro}</p></div>;
  if (!d) return <div className="page"><p className="t3">Abrindo a carteira…</p></div>;
  const chegaram = d.clientes.filter(c => novo(c)), hoje = pendenciasPorAluno(d.checks).filter(p => porId.has(p.id)), aberto = sel ? porId.get(sel) : undefined;
  const faz = async (f: () => Promise<unknown>, ok: string) => { try { await f(); setAviso(ok); } catch (e) { setAviso("Não salvou: " + (e as Error).message); } ler(); };
  // arrastar o cartão para outra coluna muda a etapa (o mesmo que "mudar para…" na ficha, que segue valendo no celular)
  const soltar = (etapa: string) => { const c = arr ? porId.get(arr) : undefined; setArr(null); setAlvo(null); if (c && c.cs_stage !== etapa) faz(() => moverCs(c.id, etapa), `${c.nome} foi para ${NOME_CS[etapa]}.`); };
  const sobre = (e: DragEvent<HTMLElement>, etapa: string) => { if (!arr) return; e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (alvo !== etapa) setAlvo(etapa); };
  const dataBr = (x: string) => x.slice(0, 10).split("-").reverse().slice(0, 2).join("/");
  return (
    <div className={`pipe cs-pipe ${aberto ? "com-ficha" : ""}`}>
      <div className="pipe-top">
        <div className="hd"><h1>Carteira do CS</h1><span className="mono">{d.clientes.length} alunos</span></div>
        <span style={{ flex: 1 }} />
        <input className="busca-mod" placeholder="Buscar aluno…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar aluno na carteira" />
        <p className="t3 miudo cs-ajuda">Arraste o cartão para mudar de etapa. Clique no cartão para abrir a ficha: marcar os passos, registrar contato e responder com a Cindy de Bolso.</p>
        {(chegaram.length > 0 || hoje.length > 0) && <div className="cs-hoje" role="region" aria-label="Para hoje">
          <span className="t3 miudo">Para hoje:</span>
          {chegaram.map(c => <button key={c.id} className="chipb" onClick={() => setSel(c.id)}>Chegou do comercial: <b>{c.nome}</b></button>)}
          {hoje.map(p => <button key={p.id} className="chipb" onClick={() => setSel(p.id)}><b>{porId.get(p.id)?.nome}</b> · {[p.hoje ? `${p.hoje} contato${p.hoje > 1 ? "s" : ""} hoje` : null, p.atrasados ? `${p.atrasados} atrasado${p.atrasados > 1 ? "s" : ""} desde ${dataBr(p.desde)}` : null].filter(Boolean).join(" · ")}</button>)}
        </div>}
      </div>
      <div className="vivo-board pipe-b" aria-label="Carteira do CS">
        {ETAPAS_CS.map(e => { const cs = d.clientes.filter(c => c.cs_stage === e.id && casaNome(c.nome, q)); return (
          <section key={e.id} className={`vcol ${alvo === e.id ? "alvo" : ""}`} aria-label={`${e.nome}: ${cs.length}`} onDragOver={x => sobre(x, e.id)} onDragLeave={() => alvo === e.id && setAlvo(null)} onDrop={x => { x.preventDefault(); soltar(e.id); }}>
            <div className="col-h"><span className="dot" style={{ ["--c" as string]: e.id === "risco_churn" ? "#C8A96E" : e.id === "ativo" ? "#7FA894" : "#7FC8B0" }} />{e.nome}<span className="num">{cs.length}</span></div>
            <div className="cards">{cs.map(c => { const p = PASSOS[c.cs_stage] ?? [], f = feitos(c), dias = diasDesde(c.data_fechamento), k = d.checks.find(x => x.cliente_cs_id === c.id);
              return <div key={c.id} role="button" tabIndex={0} draggable className={`card lc pc cs-card ${sel === c.id ? "sel" : ""} ${arr === c.id ? "indo" : ""}`}
                onDragStart={x => { x.dataTransfer.effectAllowed = "move"; x.dataTransfer.setData("text/plain", c.id); setArr(c.id); }} onDragEnd={() => { setArr(null); setAlvo(null); }}
                onClick={() => setSel(sel === c.id ? null : c.id)} onKeyDown={x => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); setSel(sel === c.id ? null : c.id); } }} aria-label={`${c.nome}, ${e.nome}`}>
                <b>{c.nome}</b>
                <span className="t3 miudo">{[dias != null ? `comprou há ${dias} ${dias === 1 ? "dia" : "dias"}` : null, p.length ? `${[...f].filter(x => p.includes(x)).length}/${p.length} passos` : null].filter(Boolean).join(" · ")}</span>
                {(novo(c) || CHURN[c.churn_flag ?? ""] || k) && <span className="miudo cs-sinal">{novo(c) ? "chegou agora" : CHURN[c.churn_flag ?? ""] ? `${CHURN[c.churn_flag!]} há ${c.churn_dias_sem_resp ?? "?"} dias` : `D+${k!.dia_relativo}: ${k!.entregavel}`}</span>}
              </div>; })}
              {!cs.length && <p className="t3 miudo" style={{ padding: "6px 4px" }}>{q.trim() ? "ninguém com esse nome" : "ninguém aqui"}</p>}</div>
          </section>); })}
      </div>
      {aberto && <aside className="ficha-cs glass" aria-label={`Ficha de ${aberto.nome}`}><FichaCs c={aberto} d={d} eu={eu} faz={faz} fechar={() => setSel(null)} /></aside>}
      <div className={`toast-s ${aviso ? "on" : ""}`} role="status">{aviso}</div>
    </div>
  );
}

// Responder com a Cindy de Bolso: a Sabrina cola a dúvida, a IA devolve uma mensagem curta com o método da Cindy.
// Nada é enviado sozinho: ela lê, ajusta e manda (copiar ou abrir o WhatsApp já com o texto).
function RespostaCs({ c }: { c: ClienteCs }) {
  const [pergunta, setPergunta] = useState(""), [msg, setMsg] = useState(""), [aviso, setAviso] = useState(""), [estado, setEstado] = useState<"" | "pensando" | "copiado">(""), [erro, setErro] = useState("");
  useEffect(() => { setPergunta(""); setMsg(""); setAviso(""); setErro(""); setEstado(""); }, [c.id]);
  const gerar = async () => {
    setEstado("pensando"); setErro("");
    try { const r = await respostaCs(pergunta, { nome: c.nome, etapa: NOME_CS[c.cs_stage] ?? c.cs_stage, produto: c.produto, diasDesdeCompra: diasDesde(c.data_fechamento), obs: c.obs }); setMsg(r.mensagem); setAviso(r.aviso); setEstado(""); }
    catch (e) { setErro((e as Error).message); setEstado(""); }
  };
  const copiar = async () => { try { await navigator.clipboard.writeText(msg); setEstado("copiado"); setTimeout(() => setEstado(""), 2000); } catch { setErro("não copiou: selecione o texto e copie"); } };
  const w = msg ? zapComTexto(c.tel, msg) : null;
  return (<div className="cs-ia"><h4>Responder com a Cindy de Bolso</h4>
    <textarea className="busca-mod" rows={3} maxLength={MAX_PERGUNTA} placeholder="Cole aqui o que a aluna mandou" value={pergunta} onChange={e => setPergunta(e.target.value)} aria-label="O que a aluna mandou" />
    <div className="btns"><button className="bt" disabled={!pergunta.trim() || estado === "pensando"} onClick={gerar}>{estado === "pensando" ? "Pensando…" : msg ? "Gerar outra" : "Gerar resposta"}</button></div>
    {erro && <p className="aviso miudo" role="alert">Não gerou: {erro}</p>}
    {msg && <>
      {aviso && <p className="miudo cs-sinal" role="note">Para você: {aviso}</p>}
      <textarea className="busca-mod" rows={5} value={msg} onChange={e => setMsg(e.target.value)} aria-label="Resposta para a aluna (pode editar)" />
      <div className="btns"><button className="bt" onClick={copiar}>{estado === "copiado" ? "Copiado" : "Copiar"}</button>
        {w && <a className="bt" href={w} target="_blank" rel="noopener">Abrir no WhatsApp com o texto<span className="vh"> (abre em outra aba)</span></a>}</div>
      <p className="t3 miudo" style={{ margin: 0 }}>Leia antes de mandar. A IA usa só o método da Cindy; o que ela não souber, leve para a Cindy.</p>
    </>}
  </div>);
}

function FichaCs({ c, d, eu, faz, fechar }: { c: ClienteCs; d: DadosCs; eu: string; faz: (f: () => Promise<unknown>, ok: string) => void; fechar: () => void }) {
  const [obs, setObs] = useState(c.obs ?? ""); useEffect(() => setObs(c.obs ?? ""), [c.id, c.obs]);
  const p = PASSOS[c.cs_stage] ?? [], f = feitos(c), ks = d.checks.filter(k => k.cliente_cs_id === c.id), w = zap(c.tel);
  return (<>
    <div className="dh" style={{ padding: "0 0 12px", border: 0 }}><span className="av lg h" aria-hidden="true">{c.nome.slice(0, 2).toUpperCase()}</span>
      <span className="tt"><small>{[c.produto, c.data_fechamento && `comprou em ${c.data_fechamento.split("-").reverse().join("/")}`].filter(Boolean).join(" · ") || "aluno"}</small><b>{c.nome}</b></span>
      <button className="ib" aria-label="Fechar" onClick={fechar}>✕</button></div>
    <div className="det">
      <div className="btns">
        <select className="busca-mod mv" value="" aria-label="Mudar de etapa" onChange={e => { const v = e.target.value; if (v) faz(() => moverCs(c.id, v), `${c.nome} foi para ${NOME_CS[v]}.`); }}>
          <option value="">{NOME_CS[c.cs_stage] ?? c.cs_stage} · mudar para…</option>{ETAPAS_CS.filter(e => e.id !== c.cs_stage).map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select>
        {w && <a className="bt" href={w} target="_blank" rel="noopener">WhatsApp<span className="vh"> (abre em outra aba)</span></a>}
      </div>
      {p.length > 0 && <div><h4>Passos de {NOME_CS[c.cs_stage]}</h4>{p.map(s => <label key={s} className="cp marca-l"><input type="checkbox" checked={f.has(s)} onChange={() => faz(() => marcarPasso(c, s, eu), f.has(s) ? "Desmarcado." : "Feito.")} /><span>{s}</span></label>)}</div>}
      {ks.length > 0 && <div><h4>Contatos da campanha</h4>{ks.map(k => <div key={k.id} className="nota"><p><b style={{ fontWeight: 500 }}>D+{k.dia_relativo}</b> · {k.entregavel}</p>
        <small className="mono t3">{k.data_prevista?.split("-").reverse().join("/")}</small>
        <div className="btns" style={{ marginTop: 6 }}><button className="bt" onClick={() => faz(() => registrarContato(k, true, eu), "Registrado: respondeu.")}>Respondeu</button><button className="bt" onClick={() => faz(() => registrarContato(k, false, eu), "Registrado: sem resposta.")}>Sem resposta</button></div></div>)}</div>}
      <RespostaCs c={c} />
      <div><h4>Anotações</h4><form className="nota-f" onSubmit={e => { e.preventDefault(); faz(() => anotarCs(c.id, obs.trim()), "Anotado."); }}><textarea className="busca-mod" rows={3} value={obs} onChange={e => setObs(e.target.value)} aria-label="Anotações do aluno" /><button className="bt" disabled={obs === (c.obs ?? "")}>Salvar</button></form></div>
      {(c.activities ?? []).length > 0 && <div><h4>Histórico</h4><div className="tline">{[...(c.activities ?? [])].reverse().slice(0, 12).map((a, i) => <div key={i} className="it"><span className="act pediu" aria-hidden="true">•</span><p>{a.sub}</p><span className="mono">{[NOME_CS[a.fase], a.por, a.data && new Date(a.data).toLocaleDateString("pt-BR")].filter(Boolean).join(" · ")}</span></div>)}</div></div>}
      {emDemo && <p className="t3" style={{ margin: 0, fontSize: 11 }}>demonstração: nada é gravado</p>}
    </div>
  </>);
}
