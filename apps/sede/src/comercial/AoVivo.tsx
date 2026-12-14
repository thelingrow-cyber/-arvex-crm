import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { emDemo } from "../dados/fonte";
import { Act, Ic, quando } from "../casca/ui";
import { acoes } from "./acoes";
import { ETAPAS, NOME_ETAPA, quemMoveu, telCurto, type DadosComercial, type LeadV, type Mov, type Msg } from "./dados";
import { chaveTel, iaPediu, nomeAtendente, resolvida, telInteiro } from "./regras";
import { Midia, type Zap } from "./WhatsApp";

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
export interface ComercialCtx { d: DadosComercial; digitando: Set<string>; ler: () => void; sel: string | null; setSel: (id: string | null) => void; eu: string;
  diretor: boolean; zap: Zap;
  /** muda de etapa (pergunta o que a etapa exige) ou só de lugar na coluna */
  mover: (l: LeadV, para: string, posicao?: number) => void;
  /** abre o formulário: null = lead novo */
  editar: (l: LeadV | null) => void;
  avisar: (msg: string) => void;
  /** texto já escrito na conversa de um lead (a pessoa confere e envia) */
  rascunho: { id: string; texto: string } | null; rascunhar: (leadId: string, texto: string) => void;
  /** a IA está mesmo cuidando deste lead? (agente ligado e conversa não assumida) */
  comIa: (l: LeadV) => boolean }

