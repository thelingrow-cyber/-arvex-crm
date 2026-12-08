import { useEffect, useState } from "react";
import type { Instalado, ResumoCliente } from "../dados/tipos";
import { resumoClientes, resumoInstalados } from "../dados/fonte";
import { diasDesde, haQuanto, saudeCliente, type Saude } from "../regras/sede";

// Sala Clientes (SA-12 · 8.2): um cartão por conta de cliente, com o que está andando, quem da ARVEX está nisso e as travas
// [FR-12, AC-12]. Mostra resultado, nunca a construção [CON-5]. Só diretores da ARVEX (o banco confere).
const SAUDE: Record<Saude, string> = { andando: "andando", atencao: "atenção", parado: "parado", em_dia: "em dia" };

export function useClientes() {
  const [r, setR] = useState<ResumoCliente[] | null | undefined>(undefined);
  const [inst, setInst] = useState<Instalado[]>([]);
  useEffect(() => { resumoClientes().then(setR).catch(() => setR(null)); resumoInstalados().then(setInst).catch(() => setInst([])); }, []);
  return { r, inst };
}

/** SA-15: os funcionários no cartão, só com resultado (CON-5). */
function Funcionarios({ fs }: { fs: Instalado[] }) {
  if (!fs.length) return null;
  const agora = Date.now();
  return (
    <div className="cli-funcs" aria-label="Funcionários neste cliente">
      {fs.map(f => (
        <span key={f.funcionario_id} className={`func-cli ${f.ultimo_em && agora - Date.parse(f.ultimo_em) < 86_400_000 ? "ativo" : ""}`} title={f.cargo ?? undefined}>
          <i className="bolinha" aria-hidden="true" /><b>{f.nome}</b>
          <span className="fraco">{f.origem === "instalado" ? "instalado" : "da ARVEX"} · {f.status === "desenho" ? "em desenho" : f.ultimo_em ? `${f.eventos_7d} na semana · ${haQuanto(f.ultimo_em, agora)}` : "sem atividade"}</span>
        </span>
      ))}
    </div>
  );
}

function Cartao({ c, base, fs }: { c: ResumoCliente; base: string; fs: Instalado[] }) {
  const agora = Date.now(), s = saudeCliente(c, agora);
  return (
    <a className={`cartao-cli ${s}`} href={`${base}/clientes/${c.slug}`} aria-label={`${c.nome}: ${SAUDE[s]}, ${c.fazendo} em andamento, ${c.travadas} travadas`}>
      <div className="cli-topo"><b>{c.nome}</b><span className={`saude ${s}`}>{SAUDE[s]}</span></div>
      <p className="mono fraco">{c.fazendo} em andamento · {c.abertas} abertas{c.travadas ? ` · ${c.travadas} travada${c.travadas > 1 ? "s" : ""}` : ""}</p>
      {c.em_andamento.slice(0, 3).map(t => <p key={t.codigo} className="cli-linha"><span className="mono">{t.codigo}</span> {t.titulo}</p>)}
      {c.travas.slice(0, 2).map(t => <p key={t.codigo} className="cli-linha trv"><span className="mono">{t.codigo}</span> espera {t.espera}</p>)}
      <Funcionarios fs={fs} />
      <div className="cli-pe"><span className="chips">{c.quem.map(q => <span key={q} className="etiqueta">{q}</span>)}</span>
        <span className="mono fraco">{c.atualizado_em ? `mexido ${haQuanto(c.atualizado_em, agora)}` : "sem histórico"}</span></div>
    </a>
  );
}

export default function SalaClientes({ base, slug }: { base: string; slug: string }) {
  const { r, inst } = useClientes();
  const de = (id: string) => inst.filter(f => f.conta_id === id);
  if (r === undefined) return <p className="fraco">Carregando os clientes…</p>;
  if (r === null) return <p className="aviso">A sala Clientes é só dos diretores da ARVEX (ou ainda não está no banco).</p>;
  if (!r.length) return <p className="aviso">Nenhuma conta de cliente ainda.</p>;
  const um = slug ? r.find(c => c.slug === slug) : undefined;
  if (um) return <FichaCliente c={um} base={base} fs={de(um.conta_id)} />;
  const ordem: Saude[] = ["parado", "atencao", "andando", "em_dia"];
  const lista = [...r].sort((a, b) => ordem.indexOf(saudeCliente(a, Date.now())) - ordem.indexOf(saudeCliente(b, Date.now())));
  return <section className="clientes" aria-label="Sala Clientes">{lista.map(c => <Cartao key={c.conta_id} c={c} base={base} fs={de(c.conta_id)} />)}</section>;
}

function FichaCliente({ c, base, fs }: { c: ResumoCliente; base: string; fs: Instalado[] }) {
  const agora = Date.now(), s = saudeCliente(c, agora), N = diasDesde(c.atualizado_em, agora);
  return (
    <article className="painel pagina-ficha ficha-cli" aria-label={`Ficha de ${c.nome}`}>
      <div className="painel-topo"><div><h2>{c.nome}</h2><p className="fraco">conta de cliente{c.status === "bloqueada" ? " · bloqueada" : ""}</p></div>
        <a className="botao leve" href={`${base}/clientes`}>← clientes</a></div>
      <p><span className={`saude ${s}`}>{SAUDE[s]}</span></p>
      <dl className="kv">
        <dt>em andamento</dt><dd>{c.fazendo} de {c.abertas} abertas</dd>
        <dt>quem está nisso</dt><dd>{c.quem.length ? c.quem.join(", ") : "ninguém"}</dd>
        <dt>último movimento</dt><dd>{N === null ? "sem histórico" : N === 0 ? "hoje" : `há ${N} dia${N > 1 ? "s" : ""}`}</dd>
      </dl>
      {fs.length > 0 && <><h3>Funcionários</h3><Funcionarios fs={fs} /></>}
      <h3>Andando</h3>
      <div className="tarefas">{c.em_andamento.length ? c.em_andamento.map(t => <div key={t.codigo} className="tarefa"><span className="mono">{t.codigo}</span><span>{t.titulo}</span><span className="st fazendo">fazendo</span></div>) : <div className="tarefa"><span /><span className="fraco">Nada em andamento.</span><span /></div>}</div>
      <h3>Travas</h3>
      <div className="tarefas">{c.travas.length ? c.travas.map(t => <div key={t.codigo} className="tarefa"><span className="mono">{t.codigo}</span><span>{t.titulo}</span><span className="st trava">espera {t.espera}</span></div>) : <div className="tarefa"><span /><span className="fraco">Nada travado.</span><span /></div>}</div>
    </article>
  );
}