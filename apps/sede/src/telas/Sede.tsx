import { useEffect, useMemo, useRef, useState } from "react";
import type { Conta, DadosSede, Funcionario } from "../dados/tipos";
import { meuNome } from "../dados/fonte";
import { MotorOrbita } from "../orbita/motor";
import { estadoSala, montarModelo, type ModeloSede, type SalaM } from "../orbita/modelo";
import { aberta, MAX_ORBITA, saudacao } from "../regras/sede";

// Sede 1a (SA-3): recepção (saudação e frase de estado), Órbita com o Gerente no centro e a mesma informação em lista.
// A sala aberta fica no link (#/conta/<conta>/sala/<sala>), então dá para mandar o link de uma sala.
export default function Sede({ conta, d, salaSlug, varias }: { conta: Conta; d: DadosSede; salaSlug: string; varias: boolean }) {
  const modelo = useMemo(() => montarModelo(d), [d]);
  const [nome, setNome] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const muitas = modelo.salas.length > MAX_ORBITA;
  const [vista, setVista] = useState<"orbita" | "lista">(muitas ? "lista" : "orbita");
  const salaAberta = d.salas.find(s => s.slug === salaSlug);
  const nivel = salaAberta?.id ?? "";
  useEffect(() => { meuNome().then(setNome).catch(() => {}); }, []);

  const base = `#/conta/${conta.slug}`;
  const entrar = (id: string) => { setSel(null); const s = d.salas.find(x => x.id === id); location.hash = s ? `${base}/sala/${s.slug}` : base; };
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key !== "Escape") return; if (sel) setSel(null); else if (nivel) entrar(""); };
    addEventListener("keydown", tecla); return () => removeEventListener("keydown", tecla);
  });

  return (
    <div className="sede">
      <section className="recepcao" aria-live="polite">
        <div>
          <p className="saud">{saudacao(new Date().getHours())}{nome ? `, ${nome}` : ""}.</p>
          <p className="frase">{modelo.frase}</p>
        </div>
        <div className="acoes">
          <div className="seg" role="group" aria-label="Como ver a sede">
            <button aria-pressed={vista === "orbita"} onClick={() => setVista("orbita")} disabled={muitas} title={muitas ? `Mais de ${MAX_ORBITA} salas: use a lista` : undefined}>Órbita</button>
            <button aria-pressed={vista === "lista"} onClick={() => setVista("lista")}>Lista</button>
          </div>
          {varias && <a className="botao leve" href="#/">Trocar de conta</a>}
        </div>
      </section>
      {modelo.semCadastro && <p className="aviso">Os funcionários de IA aparecem aqui quando o cadastro deles (fatia 1) for aplicado ao banco.</p>}
      {modelo.semSala > 0 && <p className="aviso">{modelo.semSala} tarefa{modelo.semSala > 1 ? "s" : ""} aberta{modelo.semSala > 1 ? "s" : ""} sem sala: a trilha está fora do mapa.</p>}
      <div className={`sede-grade ${vista}`}>
        {vista === "orbita" && <Palco modelo={modelo} nivel={nivel} sel={sel} nomeConta={conta.nome} onEntrar={entrar} onSel={setSel} />}
        <Lista modelo={modelo} visivel={vista === "lista"} nivel={nivel} onEntrar={entrar} onSel={setSel} />
        <aside className="insp" aria-label="Detalhe">
          <Detalhe modelo={modelo} d={d} sel={sel} nivel={nivel} onSel={setSel} onEntrar={entrar} />
        </aside>
      </div>
    </div>
  );
}

