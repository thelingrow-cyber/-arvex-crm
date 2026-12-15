import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Conta } from "../dados/tipos";
import { emDemo, meuNome } from "../dados/fonte";
import { quando } from "../casca/ui";
import { acoes } from "./acoes";
import AoVivo, { comTransicao, type ComercialCtx } from "./AoVivo";
import Calls from "./Calls";
import Conversas from "./Conversas";
import { assinarComercial, ETAPAS, lerComercial, NOME_ETAPA, quemMoveu, telCurto, type DadosComercial, type LeadV, type VendaAchada } from "./dados";
import { FormLead, MudarEtapa } from "./Dialogos";
import { Ficha } from "./Ficha";
import Pipeline from "./Pipeline";
import { chaveTel, nomeAtendente, pergunta, relatorio } from "./regras";
import { salaDemo } from "./simulacao";
import { useWhatsApp } from "./WhatsApp";

// A sala Comercial por dentro: o que era o CRM, organizado em abas sobre os MESMOS dados (uma leitura só, ao vivo).
// Ao vivo = acompanhar os agentes · Conversas = caixa do atendimento · Leads = a lista com a ficha · Relatório = os números.
export type AbaComercial = "ao-vivo" | "pipeline" | "conversas" | "calls" | "leads" | "relatorio";
export const ABAS_COMERCIAL: { id: AbaComercial; nome: string }[] = [
  { id: "ao-vivo", nome: "Ao vivo" }, { id: "pipeline", nome: "Pipeline" }, { id: "conversas", nome: "Conversas" }, { id: "calls", nome: "Calls" }, { id: "leads", nome: "Leads" }, { id: "relatorio", nome: "Relatório" },
];

function useComercial(conta: Conta) {
  const [d, setD] = useState<DadosComercial | null>(null);
  const [digitando, setDigitando] = useState<Set<string>>(new Set());
  const [erro, setErro] = useState("");
  // a animação (cards deslizando) só roda quando algum lead muda de etapa: durante ela o navegador ignora cliques,
  // então rodar a cada mensagem nova fazia clique "falhar" (bug de 08/12)
  const etapas = useRef("");
  const aplicar = useCallback((f: () => void, nd: DadosComercial) => {
    const sig = nd.leads.map(l => l.id + ":" + l.status).join("|");
    const moveu = !!etapas.current && sig !== etapas.current;
    etapas.current = sig;
    if (moveu) comTransicao(f); else f();
  }, []);
  const vez = useRef(0);   // duas leituras ao mesmo tempo: só a última pedida vale, senão um card volta para trás por um instante
  const ler = useCallback(async () => {
    if (emDemo) { const s = salaDemo(); const nd = s.dados(), dg = new Set(s.digitando); aplicar(() => { setD(nd); setDigitando(dg); }, nd); return; }
    const n = ++vez.current;
    try { const nd = await lerComercial(conta.slug); if (n !== vez.current) return; aplicar(() => setD(nd), nd); setErro(""); } catch (e) { if (n === vez.current) setErro(String((e as Error).message || e)); }
  }, [conta.slug, aplicar]);
  useEffect(() => {
    setD(null); ler();
    if (emDemo) return salaDemo().ouvir(ler);
    const parar = assinarComercial(ler);
    const id = setInterval(() => { if (document.visibilityState === "visible") ler(); }, 30_000);
    return () => { parar(); clearInterval(id); };
  }, [ler]);
  return { d, digitando, erro, ler };
}

