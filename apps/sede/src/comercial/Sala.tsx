import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Conta } from "../dados/tipos";
import { emDemo, meuNome } from "../dados/fonte";
import { quando } from "../casca/ui";
import AoVivo, { comTransicao, Conversa, type ComercialCtx } from "./AoVivo";
import { assinarComercial, ETAPAS, lerComercial, mesmoTel, NOME_ETAPA, quemMoveu, telCurto, type DadosComercial, type LeadV } from "./dados";
import { grupoConversa, relatorio, type Grupo } from "./regras";
import { salaDemo } from "./simulacao";

// A sala Comercial por dentro: o que era o CRM, organizado em abas sobre os MESMOS dados (uma leitura só, ao vivo).
// Ao vivo = acompanhar os agentes · Conversas = caixa do atendimento · Leads = a lista com a ficha · Relatório = os números.
export type AbaComercial = "ao-vivo" | "conversas" | "leads" | "relatorio";
export const ABAS_COMERCIAL: { id: AbaComercial; nome: string }[] = [
  { id: "ao-vivo", nome: "Ao vivo" }, { id: "conversas", nome: "Conversas" }, { id: "leads", nome: "Leads" }, { id: "relatorio", nome: "Relatório" },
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
  const ler = useCallback(async () => {
    if (emDemo) { const s = salaDemo(); const nd = s.dados(), dg = new Set(s.digitando); aplicar(() => { setD(nd); setDigitando(dg); }, nd); return; }
    try { const nd = await lerComercial(conta.slug); aplicar(() => setD(nd), nd); setErro(""); } catch (e) { setErro(String((e as Error).message || e)); }
  }, [conta.slug, aplicar]);
  useEffect(() => {
    setD(null); ler();
    if (emDemo) return salaDemo().ouvir(ler);
    const parar = assinarComercial(ler);
    const id = setInterval(() => { if (document.visibilityState === "visible") ler(); }, 60_000);
    return () => { parar(); clearInterval(id); };
  }, [ler]);
  return { d, digitando, erro, ler };
}

export default function SalaComercial({ conta, aba, diretor }: { conta: Conta; aba: AbaComercial; diretor: boolean }) {
  const { d, digitando, erro, ler } = useComercial(conta);
  const [sel, setSel] = useState<string | null>(null);
  const [eu, setEu] = useState("Você");
  useEffect(() => { if (!emDemo) meuNome().then(n => n && setEu(n)).catch(() => {}); }, []);
  if (erro && !d) return <div className="page"><p className="aviso">Não carregou a sala Comercial: {erro}</p></div>;
  if (!d) return <div className="page"><p className="t3">Abrindo a sala…</p></div>;
  if (!d.leads.length) return <div className="page"><div className="empty-p">Nenhum lead desta empresa no banco ainda.<br />Quando os leads chegarem, eles aparecem aqui andando pelas etapas.</div></div>;
  const c: ComercialCtx = { d, digitando, ler, sel, setSel, eu };
  if (aba === "conversas") return <Conversas c={c} />;
  if (aba === "leads") return <Leads c={c} />;
  if (aba === "relatorio") return <Relatorio c={c} diretor={diretor} />;
  return <AoVivo c={c} />;
}

const msgsDoLead = (c: ComercialCtx, l: LeadV) => c.d.msgs.filter(m => mesmoTel(m.tel, l.tel));

