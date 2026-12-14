import { useCallback, useEffect, useState } from "react";
import { emDemo } from "../dados/fonte";
import { quando } from "../casca/ui";
import type { ComercialCtx } from "./AoVivo";
import { acoes } from "./acoes";
import { CallsDoLead } from "./Calls";
import { ETAPAS, NOME_ETAPA, quemMoveu, type LeadV, type Nota } from "./dados";
import { chaveTel, dataCall, nomeAtendente, telInteiro } from "./regras";

/** Ficha do lead: os dados, mudar de etapa, editar, anotar, o caminho no funil. Igual no Pipeline, em Leads e ao lado da conversa. */
export function Ficha({ c, l, naCaixa }: { c: ComercialCtx; l: LeadV; naCaixa?: boolean }) {
  const [notas, setNotas] = useState<Nota[] | null>(null), [nota, setNota] = useState(""), [erro, setErro] = useState("");
  const ler = useCallback(() => { if (l.semLead) { setNotas([]); return; } acoes.lerNotas(l.id).then(setNotas).catch(e => setErro("Não leu as notas: " + (e as Error).message)); }, [l.id, l.semLead]);
  useEffect(ler, [ler]);
  const hist = c.d.movs.filter(m => m.lead_id === l.id).sort((a, b) => b.at.localeCompare(a.at));
  const ms = c.d.porTel.get(chaveTel(l.tel)) ?? [], ult = ms[ms.length - 1];
  const base = location.hash.replace(/\/sala\/comercial.*$/, "");
  const anotar = async () => { const t = nota.trim(); if (!t) return; try { await acoes.anotar(l.id, t, c.eu); setNota(""); setErro(""); ler(); } catch (e) { setErro("Não anotou: " + (e as Error).message); } };
  const arquivado = c.d.arquivados.some(x => x.id === l.id);
  const arquivar = async () => {
    try { await acoes.arquivarLead(l.id, arquivado ? null : c.eu); c.avisar(arquivado ? `${l.nome} voltou para o quadro.` : `${l.nome} foi arquivado. Se escrever, volta sozinho.`); if (!naCaixa) c.setSel(null); c.ler(); }
    catch (e) { setErro("Não arquivou: " + (e as Error).message); }
  };
  const cabeca = (
    <div className="dh" style={{ padding: "0 0 12px", border: 0 }}>
      <span className={`av lg ${c.comIa(l) ? "ia" : "h"}`} aria-hidden="true">{l.semLead ? "?" : l.nome.slice(0, 2).toUpperCase()}</span>
      <span className="tt"><small>{l.semLead ? "ainda não é lead" : `lead${l.tel ? ` · ${telInteiro(l.tel)}` : ""}`}</small><b>{l.nome}</b></span>
      {!naCaixa && <button className="ib" aria-label="Fechar" onClick={() => c.setSel(null)}>✕</button>}
    </div>);
  if (l.semLead) return <>{cabeca}<div className="det"><p className="t2" style={{ margin: 0 }}>Este número escreveu no WhatsApp, mas não está no Pipeline.</p><div className="btns"><button className="bt br" onClick={() => c.editar(l)}>Salvar como lead</button></div></div></>;
  return (
    <>
      {cabeca}
      <div className="det">
        <div className="btns">
          <select className="busca-mod mv" value="" aria-label="Mudar de etapa" onChange={e => { if (e.target.value) c.mover(l, e.target.value); }}>
            <option value="">{NOME_ETAPA[l.status] ?? l.status} · mudar para…</option>{ETAPAS.filter(e => e.id !== l.status).map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
          </select>
          <button className="bt" onClick={() => c.editar(l)}>Editar</button>
          <button className="bt" onClick={arquivar}>{arquivado ? "Voltar para o quadro" : "Arquivar"}</button>
          {!naCaixa && l.tel && <a className="bt" href={`${base}/sala/comercial/conversas`} onClick={() => c.setSel(l.id)}>Conversa{ms.length ? ` (${ms.length})` : ""}</a>}
        </div>
        <dl className="kv">
          <dt>Quem atende</dt><dd>{c.comIa(l) ? "Agente SDR" : nomeAtendente(l.atendente) ?? l.resp ?? "equipe"}</dd>
          {l.closer && <><dt>Closer</dt><dd>{l.closer}</dd></>}
          {l.proximo_passo && <><dt>Próximo passo</dt><dd>{l.proximo_passo}</dd></>}
          {l.data_call && <><dt>Call</dt><dd>{dataCall(l.data_call)}</dd></>}
          {l.reabordar_em && <><dt>Retomar em</dt><dd className="mono">{l.reabordar_em.split("-").reverse().join("/")}</dd></>}
          {c.diretor && l.ticket ? <><dt>Valor</dt><dd className="mono">R$ {Number(l.ticket).toLocaleString("pt-BR")}</dd></> : null}
          {l.motivo_perda && l.status === "perdido" && <><dt>Motivo da perda</dt><dd>{l.motivo_perda}</dd></>}
          {l.socio && l.socio !== "Não informado" && <><dt>Sócio</dt><dd>{l.socio}</dd></>}
          {l.origem && <><dt>Origem</dt><dd>{l.origem === "whatsapp-agente-sdr" ? "WhatsApp" : l.origem}</dd></>}
          <dt>Chegou</dt><dd className="mono">{new Date(l.created_at).toLocaleDateString("pt-BR")}</dd>
          {ult?.em && <><dt>Última mensagem</dt><dd className="mono">{quando(ult.em)}</dd></>}
        </dl>
        {l.obs && <div><h4>Observações</h4><p className="t2" style={{ margin: 0, whiteSpace: "pre-wrap" }}>{l.obs}</p></div>}
        {!naCaixa && <CallsDoLead leadId={l.id} />}
        <div><h4>Notas da equipe</h4>
          <form className="nota-f" onSubmit={e => { e.preventDefault(); anotar(); }}><input className="busca-mod" value={nota} onChange={e => setNota(e.target.value)} placeholder="Anotar (não vai para o lead)…" aria-label="Nova nota" /><button className="bt" disabled={!nota.trim()}>Anotar</button></form>
          {erro && <p className="erro" role="alert">{erro}</p>}
          {notas === null ? !erro && <p className="t3">Lendo…</p> : notas.map((n, i) => <div key={i} className="nota"><p>{n.texto}</p><small className="mono t3">{[n.por, n.em && quando(n.em)].filter(Boolean).join(" · ")}</small></div>)}
        </div>
        <div><h4>Caminho no funil</h4>{hist.length ? <div className="tline">{hist.map(m => { const q = quemMoveu(m.por); return (
          <div key={m.id} className="it"><span className={`act ${q.ia ? "entregou" : "pediu"}`} aria-hidden="true">•</span><p><b style={{ fontWeight: 500, color: "var(--tx)" }}>{q.nome}</b> moveu de {NOME_ETAPA[m.de ?? ""] ?? m.de ?? "—"} para {NOME_ETAPA[m.para] ?? m.para}</p><span className="mono">{quando(m.at)}</span></div>); })}</div>
          : <p className="t3">Sem mudança de etapa nos últimos 90 dias.</p>}</div>
        {emDemo && <p className="t3" style={{ margin: 0, fontSize: 11 }}>demonstração: nada é gravado</p>}
      </div>
    </>
  );
}
