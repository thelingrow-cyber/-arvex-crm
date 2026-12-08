import { useMemo, useState } from "react";
import type { DadosSede, Tarefa } from "../dados/tipos";
import type { ModeloSede } from "../orbita/modelo";
import { aberta, diasDesde, haQuanto, porCodigo, travada } from "../regras/sede";
import { rotuloEvento } from "../estrutura/Estrutura";

// Mesa (SA-4 · 3.15): onde se trabalha. O fluxo da semana em 4 colunas, lido de projetos_tarefas.
// Na 1a a Mesa só lê (mudar status continua no Projetos do CRM); "Com você" ganha a fila do OK na 1c.
type Col = "afazer" | "andamento" | "voce" | "feito";
const COLS: { id: Col; nome: string; vazio: string }[] = [
  { id: "afazer", nome: "A fazer", vazio: "Nada esperando começar." },
  { id: "andamento", nome: "Em andamento", vazio: "Ninguém com a mão na massa agora." },
  { id: "voce", nome: "Com você", vazio: "Nada esperando você." },
  { id: "feito", nome: "Feito", vazio: "Nada concluído nos últimos 7 dias." },
];
export const DONO: Record<string, string> = { eu: "IA", vitor: "Vitor", ambos: "Vitor + IA", equipe: "equipe" };
export const dono = (t: Tarefa) => (t.executor === "equipe" && t.responsavel) || DONO[t.executor] || t.executor;

export function colunaDe(t: Tarefa, agora: number): Col | null {
  if (t.status === "fazendo") return "andamento";
  if (t.status === "aberto") return "afazer";
  if (t.status === "feito") { const n = diasDesde(t.atualizado_em, agora); return n !== null && n <= 7 ? "feito" : null; }
  return null; // congelada não entra na semana
}

