import { useMemo, useState } from "react";
import type { Conta, DadosSede, Tarefa } from "../dados/tipos";
import { abrirSemana, fecharSemana } from "../dados/fonte";
import type { ModeloSede } from "../orbita/modelo";
import { aberta, acimaDoTeto, segundaDe, TETO_HUMANO } from "../regras/sede";
import { dono as donoTarefa } from "../mesa/Mesa";

// Semana (SA-7 · 5.4): o diretor abre na segunda escolhendo tarefas do backlog por sala e dono, e fecha na sexta.
// Acima de 5 itens humanos por pessoa, aviso (não bloqueia) [FR-5, AC-5]. O fechamento tira a foto do status por sala.
const humanoPadrao = (t: Tarefa) => t.executor !== "eu";
const fmt = (iso: string) => iso.split("-").reverse().slice(0, 2).join("/");

export default function Semana({ conta, d, modelo, onMudou }: { conta: Conta; d: DadosSede; modelo: ModeloSede; onMudou: () => void }) {
  const ultima = d.semanas[0];
  const hoje = segundaDe(new Date());
  const souDiretor = d.membros.find(m => m.id === d.eu)?.papel === "diretor";
  if (d.fila === null) return <p className="aviso">A semana e a fila do OK chegam quando a fatia 1c estiver no banco.</p>;
  if (ultima?.status === "aberta") return <SemanaAberta d={d} modelo={modelo} semanaId={ultima.id} inicio={ultima.inicio} souDiretor={souDiretor} onMudou={onMudou} />;
  return <AbrirSemana conta={conta} d={d} modelo={modelo} inicio={hoje} fechada={ultima?.inicio === hoje ? ultima : undefined} anterior={ultima} souDiretor={souDiretor} onMudou={onMudou} />;
}

function SemanaAberta({ d, modelo, semanaId, inicio, souDiretor, onMudou }: { d: DadosSede; modelo: ModeloSede; semanaId: string; inicio: string; souDiretor: boolean; onMudou: () => void }) {
  const [msg, setMsg] = useState("");
  const itens = d.semanaItens.filter(i => i.semana_id === semanaId);
  const tarefa = (id: string) => d.tarefas.find(t => t.id === id);
  const nome = (id: string | null) => (id ? d.membros.find(m => m.id === id)?.nome ?? "?" : "IA");
  const passou = acimaDoTeto(itens);
  const porSala = modelo.salas.map(s => ({ s, its: itens.filter(i => tarefa(i.tarefa_id)?.sala_id === s.id) })).filter(x => x.its.length);
  const semSala = itens.filter(i => !tarefa(i.tarefa_id)?.sala_id);
  const feitas = itens.filter(i => tarefa(i.tarefa_id)?.status === "feito").length;
  async function fechar() {
    setMsg("");
    try { await fecharSemana(semanaId); onMudou(); } catch (e) { setMsg("Não fechou: " + String((e as Error).message || e)); }
  }
  const linha = (i: (typeof itens)[number]) => { const t = tarefa(i.tarefa_id); return t && (
    <div key={i.tarefa_id} className="tarefa"><span className="mono">{t.codigo}</span><span>{t.titulo}<span className="fraco"> · {nome(i.dono)}{i.humano ? "" : " · a IA toca"}</span></span>
      <span className={`st ${t.status}`}>{t.status === "feito" ? "feito" : t.status === "fazendo" ? "fazendo" : aberta(t) ? "a fazer" : t.status}</span></div>
  ); };
  return (
    <section className="semana" aria-label="Semana aberta">
      <div className="semana-topo">
        <h2>Semana de {fmt(inicio)} <span className="fraco mono">{feitas} de {itens.length} feitas</span></h2>
        {souDiretor && <button className="botao" onClick={fechar}>Fechar a semana</button>}
      </div>
      {passou.size > 0 && <p className="aviso" role="alert">Acima do teto de {TETO_HUMANO} itens humanos: {[...passou].map(([p, n]) => `${nome(p)} com ${n}`).join(", ")}. A semana não vai caber.</p>}
      <div className="donos">{d.membros.map(m => { const n = itens.filter(i => i.humano && i.dono === m.id).length; return <span key={m.id} className={`chip ${n > TETO_HUMANO ? "alerta" : ""}`}>{m.nome}: {n}/{TETO_HUMANO}</span>; })}</div>
      {porSala.map(({ s, its }) => <div key={s.id} className="frente"><h3><i className="ponto" style={{ ["--c" as string]: s.cor }} />{s.nome}</h3><div className="tarefas">{its.map(linha)}</div></div>)}
      {semSala.length > 0 && <div className="frente"><h3>Sem sala</h3><div className="tarefas">{semSala.map(linha)}</div></div>}
      {msg && <p className="erro" role="alert">{msg}</p>}
    </section>
  );
}

