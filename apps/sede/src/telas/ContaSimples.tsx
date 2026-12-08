import { useEffect, useState } from "react";
import { dadosDaConta } from "../dados/fonte";
import type { Conta, Frente, Sala, Tarefa } from "../dados/tipos";

// Tela simples de uma conta (CRIT-8): as frentes e as tarefas abertas dela, e a sala de cada uma.
// A conta ARVEX ganha a sede (Órbita, Mesa) na SA-3; até lá, também abre aqui.
export default function ContaSimples({ conta, varias }: { conta: Conta; varias: boolean }) {
  const [d, setD] = useState<{ frentes: Frente[]; tarefas: Tarefa[]; salas: Sala[] } | null>(null);
  const [erro, setErro] = useState("");
  useEffect(() => { setD(null); dadosDaConta(conta.id).then(setD).catch(e => setErro(String(e.message || e))); }, [conta.id]);
  const sala = (id: string | null) => d?.salas.find(s => s.id === id)?.nome;
  return (
    <>
      <div className="topo">
        <div><h1>{conta.nome}</h1><p className="sub">{conta.tipo === "arvex" ? "A Órbita e a Mesa chegam na próxima etapa (SA-3). Por enquanto, as frentes e as tarefas." : "Frentes e tarefas desta conta."}</p></div>
        {varias && <a className="botao leve" href="#/">Trocar de conta</a>}
      </div>
      {erro && <p className="erro" role="alert">Não carregou: {erro}</p>}
      {!d && !erro && <p className="fraco">Carregando…</p>}
      {d && !d.frentes.length && <p className="aviso">Nenhuma frente nesta conta ainda.</p>}
      {d?.frentes.map(f => {
        const ts = d.tarefas.filter(t => t.frente === f.key && t.status !== "feito" && t.status !== "congelado");
        return (
          <section key={f.key} className="frente" aria-label={f.nome}>
            <h2><i className="ponto" style={{ ["--c" as string]: f.cor }} />{f.nome}<span className="fraco mono">{ts.length} abertas</span></h2>
            <div className="tarefas">
              {ts.map(t => (
                <div key={t.id} className="tarefa">
                  <span className="mono">{t.codigo}</span>
                  <span>{t.titulo}{t.trilha && <span className="fraco"> · {sala(t.sala_id) ?? (conta.tipo === "arvex" ? "sem sala" : t.trilha)}</span>}</span>
                  <span className={`st ${t.bloqueado_por ? "trava" : t.status}`}>{t.bloqueado_por ? "espera " + t.bloqueado_por : t.status === "fazendo" ? "fazendo" : "a fazer"}</span>
                </div>
              ))}
              {!ts.length && <div className="tarefa"><span /><span className="fraco">Nada aberto.</span><span /></div>}
            </div>
          </section>
        );
      })}
    </>
  );
}
