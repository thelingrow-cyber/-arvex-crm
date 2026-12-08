import { useState } from "react";
import type { DadosSede, ItemOk } from "../dados/tipos";
import { decidir } from "../dados/fonte";
import { haQuanto } from "../regras/sede";

// Balcão da recepção (SA-7 · 5.5): a fila do OK de quem está logado, com aprovação em lote [FR-6, AC-6].
// A RLS já devolve só os itens desta pessoa; o banco ignora qualquer id que não seja dela.
export default function Balcao({ d, onMudou, compacto }: { d: DadosSede; onMudou: () => void; compacto?: boolean }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState("");
  const [indo, setIndo] = useState(false);
  if (!d.fila) return null;
  const esperando = d.fila.filter(i => i.status === "esperando"), adiados = d.fila.filter(i => i.status === "adiado");
  const nomeF = (id: string | null) => d.funcionarios.find(f => f.id === id)?.nome ?? "alguém";
  const alterna = (id: string) => setSel(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  async function agir(decisao: "aprovado" | "recusado" | "adiado", ids = [...sel]) {
    if (!ids.length) return;
    setIndo(true); setMsg("");
    try { const n = await decidir(ids, decisao); setMsg(`${n} ${n === 1 ? "item" : "itens"} ${decisao === "aprovado" ? "aprovado" : decisao === "recusado" ? "recusado" : "adiado"}${n === 1 ? "" : "s"}.`); setSel(new Set()); onMudou(); }
    catch (e) { setMsg("Não deu: " + String((e as Error).message || e)); }
    finally { setIndo(false); }
  }
  const grupo = (titulo: string, itens: ItemOk[]) => itens.length > 0 && (
    <div className="grupo-ok">
      <h4>{titulo}</h4>
      {itens.map(i => (
        <label key={i.id} className={`item-ok ${sel.has(i.id) ? "marcado" : ""}`}>
          <input type="checkbox" checked={sel.has(i.id)} onChange={() => alterna(i.id)} aria-label={`Selecionar: ${i.titulo}`} />
          <span><b>{i.titulo}</b>{i.detalhe && <span className="fraco"> · {i.detalhe}</span>}
            <span className="mono fraco quem-ok">{nomeF(i.funcionario_id)} · {haQuanto(i.criado_em, Date.now())}{i.tarefa_codigo ? ` · ${i.tarefa_codigo}` : ""}{i.status === "adiado" ? " · adiado" : ""}</span></span>
        </label>
      ))}
    </div>
  );
  return (
    <section className={`balcao ${compacto ? "compacto" : ""}`} aria-label="Fila do seu OK">
      <div className="balcao-topo">
        <h3>Só você decide <span className="mono brass">{esperando.length}</span></h3>
        {(esperando.length + adiados.length) > 0 && <button className="link fraco" onClick={() => setSel(new Set([...esperando, ...adiados].map(i => i.id)))}>marcar todos</button>}
      </div>
      {!esperando.length && !adiados.length && <p className="fraco">Nada esperando você.</p>}
      {grupo("Decisões", esperando.filter(i => i.tipo === "so_voce"))}
      {grupo("A IA resolve, com o seu ok", esperando.filter(i => i.tipo === "ia_resolve"))}
      {grupo("Adiados", adiados)}
      {(esperando.length + adiados.length) > 0 && (
        <div className="acoes-ok">
          <button className="botao" disabled={!sel.size || indo} onClick={() => agir("aprovado")}>Aprovar {sel.size || ""}</button>
          <button className="botao leve" disabled={!sel.size || indo} onClick={() => agir("adiado")}>Adiar</button>
          <button className="botao leve" disabled={!sel.size || indo} onClick={() => agir("recusado")}>Recusar</button>
        </div>
      )}
      {msg && <p className="fraco" role="status">{msg}</p>}
    </section>
  );
}