/* ============ CONVERSAS: a caixa do atendimento ============ */
const GRUPOS: { id: Grupo | "todas"; nome: string; vazio: string }[] = [
  { id: "todas", nome: "Todas", vazio: "Nenhuma conversa." },
  { id: "esperando", nome: "Esperando resposta", vazio: "Ninguém esperando a equipe." },
  { id: "ia", nome: "Com o Agente SDR", vazio: "Nenhuma conversa com a IA agora." },
  { id: "aguardando", nome: "Aguardando o lead", vazio: "Nada aguardando o lead." },
];
function Conversas({ c }: { c: ComercialCtx }) {
  const [q, setQ] = useState("");
  const convs = useMemo(() => c.d.leads.map(l => { const ms = msgsDoLead(c, l); return { l, ms, ult: ms[ms.length - 1] }; })
    .filter(x => x.ms.length).map(x => ({ ...x, g: grupoConversa(x.l.agente_pausado, x.ult?.autor) }))
    .sort((a, b) => (b.ult?.em ?? "").localeCompare(a.ult?.em ?? "")), [c]);
  const n = (id: Grupo | "todas") => id === "todas" ? convs.length : convs.filter(x => x.g === id).length;
  // abre no primeiro grupo que tem conversa (esperando resposta vem primeiro: é o que precisa da equipe)
  const [g, setG] = useState<Grupo | "todas">(() => convs.some(y => y.g === "esperando") ? "esperando" : "todas");
  const lista = convs.filter(x => (g === "todas" || x.g === g) && (!q || x.l.nome.toLowerCase().includes(q.toLowerCase())));
  const aberto = c.sel ? c.d.leads.find(l => l.id === c.sel) : lista[0]?.l;
  return (
    <div className="salamod caixa">
      <div className="mod-lista">
        <div className="hd" style={{ marginBottom: 10 }}><h1>Conversas</h1><span className="mono">{convs.length} com mensagem</span></div>
        <span className="seg" role="group" aria-label="Grupo de conversas" style={{ marginBottom: 10 }}>{GRUPOS.map(x => <button key={x.id} aria-pressed={g === x.id} onClick={() => { setG(x.id); c.setSel(null); }}>{x.nome} <span className="mono">{n(x.id)}</span></button>)}</span>
        <input className="busca-mod" placeholder="Buscar pelo nome…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar conversa" />
        <div className="sess" style={{ marginTop: 10 }}>
          {lista.length ? lista.map(({ l, ult, g: gr }) => (
            <button key={l.id} className={`srow ${aberto?.id === l.id ? "sel-row" : ""}`} onClick={() => c.setSel(l.id)}>
              <span className={`av ${l.agente_pausado ? "h" : "ia"}`} aria-hidden="true">{l.nome.slice(0, 2).toUpperCase()}</span>
              <span><span className="nm"><b>{l.nome}</b><span className="mono">{NOME_ETAPA[l.status] ?? l.status}</span></span>
                <span className="la"><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ult?.autor === "lead" ? "" : ult?.autor === "agente" ? "IA: " : "Equipe: "}{ult?.texto}</span></span></span>
              <span className="tm" style={{ display: "grid", justifyItems: "end", gap: 2 }}>{ult?.em ? quando(ult.em) : ""}{c.digitando.has(l.id) ? <span className="pill trab">digitando</span> : gr === "esperando" ? <span className="pill voce">responder</span> : null}</span>
            </button>)) : <div className="vazio">{GRUPOS.find(x => x.id === g)!.vazio}</div>}
        </div>
      </div>
      <aside className="vivo-conv glass mod-painel" aria-label="Conversa">
        {aberto ? <Conversa key={aberto.id} lead={aberto} msgs={msgsDoLead(c, aberto)} digitando={c.digitando.has(aberto.id)} seguindo={false} eu={c.eu} modo="caixa"
          onSeguir={() => c.setSel(null)} onFixar={() => c.setSel(aberto.id)} onMudou={c.ler} />
          : <div className="vazio">Escolha uma conversa.</div>}
      </aside>
      {aberto && <aside className="glass mod-ficha" aria-label="Ficha do lead"><Ficha c={c} l={aberto} naCaixa /></aside>}
    </div>
  );
}

