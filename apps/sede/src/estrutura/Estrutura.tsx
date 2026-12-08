import type { DadosSede, Evento, Funcionario } from "../dados/tipos";
import { haQuanto, statusFuncionario } from "../regras/sede";

// Estrutura (SA-6): consulta. Cada sala com os funcionários (bots) e o banco de especialistas; quem não tem sala no fim.
// Na Órbita, especialista só aparece enquanto trabalha; aqui aparecem todos.
const NOME_TIPO: Record<Evento["tipo"], string> = { comecou: "começou", terminou: "terminou", esperando_ok: "espera seu OK", erro: "erro", nota: "nota" };
export const rotuloEvento = (e: Evento) => NOME_TIPO[e.tipo] ?? e.tipo;

function Linha({ f, d, base, agora }: { f: Funcionario; d: DadosSede; base: string; agora: number }) {
  const st = statusFuncionario(f, d.rotinas, d.eventos, agora);
  return (
    <a className={`linha-f ${st.st}`} href={`${base}/ficha/${f.slug}`}>
      <i className={`bolinha ${st.st} ${st.on ? "on" : ""}`} aria-hidden="true" />
      <b>{f.nome}</b><span className="fraco">{f.cargo}</span>
      <span className={`mono st-f ${st.st}`}>{st.rotulo}</span>
    </a>
  );
}

export default function Estrutura({ d, base }: { d: DadosSede; base: string }) {
  const agora = Date.now();
  if (d.semCadastro) return <p className="aviso">O cadastro de funcionários ainda não está no banco desta conta.</p>;
  const grupos = [...d.salas.map(s => ({ id: s.id, nome: s.nome, cor: s.cor, fs: d.funcionarios.filter(f => f.sala_id === s.id) })),
    { id: "", nome: "Sem sala", cor: null, fs: d.funcionarios.filter(f => !f.sala_id) }]
    .map(g => ({ ...g, fs: g.fs.filter(f => !f.centro) })).filter(g => g.fs.length); // o centro tem bloco próprio
  const centro = d.funcionarios.find(f => f.centro);
  return (
    <section className="estrutura" aria-label="Estrutura: quem trabalha em cada sala">
      {centro && <div className="grupo-e centro"><h2>No centro</h2><Linha f={centro} d={d} base={base} agora={agora} /></div>}
      {grupos.map(g => {
        const bots = g.fs.filter(f => f.tipo !== "especialista" && !f.centro), esp = g.fs.filter(f => f.tipo === "especialista");
        return (
          <div key={g.id || "sem"} className="grupo-e">
            <h2><i className="ponto" style={{ ["--c" as string]: g.cor ?? "#5D6A65" }} />{g.nome}<span className="fraco mono">{bots.length} funcionário{bots.length === 1 ? "" : "s"} · {esp.length} especialista{esp.length === 1 ? "" : "s"}</span></h2>
            {bots.map(f => <Linha key={f.id} f={f} d={d} base={base} agora={agora} />)}
            {esp.length > 0 && (
              <details className="banco">
                <summary>banco de especialistas ({esp.length})</summary>
                {esp.map(f => <Linha key={f.id} f={f} d={d} base={base} agora={agora} />)}
              </details>
            )}
          </div>
        );
      })}
    </section>
  );
}

/** Feed "O que aconteceu": os últimos eventos da conta, do mais novo para o mais velho. */
export function Atividade({ d, base, max = 8 }: { d: DadosSede; base: string; max?: number }) {
  const agora = Date.now();
  const evs = [...d.eventos].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, max);
  if (!evs.length) return null;
  const f = (id: string) => d.funcionarios.find(x => x.id === id);
  return (
    <section className="atividade" aria-label="O que aconteceu">
      <h3>O que aconteceu</h3>
      <ol>
        {evs.map(e => { const x = f(e.funcionario_id); return (
          <li key={e.id} className={e.tipo}>
            <span className="mono fraco">{haQuanto(e.criado_em, agora)}</span>
            <span>{x ? <a href={`${base}/ficha/${x.slug}`}>{x.nome}</a> : "?"} <b className={`tipo-ev ${e.tipo}`}>{rotuloEvento(e)}</b>{e.resumo ? <span className="fraco"> · {e.resumo}</span> : null}{e.tarefa_codigo ? <span className="mono fraco"> · {e.tarefa_codigo}</span> : null}</span>
          </li>
        ); })}
      </ol>
    </section>
  );
}