export default function SalaComercial({ conta, aba, diretor }: { conta: Conta; aba: AbaComercial; diretor: boolean }) {
  const { d, digitando, erro, ler } = useComercial(conta);
  const [sel, setSel] = useState<string | null>(null);
  const [eu, setEu] = useState("Você");
  const [mudar, setMudar] = useState<{ lead: LeadV; para: string; posicao?: number; forma?: VendaAchada["forma"] } | null>(null);
  const [form, setForm] = useState<{ lead: LeadV | null } | null>(null);
  const [aviso, setAviso] = useState("");
  const [rascunho, setRascunho] = useState<{ id: string; texto: string } | null>(null);   // mensagem sugerida pela call, já escrita na conversa
  // a conversa pode abrir já com o lead escolhido na ficha; as outras partes abrem limpas (no celular a ficha cobriria o quadro)
  useEffect(() => { if (aba !== "conversas") setSel(null); }, [aba]);
  useEffect(() => { meuNome().then(n => n && setEu(n)).catch(() => {}); }, []);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(""), 6000); return () => clearTimeout(t); }, [aviso]);
  const zap = useWhatsApp(conta.slug === "cindy", ler);   // o número do atendimento é o da Cindy
  if (erro && !d) return <div className="page"><p className="aviso">Não carregou a sala Comercial: {erro}</p></div>;
  if (!d) return <div className="page"><p className="t3">Abrindo a sala…</p></div>;
  if (!d.leads.length && !d.arquivados.length && conta.slug !== "cindy") return <div className="page"><div className="empty-p">Nenhum lead desta empresa no banco ainda.<br />Quando os leads chegarem, eles aparecem aqui andando pelas etapas.</div></div>;

  async function mover(lead: LeadV, para: string, posicao?: number) {
    if (lead.status !== para && pergunta(para)) { setMudar({ lead, para, posicao }); return; }
    try {
      if (lead.status === para) { if (posicao !== undefined) await acoes.reordenar(lead.id, posicao); }
      else { await acoes.moverLead(lead.id, para, posicao !== undefined ? { posicao } : {}); setAviso(`${lead.nome} foi para ${NOME_ETAPA[para]}.`); }
    } catch (e) { setAviso("Não moveu: " + (e as Error).message); }
    ler();
  }
  const c: ComercialCtx = { d, digitando, ler, sel, setSel, eu, diretor, zap, mover, editar: lead => setForm({ lead }), avisar: setAviso, rascunho, rascunhar: (id, texto) => { setRascunho(texto ? { id, texto } : null); setSel(id); }, comIa: l => !l.agente_pausado && d.ia.chaves.has(chaveTel(l.tel)) };
  return (
    <>
      {aba !== "calls" && d.vendas.length > 0 && <VendasAchadas c={c} registrar={(lead, v) => setMudar({ lead: { ...lead, ticket: v.valor ?? lead.ticket }, para: "fechado", forma: v.forma })} />}
      {aba === "conversas" ? <Conversas c={c} /> : aba === "calls" ? <Calls c={c} conta={conta.slug} /> : aba === "pipeline" ? <Pipeline c={c} /> : aba === "leads" ? <Leads c={c} /> : aba === "relatorio" ? <Relatorio c={c} diretor={diretor} /> : <AoVivo c={c} />}
      {mudar && <MudarEtapa {...mudar} onFechar={() => setMudar(null)} onFeito={m => { setMudar(null); setAviso(m); ler(); }} />}
      {form && <FormLead lead={form.lead} equipe={d.equipe} eu={eu} diretor={diretor} onFechar={() => setForm(null)} onFeito={(m, id) => { setForm(null); setAviso(m); if (id) setSel(id); ler(); }} />}
      <div className={`toast-s ${aviso || erro ? "on" : ""}`} role="status">{aviso || (erro ? `Sem atualizar agora: ${erro}` : "")}</div>
    </>
  );
}

/* ============ VENDA ACHADA: a IA leu a conversa e acha que a pessoa pagou; a equipe confere ============ */
function VendasAchadas({ c, registrar }: { c: ComercialCtx; registrar: (l: LeadV, v: VendaAchada) => void }) {
  const todos = [...c.d.leads, ...c.d.arquivados];
  const recusar = async (v: VendaAchada) => { try { await acoes.recusarVenda(v.id); c.avisar(`${v.nome}: marcado como não sendo venda.`); } catch (e) { c.avisar("Não salvou: " + (e as Error).message); } c.ler(); };
  return <>{c.d.vendas.map(v => { const l = todos.find(x => x.id === v.lead_id); if (!l) return null; const valor = v.valor ? `R$ ${v.valor.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}` : null;
    return <div key={v.id} className="achado" role="region" aria-label={`Venda achada: ${v.nome}`}>
      <span><b>A IA acha que {v.nome} pagou</b>{[valor, v.forma === "cartao" ? "cartão" : v.forma].filter(Boolean).length ? ` · ${[valor, v.forma === "cartao" ? "cartão" : v.forma].filter(Boolean).join(" · ")}` : ""}</span>
      <span className="prova">{v.prova}</span>
      <button className="bt br" onClick={() => registrar(l, v)}>Registrar a venda</button><button className="bt" onClick={() => recusar(v)}>Não foi venda</button>
    </div>; })}</>;
}

