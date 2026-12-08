import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { emDemo } from "../dados/fonte";
import { Act, Ic, quando } from "../casca/ui";
import {
  assumirLead, devolverLead, ETAPAS, mesmoTel, moverLead, NOME_ETAPA, quemMoveu, responder, telCurto,
  type DadosComercial, type LeadV, type Mov, type Msg,
} from "./dados";
import { salaDemo } from "./simulacao";

// Sala Comercial AO VIVO: a Thalita acompanha os agentes trabalhando (cards andando, conversa chegando) e se mete quando quiser.
// Acompanhar é o padrão; intervir (assumir, responder, mover, devolver) é exceção e fica registrado no banco com quem fez.
const VISIVEIS = ETAPAS.filter(e => e.id !== "perdido");
const LIM_COL = 25;
export const RM = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Troca de dados com os cards deslizando de uma coluna para outra (View Transitions, quando o navegador tem). */
export function comTransicao(f: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !RM && document.visibilityState === "visible") doc.startViewTransition(() => flushSync(f));
  else f();
}

/** O que as abas da sala Comercial dividem: os dados (uma leitura só), o lead aberto e quem está logado. */
export interface ComercialCtx { d: DadosComercial; digitando: Set<string>; ler: () => void; sel: string | null; setSel: (id: string | null) => void; eu: string }

