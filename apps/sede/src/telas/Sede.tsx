import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Conta, DadosSede } from "../dados/tipos";
import { meuNome } from "../dados/fonte";
import { MotorOrbita } from "../orbita/motor";
import { estadoSala, montarModelo, type ModeloSede, type SalaM } from "../orbita/modelo";
import { aberta, MAX_ORBITA, saudacao } from "../regras/sede";
import Ficha from "../ficha/Ficha";
import Mesa, { dono } from "../mesa/Mesa";
import Estrutura, { Atividade } from "../estrutura/Estrutura";
import Balcao from "../fila/Balcao";
import Semana from "../semana/Semana";
import SalaClientes from "../clientes/SalaClientes";

// A sede de uma conta (SA-3 + SA-4): casca com menu lateral, Agora (recepção + Órbita), Mesa e fichas.
// Rotas: #/conta/<c> · #/conta/<c>/sala/<sala> · #/conta/<c>/mesa · #/conta/<c>/ficha/<funcionário>
export const CONTEUDO_URL = "https://radar-vs.vercel.app/";
type Vista = { v: "agora"; sala: string } | { v: "mesa" } | { v: "semana" } | { v: "estrutura" } | { v: "clientes"; slug: string } | { v: "ficha"; slug: string };
export function lerRota(resto: string): Vista {
  const [a, b] = resto.split("/");
  if (a === "mesa") return { v: "mesa" };
  if (a === "estrutura") return { v: "estrutura" };
  if (a === "semana") return { v: "semana" };
  if (a === "clientes") return { v: "clientes", slug: b ?? "" };
  if (a === "ficha" && b) return { v: "ficha", slug: b };
  return { v: "agora", sala: a === "sala" && b ? b : "" };
}

export default function Sede({ conta, d, resto, varias, onMudou }: { conta: Conta; d: DadosSede; resto: string; varias: boolean; onMudou: () => void }) {
  const modelo = useMemo(() => montarModelo(d), [d]);
  const rota = lerRota(resto);
  const base = `#/conta/${conta.slug}`;
  const [nome, setNome] = useState("");
  useEffect(() => { meuNome().then(setNome).catch(() => {}); }, []);
  const item = (v: Vista["v"], href: string, rotulo: string, icone: string) => (
    <a href={href} className={`menu-item ${rota.v === v ? "ativo" : ""}`} aria-current={rota.v === v ? "page" : undefined}><span aria-hidden="true" className="ic">{icone}</span>{rotulo}</a>
  );
  return (
    <div className="casca">
      <nav className="menu" aria-label="Menu da sede">
        <div className="menu-conta">
          <span className="fraco mono">conta</span>
          <b>{conta.nome}</b>
          {varias && <a href="#/" className="fraco trocar">trocar de conta</a>}
        </div>
        {item("agora", base, "Agora", "◎")}
        {item("mesa", `${base}/mesa`, "Mesa", "▦")}
        {item("semana", `${base}/semana`, "Semana", "▤")}
        {item("estrutura", `${base}/estrutura`, "Estrutura", "⌗")}
        {conta.tipo === "arvex" && item("clientes", `${base}/clientes`, "Clientes", "◇")}
        <a href={CONTEUDO_URL} target="_blank" rel="noopener" className="menu-item"><span aria-hidden="true" className="ic">✦</span>Conteúdo <span className="fraco" aria-hidden="true">↗</span><span className="so-leitor"> (abre em outra aba)</span></a>
        {modelo.salas.length > 0 && (
          <div className="menu-salas" aria-label="Salas">
            <span className="fraco mono">salas</span>
            {modelo.salas.map(s => (
              <a key={s.id} href={`${base}/sala/${d.salas.find(x => x.id === s.id)!.slug}`} className={`menu-sala ${rota.v === "agora" && d.salas.find(x => x.slug === rota.sala)?.id === s.id ? "ativo" : ""}`}>
                <i className="ponto" style={{ ["--c" as string]: s.cor, opacity: 0.35 + 0.65 * s.sat }} />{s.nome}
                {s.c.travadas > 0 && <span className="trv mono">{s.c.travadas}</span>}
              </a>
            ))}
          </div>
        )}
      </nav>
      <div className="conteudo-sede">
        {rota.v === "mesa" && <><Cabeca nome={nome} modelo={modelo} titulo="Mesa" /><Mesa d={d} modelo={modelo} base={base} /></>}
        {rota.v === "semana" && <><Cabeca nome={nome} modelo={modelo} titulo="Semana" /><Semana conta={conta} d={d} modelo={modelo} onMudou={onMudou} /></>}
        {rota.v === "clientes" && <><Cabeca nome={nome} modelo={modelo} titulo="Clientes" /><SalaClientes base={base} slug={rota.slug} /></>}
        {rota.v === "estrutura" && <><Cabeca nome={nome} modelo={modelo} titulo="Estrutura" /><Estrutura d={d} base={base} /></>}
        {rota.v === "ficha" && <PaginaFicha d={d} slug={rota.slug} base={base} />}
        {rota.v === "agora" && <Agora conta={conta} d={d} modelo={modelo} salaSlug={rota.sala} base={base} nome={nome} onMudou={onMudou} />}
      </div>
    </div>
  );
}