/* ============ LEADS: a lista com a ficha ============ */
function Leads({ c }: { c: ComercialCtx }) {
  const [et, setEt] = useState(""), [arq, setArq] = useState(false);
  const base = arq ? c.d.arquivados : c.d.leads;
  const [q, setQ] = useState("");
  const [lim, setLim] = useState(80);
  const ult = useMemo(() => { const m = new Map<string, { at: string; por: string | null }>(); c.d.movs.forEach(x => { const a = m.get(x.lead_id); if (!a || x.at > a.at) m.set(x.lead_id, x); }); return m; }, [c.d.movs]);
  const t = q.trim().toLowerCase(), qd = t.replace(/\D/g, "");
  const lista = base.filter(l => (!et || l.status === et) && (!t || l.nome.toLowerCase().includes(t) || (qd.length >= 4 && chaveTel(l.tel).includes(qd))));
  const aberto = c.sel ? [...c.d.leads, ...c.d.arquivados].find(l => l.id === c.sel) : undefined;
  return (
    <div className={`salamod ${aberto ? "" : "sem-painel"}`}>
      <div className="mod-lista">
        <div className="hd" style={{ marginBottom: 10 }}><h1>{arq ? "Leads arquivados" : "Leads"}</h1><span className="mono">{lista.length} de {base.length}</span><span style={{ flex: 1 }} /><button className="bt br" onClick={() => c.editar(null)}>Novo lead</button></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <input className="busca-mod" placeholder="Buscar nome ou telefone…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar lead" />
          <select className="busca-mod" style={{ maxWidth: 200 }} value={et} onChange={e => setEt(e.target.value)} aria-label="Filtrar por etapa">
            <option value="">Todas as etapas</option>{ETAPAS.map(e => <option key={e.id} value={e.id}>{e.nome} ({base.filter(l => l.status === e.id).length})</option>)}
          </select>
          {(arq || c.d.arquivados.length > 0) && <button className="chipb" aria-pressed={arq} onClick={() => { setArq(!arq); setEt(""); setLim(80); c.setSel(null); }}>Arquivados <span className="mono">{c.d.arquivados.length}</span></button>}
        </div>
        {!lista.length && <div className="vazio">{t || et ? "Nada encontrado." : arq ? "Nenhum lead arquivado." : "Nenhum lead no quadro. Os novos aparecem aqui."}</div>}
        <table className="tbl" hidden={!lista.length}><thead><tr><th>Lead</th><th>Etapa</th><th>Quem cuida</th><th>Última mudança</th><th>Chegou</th></tr></thead><tbody>
          {lista.slice(0, lim).map(l => { const u = ult.get(l.id), qm = u ? quemMoveu(u.por) : null; return (
            <tr key={l.id} className="lkr" tabIndex={0} onClick={() => c.setSel(l.id)} onKeyDown={e => { if (e.key === "Enter") c.setSel(l.id); }} style={aberto?.id === l.id ? { background: "rgba(255,255,255,.04)" } : undefined}>
              <td><b style={{ fontWeight: 500 }}>{l.nome}</b><br /><span className="mono t3" style={{ fontSize: 11 }}>{telCurto(l.tel)}{l.origem ? " · " + l.origem : ""}</span></td>
              <td><span className={`pill ${l.status === "fechado" ? "trab" : l.status === "perdido" ? "erro" : "sem"}`}>{NOME_ETAPA[l.status] ?? l.status}</span></td>
              <td>{c.comIa(l) ? <span className="t2">Agente SDR</span> : <span className="pill voce">{nomeAtendente(l.atendente) ?? l.resp ?? "equipe"}</span>}</td>
              <td>{qm ? <span className="t2" style={{ fontSize: 12 }}>{qm.nome} · {quando(u!.at)}</span> : <span className="t3">—</span>}</td>
              <td className="mono t3" style={{ fontSize: 12 }}>{quando(l.created_at)}</td>
            </tr>); })}
        </tbody></table>
        {lista.length > lim && <button className="bt" style={{ marginTop: 10 }} onClick={() => setLim(lim + 200)}>Mostrar mais ({lista.length - lim})</button>}
      </div>
      {aberto && <aside className="glass mod-painel" style={{ padding: 16, overflowY: "auto" }} aria-label="Ficha do lead"><Ficha key={aberto.id} c={c} l={aberto} /></aside>}
    </div>
  );
}