function Palco({ modelo, nivel, sel, nomeConta, onEntrar, onSel }: { modelo: ModeloSede; nivel: string; sel: string | null; nomeConta: string; onEntrar: (id: string) => void; onSel: (s: string) => void }) {
  const ref = useRef<HTMLDivElement>(null), motor = useRef<MotorOrbita | null>(null);
  const ev = useRef({ onEntrar, onSel }); ev.current = { onEntrar, onSel };
  useEffect(() => {
    const m = new MotorOrbita(ref.current!, modelo, { entrar: id => ev.current.onEntrar(id), selecionar: s => ev.current.onSel(s) }, nomeConta);
    m.irPara(nivel, false); motor.current = m;
    return () => { m.destruir(); motor.current = null; };
    // o motor nasce uma vez; as mudanças chegam pelos efeitos abaixo
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { motor.current?.atualizar(modelo); }, [modelo]);
  useEffect(() => { motor.current?.irPara(nivel); }, [nivel]);
  useEffect(() => { motor.current?.marcar(sel); }, [sel]);
  return <div className="stage" ref={ref} />;
}

/** AC-19: a mesma informação da Órbita, em lista. Fica sempre no documento (leitor de tela); some da vista na Órbita. */
function Lista({ modelo, visivel, nivel, onEntrar, onSel }: { modelo: ModeloSede; visivel: boolean; nivel: string; onEntrar: (id: string) => void; onSel: (s: string) => void }) {
  const ce = modelo.centro;
  return (
    <section className={visivel ? "lista" : "lista so-leitor"} aria-label="Salas da sede em lista">
      {ce && (
        <button className="linha-sala centro" onClick={() => onSel("f:" + ce.id)}>
          <i className="ponto" style={{ ["--c" as string]: "#9ED8CA" }} />
          <span><b>{ce.nome}</b> <span className="fraco">gerente geral · {modelo.decisoes ? `${modelo.decisoes} decisões com você` : "nada esperando você"}</span></span>
        </button>
      )}
      {modelo.salas.map(s => (
        <button key={s.id} className={`linha-sala ${nivel === s.id ? "aberta" : ""}`} onClick={() => onEntrar(nivel === s.id ? "" : s.id)} aria-current={nivel === s.id || undefined}>
          <i className="ponto" style={{ ["--c" as string]: s.cor, opacity: 0.35 + 0.65 * s.sat }} />
          <span className="nome-sala"><b>{s.nome}</b>{s.coordenador && <span className="fraco"> · {s.coordenador}</span>}</span>
          <span className="cont mono">{s.c.fazendo} fazendo · {s.c.aFazer} a fazer{s.c.travadas ? ` · ${s.c.travadas} travadas` : ""}</span>
          <span className={`estado mono ${s.N !== null && s.N >= 3 ? "fria" : ""}`}>{estadoSala(s)}</span>
          {s.travadaPor.length > 0 && <span className="trv mono">espera {s.travadaPor.join(", ")}</span>}
          {s.luas.length > 0 && <span className="quem">{s.luas.map(l => l.nome).join(", ")}</span>}
        </button>
      ))}
    </section>
  );
}

const vazio = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length);
function Campo({ k, v }: { k: string; v: string | string[] | null | undefined }) {
  return (<><dt>{k}</dt><dd className={vazio(v) ? "pendente" : ""}>{vazio(v) ? "pendente" : Array.isArray(v) ? <ul>{v.map(x => <li key={x}>{x}</li>)}</ul> : v}</dd></>);
}

function Detalhe({ modelo, d, sel, nivel, onSel, onEntrar }: { modelo: ModeloSede; d: DadosSede; sel: string | null; nivel: string; onSel: (s: string | null) => void; onEntrar: (id: string) => void }) {
  if (sel?.startsWith("f:")) {
    const f = d.funcionarios.find(x => x.id === sel.slice(2));
    if (f) return <Ficha f={f} d={d} onFechar={() => onSel(null)} />;
  }
  const salaId = sel?.startsWith("s:") ? sel.slice(2) : nivel;
  const s = modelo.salas.find(x => x.id === salaId);
  if (s) return <ResumoSala s={s} d={d} onEntrar={onEntrar} onSel={onSel} />;
  const nomeSala = (id: string) => modelo.salas.find(x => x.id === id)?.nome ?? "?";
  return (
    <div className="painel">
      <h2>Passagens travadas</h2>
      {!modelo.passagens.length && <p className="fraco">Nenhuma sala segurando outra agora.</p>}
      <ul className="passagens">
        {modelo.passagens.map(p => (
          <li key={p.de + p.para}>
            <button className="link" onClick={() => onEntrar(p.para)}><b>{nomeSala(p.de)}</b> segura <b>{nomeSala(p.para)}</b></button>
            <span className="mono fraco">{p.itens.map(i => `${i.espera} espera ${i.bloqueia}`).join(" · ")}</span>
          </li>
        ))}
      </ul>
      <p className="fraco legenda-txt">Toque numa sala para entrar. Toque num funcionário para ver a ficha.</p>
    </div>
  );
}