export default function AoVivo({ c }: { c: ComercialCtx }) {
  const { d, digitando, sel, setSel, comIa } = c;

  const ultMov = useMemo(() => { const m = new Map<string, Mov>(); d.movs.forEach(x => { const a = m.get(x.lead_id); if (!a || x.at > a.at) m.set(x.lead_id, x); }); return m; }, [d]);
  const msgsDe = useCallback((l: LeadV | undefined) => (l ? (d.porTel.get(chaveTel(l.tel)) ?? []) : []), [d]);
  const porChave = useMemo(() => new Map([...d.leads].sort((a, b) => a.created_at.localeCompare(b.created_at)).map(l => [chaveTel(l.tel), l] as const)), [d]);
  // seguindo: abre a conversa que mexeu por último (mensagem nova ou agente digitando)
  const seguido = useMemo(() => {
    const dg = d.leads.find(l => digitando.has(l.id));
    if (dg) return dg;
    const ult = d.msgs[d.msgs.length - 1];
    return ult ? porChave.get(chaveTel(ult.tel)) : undefined;
  }, [d, digitando]);
  const [segId, setSegId] = useState<string | undefined>(undefined);
  const trocouEm = useRef(0);
  useEffect(() => {
    if (sel || !seguido || seguido.id === segId) return;
    const atual = d.leads.find(l => l.id === segId);
    const ultAtual = atual ? msgsDe(atual).slice(-1)[0] : undefined;
    const quieta = !atual || !digitando.has(atual.id) && (!ultAtual?.em || Date.now() - Date.parse(ultAtual.em) > 12_000);
    if (quieta || Date.now() - trocouEm.current > 30_000) { setSegId(seguido.id); trocouEm.current = Date.now(); }
  }, [seguido, segId, sel, d, digitando, msgsDe]);
  const aberto = sel ? d.leads.find(l => l.id === sel) : d.leads.find(l => l.id === segId) ?? seguido;
  const recente = (lid: string) => { const m = ultMov.get(lid); return !!m && Date.now() - Date.parse(m.at) < 90_000; };

  const noFunil = d.leads.filter(l => !["perdido", "fechado"].includes(l.status)), atend = noFunil.filter(l => !comIa(l)).length;
  const iaHoje = d.movs.filter(m => quemMoveu(m.por).ia && Date.now() - Date.parse(m.at) < 86_400_000).length;
  const noQuadro = new Set(d.leads.map(l => l.id));   // card arquivado não volta pela lateral
  const feed = [
    ...d.movs.filter(m => noQuadro.has(m.lead_id)).slice(0, 12).map(m => { const l = d.leads.find(x => x.id === m.lead_id); const q = quemMoveu(m.por); return { k: "h" + m.id, em: m.at, ia: q.ia, txt: <><b>{q.nome}</b> moveu <b>{l?.nome ?? "lead"}</b> para {NOME_ETAPA[m.para] ?? m.para}</>, lead: m.lead_id }; }),
    ...d.msgs.slice(-12).filter(m => m.em).map(m => { const l = porChave.get(chaveTel(m.tel)); return { k: "m" + m.id, em: m.em!, ia: m.autor === "agente", txt: m.autor === "lead" ? <><b>{l?.nome ?? "Lead"}</b> escreveu</> : <><b>{m.autor === "agente" ? "Agente SDR" : (m.por ?? "Equipe")}</b> respondeu <b>{l?.nome ?? "lead"}</b></>, lead: l?.id }; }),
  ].sort((a, b) => b.em.localeCompare(a.em)).slice(0, 14);

  return (
    <div className="salavivo">
      <div className="vivo-top">
        <div className="hd"><h1>Comercial ao vivo</h1><span className="mono">{emDemo ? "demonstração · " : ""}{d.ia.teste ? "a IA está em teste: responde só aos números liberados" : d.ia.ligada ? "os agentes trabalham, você acompanha · se quiser, se mete" : "o Agente SDR está desligado: a equipe atende"}</span></div>
        <span className="sp" />
        <span className="nums"><span className="me"><b>{atend}</b> com a equipe</span><span><b>{iaHoje}</b> movidos pela IA hoje</span><span><b>{noFunil.length}</b> no funil</span></span>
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
                  const ms = msgsDe(l), ult = ms[ms.length - 1], ia = comIa(l), pediu = !ia && iaPediu(l, ult?.autor), esperando = !ia && (ult?.autor === "lead" || pediu);
                  return (
                    <button key={l.id} className={`card lc ${aberto?.id === l.id ? "sel" : ""} ${esperando ? "voce" : ""} ${recente(l.id) ? "chegou" : ""}`}
                      style={{ viewTransitionName: `lead-${l.id.replace(/[^a-zA-Z0-9_-]/g, "")}` }} onClick={() => setSel(l.id)}>
                      <span className="tl">{l.nome}</span>
                      <span className="ft">
                        {dg ? <span className="pill trab">digitando…</span>
                          : esperando ? <span className="pill voce">{pediu ? "precisa de você" : "esperando resposta"}</span>
                          : l.atendente && !ia ? <span className="pill voce">{nomeAtendente(l.atendente)}</span>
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
        {aberto ? <Conversa key={aberto.id} c={c} lead={aberto} msgs={msgsDe(aberto)} seguindo={!sel} />
          : <div className="vazio">Nenhuma conversa aberta. Toque num card.</div>}
      </aside>
      <div className="vivo-feed" aria-label="O que acabou de acontecer">
        <span className="mono t3" style={{ fontSize: 11, whiteSpace: "nowrap" }}>agora</span>
        {feed.map(f => <button key={f.k} className={`vf ${f.ia ? "ia" : ""}`} onClick={() => f.lead && setSel(f.lead)}><Act tipo={f.ia ? "terminou" : "esperando_ok"} />{f.txt}<span className="mono t3">{quando(f.em)}</span></button>)}
      </div>
    </div>
  );
}

const LIM_MSG = 120;
export function Conversa({ c, lead, msgs, seguindo, modo = "vivo", onVoltar }: { c: ComercialCtx; lead: LeadV; msgs: Msg[]; seguindo: boolean; modo?: "vivo" | "caixa"; onVoltar?: () => void }) {
  const { eu, d } = c;
  const [txt, setTxt] = useState(() => (c.rascunho?.id === lead.id ? c.rascunho.texto : "")), [msg, setMsg] = useState(""), [ocupado, setOcupado] = useState(false), [tudo, setTudo] = useState(false);
  const caixa = useRef<HTMLDivElement>(null), campo = useRef<HTMLTextAreaElement>(null), noFim = useRef(true);
  const digitando = c.digitando.has(lead.id), ia = c.comIa(lead), pediu = !ia && iaPediu(lead, msgs[msgs.length - 1]?.autor);
  const podeDevolver = d.ia.ligada && !lead.semLead && (!d.ia.teste || d.ia.chavesTeste.has(chaveTel(lead.tel)));   // em teste, fora da lista o botão não faria nada
  // só acompanha o fim se a pessoa já estava no fim: quem subiu para ler não é puxado de volta a cada mensagem
  useEffect(() => { const x = caixa.current; if (x && noFim.current) x.scrollTop = x.scrollHeight; }, [msgs.length, digitando]);
  // a resposta vai para o número da conversa (é o que o WhatsApp reconhece); sem conversa, o do cadastro
  const tel = msgs[msgs.length - 1]?.tel ?? lead.tel, foi = resolvida(d.estados.get(chaveTel(tel)), msgs);
  const parado = c.zap.c?.conectado === false;
  const fixar = () => c.setSel(lead.id);
  async function agir(f: () => Promise<unknown>, ok: string) {
    setOcupado(true); setMsg("");
    try { await f(); setMsg(ok); fixar(); c.ler(); return true; } catch (e) { setMsg("Não deu: " + String((e as Error).message || e)); return false; } finally { setOcupado(false); }
  }
  // sem lead, a primeira ação cria um com este telefone (como no CRM)
  const comLead = (f: (id: string) => Promise<unknown>) => async () => f(await acoes.garantirLead(lead));
  const assumir = () => agir(comLead(id => acoes.assumirLead(id, eu)), "Você assumiu. A IA parou de responder este lead.");
  const devolver = () => agir(() => acoes.devolverLead(lead.id), "Devolvido. A IA responde a próxima mensagem deste lead.");
  const passar = (quem: string) => agir(comLead(id => acoes.assumirLead(id, quem)), `Conversa passada para ${quem}.`);
  const resolver = () => agir(() => acoes.resolver(tel!, foi ? null : eu), foi ? "Conversa reaberta." : "Resolvida. Volta sozinha se o lead escrever.");
  // mandar mensagem a qualquer hora: se a IA estava cuidando, ela para neste lead antes (para não responderem os dois)
  const enviar = async () => {
    const t = txt.trim(); if (!t || !tel || ocupado || parado) return;
    noFim.current = true;
    const foiOk = await agir(async () => { if (ia) await comLead(id => acoes.assumirLead(id, eu))(); await acoes.responder(tel, t); },
      ia ? "Enviado. A IA parou de responder este lead; devolva quando quiser." : "Enviado pelo WhatsApp.");
    if (foiOk) { setTxt(""); if (c.rascunho) c.rascunhar(lead.id, ""); } campo.current?.focus();
  };
  const vis = tudo ? msgs : msgs.slice(-LIM_MSG), comMidia = vis.filter(m => m.midia && m.waId).slice(-6);
  const anonimo = (m: Msg) => lead.semLead && m.autor === "lead";
  const dia = (m?: Msg) => m?.em ? new Date(m.em).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : "";
  return (
    <>
      <div className="dh conv-h">
        {onVoltar && <button className="ib volta" aria-label="Voltar para a lista" onClick={onVoltar}>←</button>}
        <span className={`av ${ia ? "ia" : "h"}`} aria-hidden="true">{lead.semLead ? "?" : lead.nome.slice(0, 2).toUpperCase()}</span>
        <span className="tt"><small>{lead.semLead ? "sem cadastro" : NOME_ETAPA[lead.status] ?? lead.status} · {modo === "caixa" ? telInteiro(tel) : telCurto(tel)}</small><b>{lead.nome}</b></span>
        {modo === "vivo" ? (seguindo ? <button className="bt" onClick={fixar} title="Parar de pular para a conversa mais recente">Fixar</button> : <button className="bt" onClick={() => c.setSel(null)}>Seguir a operação</button>)
          : msgs.length > 0 && <button className="bt" onClick={resolver} disabled={ocupado}>{foi ? "Reabrir" : "Resolver"}</button>}
      </div>
      <div className="quem">
        {ia ? <><span className="pill trab">Agente SDR cuidando</span>{digitando && <span className="t3">digitando…</span>}<span className="sp" /><button className="bt" onClick={assumir} disabled={ocupado}><Ic n="pediu" />Assumir</button></>
          : <><span className="pill voce">{pediu ? "a IA pediu ajuda" : <>com {nomeAtendente(lead.atendente) ?? lead.resp ?? "a equipe"}</>}</span>{d.ia.ligada && <span className="t3">a IA não responde</span>}<span className="sp" />
            {modo === "caixa" && <select className="busca-mod mv" value="" aria-label="Passar a conversa para" disabled={ocupado} onChange={e => { if (e.target.value) passar(e.target.value); }}><option value="">Passar para…</option>{d.equipe.filter(x => x !== lead.atendente).map(x => <option key={x}>{x}</option>)}</select>}
            {podeDevolver && <button className="bt" onClick={devolver} disabled={ocupado} title="A IA passa a responder este lead a partir da próxima mensagem dele">{lead.agente_pausado ? "Devolver para a IA" : "Passar para a IA"}</button>}</>}
      </div>
      <div className="msgs" aria-live="polite" ref={caixa} onScroll={e => { const x = e.currentTarget; noFim.current = x.scrollHeight - x.scrollTop - x.clientHeight < 80; }}>
        {vis.length < msgs.length && <button className="bt mais" onClick={() => { noFim.current = false; setTudo(true); }}>Mostrar as {msgs.length - vis.length} anteriores</button>}
        {msgs.length ? vis.map((m, i) => {
          const sep = dia(m) && dia(m) !== dia(vis[i - 1]) ? dia(m) : null;
          const quem = anonimo(m) ? "" : m.autor === "lead" ? lead.nome.split(" ")[0] : m.autor === "agente" ? "Agente SDR" : !m.por || m.por === "Equipe (WhatsApp)" ? "pelo celular" : quemMoveu(m.por).nome;
          const hora = m.em ? new Date(m.em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";
          return (<div key={m.id} style={{ display: "contents" }}>
            {sep && <div className="dia-sep"><span>{sep}</span></div>}
            <div className={`bal ${m.autor}`}>{m.midia && m.waId ? <Midia m={m} jaAbre={comMidia.includes(m)} /> : <span>{m.texto}</span>}<small>{[quem, hora].filter(Boolean).join(" · ")}</small></div>
          </div>);
        }) : <p className="t3" style={{ fontSize: 12 }}>Sem conversa registrada com este número.</p>}
        {digitando && <div className="bal agente digit"><span><i /><i /><i /></span><small>Agente SDR digitando</small></div>}
      </div>
      <div className="acoes-v">
        <div className="composer">
          <textarea ref={campo} rows={1} value={txt} onFocus={modo === "vivo" ? fixar : undefined} onChange={e => setTxt(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); enviar(); } }}
            placeholder={parado ? "Conecte o WhatsApp para responder" : tel ? "Escrever para o lead… (Enter envia)" : "Lead sem telefone"} aria-label="Mensagem para o lead" readOnly={ocupado} disabled={!tel || parado} />
          <button className="bt br" onClick={enviar} disabled={ocupado || parado || !txt.trim()}>{ocupado ? "…" : "Enviar"}</button>
        </div>
        {ia && txt.trim() && <p className="t3" style={{ margin: 0, fontSize: 11 }}>Ao enviar, o Agente SDR para de responder este lead. Você devolve quando quiser.</p>}
        {!lead.semLead && <div className="linha-acoes"><span className="sp" />
          <select className="busca-mod mv" value="" aria-label="Mover para a etapa" onChange={e => { if (e.target.value) { fixar(); c.mover(lead, e.target.value); } }}><option value="">{NOME_ETAPA[lead.status] ?? lead.status} · mudar para…</option>{ETAPAS.filter(e => e.id !== lead.status).map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}</select>
        </div>}
        {msg && <p className="t3" role="status" style={{ margin: 0, fontSize: 12 }}>{msg}</p>}
      </div>
    </>
  );
}
