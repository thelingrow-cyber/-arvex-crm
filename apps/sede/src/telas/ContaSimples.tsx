import type { Conta, DadosSede } from "../dados/tipos";

// Tela simples de uma conta sem salas (CRIT-8): as frentes e as tarefas abertas dela.
export default function ContaSimples({ conta, d, varias }: { conta: Conta; d: DadosSede; varias: boolean }) {
  return (
    <>
      <div className="topo">
        <div><h1>{conta.nome}</h1><p className="sub">Frentes e tarefas desta conta.</p></div>
        {varias && <a className="botao leve" href="#/">Trocar de conta</a>}
      </div>
      {!d.frentes.length && <p className="aviso">Nenhuma frente nesta conta ainda.</p>}
      {d.frentes.map(f => {
        const ts = d.tarefas.filter(t => t.frente === f.key && t.status !== "feito" && t.status !== "congelado");
        return (
          <section key={f.key} className="frente" aria-label={f.nome}>
            <h2><i className="ponto" style={{ ["--c" as string]: f.cor }} />{f.nome}<span className="fraco mono">{ts.length} abertas</span></h2>
            <div className="tarefas">
              {ts.map(t => (
                <div key={t.id} className="tarefa">
                  <span className="mono">{t.codigo}</span>
                  <span>{t.titulo}{t.trilha && <span className="fraco"> · {t.trilha}</span>}</span>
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