function ResumoSala({ s, d, onEntrar, onSel }: { s: SalaM; d: DadosSede; onEntrar: (id: string) => void; onSel: (s: string | null) => void }) {
  const ts = d.tarefas.filter(t => t.sala_id === s.id && aberta(t));
  const idx = new Map(d.tarefas.map(t => [t.codigo, t]));
  return (
    <div className="painel">
      <div className="painel-topo"><h2>{s.nome}</h2><button className="botao leve" onClick={() => onEntrar("")}>← sede</button></div>
      <dl className="kv">
        <Campo k="coordenador" v={s.coordenador} />
        <Campo k="estado" v={estadoSala(s)} />
        <Campo k="continua humano" v={s.humano} />
      </dl>
      {s.luas.length > 0 && <div className="chips">{s.luas.map(l => <button key={l.id} className="chip" onClick={() => onSel("f:" + l.id)}>{l.nome}<span className="fraco"> · {l.rotulo}</span></button>)}</div>}
      <h3>{ts.length} aberta{ts.length === 1 ? "" : "s"}</h3>
      <div className="tarefas">
        {ts.map(t => {
          const b = t.bloqueado_por ? idx.get(t.bloqueado_por) : undefined, trav = !!b && aberta(b);
          return (
            <div key={t.id} className="tarefa">
              <span className="mono">{t.codigo}</span><span>{t.titulo}</span>
              <span className={`st ${trav ? "trava" : t.status}`}>{trav ? "espera " + t.bloqueado_por : t.status === "fazendo" ? "fazendo" : "a fazer"}</span>
            </div>
          );
        })}
        {!ts.length && <div className="tarefa"><span /><span className="fraco">Nada aberto.</span><span /></div>}
      </div>
    </div>
  );
}

function Ficha({ f, d, onFechar }: { f: Funcionario; d: DadosSede; onFechar: () => void }) {
  const rs = d.rotinas.filter(r => r.funcionario_id === f.id);
  const sala = d.salas.find(s => s.id === f.sala_id)?.nome;
  const nomeF = (id: string) => d.funcionarios.find(x => x.id === id)?.nome ?? "?";
  const lig = d.ligacoes.filter(l => l.de_id === f.id || l.para_id === f.id);
  const TIPO = { coordenacao: "coordena", passagem: "passa para", parecer: "dá parecer sobre" } as const;
  return (
    <div className="painel ficha">
      <div className="painel-topo">
        <div><h2>{f.nome}</h2><p className="fraco">{f.cargo}{sala ? ` · ${sala}` : ""}{f.centro ? " · gerente geral" : ""}</p></div>
        <button className="botao leve" onClick={onFechar} aria-label="Fechar ficha">✕</button>
      </div>
      <p><span className={`etiqueta ${f.status === "existente" ? "brass" : ""}`}>{f.tipo === "bot" ? "funcionário" : "especialista"} · {f.status === "existente" ? "existe hoje" : "em desenho"}</span></p>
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
        {lig.length > 0 && <Campo k="ligações" v={lig.map(l => l.de_id === f.id ? `${TIPO[l.tipo]} ${nomeF(l.para_id)}` : `${nomeF(l.de_id)} ${TIPO[l.tipo]} ele`)} />}
      </dl>
    </div>
  );
}