export default function AoVivo({ c }: { c: ComercialCtx }) {
  const { d, digitando, ler, sel, setSel, eu } = c;

  const ultMov = useMemo(() => { const m = new Map<string, Mov>(); d.movs.forEach(x => { const a = m.get(x.lead_id); if (!a || x.at > a.at) m.set(x.lead_id, x); }); return m; }, [d]);
  const msgsDe = useCallback((l: LeadV | undefined) => (l ? d.msgs.filter(m => mesmoTel(m.tel, l.tel)) : []), [d]);
  // seguindo: abre a conversa que mexeu por último (mensagem nova ou agente digitando)
  const seguido = useMemo(() => {
    const dg = d.leads.find(l => digitando.has(l.id));
    if (dg) return dg;
    const ult = d.msgs[d.msgs.length - 1];
    return ult ? d.leads.find(l => mesmoTel(l.tel, ult.tel)) : undefined;
  }, [d, digitando]);
  const [segId, setSegId] = useState<string | undefined>(undefined);
  const trocouEm = useRef(0);
  useEffect(() => {
    if (sel || !seguido || seguido.id === segId) return;
    const atual = d.leads.find(l => l.id === segId);
    const ultAtual = atual ? d.msgs.filter(m => mesmoTel(m.tel, atual.tel)).pop() : undefined;
    const quieta = !atual || !digitando.has(atual.id) && (!ultAtual?.em || Date.now() - Date.parse(ultAtual.em) > 12_000);
    if (quieta || Date.now() - trocouEm.current > 30_000) { setSegId(seguido.id); trocouEm.current = Date.now(); }
  }, [seguido, segId, sel, d, digitando]);
  const aberto = sel ? d.leads.find(l => l.id === sel) : d.leads.find(l => l.id === segId) ?? seguido;
  const recente = (lid: string) => { const m = ultMov.get(lid); return !!m && Date.now() - Date.parse(m.at) < 90_000; };

  const atend = d.leads.filter(l => l.agente_pausado).length;
  const iaHoje = d.movs.filter(m => quemMoveu(m.por).ia && Date.now() - Date.parse(m.at) < 86_400_000).length;
  const feed = [
    ...d.movs.slice(0, 12).map(m => { const l = d.leads.find(x => x.id === m.lead_id); const q = quemMoveu(m.por); return { k: "h" + m.id, em: m.at, ia: q.ia, txt: <><b>{q.nome}</b> moveu <b>{l?.nome ?? "lead"}</b> para {NOME_ETAPA[m.para] ?? m.para}</>, lead: m.lead_id }; }),
    ...d.msgs.slice(-12).filter(m => m.em).map(m => { const l = d.leads.find(x => mesmoTel(x.tel, m.tel)); return { k: "m" + m.id, em: m.em!, ia: m.autor === "agente", txt: m.autor === "lead" ? <><b>{l?.nome ?? "Lead"}</b> escreveu</> : <><b>{m.autor === "agente" ? "Agente SDR" : (m.por ?? "Equipe")}</b> respondeu <b>{l?.nome ?? "lead"}</b></>, lead: l?.id }; }),
  ].sort((a, b) => b.em.localeCompare(a.em)).slice(0, 14);

  return (
    <div className="salavivo">
      <div className="vivo-top">
        <div className="hd"><h1>Comercial ao vivo</h1><span className="mono">{emDemo ? "demonstração · " : ""}os agentes trabalham, você acompanha · se quiser, se mete</span></div>
        <span className="sp" />
        <span className="nums"><span className="me"><b>{atend}</b> com a equipe</span><span><b>{iaHoje}</b> movidos pela IA hoje</span><span><b>{d.leads.filter(l => l.status !== "perdido" && l.status !== "fechado").length}</b> no funil</span></span>
        <span className="live"><span className="pulse" /><span className="lt">ao vivo</span></span>
      </div>
      <div className="vivo-board" aria-label="Pipeline ao vivo">
        {VISIVEIS.map(e => {
          const ls = d.leads.filter(l => l.status === e.id).sort((a, b) => (ultMov.get(b.id)?.at ?? b.created_at).localeCompare(ultMov.get(a.id)?.at ?? a.created_at));
          return (
            <section key={e.id} className={`vcol ${e.fase}`} aria-label={`${e.nome}: ${ls.length}`}>
              <div className="col-h"><span className="dot" style={{ ["--c" as string]: e.fase === "closer" ? "#C8A96E" : e.fase === "fim" ? "#7FA894" : e.fase === "pausa" ? "#6B7470" : "#7FC8B0" }} />{e.nome}<span className="num">{ls.length}</span></div>
              <div className="cards">
                {ls.slice(0, LIM_COL).map(l => {
                  const m = ultMov.get(l.id), q = m ? quemMoveu(m.por) : null, dg = digitando.has(l.id);
                  const ms = msgsDe(l), ult = ms[ms.length - 1], esperando = l.agente_pausado && ult?.autor === "lead";
                  return (
                    <button key={l.id} className={`card lc ${aberto?.id === l.id ? "sel" : ""} ${l.agente_pausado ? "voce" : ""} ${recente(l.id) ? "chegou" : ""}`}
                      style={{ viewTransitionName: `lead-${l.id.replace(/[^a-zA-Z0-9_-]/g, "")}` }} onClick={() => setSel(l.id)}>
                      <span className="tl">{l.nome}</span>
                      <span className="ft">
                        {dg ? <span className="pill trab">digitando…</span>
                          : esperando ? <span className="pill voce">esperando resposta</span>
                          : l.agente_pausado ? <span className="pill voce">{l.atendente ?? "equipe"}</span>
                          : q ? <span className={`pill ${q.ia ? "trab" : "sem"}`}>{q.ia ? "IA" : q.nome} · {quando(m!.at)}</span>
                          : <span className="t3">{quando(l.created_at)}</span>}
                        <span className="sp" />{ms.length > 0 && <span className="mono t3">{ms.length}</span>}
                      </span>
                    </button>);
                })}
                {ls.length > LIM_COL && <span className="mono t3" style={{ fontSize: 11, padding: "2px 4px" }}>+{ls.length - LIM_COL} mais antigos</span>}
                {!ls.length && <span className="vazio" style={{ padding: 10 }}>vazio</span>}
              </div>
            </section>);
        })}
      </div>
      <aside className="vivo-conv glass" aria-label="Conversa">
        {aberto ? <Conversa key={aberto.id} lead={aberto} msgs={msgsDe(aberto)} digitando={digitando.has(aberto.id)} seguindo={!sel} eu={eu}
          onSeguir={() => setSel(null)} onFixar={() => setSel(aberto.id)} onMudou={ler} />
          : <div className="vazio">Nenhuma conversa aberta. Toque num card.</div>}
      </aside>
      <div className="vivo-feed" aria-label="O que acabou de acontecer">
        <span className="mono t3" style={{ fontSize: 11, whiteSpace: "nowrap" }}>agora</span>
        {feed.map(f => <button key={f.k} className={`vf ${f.ia ? "ia" : ""}`} onClick={() => f.lead && setSel(f.lead)}><Act tipo={f.ia ? "terminou" : "esperando_ok"} />{f.txt}<span className="mono t3">{quando(f.em)}</span></button>)}
      </div>
    </div>
  );
}

