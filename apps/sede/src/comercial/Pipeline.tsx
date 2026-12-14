import { useEffect, useMemo, useState, type DragEvent } from "react";
import type { ComercialCtx } from "./AoVivo";
import { ETAPAS, type LeadV } from "./dados";
import { aviso, chaveTel, dataCall, iaPediu, ordemColuna, posicaoNova } from "./regras";
import { Ficha } from "./Ficha";

// O quadro de trabalho (o Pipeline do CRM): arrastar muda a etapa e a ordem; tocar abre a ficha, que também move (celular).
const LIM = 30;
const reais = (n: number) => n >= 1000 ? `R$ ${(n / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : `R$ ${n.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`;

export default function Pipeline({ c }: { c: ComercialCtx }) {
  const [q, setQ] = useState(""), [meus, setMeus] = useState(false);
  const [lim, setLim] = useState<Record<string, number>>({});
  const [arr, setArr] = useState<string | null>(null), [alvo, setAlvo] = useState<{ col: string; antes: string | null } | null>(null);
  const ult = useMemo(() => { const m = new Map<string, string>(); c.d.movs.forEach(x => { const a = m.get(x.lead_id); if (!a || x.at > a) m.set(x.lead_id, x.at); }); return m; }, [c.d.movs]);
  const cols = useMemo(() => { const m = new Map<string, LeadV[]>(ETAPAS.map(e => [e.id, []])); c.d.leads.forEach(l => m.get(l.status)?.push(l)); m.forEach(v => v.sort(ordemColuna)); return m; }, [c.d.leads]);
  const t = q.trim().toLowerCase(), qd = t.replace(/\D/g, "");
  const passa = (l: LeadV) => (!meus || l.resp === c.eu || l.closer === c.eu) && (!t || l.nome.toLowerCase().includes(t) || (qd.length >= 4 && chaveTel(l.tel).includes(qd)));
  const aberto = c.sel ? c.d.leads.find(l => l.id === c.sel) : undefined;

  // a ficha abre por cima da direita do quadro: traz o card escolhido de volta à vista
  useEffect(() => { if (c.sel) document.querySelector(`.pipe-b [data-lead="${CSS.escape(c.sel)}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [c.sel]);

  const sobre = (e: DragEvent<HTMLElement>, col: string) => {
    if (!arr) return; e.preventDefault(); e.dataTransfer.dropEffect = "move";
    const antes = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-lead]")].find(x => { const r = x.getBoundingClientRect(); return x.dataset.lead !== arr && e.clientY < r.top + r.height / 2; })?.dataset.lead ?? null;
    if (alvo?.col !== col || alvo.antes !== antes) setAlvo({ col, antes });
  };
  const soltar = (col: string) => {
    const l = c.d.leads.find(x => x.id === arr), a = alvo; setArr(null); setAlvo(null); if (!l || !a) return;
    const resto = cols.get(col)!.filter(x => x.id !== l.id);
    // soltou no fim do que está na tela, mas a coluna continua: entra depois do último visível, não lá embaixo
    const vis = resto.filter(passa).slice(0, lim[col] ?? LIM), fim = vis[vis.length - 1];
    const antes = a.antes ?? (fim ? resto[resto.indexOf(fim) + 1]?.id ?? null : null);
    c.mover(l, col, posicaoNova(resto, antes));
  };
  return (
    <div className={`pipe ${aberto ? "com-ficha" : ""}`}>
      <div className="pipe-top">
        <div className="hd"><h1>Pipeline</h1><span className="mono">{c.d.leads.filter(l => !["perdido", "fechado", "volta_depois"].includes(l.status)).length} no funil</span></div>
        <span style={{ flex: 1 }} />
        <input className="busca-mod" placeholder="Buscar nome ou telefone…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar no Pipeline" />
        <button className="chipb" aria-pressed={meus} onClick={() => setMeus(!meus)}>Só os meus</button>
        <button className="bt br" onClick={() => c.editar(null)}>Novo lead</button>
      </div>
      <div className="vivo-board pipe-b" aria-label="Pipeline">
        {ETAPAS.map(e => {
          const todos = cols.get(e.id)!, ls = todos.filter(passa), n = lim[e.id] ?? LIM, soma = c.diretor ? ls.reduce((a, l) => a + (Number(l.ticket) || 0), 0) : 0;
          return (
            <section key={e.id} className={`vcol ${e.fase} ${alvo?.col === e.id ? "alvo" : ""}`} aria-label={`${e.nome}: ${ls.length}`}
              onDragOver={x => sobre(x, e.id)} onDrop={x => { x.preventDefault(); soltar(e.id); }}>
              <div className="col-h"><span className="dot" style={{ ["--c" as string]: e.fase === "closer" ? "#C8A96E" : e.fase === "fim" ? "#7FA894" : e.fase === "pausa" ? "#6B7470" : "#7FC8B0" }} />{e.nome}<span className="num">{ls.length}</span>{soma > 0 && <span className="num" title="Soma dos valores da coluna">{reais(soma)}</span>}</div>
              <div className="cards">
                {ls.slice(0, n).map(l => {
                  const av = aviso(l, ult.get(l.id)), ms = c.d.porTel.get(chaveTel(l.tel)), uAut = ms?.[ms.length - 1]?.autor, esp = !c.comIa(l) && (uAut === "lead" || iaPediu(l, uAut));
                  return (
                    <div key={l.id} data-lead={l.id} role="button" tabIndex={0} draggable className={`card lc pc ${aberto?.id === l.id ? "sel" : ""} ${arr === l.id ? "indo" : ""} ${alvo?.col === e.id && alvo.antes === l.id ? "aqui" : ""}`}
                      onDragStart={x => { x.dataTransfer.effectAllowed = "move"; x.dataTransfer.setData("text/plain", l.id); setArr(l.id); }} onDragEnd={() => { setArr(null); setAlvo(null); }}
                      onClick={() => c.setSel(l.id)} onKeyDown={x => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); c.setSel(l.id); } }}>
                      <span className="tl">{l.nome}</span>
                      {av && <span className={`pill ${av.forte ? "erro" : "voce"}`}>{av.txt}</span>}
                      {e.id === "call" && l.data_call && <span className="ln">Call {dataCall(l.data_call)}</span>}
                      {l.proximo_passo && <span className="ln">{l.proximo_passo}</span>}
                      {e.id === "volta_depois" && l.reabordar_em && <span className="ln">Retomar {l.reabordar_em.split("-").reverse().slice(0, 2).join("/")}</span>}
                      {e.id === "perdido" && l.motivo_perda && <span className="ln">{l.motivo_perda}</span>}
                      <span className="ft"><span className="t3">{l.closer || l.resp || "sem dono"}</span><span className="sp" />{esp && <span className="pill voce">responder</span>}{c.diretor && l.ticket ? <span className="mono t3">{reais(Number(l.ticket))}</span> : null}</span>
                    </div>);
                })}
                {ls.length > n && <button className="bt" onClick={() => setLim({ ...lim, [e.id]: n + 60 })}>Mostrar mais ({ls.length - n})</button>}
                {!ls.length && <span className="vazio" style={{ padding: 10 }}>vazio</span>}
              </div>
            </section>);
        })}
      </div>
      {aberto && <aside className="glass pipe-f" aria-label="Ficha do lead"><Ficha key={aberto.id} c={c} l={aberto} /></aside>}
    </div>
  );
}