function Cabeca({ nome, modelo, titulo, children }: { nome: string; modelo: ModeloSede; titulo?: string; children?: ReactNode }) {
  return (
    <section className="recepcao" aria-live="polite">
      <div>
        {titulo ? <h1 className="saud">{titulo}</h1> : <p className="saud">{saudacao(new Date().getHours())}{nome ? `, ${nome}` : ""}.</p>}
        <p className="frase">{modelo.frase}</p>
      </div>
      {children && <div className="acoes">{children}</div>}
    </section>
  );
}

function PaginaFicha({ d, slug, base }: { d: DadosSede; slug: string; base: string }) {
  const f = d.funcionarios.find(x => x.slug === slug);
  return (
    <div className="ficha-wrap">
      <a className="botao leve" href={base}>← sede</a>
      {f ? <Ficha f={f} d={d} base={base} pagina /> : <p className="aviso">{d.semCadastro ? "O cadastro de funcionários ainda não está no banco desta conta." : `Não há funcionário "${slug}" nesta conta.`}</p>}
    </div>
  );
}

function Agora({ conta, d, modelo, salaSlug, base, nome, onMudou }: { conta: Conta; d: DadosSede; modelo: ModeloSede; salaSlug: string; base: string; nome: string; onMudou: () => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const muitas = modelo.salas.length > MAX_ORBITA;
  const [vista, setVista] = useState<"orbita" | "lista">(muitas ? "lista" : "orbita");
  const nivel = d.salas.find(s => s.slug === salaSlug)?.id ?? "";
  const entrar = (id: string) => { setSel(null); const s = d.salas.find(x => x.id === id); location.hash = s ? `${base}/sala/${s.slug}` : base; };
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key !== "Escape") return; if (sel) setSel(null); else if (nivel) entrar(""); };
    addEventListener("keydown", tecla); return () => removeEventListener("keydown", tecla);
  });
  return (
    <div className="sede">
      <Cabeca nome={nome} modelo={modelo}>
        <div className="seg" role="group" aria-label="Como ver a sede">
          <button aria-pressed={vista === "orbita"} onClick={() => setVista("orbita")} disabled={muitas} title={muitas ? `Mais de ${MAX_ORBITA} salas: use a lista` : undefined}>Órbita</button>
          <button aria-pressed={vista === "lista"} onClick={() => setVista("lista")}>Lista</button>
        </div>
      </Cabeca>
      {modelo.semCadastro && <p className="aviso">Os funcionários de IA aparecem aqui quando o cadastro deles (fatia 1) for aplicado ao banco.</p>}
      <div className={`sede-grade ${vista}`}>
        {vista === "orbita" && <Palco modelo={modelo} nivel={nivel} sel={sel} nomeConta={conta.nome} onEntrar={entrar} onSel={setSel} />}
        <Lista modelo={modelo} visivel={vista === "lista"} nivel={nivel} onEntrar={entrar} onSel={setSel} />
        <aside className="insp" aria-label="Detalhe">
          <Detalhe modelo={modelo} d={d} sel={sel} nivel={nivel} base={base} onSel={setSel} onEntrar={entrar} onMudou={onMudou} />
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
          <span><b>{ce.nome}</b> <span className="fraco">gerente geral · {modelo.decisoes ? (modelo.decisoes === 1 ? "1 decisão com você" : `${modelo.decisoes} decisões com você`) : "nada esperando você"}</span></span>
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

function Detalhe({ modelo, d, sel, nivel, base, onSel, onEntrar, onMudou }: { modelo: ModeloSede; d: DadosSede; sel: string | null; nivel: string; base: string; onSel: (s: string | null) => void; onEntrar: (id: string) => void; onMudou: () => void }) {
  if (sel?.startsWith("f:")) {
    const f = d.funcionarios.find(x => x.id === sel.slice(2));
    if (f) return <Ficha f={f} d={d} base={base} onFechar={() => onSel(null)} />;
  }
  const salaId = sel?.startsWith("s:") ? sel.slice(2) : nivel;
  const s = modelo.salas.find(x => x.id === salaId);
  if (s) return <ResumoSala s={s} d={d} onEntrar={onEntrar} onSel={onSel} />;
  const nomeSala = (id: string) => modelo.salas.find(x => x.id === id)?.nome ?? "?";
  const semSala = d.tarefas.filter(t => !t.sala_id && aberta(t));
  return (
    <div className="painel">
      <Balcao d={d} onMudou={onMudou} />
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
      {semSala.length > 0 && (
        <section className="sem-sala" aria-label="Tarefas sem sala">
          <h3>Sem sala ({semSala.length})</h3>
          <p className="fraco">A trilha destas tarefas não está no mapa de salas. Elas não entram em nenhuma sala por suposição.</p>
          <div className="tarefas">{semSala.map(t => <div key={t.id} className="tarefa"><span className="mono">{t.codigo}</span><span>{t.titulo}{t.trilha && <span className="fraco"> · {t.trilha}</span>}</span><span /></div>)}</div>
        </section>
      )}
      <Atividade d={d} base={base} />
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
        <dt>coordenador</dt><dd className={s.coordenador ? "" : "pendente"}>{s.coordenador ?? "pendente"}</dd>
        <dt>estado</dt><dd>{estadoSala(s)}</dd>
        <dt>continua humano</dt><dd className={s.humano ? "" : "pendente"}>{s.humano ?? "pendente"}</dd>
      </dl>
      {s.luas.length > 0 && <div className="chips">{s.luas.map(l => <button key={l.id} className="chip" onClick={() => onSel("f:" + l.id)}>{l.nome}<span className="fraco"> · {l.rotulo}</span></button>)}</div>}
      <h3>{ts.length} aberta{ts.length === 1 ? "" : "s"}</h3>
      <div className="tarefas">
        {ts.map(t => {
          const b = t.bloqueado_por ? idx.get(t.bloqueado_por) : undefined, trav = !!b && aberta(b);
          return (
            <div key={t.id} className="tarefa">
              <span className="mono">{t.codigo}</span><span>{t.titulo}<span className="fraco"> · {dono(t)}</span></span>
              <span className={`st ${trav ? "trava" : t.status}`}>{trav ? "espera " + t.bloqueado_por : t.status === "fazendo" ? "fazendo" : "a fazer"}</span>
            </div>
          );
        })}
        {!ts.length && <div className="tarefa"><span /><span className="fraco">Nada aberto.</span><span /></div>}
      </div>
    </div>
  );
}