/* ============ LEADS: a lista com a ficha ============ */
function Leads({ c }: { c: ComercialCtx }) {
  const [et, setEt] = useState("");
  const [q, setQ] = useState("");
  const [lim, setLim] = useState(80);
  const ult = useMemo(() => { const m = new Map<string, { at: string; por: string | null }>(); c.d.movs.forEach(x => { const a = m.get(x.lead_id); if (!a || x.at > a.at) m.set(x.lead_id, x); }); return m; }, [c.d.movs]);
  const lista = c.d.leads.filter(l => (!et || l.status === et) && (!q || l.nome.toLowerCase().includes(q.toLowerCase())));
  const aberto = c.sel ? c.d.leads.find(l => l.id === c.sel) : undefined;
  return (
    <div className={`salamod ${aberto ? "" : "sem-painel"}`}>
      <div className="mod-lista">
        <div className="hd" style={{ marginBottom: 10 }}><h1>Leads</h1><span className="mono">{lista.length} de {c.d.leads.length}</span></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <input className="busca-mod" placeholder="Buscar pelo nome…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar lead" />
          <select className="busca-mod" style={{ maxWidth: 200 }} value={et} onChange={e => setEt(e.target.value)} aria-label="Filtrar por etapa">
            <option value="">Todas as etapas</option>{ETAPAS.map(e => <option key={e.id} value={e.id}>{e.nome} ({c.d.leads.filter(l => l.status === e.id).length})</option>)}
          </select>
        </div>
        <table className="tbl"><thead><tr><th>Lead</th><th>Etapa</th><th>Quem cuida</th><th>Última mudança</th><th>Chegou</th></tr></thead><tbody>
          {lista.slice(0, lim).map(l => { const u = ult.get(l.id), qm = u ? quemMoveu(u.por) : null; return (
            <tr key={l.id} className="lkr" tabIndex={0} onClick={() => c.setSel(l.id)} onKeyDown={e => { if (e.key === "Enter") c.setSel(l.id); }} style={aberto?.id === l.id ? { background: "rgba(255,255,255,.04)" } : undefined}>
              <td><b style={{ fontWeight: 500 }}>{l.nome}</b><br /><span className="mono t3" style={{ fontSize: 11 }}>{telCurto(l.tel)}{l.origem ? " · " + l.origem : ""}</span></td>
              <td><span className={`pill ${l.status === "fechado" ? "trab" : l.status === "perdido" ? "erro" : "sem"}`}>{NOME_ETAPA[l.status] ?? l.status}</span></td>
              <td>{l.agente_pausado ? <span className="pill voce">{l.atendente ?? "equipe"}</span> : <span className="t2">Agente SDR</span>}</td>
              <td>{qm ? <span className="t2" style={{ fontSize: 12 }}>{qm.nome} · {quando(u!.at)}</span> : <span className="t3">—</span>}</td>
              <td className="mono t3" style={{ fontSize: 12 }}>{quando(l.created_at)}</td>
            </tr>); })}
        </tbody></table>
        {lista.length > lim && <button className="bt" style={{ marginTop: 10 }} onClick={() => setLim(lim + 200)}>Mostrar mais ({lista.length - lim})</button>}
      </div>
      {aberto && <aside className="glass mod-painel" style={{ padding: 16, overflowY: "auto" }} aria-label="Ficha do lead"><Ficha c={c} l={aberto} /></aside>}
    </div>
  );
}

