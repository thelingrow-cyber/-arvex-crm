import { useCallback, useEffect, useMemo, useState } from "react";
import { acoes } from "./acoes";
import type { ComercialCtx } from "./AoVivo";
import type { Call } from "./callsDados";
import { ConversaCoach, FichaCoach } from "./Coach";
import { DIMENSOES, evolucao, falas, medir, minSeg, NOME_RESULTADO, nota, travou, type Resultado } from "./callsRegras";
import { NOME_ETAPA } from "./dados";

// As calls de venda: a lista, a análise de cada uma e o próximo movimento com o lead. Entram pelo plugin do Meet (ARVEX Call).
const dia = (c: Call) => (c.data_reuniao ?? c.created_at).slice(0, 10).split("-").reverse().slice(0, 2).join("/");
const PLUGIN = import.meta.env.BASE_URL + "plugin/";
const baseRota = () => location.hash.replace(/\/sala\/comercial.*$/, "");
const idDaRota = () => location.hash.split("/sala/comercial/calls/")[1] ?? "";
const abrir = (id: string) => { location.hash = baseRota() + "/sala/comercial/calls" + (id ? "/" + id : ""); };
const cor = (n: number) => (n >= 7 ? "var(--live)" : n >= 5 ? "var(--brass)" : "var(--warn)");

/** Lê as calls e acompanha: de perto enquanto alguma está sendo analisada. */
function useCalls() {
  const [cs, setCs] = useState<Call[] | null>(null), [erro, setErro] = useState("");
  const ler = useCallback(() => acoes.lerCalls().then(x => { setCs(x); setErro(""); }, e => setErro((e as Error).message)), []);
  const andando = !!cs?.some(c => c.status !== "done" && !travou(c));
  useEffect(() => { ler(); const id = setInterval(() => { if (document.visibilityState === "visible") ler(); }, andando ? 5000 : 45_000); return () => clearInterval(id); }, [ler, andando]);
  return { cs, erro, ler };
}

