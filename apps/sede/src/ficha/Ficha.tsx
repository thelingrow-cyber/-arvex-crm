import type { DadosSede, Funcionario } from "../dados/tipos";
import { statusFuncionario } from "../regras/sede";

// Ficha do funcionário no molde do Alan (FR-4 · SA-4 3.11): campo vazio aparece como "pendente".
// Usada no painel da Órbita e na página própria #/conta/<conta>/ficha/<slug>.
const vazio = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length);
function Campo({ k, v }: { k: string; v: string | string[] | null | undefined }) {
  return (<><dt>{k}</dt><dd className={vazio(v) ? "pendente" : ""}>{vazio(v) ? "pendente" : Array.isArray(v) ? <ul>{v.map(x => <li key={x}>{x}</li>)}</ul> : v}</dd></>);
}
const TIPO = { coordenacao: "coordena", passagem: "passa trabalho para", parecer: "dá parecer sobre" } as const;

export default function Ficha({ f, d, base, onFechar, pagina }: { f: Funcionario; d: DadosSede; base: string; onFechar?: () => void; pagina?: boolean }) {
  const rs = d.rotinas.filter(r => r.funcionario_id === f.id);
  const sala = d.salas.find(s => s.id === f.sala_id);
  const nomeF = (id: string) => d.funcionarios.find(x => x.id === id);
  const lig = d.ligacoes.filter(l => l.de_id === f.id || l.para_id === f.id);
  const st = statusFuncionario(f, d.rotinas);
  return (
    <article className={`painel ficha ${pagina ? "pagina-ficha" : ""}`} aria-label={`Ficha de ${f.nome}`}>
      <div className="painel-topo">
        <div>
          <h2>{f.nome}</h2>
          <p className="fraco">{f.cargo}{sala ? <> · <a href={`${base}/sala/${sala.slug}`}>{sala.nome}</a></> : ""}{f.centro ? " · gerente geral, no centro da Órbita" : ""}</p>
        </div>
        {onFechar && <button className="botao leve" onClick={onFechar} aria-label="Fechar ficha">✕</button>}
      </div>
      <p className="etiquetas">
        <span className={`etiqueta ${f.status === "existente" ? "brass" : ""}`}>{f.tipo === "bot" ? "funcionário" : f.tipo === "instalado" ? "instalado no cliente" : "especialista"} · {f.status === "existente" ? "existe hoje" : "em desenho"}</span>
        <span className={`etiqueta ${st.on ? "viva" : ""}`}>{st.rotulo}</span>
        {f.de_fora && <span className="etiqueta">da {f.de_fora}</span>}
      </p>
      {f.status_nota && <p className="fraco">{f.status_nota}</p>}
      <dl className="kv">
        <Campo k="o que faz" v={f.faz} />
        <Campo k="o que entrega" v={f.entrega} />
        <Campo k="pedidos prontos" v={f.pedidos} />
        <Campo k="nunca faz sozinho" v={f.nunca_sozinho} />
        <dt>rotina</dt>
        <dd className={rs.length ? "" : "pendente"}>{rs.length ? <ul>{rs.map(r => <li key={r.id}>{r.descricao}{r.quando ? ` · ${r.quando}` : ""} · <b className={r.ligada ? "on" : "off"}>{r.ligada ? "ligada" : "desligada"}</b></li>)}</ul> : "pendente"}</dd>
        <Campo k="canal" v={f.canal} />
        <Campo k="memória" v={f.memoria} />
        <Campo k="modelo e custo" v={[f.modelo, f.custo].filter(Boolean).join(" · ") || null} />
        <Campo k="de onde vem" v={f.fonte} />
        <dt>ligações</dt>
        <dd className={lig.length ? "" : "pendente"}>{lig.length ? <ul>{lig.map(l => {
          const outro = nomeF(l.de_id === f.id ? l.para_id : l.de_id);
          const link = outro ? <a href={`${base}/ficha/${outro.slug}`}>{outro.nome}</a> : "?";
          return <li key={l.id}>{l.de_id === f.id ? <>{TIPO[l.tipo]} {link}</> : <>{link} {TIPO[l.tipo]} {f.nome}</>}</li>;
        })}</ul> : "nenhuma"}</dd>
      </dl>
      {!pagina && <a className="fraco link-ficha" href={`${base}/ficha/${f.slug}`}>abrir a ficha em página própria →</a>}
    </article>
  );
}