export function Conversa({ lead, msgs, digitando, seguindo, eu, onSeguir, onFixar, onMudou, modo = "vivo" }: {
  lead: LeadV; msgs: Msg[]; digitando: boolean; seguindo: boolean; eu: string; onSeguir: () => void; onFixar: () => void; onMudou: () => void; modo?: "vivo" | "caixa";
}) {
  const [txt, setTxt] = useState(""), [para, setPara] = useState(""), [extra, setExtra] = useState(""), [msg, setMsg] = useState(""), [ocupado, setOcupado] = useState(false), [moverAberto, setMoverAberto] = useState(false);
  const fim = useRef<HTMLDivElement>(null);
  useEffect(() => { fim.current?.scrollIntoView({ block: "end", behavior: RM ? "auto" : "smooth" }); }, [msgs.length, digitando]);
  const pede = para === "perdido" ? "Motivo da perda" : para === "volta_depois" ? "Retomar em (AAAA-MM-DD)" : para === "call" ? "Quando é a call" : "";
  async function agir(f: () => Promise<void> | void, ok: string) {
    setOcupado(true); setMsg("");
    try { await f(); setMsg(ok); onFixar(); onMudou(); } catch (e) { setMsg("Não deu: " + String((e as Error).message || e)); } finally { setOcupado(false); }
  }
  const demo = emDemo ? salaDemo() : null;
  const assumir = () => agir(() => demo ? demo.assumir(lead.id, eu) : assumirLead(lead.id, eu), "Você assumiu. A IA parou de responder este lead.");
  const devolver = () => agir(() => demo ? demo.devolver(lead.id) : devolverLead(lead.id), "Devolvido. A IA volta a cuidar deste lead.");
  // mandar mensagem a qualquer hora: se a IA estava cuidando, ela para neste lead antes (para não responderem os dois)
  const enviar = () => {
    const t = txt.trim(); if (!t || !lead.tel) return;
    const assumia = !lead.agente_pausado;
    agir(async () => {
      if (assumia) { if (demo) demo.assumir(lead.id, eu); else await assumirLead(lead.id, eu); }
      if (demo) demo.falar(lead.id, "humano", t, eu); else await responder(lead.tel!, t);
      setTxt("");
    }, assumia ? "Enviado. A IA parou de responder este lead; devolva quando quiser." : "Enviado pelo WhatsApp.");
  };
  const mover = () => {
    if (!para || (pede && !extra.trim())) return;
    const ex = para === "perdido" ? { motivo_perda: extra } : para === "volta_depois" ? { reabordar_em: extra } : para === "call" ? { data_call: extra } : {};
    agir(() => demo ? demo.mover(lead.id, para, eu) : moverLead(lead.id, para, ex), `Movido para ${NOME_ETAPA[para]}.`).then(() => { setPara(""); setExtra(""); setMoverAberto(false); });
  };
  let diaAnt = "";
  return (
    <>
      <div className="dh conv-h">
        <span className={`av ${lead.agente_pausado ? "h" : "ia"}`} aria-hidden="true">{lead.nome.slice(0, 2).toUpperCase()}</span>
        <span className="tt"><small>{NOME_ETAPA[lead.status] ?? lead.status} · {telCurto(lead.tel)}</small><b>{lead.nome}</b></span>
        {modo === "vivo" && (seguindo ? <button className="bt" onClick={onFixar} title="Parar de pular para a conversa mais recente">Fixar</button> : <button className="bt" onClick={onSeguir}>Seguir a operação</button>)}
      </div>
      <div className="quem">
        {lead.agente_pausado
          ? <><span className="pill voce">com {lead.atendente ?? "a equipe"}</span><span className="t3">a IA não responde</span><span className="sp" /><button className="bt" onClick={devolver} disabled={ocupado}>Devolver para a IA</button></>
          : <><span className="pill trab">Agente SDR cuidando</span>{digitando && <span className="t3">digitando…</span>}<span className="sp" /><button className="bt" onClick={assumir} disabled={ocupado}><Ic n="pediu" />Assumir</button></>}
      </div>
      <div className="msgs" aria-live="polite">
        {msgs.length ? msgs.map(m => {
          const dia = m.em ? new Date(m.em).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : "";
          const sep = dia && dia !== diaAnt ? (diaAnt = dia) : null;
          return (<div key={m.id} style={{ display: "contents" }}>
            {sep && <div className="dia-sep"><span>{sep}</span></div>}
            <div className={`bal ${m.autor}`}><span>{m.texto}</span><small>{m.autor === "lead" ? lead.nome.split(" ")[0] : m.autor === "agente" ? "Agente SDR" : (m.por ?? "equipe")}{m.em ? " · " + new Date(m.em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : ""}</small></div>
          </div>);
        }) : <p className="t3" style={{ fontSize: 12 }}>Sem conversa registrada com este lead.</p>}
        {digitando && <div className="bal agente digit"><span><i /><i /><i /></span><small>Agente SDR digitando</small></div>}
        <div ref={fim} />
      </div>
      <div className="acoes-v">
        <div className="composer">
          <textarea rows={1} value={txt} onFocus={onFixar} onChange={e => setTxt(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviar(); } }}
            placeholder={lead.tel ? "Escrever para o lead… (Enter envia)" : "Lead sem telefone"} aria-label="Mensagem para o lead" disabled={ocupado || !lead.tel} />
          <button className="bt br" onClick={enviar} disabled={ocupado || !txt.trim()}>Enviar</button>
        </div>
        {!lead.agente_pausado && txt.trim() && <p className="t3" style={{ margin: 0, fontSize: 11 }}>Ao enviar, o Agente SDR para de responder este lead. Você devolve quando quiser.</p>}
        <div className="linha-acoes">
          <span className="t3" style={{ fontSize: 12 }}>Etapa: <b style={{ fontWeight: 500, color: "var(--tx)" }}>{NOME_ETAPA[lead.status] ?? lead.status}</b></span>
          <span className="sp" />
          <button className="bt" onClick={() => setMoverAberto(!moverAberto)} aria-expanded={moverAberto}>Mover card</button>
        </div>
        {moverAberto && <div className="resp">
          <select value={para} onChange={e => { setPara(e.target.value); setExtra(""); }} aria-label="Mover para a etapa" disabled={ocupado}>
            <option value="">Para qual etapa…</option>{ETAPAS.filter(e => e.id !== lead.status && e.id !== "fechado").map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
          </select>
          {pede && <input value={extra} onChange={e => setExtra(e.target.value)} placeholder={pede} aria-label={pede} />}
          <button className="bt" onClick={mover} disabled={ocupado || !para || (!!pede && !extra.trim())}>Mover</button>
        </div>}
        {msg && <p className="t3" role="status" style={{ margin: 0, fontSize: 12 }}>{msg}</p>}
      </div>
    </>
  );
}