export default function Calls({ c, conta }: { c: ComercialCtx; conta: string }) {
  const { cs: todas, erro, ler } = useCalls();
  const [quem, setQuem] = useState(""), [sel, setSel] = useState(idDaRota), [ajuda, setAjuda] = useState(false);
  useEffect(() => { const f = () => setSel(idDaRota()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const leads = useMemo(() => new Map([...c.d.leads, ...c.d.arquivados].map(l => [l.id, l])), [c.d]);
  const daqui = useMemo(() => (todas ?? []).filter(x => (x.lead_id ? leads.has(x.lead_id) : conta === "cindy")), [todas, leads, conta]);
  const gente = [...new Set(daqui.map(x => x.closer_nome).filter((x): x is string => !!x))];
  const lista = daqui.filter(x => !quem || x.closer_nome === quem), aberta = daqui.find(x => x.id === sel);
  const ev = evolucao(lista), missao = lista.find(x => x.status === "done" && x.insights?.missao);
  if (!todas) return <div className="page"><p className={erro ? "aviso" : "t3"}>{erro ? `Não carregou as calls: ${erro}` : "Abrindo as calls…"}</p></div>;
  return (
    <div className={`salamod calls ${aberta ? "aberta" : "sem-painel"}`}>
      <div className="mod-lista">
        <div className="hd" style={{ marginBottom: 12 }}><h1>Calls</h1><span className="mono">{lista.length}</span><span style={{ flex: 1 }} />{daqui.length > 0 && <button className="bt" aria-expanded={ajuda} onClick={() => setAjuda(!ajuda)}>Instalar no Chrome</button>}</div>
        {(ajuda || !daqui.length) && <Instalar vazio={!daqui.length} />}
        {missao && <div className="tile missao"><span className="t3">Treinar na próxima call</span><p>{missao.insights!.missao}</p></div>}
        {ev.n > 0 && <p className="t2 evol">Nota média {ev.n === 1 ? "da última call" : `das últimas ${ev.n} calls`}: <b>{nota(ev.media)}</b>{ev.antes !== null && <> (antes, {nota(ev.antes)})</>}.{ev.pior && <> Ponto mais baixo: <b>{ev.pior.nome.toLowerCase()}</b>, {nota(ev.pior.media)}.</>}</p>}
        <FichaCoach closerId={quem ? daqui.find(x => x.closer_nome === quem && x.closer_id)?.closer_id ?? "" : null} nome={quem || null} avisar={c.avisar} />
        {c.diretor && gente.length > 1 && <div style={{ marginBottom: 10 }}><select className="busca-mod" style={{ maxWidth: 220 }} value={quem} onChange={e => setQuem(e.target.value)} aria-label="Quem fez a call"><option value="">Todos</option>{gente.map(g => <option key={g}>{g}</option>)}</select></div>}
        {lista.length > 0 && <div className="tile" style={{ padding: 0, gap: 0 }}>{lista.map(x => (
          <button key={x.id} className={`srow crow ${x.id === sel ? "sel-row" : ""}`} aria-current={x.id === sel || undefined} onClick={() => abrir(x.id)}>
            <b className="nt" style={x.status === "done" ? { color: cor(x.nota_geral ?? 0) } : undefined}>{x.status === "done" ? nota(x.nota_geral) : "–"}</b>
            <span style={{ minWidth: 0 }}><span className="nm"><b>{(x.lead_id && leads.get(x.lead_id)?.nome) || x.cliente_nome || "Call sem lead"}</b></span><span className="la"><span>{[NOME_RESULTADO[x.resultado], c.diretor && x.closer_nome].filter(Boolean).join(" · ")}</span></span></span>
            <span className="tm">{dia(x)}{x.status !== "done" && <span className={`pill ${travou(x) ? "erro" : "trab"}`}>{travou(x) ? "sem análise" : "analisando"}</span>}</span>
          </button>))}</div>}
      </div>
      {aberta && <aside className="glass mod-painel" aria-label="Análise da call"><Detalhe key={aberta.id} c={c} x={aberta} ler={ler} /></aside>}
    </div>
  );
}

function Instalar({ vazio }: { vazio: boolean }) {
  return (
    <section className="tile instalar" aria-label="Como instalar">
      {vazio && <p className="t2">As calls aparecem aqui depois que o ARVEX Call estiver no Chrome. Ele transcreve a reunião do Meet pela legenda, sem gravar áudio, e manda para cá quando a call termina.</p>}
      <ol>
        <li><a className="bt br" href={PLUGIN + "arvex-call.zip"} download>Baixar o ARVEX Call</a></li>
        <li>Clique com o botão direito no arquivo baixado e escolha <b>Extrair tudo</b>. Guarde a pasta: se apagar, o plugin some.</li>
        <li>No Chrome, abra <code>chrome://extensions</code> e ligue o <b>Modo do desenvolvedor</b>, no canto de cima.</li>
        <li>Clique em <b>Carregar sem compactação</b> e escolha a pasta extraída.</li>
        <li>Abra uma reunião no Meet. O painel aparece à direita; entre com o login da Sede.</li>
      </ol>
    </section>);
}

const Lista = ({ t, xs }: { t: string; xs?: string[] }) => (xs?.length ? <div><h4>{t}</h4><ul>{xs.map((x, i) => <li key={i}>{x}</li>)}</ul></div> : null);

function Detalhe({ c, x, ler }: { c: ComercialCtx; x: Call; ler: () => Promise<void> }) {
  const [txt, setTxt] = useState<string | null>(null), [ver, setVer] = useState(false), [ocupado, setOcupado] = useState(false), [erro, setErro] = useState(""), [q, setQ] = useState("");
  useEffect(() => { acoes.lerTranscricao(x.id).then(setTxt).catch(e => setErro("Não leu a transcrição: " + (e as Error).message)); }, [x.id]);
  const fs = useMemo(() => falas(txt ?? ""), [txt]), m = useMemo(() => medir(fs), [fs]);
  const todos = [...c.d.leads, ...c.d.arquivados], lead = todos.find(l => l.id === x.lead_id), a = x.insights ?? {};
  const agir = async (f: () => Promise<unknown>, ok: string) => { setOcupado(true); setErro(""); try { await f(); c.avisar(ok); await ler(); c.ler(); } catch (e) { setErro("Não deu: " + (e as Error).message); } finally { setOcupado(false); } };
  // o próximo passo do card depende de como a call terminou
  const passo: [string, string] | null = !lead ? null : x.resultado === "ganhou" ? (lead.status !== "fechado" ? ["fechado", "Registrar a venda"] : null)
    : x.resultado === "perdeu" ? (lead.status !== "perdido" ? ["perdido", "Marcar como perdido"] : null) : ["novo", "contato", "call"].includes(lead.status) ? ["quente", "Mover para Call feita"] : null;
  const achados = q.trim().length > 1 ? todos.filter(l => l.nome.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  const msg = a.proxima_acao_lead;
  return (
    <>
      <div className="dh"><button className="ib volta" aria-label="Voltar para a lista" onClick={() => abrir("")}>←</button>
        <span className="tt"><small>{dia(x)}{m ? ` · ${minSeg(m.duracao)}` : ""}{lead ? ` · ${NOME_ETAPA[lead.status] ?? lead.status}` : ""}</small><b>{lead?.nome ?? x.cliente_nome ?? "Call sem lead"}</b></span>
        {x.status === "done" && <b className="nt gr" style={{ color: cor(x.nota_geral ?? 0) }}>{nota(x.nota_geral)}</b>}
        <button className="ib fecha" aria-label="Fechar" onClick={() => abrir("")}>✕</button></div>
      <div className="det corpo-call">
        {erro && <p className="erro" role="alert">{erro}</p>}
        {!lead && <div><h4>De quem é esta call?</h4><input className="busca-mod" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar o lead pelo nome…" aria-label="Buscar o lead desta call" />
          {achados.length > 0 && <div className="btns" style={{ marginTop: 8 }}>{achados.map(l => <button key={l.id} className="bt" disabled={ocupado} onClick={() => agir(() => acoes.ligarCall(x.id, l), `Call ligada a ${l.nome}.`)}>{l.nome}</button>)}</div>}</div>}
        <div><h4>Como terminou</h4><div className="btns">
          <span className="seg" role="group" aria-label="Como terminou">{(["ganhou", "aberto", "perdeu"] as Resultado[]).map(r => <button key={r} aria-pressed={x.resultado === r} disabled={ocupado} onClick={() => agir(() => acoes.resultadoCall(x.id, r), "Anotado.")}>{NOME_RESULTADO[r]}</button>)}</span>
          {passo && <button className="bt br" onClick={() => c.mover(lead!, passo[0])}>{passo[1]}</button>}</div></div>
        {x.status !== "done" && (travou(x)
          ? <div><p>A transcrição está salva, mas a análise não saiu.</p><button className="bt" style={{ marginTop: 8 }} disabled={ocupado} onClick={() => agir(() => acoes.analisarCall(x.id), "Análise pronta.")}>{ocupado ? "Analisando…" : "Analisar de novo"}</button></div>
          : <p role="status">Analisando a call. Leva perto de 1 minuto.</p>)}
        {x.status === "done" && <>
          {msg && <div className="prox"><h4>Mensagem para mandar hoje</h4><p>{msg}</p><div className="btns">
            {lead?.tel && <button className="bt br" onClick={() => { const b = baseRota(); c.rascunhar(lead.id, msg); location.hash = b + "/sala/comercial/conversas"; }}>Abrir na conversa</button>}
            <button className="bt" onClick={() => navigator.clipboard.writeText(msg).then(() => c.avisar("Copiado."), () => setErro("O navegador não deixou copiar."))}>Copiar</button></div></div>}
          {a.resumo_diretor && <div><h4>O que decidiu esta call</h4><p>{a.resumo_diretor}</p><button className="bt" style={{ marginTop: 10 }} onClick={() => { const k = document.getElementById("coach"); k?.querySelector(".composer")?.scrollIntoView({ block: "center" }); k?.querySelector("textarea")?.focus({ preventScroll: true }); }}>Conversar com o coach</button></div>}
          <Lista t="Onde foi bem" xs={a.acertos} />
          {a.missao && <div><h4>Treinar na próxima</h4><p>{a.missao}</p></div>}
          <Lista t="Perguntas que faltaram" xs={a.faltou} />
          {a.dor_dominante && <div><h4>A dor de verdade</h4><p>{a.dor_dominante}</p></div>}
          {a.objecao?.explicacao && <div><h4>Objeção{a.objecao.tipo === "genuina" ? " real" : a.objecao.tipo === "falsa" ? " de fachada" : ""}</h4><p>{a.objecao.explicacao}</p></div>}
          {a.erro_estrategico && <div><h4>Onde a condução falhou</h4><p>{a.erro_estrategico}</p></div>}
          <Lista t="O que atrapalhou" xs={a.erros} />
        </>}
        {m && <div><h4>Contado na transcrição</h4><dl className="kv"><dt>Quem vende falou</dt><dd>{Math.round(m.minha * 100)}% da conversa</dd><dt>Maior fala seguida</dt><dd>{minSeg(m.monologo)}</dd><dt>Perguntas feitas</dt><dd>{m.perguntas}</dd></dl></div>}
        {x.scores && x.status === "done" && <div><h4>Notas</h4><div className="notas-c">{DIMENSOES.filter(d => typeof x.scores![d.id] === "number").map(d => { const n = Number(x.scores![d.id]); return <div key={d.id}><span className="t2">{d.nome}</span><span className="meter"><i style={{ width: `${n * 10}%`, background: cor(n) }} /></span><span className="mono">{nota(n)}</span></div>; })}</div></div>}
        {x.status === "done" && <ConversaCoach callId={x.id} closerId={x.closer_id} />}
        {x.notas && <div><h4>Anotações da call</h4><p style={{ whiteSpace: "pre-wrap" }}>{x.notas}</p></div>}
        {txt && <div><button className="bt" aria-expanded={ver} onClick={() => setVer(!ver)}>{ver ? "Esconder a transcrição" : "Ler a transcrição"}</button>
          {ver && <div className="transc">{fs.length ? fs.map((f, i) => <p key={i}><b style={{ color: f.vende ? "var(--brass)" : "var(--live)" }}>{f.nome}</b> <small className="mono t3">{Math.floor(f.t / 60)}:{String(f.t % 60).padStart(2, "0")}</small><br />{f.texto}</p>) : <p style={{ whiteSpace: "pre-wrap" }}>{txt}</p>}</div>}</div>}
      </div>
    </>
  );
}

/** Na ficha do lead: as calls que já aconteceram com ele. */
export function CallsDoLead({ leadId }: { leadId: string }) {
  const [cs, setCs] = useState<Call[]>([]);
  useEffect(() => { let vale = true; acoes.lerCalls().then(x => { if (vale) setCs(x.filter(y => y.lead_id === leadId)); }).catch(() => {}); return () => { vale = false; }; }, [leadId]);
  return cs.length ? <div><h4>Calls</h4><div className="btns">{cs.map(x => <a key={x.id} className="bt" href={`${baseRota()}/sala/comercial/calls/${x.id}`}>{dia(x)} · {x.status === "done" ? `nota ${nota(x.nota_geral)}` : travou(x) ? "sem análise" : "analisando"}</a>)}</div></div> : null;
}