function Ficha({ c, l, naCaixa }: { c: ComercialCtx; l: LeadV; naCaixa?: boolean }) {
  const hist = c.d.movs.filter(m => m.lead_id === l.id).sort((a, b) => b.at.localeCompare(a.at));
  const ms = msgsDoLead(c, l);
  const base = location.hash.replace(/\/sala\/comercial\/.*$/, "");
  return (
    <>
      <div className="dh" style={{ padding: "0 0 12px", border: 0 }}>
        <span className={`av lg ${l.agente_pausado ? "h" : "ia"}`} aria-hidden="true">{l.nome.slice(0, 2).toUpperCase()}</span>
        <span className="tt"><small>lead · {telCurto(l.tel)}</small><b>{l.nome}</b></span>
        {!naCaixa && <button className="ib" aria-label="Fechar" onClick={() => c.setSel(null)}>✕</button>}
      </div>
      <div className="det">
        <dl className="kv">
          <dt>Etapa</dt><dd>{NOME_ETAPA[l.status] ?? l.status}</dd>
          <dt>Quem cuida</dt><dd>{l.agente_pausado ? (l.atendente ?? "equipe") : "Agente SDR"}</dd>
          {l.expert && <><dt>Expert</dt><dd>{l.expert}</dd></>}
          {l.origem && <><dt>Origem</dt><dd>{l.origem}</dd></>}
          {l.closer && <><dt>Closer</dt><dd>{l.closer}</dd></>}
          {l.data_call && <><dt>Call</dt><dd>{l.data_call}</dd></>}
          {l.proximo_passo && <><dt>Próximo passo</dt><dd>{l.proximo_passo}</dd></>}
          {l.reabordar_em && <><dt>Retomar em</dt><dd className="mono">{l.reabordar_em.split("-").reverse().join("/")}</dd></>}
          {l.ticket ? <><dt>Ticket</dt><dd className="mono">R$ {Number(l.ticket).toLocaleString("pt-BR")}</dd></> : null}
          {l.motivo_perda && <><dt>Motivo da perda</dt><dd>{l.motivo_perda}</dd></>}
          <dt>Chegou</dt><dd className="mono">{new Date(l.created_at).toLocaleDateString("pt-BR")}</dd>
        </dl>
        <div><h4>Caminho no funil</h4>{hist.length ? <div className="tline">{hist.map(m => { const q = quemMoveu(m.por); return (
          <div key={m.id} className="it"><span className={`act ${q.ia ? "entregou" : "pediu"}`} aria-hidden="true">•</span><p><b style={{ fontWeight: 500, color: "var(--tx)" }}>{q.nome}</b> moveu de {NOME_ETAPA[m.de ?? ""] ?? m.de ?? "—"} para {NOME_ETAPA[m.para] ?? m.para}<small>{q.ia ? "IA" : "pessoa"}</small></p><span className="mono">{quando(m.at)}</span></div>); })}</div>
          : <p className="t3">Sem mudança de etapa nos últimos 90 dias.</p>}</div>
        {!naCaixa && <div><h4>Conversa</h4><p className="t3" style={{ margin: "0 0 8px" }}>{ms.length ? `${ms.length} mensagens · última ${ms[ms.length - 1].em ? quando(ms[ms.length - 1].em!) : ""}` : "Sem conversa registrada."}</p>
          {ms.length > 0 && <a className="bt" href={`${base}/sala/comercial/conversas`} onClick={() => c.setSel(l.id)}>Abrir a conversa</a>}</div>}
      </div>
    </>
  );
}

/* ============ RELATÓRIO: os números (mesmas definições do CRM) + o trabalho da IA ============ */
const brl = (n: number) => "R$ " + Math.round(n).toLocaleString("pt-BR");
function Relatorio({ c, diretor }: { c: ComercialCtx; diretor: boolean }) {
  const [dias, setDias] = useState(7);
  const r = useMemo(() => relatorio(c.d.leads, c.d.movs, dias), [c.d, dias]);
  const maxDia = Math.max(1, ...r.porDia.map(x => x.n)), maxF = Math.max(1, r.funil[0].n);
  const recentes = c.d.leads.filter(l => dias === 0 || Date.parse(l.created_at) >= Date.now() - dias * 86_400_000).slice(0, 8);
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
          {recentes.map(l => <tr key={l.id}><td>{l.nome}</td><td className="t2">{l.origem ?? "—"}</td><td><span className="pill sem">{NOME_ETAPA[l.status] ?? l.status}</span></td><td className="t2">{l.agente_pausado ? (l.atendente ?? "equipe") : "Agente SDR"}</td><td className="mono t3" style={{ fontSize: 12 }}>{new Date(l.created_at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td></tr>)}
          {!recentes.length && <tr><td colSpan={5} className="t3">Nenhum lead no período.</td></tr>}
        </tbody></table></section>
    </div>
  );
}