/* ============ RELATÓRIO: os números (mesmas definições do CRM) + o trabalho da IA ============ */
const brl = (n: number) => "R$ " + Math.round(n).toLocaleString("pt-BR");
function Relatorio({ c, diretor }: { c: ComercialCtx; diretor: boolean }) {
  const [dias, setDias] = useState(7);
  const todos = useMemo(() => [...c.d.leads, ...c.d.arquivados].sort((a, b) => b.created_at.localeCompare(a.created_at)), [c.d]);   // arquivar limpa o quadro, não muda os números
  const r = useMemo(() => relatorio(todos, c.d.movs, dias), [todos, c.d, dias]);
  const maxDia = Math.max(1, ...r.porDia.map(x => x.n)), maxF = Math.max(1, r.funil[0].n);
  const recentes = todos.filter(l => dias === 0 || Date.parse(l.created_at) >= Date.now() - dias * 86_400_000).slice(0, 8);
  return (
    <div className="page" style={{ maxWidth: 1240 }}>
      <div className="hd"><h1>Relatório</h1><span className="mono">leads, calls e vendas da operação · as etapas contam mudanças no período</span><span style={{ flex: 1 }} />
        <span className="seg" role="group" aria-label="Período">{[[7, "7 dias"], [30, "30 dias"], [90, "90 dias"], [0, "Tudo"]].map(([v, l]) => <button key={v} aria-pressed={dias === v} onClick={() => setDias(v as number)}>{l}</button>)}</span></div>
      <section><div className="sec-h"><h2>Funil comercial</h2></div>
        <div className="kpis">
          {([["Leads captados", r.captados, "no período"], ["Contatos", r.contatos, "contatados no período"], ["Agendadas", r.agendadas, "calls marcadas"], ["Calls feitas", r.calls, "em negociação"], ["Fechamentos", r.fechados, diretor ? brl(r.valor) : "vendas fechadas"]] as const).map(([t, v, s]) => (
            <div key={t} className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>{t}</span><b>{v}</b><span className="mono t3" style={{ fontSize: 11 }}>{s}</span></div>))}
        </div></section>
      {diretor && <section><div className="sec-h"><h2>Financeiro</h2><span className="mono">só diretores</span></div>
        <div className="kpis k3">
          <div className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>Taxa de conversão</span><b>{r.conversao.toFixed(1).replace(".", ",")}%</b><span className="mono t3" style={{ fontSize: 11 }}>leads → fechados</span></div>
          <div className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>Ticket médio</span><b>{brl(r.ticket)}</b><span className="mono t3" style={{ fontSize: 11 }}>por venda</span></div>
          <div className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>Valor total</span><b>{brl(r.valor)}</b><span className="mono t3" style={{ fontSize: 11 }}>em fechamentos</span></div>
        </div></section>}
      <section><div className="sec-h"><h2>Trabalho da IA no funil</h2><span className="mono">mudanças de etapa no período</span></div>
        <div className="kpis k3">
          <div className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>Movidos pela IA</span><b style={{ color: "var(--live)" }}>{r.ia.movidos}</b><span className="mono t3" style={{ fontSize: 11 }}>Agente SDR + pipeline automática</span></div>
          <div className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>Movidos pela equipe</span><b>{r.ia.pessoas}</b><span className="mono t3" style={{ fontSize: 11 }}>na mão</span></div>
          <div className="tile kpi"><span className="t3" style={{ fontSize: 12 }}>A equipe desfez</span><b style={{ color: r.ia.desfeitos ? "var(--warn)" : undefined }}>{r.ia.desfeitos}</b><span className="mono t3" style={{ fontSize: 11 }}>{r.ia.movidos ? `${Math.round((r.ia.desfeitos / r.ia.movidos) * 100)}% do que a IA moveu, em até 24 h` : "nada para desfazer"}</span></div>
        </div></section>
      <div className="work" style={{ gridTemplateColumns: "minmax(0,1fr) 360px" }}>
        <section><div className="sec-h"><h2>Leads captados por dia</h2></div>
          <div className="tile barras" role="img" aria-label={`Leads por dia: ${r.porDia.map(x => `${x.dia} ${x.n}`).join(", ")}`}>
            {r.porDia.map(x => <div key={x.dia} className="barra" title={`${x.dia}: ${x.n}`}><i style={{ height: `${(x.n / maxDia) * 100}%` }} /><span>{r.porDia.length <= 10 || Number(x.dia.slice(0, 2)) % 5 === 0 ? x.dia : ""}</span></div>)}
          </div></section>
        <section><div className="sec-h"><h2>Funil</h2><span className="mono">posição atual dos captados</span></div>
          <div className="tile" style={{ gap: 8 }}>{r.funil.map(f => (
            <div key={f.nome} style={{ display: "grid", gridTemplateColumns: "92px minmax(0,1fr) 36px", gap: 8, alignItems: "center", fontSize: 12 }}>
              <span className="t2">{f.nome}</span><span className="meter"><i style={{ width: `${(f.n / maxF) * 100}%` }} /></span><span className="mono t3" style={{ textAlign: "right" }}>{f.n}</span></div>))}</div></section>
      </div>
      <section><div className="sec-h"><h2>Leads recentes</h2></div>
        <table className="tbl"><thead><tr><th>Nome</th><th>Origem</th><th>Etapa</th><th>Quem cuida</th><th>Chegou</th></tr></thead><tbody>
          {recentes.map(l => <tr key={l.id}><td>{l.nome}</td><td className="t2">{l.origem ?? "—"}</td><td><span className="pill sem">{NOME_ETAPA[l.status] ?? l.status}</span></td><td className="t2">{c.comIa(l) ? "Agente SDR" : l.atendente ?? l.resp ?? "equipe"}</td><td className="mono t3" style={{ fontSize: 12 }}>{new Date(l.created_at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td></tr>)}
          {!recentes.length && <tr><td colSpan={5} className="t3">Nenhum lead no período.</td></tr>}
        </tbody></table></section>
    </div>
  );
}