function AbrirSemana({ conta, d, modelo, inicio, fechada, anterior, souDiretor, onMudou }: { conta: Conta; d: DadosSede; modelo: ModeloSede; inicio: string; fechada?: DadosSede["semanas"][number]; anterior?: DadosSede["semanas"][number]; souDiretor: boolean; onMudou: () => void }) {
  const backlog = useMemo(() => d.tarefas.filter(aberta), [d.tarefas]);
  const [escolha, setEscolha] = useState<Map<string, { dono: string | null; humano: boolean }>>(new Map());
  const [msg, setMsg] = useState("");
  const vitor = d.membros.find(m => m.nome.toLowerCase() === "vitor")?.id ?? d.eu;
  const sugerido = (t: Tarefa) => ({ dono: t.executor === "eu" ? null : vitor ?? null, humano: humanoPadrao(t) });
  const passou = acimaDoTeto([...escolha.values()]);
  const nome = (id: string | null) => (id ? d.membros.find(m => m.id === id)?.nome ?? "?" : "IA");
  const muda = (id: string, v: { dono: string | null; humano: boolean } | null) => setEscolha(e => { const n = new Map(e); if (v) n.set(id, v); else n.delete(id); return n; });
  async function abrir() {
    setMsg("");
    try { await abrirSemana(conta.id, inicio, [...escolha].map(([tarefa_id, v]) => ({ tarefa_id, ...v }))); onMudou(); }
    catch (e) { setMsg("Não abriu: " + String((e as Error).message || e)); }
  }
  const grupos = [...modelo.salas.map(s => ({ id: s.id, nome: s.nome, cor: s.cor, ts: backlog.filter(t => t.sala_id === s.id) })), { id: "", nome: "Sem sala", cor: "#5D6A65", ts: backlog.filter(t => !t.sala_id) }].filter(g => g.ts.length);
  return (
    <section className="semana" aria-label="Abrir a semana">
      {anterior?.status === "fechada" && anterior.resumo && (
        <div className="fechamento"><h3>Semana de {fmt(anterior.inicio)} fechada</h3>
          <div className="chips">{Object.entries(anterior.resumo).map(([s, r]) => <span key={s} className="chip">{s}: {r.feitas}/{r.total}</span>)}</div></div>
      )}
      <div className="semana-topo">
        <h2>Abrir a semana de {fmt(inicio)} <span className="fraco mono">{escolha.size} itens</span></h2>
        {souDiretor ? <button className="botao" disabled={!escolha.size || !!fechada} onClick={abrir}>Abrir a semana</button> : <span className="fraco">Só o diretor abre a semana.</span>}
      </div>
      {fechada && <p className="aviso">A semana desta segunda já foi fechada.</p>}
      {passou.size > 0 && <p className="aviso" role="alert">Acima do teto de {TETO_HUMANO} itens humanos: {[...passou].map(([p, n]) => `${nome(p)} com ${n}`).join(", ")}.</p>}
      {grupos.map(g => (
        <div key={g.id || "sem"} className="frente">
          <h3><i className="ponto" style={{ ["--c" as string]: g.cor ?? "#5D6A65" }} />{g.nome}</h3>
          <div className="tarefas">
            {g.ts.map(t => { const v = escolha.get(t.id); return (
              <div key={t.id} className={`tarefa escolha ${v ? "marcada" : ""}`}>
                <input type="checkbox" checked={!!v} onChange={e => muda(t.id, e.target.checked ? sugerido(t) : null)} aria-label={`Pôr ${t.codigo} na semana`} />
                <span><span className="mono">{t.codigo}</span> {t.titulo}<span className="fraco"> · {donoTarefa(t)}</span></span>
                {v ? (
                  <span className="dono-sel">
                    <select value={v.dono ?? ""} onChange={e => muda(t.id, { ...v, dono: e.target.value || null })} aria-label={`Dono de ${t.codigo}`}>
                      <option value="">IA</option>{d.membros.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                    </select>
                    <label className="chave"><input type="checkbox" checked={v.humano} onChange={e => muda(t.id, { ...v, humano: e.target.checked })} /> humano</label>
                  </span>
                ) : <span />}
              </div>
            ); })}
          </div>
        </div>
      ))}
      {msg && <p className="erro" role="alert">{msg}</p>}
    </section>
  );
}