export default function Mesa({ d, modelo, base }: { d: DadosSede; modelo: ModeloSede; base: string }) {
  const [filtro, setFiltro] = useState<string>("");   // "" = todas, "sem" = sem sala, ou id da sala
  const [minhas, setMinhas] = useState(false);
  const [aba, setAba] = useState<Col>("afazer");      // no celular, uma coluna por vez
  const agora = Date.now();
  const idx = useMemo(() => porCodigo(d.tarefas), [d.tarefas]);
  const sala = (id: string | null) => modelo.salas.find(s => s.id === id);
  const visiveis = d.tarefas.filter(t =>
    (filtro === "" || (filtro === "sem" ? !t.sala_id : t.sala_id === filtro)) &&
    (!minhas || t.executor === "vitor" || t.executor === "ambos"));
  const por: Record<Col, Tarefa[]> = { afazer: [], andamento: [], voce: [], feito: [] };
  for (const t of visiveis) { const c = colunaDe(t, agora); if (c) por[c].push(t); }
  por.feito.sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em));
  // travadas descem para o fim de "A fazer": primeiro o que dá para começar
  por.afazer.sort((a, b) => Number(travada(a, idx)) - Number(travada(b, idx)));
  const semSala = d.tarefas.filter(t => !t.sala_id && aberta(t)).length;
  // sessão na Mesa (SA-6): o último evento de hoje que cita a tarefa
  const sessao = (codigo: string) => d.eventos.filter(e => e.tarefa_codigo === codigo && agora - Date.parse(e.criado_em) < 86_400_000).sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0];
  const nomeF = (id: string) => d.funcionarios.find(f => f.id === id)?.nome ?? "?";

  return (
    <section className="mesa" aria-label="Mesa: o fluxo da semana">
      <div className="mesa-topo">
        <div className="chips" role="group" aria-label="Filtrar por sala">
          <button className="chip" aria-pressed={filtro === ""} onClick={() => setFiltro("")}>Todas</button>
          {modelo.salas.map(s => (
            <button key={s.id} className="chip" aria-pressed={filtro === s.id} onClick={() => setFiltro(filtro === s.id ? "" : s.id)}>
              <i className="ponto" style={{ ["--c" as string]: s.cor }} />{s.nome}
            </button>
          ))}
          {semSala > 0 && <button className="chip alerta" aria-pressed={filtro === "sem"} onClick={() => setFiltro(filtro === "sem" ? "" : "sem")}>sem sala · {semSala}</button>}
        </div>
        <label className="chave"><input type="checkbox" checked={minhas} onChange={e => setMinhas(e.target.checked)} /> só as que dependem de mim</label>
      </div>
      <div className="seg abas-mesa" role="tablist" aria-label="Coluna">
        {COLS.map(c => <button key={c.id} role="tab" aria-selected={aba === c.id} aria-pressed={aba === c.id} onClick={() => setAba(c.id)}>{c.nome} <span className="mono">{c.id === "voce" ? (d.fila?.filter(i => i.status === "esperando").length ?? 0) : por[c.id].length}</span></button>)}
      </div>
      <div className="colunas">
        {COLS.map(c => (
          <div key={c.id} className={`coluna ${aba === c.id ? "ativa" : ""}`} aria-label={c.nome}>
            <h2>{c.nome}<span className="mono fraco">{c.id === "voce" ? (d.fila?.filter(i => i.status === "esperando").length ?? 0) : por[c.id].length}</span></h2>
            {c.id === "voce" && d.fila === null && <p className="fraco vazio">A fila do OK chega quando a fatia 1c estiver no banco.</p>}
            {c.id === "voce" && d.fila?.filter(i => i.status === "esperando").map(i => (
              <article key={i.id} className="cartao-t voce">
                <div className="cartao-l1"><span className="mono">{i.tarefa_codigo ?? "OK"}</span><span className="sala-tag" style={{ ["--c" as string]: "#D4B67C" }}>{i.tipo === "so_voce" ? "só você" : "a IA resolve"}</span></div>
                <p>{i.titulo}</p>
                {i.detalhe && <p className="fraco">{i.detalhe}</p>}
                <div className="cartao-l3"><span className="fraco">pedido por {nomeF(i.funcionario_id ?? "")}</span><span className="mono fraco">{haQuanto(i.criado_em, agora)}</span></div>
              </article>
            ))}
            {!por[c.id].length && !(c.id === "voce" && (d.fila === null || d.fila.some(i => i.status === "esperando"))) && <p className="fraco vazio">{c.vazio}</p>}
            {por[c.id].map(t => {
              const s = sala(t.sala_id), trav = travada(t, idx), b = t.bloqueado_por ? idx.get(t.bloqueado_por) : undefined;
              return (
                <article key={t.id} className={`cartao-t ${trav ? "travado" : ""} ${c.id}`}>
                  <div className="cartao-l1"><span className="mono">{t.codigo}</span>{s ? <a className="sala-tag" href={`${base}/sala/${d.salas.find(x => x.id === s.id)?.slug}`} style={{ ["--c" as string]: s.cor }}>{s.nome}</a> : <span className="sala-tag sem">sem sala</span>}</div>
                  <p>{t.titulo}</p>
                  {(() => { const e = sessao(t.codigo); return e ? <p className={`sessao ${e.tipo}`}><b>{nomeF(e.funcionario_id)}</b> {rotuloEvento(e)} <span className="mono fraco">{haQuanto(e.criado_em, agora)}</span></p> : null; })()}
                  <div className="cartao-l3">
                    <span className="fraco">{dono(t)}</span>
                    {trav && <span className="trv mono" title={b?.titulo}>espera {t.bloqueado_por}{b && sala(b.sala_id) && b.sala_id !== t.sala_id ? ` · ${sala(b.sala_id)!.nome}` : ""}</span>}
                    {c.id === "feito" && <span className="mono fraco">{diasDesde(t.atualizado_em, agora) === 0 ? "hoje" : `há ${diasDesde(t.atualizado_em, agora)}d`}</span>}
                  </div>
                </article>
              );
            })}
          </div>
        ))}
      </div>
      <p className="fraco legenda-txt">A Mesa só lê nesta etapa: para mudar o status de uma tarefa, use o Projetos do CRM.</p>
    </section>
  );
}
