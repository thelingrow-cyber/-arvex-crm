import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Conta, DadosSede, Evento, Funcionario, ItemOk, Tarefa } from "../dados/tipos";
import { decidir } from "../dados/fonte";
import { MotorOrbita } from "../orbita/motor";
import { estadoSala, montarModelo, type ModeloSede, type SalaM } from "../orbita/modelo";
import { aberta, MAX_ORBITA, porCodigo, travada } from "../regras/sede";
import { colunaDe, dono } from "../mesa/Mesa";
import Semana from "../semana/Semana";
import SalaClientes from "../clientes/SalaClientes";
import Carteira from "../cs/Carteira";
import SalaComercial, { ABAS_COMERCIAL, type AbaComercial } from "../comercial/Sala";
import { Act, ACT, ACT_NOME, Av, Ic, IdTag, quando, stDe, VERBO } from "../casca/ui";

// A sede de uma conta, com a casca do protótipo v4.1 (prototipo-v4/index.html + prototipo.css, mesmas classes):
// menu lateral (empresa, seções, salas, pessoas), barra de cima (caminho, números, busca), Agora em 3 colunas
// (Só você decide · Órbita · Operação) com a linha do tempo, Mesa (fila, quadro, sessões), Estrutura em organograma.
// Rotas: #/conta/<c> · /sala/<s> · /mesa · /estrutura · /funcionarios · /semana · /clientes[/<c>] · /ficha/<slug>
export const CONTEUDO_URL = "https://radar-vs.vercel.app/";
type Vista = { v: "agora"; sala: string; aba?: AbaComercial; cs?: true } | { v: "mesa" } | { v: "semana" } | { v: "estrutura" } | { v: "funcionarios" } | { v: "clientes"; slug: string } | { v: "ficha"; slug: string };
export function lerRota(resto: string): Vista {
  const [a, b, c] = resto.split("/");
  if (a === "mesa" || a === "semana" || a === "estrutura" || a === "funcionarios") return { v: a };
  if (a === "clientes") return { v: "clientes", slug: b ?? "" };
  if (a === "ficha" && b) return { v: "ficha", slug: b };
  if (a === "sala" && b === "mentoria" && c === "carteira") return { v: "agora", sala: "mentoria", cs: true };
  return { v: "agora", sala: a === "sala" && b ? b : "", aba: a === "sala" && b === "comercial" && ABAS_COMERCIAL.some(x => x.id === c) ? (c as AbaComercial) : undefined };
}
const SUB: Record<Conta["tipo"], string> = { arvex: "a empresa trabalhando", produto: "empresa", cliente: "conta de cliente", pessoal: "projetos pessoais" };
const NOME_VISTA: Record<string, string> = { agora: "Agora", mesa: "Mesa", estrutura: "Estrutura", funcionarios: "Funcionários", semana: "Semana", clientes: "Clientes", ficha: "Ficha" };
const FICA = ["mesa", "semana", "estrutura", "funcionarios"];

export default function Sede({ conta, contas, d, resto, onMudou, onSair }: { conta: Conta; contas: Conta[]; d: DadosSede; resto: string; onMudou: () => void; onSair?: () => void }) {
  const modelo = useMemo(() => montarModelo(d), [d]);
  // quem é da equipe de um cliente (ex.: a SDR da Cindy) trabalha só na sala Comercial: menu curto e entrada direto nas conversas
  // e a CS (a Sabrina) trabalha só na carteira da Mentoria. Quem vê o quê vem de membros.salas_permitidas.
  const meu = d.membros.find(m => m.id === d.eu), equipe = meu?.papel === "equipe";
  const minhas = equipe && meu?.salas?.length ? d.salas.filter(s => meu.salas!.includes(s.id)) : d.salas;
  const soComercial = equipe && minhas.some(s => s.slug === "comercial");
  const soCs = equipe && !soComercial && conta.slug === "cindy" && minhas.some(s => s.slug === "mentoria");
  const pedida = lerRota(resto);
  const rota: Vista = soComercial && !(pedida.v === "agora" && pedida.aba) ? { v: "agora", sala: "comercial", aba: "conversas" }
    : soCs ? { v: "agora", sala: "mentoria", cs: true } : pedida;
  const cs = rota.v === "agora" && !!rota.cs;
  const aba = rota.v === "agora" ? rota.aba : undefined, vivo = !!aba || cs;
  const base = `#/conta/${conta.slug}`;
  const [sel, setSel] = useState<string | null>(null);
  const [pmenu, setPmenu] = useState(false);
  const [pal, setPal] = useState(false);
  useEffect(() => {   // o corpo muda de "modo" como no protótipo: Órbita e Estrutura escurecem o fundo
    document.body.dataset.modo = !vivo && rota.v === "agora" ? "orbita" : rota.v === "estrutura" ? "mapa" : "sistema";
    return () => { document.body.dataset.modo = "pagina"; };
  }, [rota.v, vivo]);
  useEffect(() => { setSel(null); setPmenu(false); }, [resto, conta.id]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { if (soComercial || soCs) return; e.preventDefault(); setPal(true); }
      else if (e.key === "Escape") { if (pal) setPal(false); else if (pmenu) setPmenu(false); else if (sel) setSel(null); else if (rota.v === "agora" && rota.sala && !vivo) location.hash = base; }
    };
    addEventListener("keydown", tecla); return () => removeEventListener("keydown", tecla);
  });

  const salaSlug = (id: string | null) => d.salas.find(s => s.id === id)?.slug;
  const nivel = rota.v === "agora" ? d.salas.find(s => s.slug === rota.sala)?.id ?? "" : "";
  const entrar = (id: string) => { setSel(null); const s = salaSlug(id); location.hash = s ? `${base}/sala/${s}` : base; };
  const fila = (d.fila ?? []).filter(i => i.status === "esperando" || i.status === "adiado");
  const abertas = d.tarefas.filter(aberta).length, andamento = d.tarefas.filter(t => t.status === "fazendo").length;
  const travadas = modelo.salas.reduce((a, s) => a + s.c.travadas, 0);
  const ctx: Ctx = { conta, d, modelo, base, sel, setSel, entrar, onMudou, fila };
  const drawer = !!sel && rota.v !== "agora";

  let view: ReactNode;
  if (rota.v === "mesa") view = <Mesa ctx={ctx} />;
  else if (rota.v === "estrutura") view = <Mapa ctx={ctx} />;
  else if (rota.v === "funcionarios") view = <Funcionarios ctx={ctx} />;
  else if (rota.v === "semana") view = <div className="page"><div className="hd"><h1>Semana</h1><span className="mono">teto: 5 itens só humanos por pessoa</span></div><Semana conta={conta} d={d} modelo={modelo} onMudou={onMudou} /></div>;
  else if (rota.v === "clientes") view = <div className="page"><div className="hd"><h1>Clientes</h1><span className="mono">só diretores da ARVEX · resultado, nunca a construção</span></div><SalaClientes base={base} slug={rota.slug} /></div>;
  else if (rota.v === "ficha") { const f = d.funcionarios.find(x => x.slug === rota.slug); view = <div className="page" style={{ maxWidth: 720 }}><div><a className="bt" href={base}>← {conta.nome}</a></div><div className="glass" style={{ padding: 16 }}>{f ? <Detalhe ctx={ctx} alvo={"f:" + f.id} aba0="ficha" /> : <p className="t3">{d.semCadastro ? "O cadastro de funcionários ainda não está no banco desta empresa." : `Não há funcionário "${rota.slug}" nesta empresa.`}</p>}</div></div>; }
  else if (cs) view = <Carteira />;
  else if (aba) view = <SalaComercial conta={conta} aba={aba} diretor={d.membros.some(m => m.id === d.eu && m.papel === "diretor") || !d.eu} />;
  else view = <Agora ctx={ctx} nivel={nivel} />;

  const lnk = (h: string, ic: string, l: string, v: string, ct?: number | null, me?: boolean) => (
    <a href={`${base}${h}`} aria-current={rota.v === v && !(v === "agora" && nivel) ? "page" : undefined}><Ic n={ic} /><span>{l}</span>{ct != null && <span className={`ct ${me ? "me" : ""}`}>{ct}</span>}</a>
  );
  const menuEmpresas = (
    <div className="pmenu" role="menu" aria-label="Empresas">{contas.map(c => (
      <button key={c.id} role="menuitem" aria-current={c.id === conta.id} onClick={() => { setPmenu(false); location.hash = `#/conta/${c.slug}${FICA.includes(rota.v) ? "/" + rota.v : ""}`; }}>
        <span>{c.nome}</span><span className="t3 mono" style={{ fontSize: 11 }}>{SUB[c.tipo]}</span>
      </button>))}</div>
  );
  const pessoas = d.membros.filter(m => m.papel === "diretor").sort((a, b) => Number(b.id === d.eu) - Number(a.id === d.eu));
  return (
    <div className="app">
      <aside className="side" aria-label="Menu principal">
        <div className="logo"><b>ARVEX</b><span>sede</span></div>
        <div style={{ display: "grid", gap: 6 }}>
          <button className="predio" aria-expanded={pmenu} aria-haspopup="menu" onClick={() => setPmenu(!pmenu)} aria-label={`Empresa: ${conta.nome}. Trocar de empresa`} disabled={contas.length < 2}>
            <span className="pi">{conta.nome.replace(/^Sede /i, "").slice(0, 2).toUpperCase()}</span>
            <span className="pn"><b>{conta.nome}</b><small>{SUB[conta.tipo]}</small></span>{contas.length > 1 && <span className="t3" aria-hidden="true">⌄</span>}
          </button>
          {pmenu && menuEmpresas}
        </div>
        <nav className="nav" aria-label="Seções">
          {soCs ? <><div className="h">Mentoria</div><a href={`${base}/sala/mentoria/carteira`} aria-current="page"><span className="dot" /><span>Carteira do CS</span></a></> : soComercial ? <><div className="h">Comercial</div>{ABAS_COMERCIAL.map(x => (
            <a key={x.id} href={`${base}/sala/comercial/${x.id}`} aria-current={aba === x.id ? "page" : undefined}>{x.id === "ao-vivo" ? <span className="pulse" /> : <span className="dot" />}<span>{x.nome}</span></a>))}</> : <>
          {lnk("", "salas", "Agora", "agora")}
          {lnk("/mesa", "mesa", "Mesa", "mesa", fila.length || null, true)}
          {lnk("/estrutura", "estrutura", "Estrutura", "estrutura")}
          <div className="h">Empresa</div>
          {lnk("/funcionarios", "func", "Funcionários", "funcionarios", d.funcionarios.length)}
          {lnk("/semana", "semana", "Semana", "semana")}
          {conta.tipo === "arvex" && lnk("/clientes", "clientes", "Clientes", "clientes")}
          {/* a carteira da Sabrina, à vista para os diretores (antes só aparecia depois de entrar na sala Mentoria) */}
          {conta.slug === "cindy" && <a href={`${base}/sala/mentoria/carteira`} aria-current={cs ? "page" : undefined}><Ic n="clientes" /><span>Carteira do CS</span></a>}
          <a href={CONTEUDO_URL} target="_blank" rel="noopener"><Ic n="conteudo" /><span>Conteúdo</span><span className="ct" aria-hidden="true">↗</span><span className="vh"> (abre em outra aba)</span></a>
          {modelo.salas.length > 0 && <div className="h">Salas · entrar</div>}
          {modelo.salas.flatMap(s => [
            <a key={s.id} href={`${base}/sala/${salaSlug(s.id)}`} aria-current={nivel === s.id ? "page" : undefined}>
              <span className="heat" style={{ opacity: Math.max(.25, s.sat), background: s.c.travadas ? "var(--brass)" : s.sat > .6 ? "var(--live)" : "var(--tx3)" }} />
              <span>{s.nome}</span><span className="ct">{s.c.abertas}</span>
            </a>,
            // dentro da sala Comercial, as partes dela aparecem logo abaixo, recuadas
            salaSlug(s.id) === "comercial" && rota.v === "agora" && rota.sala === "comercial" ? ABAS_COMERCIAL.map(x => (
              <a key={s.id + x.id} className="sub" href={`${base}/sala/comercial/${x.id}`} aria-current={aba === x.id ? "page" : undefined}>
                {x.id === "ao-vivo" ? <span className="pulse" /> : <span className="dot" />}<span>{x.nome}</span>
              </a>)) : null,
            salaSlug(s.id) === "mentoria" && conta.slug === "cindy" && rota.v === "agora" && rota.sala === "mentoria" ?
              <a key={s.id + "cs"} className="sub" href={`${base}/sala/mentoria/carteira`} aria-current={cs ? "page" : undefined}><span className="dot" /><span>Carteira do CS</span></a> : null,
          ])}</>}
        </nav>
        <div className="side-foot">
          {soComercial || soCs ? <span className="t3" style={{ fontSize: 12, padding: "0 10px" }}>{d.membros.find(m => m.id === d.eu)?.nome}</span> : pessoas.map(p => (
            <button key={p.id} onClick={() => { if (p.id === d.eu) location.hash = `${base}/mesa`; }}>
              <Av nome={p.nome} humano st={p.id === d.eu ? (fila.length ? "voce" : "trab") : "sem"} />
              <span><b style={{ fontWeight: 500 }}>{p.nome}</b><small>{p.id === d.eu ? (fila.length ? `${fila.length} ${fila.length === 1 ? "decisão" : "decisões"} com você` : "nada esperando você") : "diretor"}</small></span>
            </button>))}
          {onSair && <button onClick={onSair}><span className="t3" style={{ fontSize: 12 }}>Sair</span></button>}
        </div>
      </aside>
      <div className="main">
        <header className={`top ${rota.v === "agora" && rota.sala === "comercial" ? "com-abas" : ""}`}>
          <button className="mlogo" onClick={() => setPmenu(!pmenu)} aria-expanded={pmenu} aria-label={`Empresa: ${conta.nome}. Trocar de empresa`} disabled={contas.length < 2}>ARVEX <small>{conta.nome}{contas.length > 1 ? " ⌄" : ""}</small></button>
          {pmenu && <div className="pmenu-m">{menuEmpresas}<a className="bt" hidden={soComercial || soCs} style={{ marginTop: 6 }} href={CONTEUDO_URL} target="_blank" rel="noopener">Conteúdo ↗<span className="vh"> (abre em outra aba)</span></a></div>}
          <span className="crumb">{conta.nome} / {rota.v === "agora" && nivel ? <>{vivo ? <>{modelo.salas.find(s => s.id === nivel)?.nome} / <b>{cs ? "Carteira do CS" : ABAS_COMERCIAL.find(x => x.id === aba)?.nome}</b></> : <>Agora / <b>{modelo.salas.find(s => s.id === nivel)?.nome}</b></>}</> : <b>{NOME_VISTA[rota.v]}</b>}</span>
          {!(soComercial || soCs) && <span className="nums" aria-label="Números da semana"><span><b>{abertas}</b> abertas</span><span><b>{andamento}</b> em andamento</span><span><b>{travadas}</b> travadas</span><span className="me"><b>{modelo.decisoes}</b> com você</span></span>}
          <span className="sp" />
          {rota.v === "agora" && rota.sala === "comercial" && <span className="seg" role="group" aria-label="Partes da sala Comercial">
            {[...(soComercial ? [] : [{ id: "", nome: "Órbita" }]), ...ABAS_COMERCIAL].map(x => <a key={x.id} className="bt" style={{ background: (aba ?? "") === x.id ? undefined : "transparent" }} href={`${base}/sala/comercial${x.id ? "/" + x.id : ""}`} aria-current={(aba ?? "") === x.id ? "page" : undefined}>{x.nome}</a>)}</span>}
          {rota.v === "agora" && rota.sala === "mentoria" && conta.slug === "cindy" && !soCs && <span className="seg" role="group" aria-label="Partes da sala Mentoria">
            {[{ id: "", nome: "Órbita" }, { id: "/carteira", nome: "Carteira do CS" }].map(x => <a key={x.id} className="bt" style={{ background: (cs ? "/carteira" : "") === x.id ? undefined : "transparent" }} href={`${base}/sala/mentoria${x.id}`} aria-current={(cs ? "/carteira" : "") === x.id ? "page" : undefined}>{x.nome}</a>)}</span>}
          {(soComercial || soCs) && onSair && <button className="bt sair-m" onClick={onSair}>Sair</button>}
          {!(soComercial || soCs) && <button className="busca" onClick={() => setPal(true)} aria-label="Buscar (Ctrl+K)"><Ic n="busca" /><span>Buscar ou ir para…</span><span className="kbd">Ctrl K</span></button>}
          <span className="live"><span className="pulse" /><span className="lt">ao vivo</span></span>
        </header>
        <main className={`view ${vivo ? "vivo-view" : rota.v === "agora" || rota.v === "estrutura" ? "agora" : ""}`} tabIndex={-1}>
          {d.semCadastro && rota.v !== "agora" && <p className="aviso">Os funcionários aparecem quando o cadastro deles estiver no banco.</p>}
          {view}
        </main>
      </div>
      {!(soComercial || soCs) && <nav className="bottom" aria-label="Navegação">
        {([["", "salas", "Agora", "agora"], ["/mesa", "mesa", "Mesa", "mesa"], ["/estrutura", "estrutura", "Estrutura", "estrutura"], ["/funcionarios", "func", "Equipe", "funcionarios"], ["/semana", "semana", "Semana", "semana"]] as const).map(([h, ic, l, v]) => (
          <a key={v} href={`${base}${h}`} aria-current={rota.v === v ? "page" : undefined}><Ic n={ic} /><span>{l}</span>{v === "mesa" && fila.length > 0 && <span className="bd">{fila.length}</span>}</a>))}
      </nav>}
      <div className={`scrim ${drawer ? "on" : ""}`} onClick={() => setSel(null)} />
      <aside className={`drawer ${drawer ? "on" : ""}`} aria-hidden={!drawer} aria-label="Detalhe">{drawer && <div className="db"><Detalhe key={sel!} ctx={ctx} alvo={sel!} /></div>}</aside>
      {pal && <Paleta ctx={ctx} contas={contas} fechar={() => setPal(false)} />}
    </div>
  );
}

interface Ctx {
  conta: Conta; d: DadosSede; modelo: ModeloSede; base: string; sel: string | null; setSel: (s: string | null) => void;
  entrar: (id: string) => void; onMudou: () => void; fila: ItemOk[];
}
const nomeF = (ctx: Ctx, id: string | null) => ctx.d.funcionarios.find(f => f.id === id)?.nome ?? "Sistema";
const recentes = (evs: Evento[]) => [...evs].sort((a, b) => b.criado_em.localeCompare(a.criado_em));

/* ============ Só você decide (fila do OK, igual ao filaHTML do protótipo) ============ */
function Fila({ ctx, compacta }: { ctx: Ctx; compacta?: boolean }) {
  const [lote, setLote] = useState<Set<string>>(new Set());
  const [foco, setFoco] = useState(0);
  const [msg, setMsg] = useState("");
  if (ctx.d.fila === null) return <div className="vazio">A fila do OK chega quando a fatia 1c estiver no banco.</div>;
  if (!ctx.fila.length) return <div className="vazio">Nada esperando você. A casa segue andando.</div>;
  async function agir(ids: string[], decisao: "aprovado" | "adiado" | "recusado") {
    try {
      const n = await decidir(ids, decisao);
      setMsg(`${n} ${n === 1 ? "item" : "itens"} ${decisao}${n === 1 ? "" : "s"}.`); setLote(new Set()); ctx.onMudou();
    } catch (e) { setMsg("Não deu: " + String((e as Error).message || e)); }
  }
  const alterna = (id: string) => setLote(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <>
      {ctx.fila.map((x, i) => (
        <div key={x.id} className={`qrow ${i === foco ? "foco" : ""}`}>
          <button className={`ck ${lote.has(x.id) ? "on" : ""}`} aria-pressed={lote.has(x.id)} aria-label={`Selecionar: ${x.titulo}`} onClick={() => alterna(x.id)}>{lote.has(x.id) && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#17140D" strokeWidth="3"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}</button>
          <span className="idc"><IdTag id={x.tarefa_codigo ?? "OK"} cor={x.tipo === "so_voce" ? "#D4B67C" : "#8FD3C1"} /></span>
          <button className="tt" onClick={() => { setFoco(i); ctx.setSel("ok:" + x.id); }}><b>{x.titulo}</b><span>{x.detalhe ?? (x.tipo === "ia_resolve" ? "a IA resolve, com o seu ok" : "só você decide")} · {nomeF(ctx, x.funcionario_id)}{x.status === "adiado" ? " · adiado" : ""}</span></button>
          {!compacta && <span className="who"><Av nome={nomeF(ctx, x.funcionario_id)} /></span>}
          <span className="ac"><button className="bt" onClick={() => agir([x.id], "adiado")}>Adiar</button><button className="bt br" onClick={() => agir([x.id], "aprovado")}><Ic n="ok" />Aprovar</button></span>
        </div>))}
      {lote.size > 0 && <div className="lote"><span>{lote.size} selecionadas</span><span style={{ flex: 1 }} /><button className="bt" onClick={() => setLote(new Set())}>Limpar</button><button className="bt" onClick={() => agir([...lote], "recusado")}>Recusar</button><button className="bt br" onClick={() => agir([...lote], "aprovado")}><Ic n="ok" />Aprovar {lote.size}</button></div>}
      {msg && <div className="lote" role="status" style={{ color: "var(--tx2)" }}>{msg}</div>}
    </>
  );
}

/* ============ AGORA · Órbita (rail · palco · inspetor · linha do tempo) ============ */
function Agora({ ctx, nivel }: { ctx: Ctx; nivel: string }) {
  const { modelo, conta, sel } = ctx;
  const muitas = modelo.salas.length > MAX_ORBITA;
  const [lista, setLista] = useState(muitas);
  return (
    <div className={`orb ${lista ? "lista" : ""}`}>
      <div className="tabsm seg" role="group" aria-label="Como ver a sede"><button aria-pressed={!lista} onClick={() => setLista(false)} disabled={muitas}>Órbita</button><button aria-pressed={lista} onClick={() => setLista(true)}>Lista</button></div>
      <div className="rail">
        <div className="sec-h" style={{ margin: "0 4px" }}><h2>Só você decide</h2><span className="mono" style={{ color: "var(--brass)" }}>{modelo.decisoes}</span></div>
        <div className="glass"><Fila ctx={ctx} compacta /></div>
        <p className="mono t3 frase" style={{ fontSize: 11, margin: "0 4px" }} aria-live="polite">{modelo.frase}</p>
      </div>
      {!lista && <Palco modelo={modelo} nivel={nivel} sel={sel} nomeConta={conta.nome} onEntrar={ctx.entrar} onSel={ctx.setSel} />}
      <Lista ctx={ctx} visivel={lista} nivel={nivel} />
      <div className="insp" aria-label="Detalhe">
        {sel ? <div className="glass" style={{ padding: 16 }}><Detalhe key={sel} ctx={ctx} alvo={sel} /></div>
          : nivel ? <div className="glass" style={{ padding: 16 }}><Detalhe key={nivel} ctx={ctx} alvo={"s:" + nivel} voltar /></div>
          : <Operacao ctx={ctx} />}
      </div>
      <Linha ctx={ctx} />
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
  return <div className="stage" id="stage" ref={ref} />;
}

/** AC-19: a mesma informação da Órbita, em lista. Fica sempre no documento (leitor de tela); some da vista na Órbita. */
function Lista({ ctx, visivel, nivel }: { ctx: Ctx; visivel: boolean; nivel: string }) {
  const ce = ctx.modelo.centro;
  return (
    <section className={visivel ? "olist" : "olist vh"} style={visivel ? { padding: 12, display: "grid", gap: 8, alignContent: "start" } : undefined} aria-label="Salas da sede em lista">
      {ce && <button className="tile" onClick={() => ctx.setSel("f:" + ce.id)}><span className="row"><Av nome={ce.nome} st={ce.st} /><b style={{ fontWeight: 500 }}>{ce.nome}</b><span className="sp" /><span className="mono t3" style={{ fontSize: 12 }}>gerente geral · {ctx.modelo.decisoes ? `${ctx.modelo.decisoes} com você` : "nada esperando você"}</span></span></button>}
      {ctx.modelo.salas.map(s => (
        <button key={s.id} className="tile sala-l" onClick={() => ctx.entrar(nivel === s.id ? "" : s.id)} aria-current={nivel === s.id || undefined}>
          <span className="row"><i className="dot" style={{ ["--c" as string]: s.cor }} /><b style={{ fontWeight: 500 }}>{s.nome}</b>{s.coordenador && <span className="t3"> · {s.coordenador}</span>}<span className="sp" />
            <span className="mono t3" style={{ fontSize: 12 }}>{estadoSala(s)}</span></span>
          <span className="mono t3" style={{ fontSize: 12 }}>{s.c.fazendo} fazendo · {s.c.aFazer} a fazer{s.c.travadas ? ` · ${s.c.travadas} travadas` : ""}{s.travadaPor.length ? ` · espera ${s.travadaPor.join(", ")}` : ""}</span>
          <span className="meter"><i style={{ width: `${Math.round(s.sat * 100)}%` }} /></span>
          {s.luas.length > 0 && <span className="t2" style={{ fontSize: 12 }}>{s.luas.map(l => l.nome).join(", ")}</span>}
        </button>))}
    </section>
  );
}

/** Painel "Operação" (telemetria do protótipo): números grandes + últimas atividades. */
function Operacao({ ctx }: { ctx: Ctx }) {
  const { d, modelo } = ctx;
  const trab = d.funcionarios.filter(f => stDe(f, d.rotinas, d.eventos).st === "trab").length;
  const evs = recentes(d.eventos).slice(0, 5);
  const semSala = d.tarefas.filter(t => !t.sala_id && aberta(t));
  return (
    <div className="glass" style={{ padding: 16, display: "grid", gap: 16 }}>
      <div className="sec-h" style={{ margin: 0 }}><h2>Operação</h2><span className="sp" /><span className="mono">agora</span></div>
      <div className="tele">
        <div className="me"><b>{modelo.decisoes}</b><span>com você</span></div>
        <div className="lv"><b>{trab}</b><span>trabalhando</span></div>
        <div><b>{d.tarefas.filter(t => t.status === "fazendo").length}</b><span>em andamento</span></div>
        <div><b>{modelo.salas.reduce((a, s) => a + s.c.travadas, 0)}</b><span>travadas</span></div>
      </div>
      <div className="det" style={{ gap: 6 }}><h4>Últimas atividades</h4>
        {evs.length ? <div className="tline">{evs.map(e => (
          <button key={e.id} className="it" style={{ textAlign: "left" }} onClick={() => ctx.setSel("f:" + e.funcionario_id)}>
            <Act tipo={e.tipo} /><p><b style={{ fontWeight: 500, color: "var(--tx)" }}>{nomeF(ctx, e.funcionario_id)}</b> {e.resumo ?? ACT_NOME[e.tipo]}</p><span className="mono">{quando(e.criado_em)}</span>
          </button>))}</div> : <p className="t3" style={{ margin: 0, fontSize: 12 }}>Nenhuma atividade registrada nos últimos 7 dias.</p>}
      </div>
      {modelo.passagens.length > 0 && <div className="det" style={{ gap: 6 }}><h4>Passagens travadas</h4>
        {modelo.passagens.map(p => (
          <button key={p.de + p.para} className="srow" style={{ padding: "6px 0", gridTemplateColumns: "minmax(0,1fr) auto" }} onClick={() => ctx.entrar(p.para)}>
            <span><b style={{ fontWeight: 500 }}>{modelo.salas.find(s => s.id === p.de)?.nome}</b> <span className="t3">segura</span> <b style={{ fontWeight: 500 }}>{modelo.salas.find(s => s.id === p.para)?.nome}</b></span>
            <span className="mono t3" style={{ fontSize: 12 }}>{p.itens.map(i => i.bloqueia).join(" · ")}</span>
          </button>))}</div>}
      {semSala.length > 0 && <p className="t3" style={{ margin: 0, fontSize: 12 }}>{semSala.length} tarefa{semSala.length === 1 ? "" : "s"} sem sala: a trilha não está no mapa de salas.</p>}
      <p className="t3" style={{ margin: 0, fontSize: 12 }}>Clique numa sala para entrar nela, ou num funcionário para ver a sessão aqui.</p>
    </div>
  );
}

/** Linha do tempo do dia (das 6h até agora), com os eventos como marcas. */
function Linha({ ctx }: { ctx: Ctx }) {
  const ini = new Date(); ini.setHours(6, 0, 0, 0);
  const t0 = ini.getTime(), ag = Date.now(), span = Math.max(1, ag - t0);
  const evs = ctx.d.eventos.filter(e => Date.parse(e.criado_em) >= t0);
  const hh = (ms: number) => new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return (
    <div className="tl-wrap">
      <div className="tl-h"><span>linha do tempo do dia · {evs.length} {evs.length === 1 ? "evento" : "eventos"}</span><span className="sp" /><span>{hh(t0)}</span><span>→</span><span>agora {hh(ag)}</span></div>
      <div className="track"><span className="base" />
        {evs.map(e => <span key={e.id} className={`tick ${ACT[e.tipo]}`} style={{ left: `${((Date.parse(e.criado_em) - t0) / span * 100).toFixed(2)}%` }} title={`${hh(Date.parse(e.criado_em))} · ${nomeF(ctx, e.funcionario_id)} ${e.resumo ?? ACT_NOME[e.tipo]}`} />)}
      </div>
    </div>
  );
}

/* ============ MESA (fila + fluxo da semana + sessões) ============ */
function Mesa({ ctx }: { ctx: Ctx }) {
  const { d, modelo } = ctx;
  const [fSala, setFSala] = useState("");
  const idx = useMemo(() => porCodigo(d.tarefas), [d.tarefas]);
  const agora = Date.now();
  const ts = d.tarefas.filter(t => !fSala || (fSala === "sem" ? !t.sala_id : t.sala_id === fSala));
  const col = (c: string) => ts.filter(t => colunaDe(t, agora) === c);
  const feitos = col("feito");
  const cartao = (t: Tarefa) => {
    const trav = travada(t, idx), s = modelo.salas.find(x => x.id === t.sala_id);
    return (
      <button key={t.id} className={`card ${ctx.sel === "t:" + t.id ? "sel" : ""}`} onClick={() => ctx.setSel("t:" + t.id)}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}><IdTag id={t.codigo} cor={s?.cor} /><span className="t3" style={{ fontSize: 12 }}>{s?.nome ?? "sem sala"}</span></span>
        <span className="tl">{t.titulo}</span>
        <span className="ft"><Av nome={dono(t)} humano={t.executor !== "eu"} /><span>{dono(t)}</span><span className="sp" />{trav && <span className="lock"><Ic n="lock" />{t.bloqueado_por}</span>}</span>
        {t.status === "fazendo" && <span className="bar" style={{ width: "35%" }} />}
      </button>);
  };
  const semSala = d.tarefas.some(t => !t.sala_id && aberta(t));
  return (
    <div className="ag">
      <div className="hd"><h1>Mesa</h1><span className="mono">onde você trabalha · {ctx.conta.nome}</span></div>
      <section aria-labelledby="h-fila"><div className="sec-h"><h2 id="h-fila">Só você decide</h2><span className="mono">{ctx.fila.length}</span><span className="sp" /><span className="mono">marque vários para aprovar em lote</span></div>
        <div className="inbox"><Fila ctx={ctx} /></div></section>
      <div className="work">
        <section aria-labelledby="h-fluxo"><div className="sec-h" style={{ flexWrap: "wrap" }}><h2 id="h-fluxo">Fluxo da semana</h2><span className="sp" />
          <span className="seg" role="group" aria-label="Filtrar por sala">{[{ id: "", nome: "Todas" }, ...modelo.salas, ...(semSala ? [{ id: "sem", nome: "Sem sala" }] : [])].map(s => <button key={s.id} aria-pressed={fSala === s.id} onClick={() => setFSala(s.id)}>{s.nome}</button>)}</span></div>
          <div className={`board ${feitos.length ? "feito-on" : ""}`}>
            {([["afazer", "A fazer", "var(--tx3)"], ["andamento", "Em andamento", "var(--live)"], ["voce", "Com você", "var(--brass)"]] as const).map(([c, l, cor]) => {
              const cs = c === "voce" ? [] : col(c);
              return (
                <div key={c} className="col"><div className="col-h"><span className="dot" style={{ ["--c" as string]: cor }} />{l}<span className="num">{c === "voce" ? ctx.fila.length : cs.length}</span></div>
                  <div className="cards">{c === "voce" ? ctx.fila.map(x => (
                    <button key={x.id} className="card voce" onClick={() => ctx.setSel("ok:" + x.id)}>
                      <span style={{ display: "flex", alignItems: "center", gap: 8 }}><IdTag id={x.tarefa_codigo ?? "OK"} cor="#D4B67C" /><span className="t3" style={{ fontSize: 12 }}>{nomeF(ctx, x.funcionario_id)}</span></span>
                      <span className="tl">{x.titulo}</span><span className="ft"><span className="sp" /><span className="pill voce">com você</span></span>
                    </button>)) : cs.map(cartao)}</div></div>);
            })}
            {feitos.length ? <div className="col"><div className="col-h"><span className="dot" style={{ ["--c" as string]: "#7FA894" }} />Feito<span className="num">{feitos.length}</span></div><div className="cards">{feitos.map(cartao)}</div></div>
              : <div className="col feito min" aria-label="Feito, nenhuma tarefa">Feito <span className="num">0</span></div>}
          </div>
          <p className="mono t3" style={{ fontSize: 11 }}>O status da tarefa ainda se muda no Projetos do CRM; a Mesa lê.</p>
        </section>
        <section aria-labelledby="h-sess"><div className="sec-h"><h2 id="h-sess">Sessões</h2><span className="mono">{d.funcionarios.length} funcionários</span><span className="sp" /><a className="mono t3" href={`${ctx.base}/funcionarios`}>ver todos</a></div>
          <div className="sess"><Sessoes ctx={ctx} lim={9} /></div></section>
      </div>
    </div>
  );
}

function Sessoes({ ctx, lim }: { ctx: Ctx; lim: number }) {
  const { d } = ctx;
  const ordem: Record<string, number> = { voce: 0, erro: 1, trab: 2, sem: 3 };
  const ult = (id: string) => recentes(d.eventos.filter(e => e.funcionario_id === id))[0];
  const lista = d.funcionarios.filter(f => f.tipo !== "especialista" || ult(f.id))
    .map(f => ({ f, st: stDe(f, d.rotinas, d.eventos), u: ult(f.id) }))
    .sort((a, b) => (ordem[a.st.st] - ordem[b.st.st]) || (b.u?.criado_em ?? "").localeCompare(a.u?.criado_em ?? ""));
  if (!lista.length) return <div className="vazio">Nenhum funcionário nesta empresa ainda.</div>;
  return <>{lista.slice(0, lim).map(({ f, st, u }) => (
    <button key={f.id} className="srow" onClick={() => ctx.setSel("f:" + f.id)}>
      <Av nome={f.nome} st={st.st} />
      <span><span className="nm"><b>{f.nome}</b><span className="mono">{u?.tarefa_codigo ?? (ctx.modelo.salas.find(s => s.id === f.sala_id)?.nome ?? (f.centro ? "centro" : "sem sala")).toLowerCase()}</span></span>
        <span className="la">{u ? <><Act tipo={u.tipo} /><span>{u.resumo ?? ACT_NOME[u.tipo]}</span></> : <span>{st.rotulo}</span>}</span></span>
      <span className="tm">{st.st === "voce" ? <span className="pill voce">você</span> : st.st === "erro" ? <span className="pill erro">erro</span> : u ? quando(u.criado_em) : "—"}</span>
    </button>))}</>;
}

/* ============ ESTRUTURA (organograma em cascata, com as linhas do trabalho) ============ */
function Mapa({ ctx }: { ctx: Ctx }) {
  const { d, modelo, conta } = ctx;
  const ref = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const bots = d.funcionarios.filter(f => f.tipo !== "especialista").sort((a, b) => Number(b.centro) - Number(a.centro));
  const esp = d.funcionarios.filter(f => f.tipo === "especialista");
  const grupos = [...modelo.salas.map(s => ({ id: s.id, nome: s.nome })), { id: "", nome: "Sem sala" }];
  const banco = grupos.map(g => ({ ...g, xs: esp.filter(f => (f.sala_id ?? "") === g.id) })).filter(g => g.xs.length);
  const idx = useMemo(() => porCodigo(d.tarefas), [d.tarefas]);
  const nTask = (s: SalaM) => d.tarefas.filter(t => t.sala_id === s.id && aberta(t)).slice(0, 4);
  const vivo = (s: SalaM) => s.c.fazendo > 0;
  const stF = (f: Funcionario) => stDe(f, d.rotinas, d.eventos).st;
  const nomeSala = (id: string) => modelo.salas.find(s => s.id === id)?.nome ?? "?";
  const diretores = d.membros.filter(m => m.papel === "diretor");
  const mem = conta.tipo === "arvex" ? MEMORIA_ARVEX : null;   // a memória da ARVEX é a do protótipo; as outras empresas ainda não têm a sua mapeada
  // saídas = o que cada sala está entregando nesta semana (feito ou em andamento), como no protótipo; + a fila do OK
  const saidas = modelo.salas.map(s => ({ s, ts: d.tarefas.filter(t => t.sala_id === s.id && (t.status === "fazendo" || (t.status === "feito" && Date.now() - Date.parse(t.atualizado_em) < 7 * 86_400_000))) }))
    .filter(x => x.ts.length).sort((a, b) => b.ts.length - a.ts.length).slice(0, 3);
  useLayoutEffect(() => {   // as linhas do organograma (como ligarMapa no protótipo)
    const m = ref.current, sv = svg.current; if (!m || !sv) return;
    const desenhar = () => {
      if (matchMedia("(max-width: 760px)").matches) { sv.innerHTML = ""; return; }
      const R = m.getBoundingClientRect();
      const box = (id: string) => { const el = m.querySelector<HTMLElement>(`[data-node="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
      const V = (a: string, b: string, cls = "") => { const A = box(a), B = box(b); if (!A || !B) return ""; const x1 = A.x + A.w / 2, y1 = A.y + A.h, x2 = B.x + B.w / 2, y2 = B.y, dy = (y2 - y1) / 2; return `<path class="lk ${cls}" d="M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}"/>`; };
      const Arc = (a: string, b: string, cls: string) => { const A = box(a), B = box(b); if (!A || !B) return ""; const x1 = A.x + A.w / 2, x2 = B.x + B.w / 2, y = Math.max(A.y + A.h, B.y + B.h); return `<path class="lk ${cls}" d="M${x1},${A.y + A.h} C${x1},${y + 26} ${x2},${y + 26} ${x2},${B.y + B.h}"/>`; };
      const Hz = (a: string, b: string) => { const A = box(a), B = box(b); if (!A || !B) return ""; const esq = A.x < B.x; const x1 = esq ? A.x + A.w : A.x, y1 = A.y + A.h / 2, x2 = esq ? B.x : B.x + B.w, y2 = B.y + B.h / 2, dx = (x2 - x1) / 2; return `<path class="lk" d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}"/>`; };
      const algum = modelo.salas.some(vivo);
      let h = "";
      const entradas = [...diretores.map(p => "e-" + p.id), "e-pub"];
      entradas.forEach(e => h += V(e, mem ? "mem" : "sede", algum && e === "e-" + d.eu ? "on" : ""));
      if (mem) { DEPOSITOS_ARVEX.forEach(x => h += Hz(x.id, "mem")); h += V("mem", "sede", algum ? "flui" : "on"); }
      modelo.salas.forEach(s => h += V("sede", "s-" + s.id, vivo(s) ? "flui" : ""));
      // como no protótipo: a entrega sai do bot da sala (o que tem rotina ligada ou está trabalhando), não da sala
      saidas.forEach(x => { const f = bots.find(b => b.sala_id === x.s.id && !b.centro && (stF(b) !== "sem" || d.rotinas.some(r => r.funcionario_id === b.id && r.ligada))); if (f) h += V("f-" + f.id, "o-" + x.s.id, stF(f) === "trab" ? "flui" : ""); });
      modelo.passagens.forEach(p => h += Arc("s-" + p.de, "s-" + p.para, "trava"));
      // só quem está ligado ou trabalhando ganha linha até a sala (o resto fica limpo, sem teia)
      bots.forEach(f => { const st = stF(f), on = d.rotinas.some(r => r.funcionario_id === f.id && r.ligada); if (f.sala_id && !f.centro && (on || st !== "sem")) h += V("s-" + f.sala_id, "f-" + f.id, st === "trab" ? "flui" : "on"); });
      bots.filter(f => stF(f) === "voce").forEach(f => h += V("f-" + f.id, "o-fila", "on"));
      sv.setAttribute("viewBox", `0 0 ${R.width} ${m.scrollHeight}`); sv.style.height = m.scrollHeight + "px"; sv.innerHTML = h;
    };
    desenhar();
    const ro = new ResizeObserver(desenhar); ro.observe(m);
    return () => ro.disconnect();
  });
  return (
    <div className="mapa" id="mapa" ref={ref}><svg className="links" ref={svg} aria-hidden="true" />
      <div className="hd" style={{ position: "relative", zIndex: 1, marginBottom: 22 }}><h1>Estrutura</h1><span className="mono">como {conta.nome} funciona · de cima para baixo · as linhas mostram o trabalho passando</span></div>
      <p className="mlabel">ENTRADAS</p>
      <div className="mrow ent" style={{ gridTemplateColumns: `1fr repeat(${diretores.length + 1}, minmax(0,200px)) 1fr` }}><span className="spacer" />
        {diretores.map(p => (
          <div key={p.id} className={`mn ${p.id === d.eu && ctx.fila.length ? "voce" : ""}`} data-node={"e-" + p.id}>
            <span className="k"><Av nome={p.nome} humano st={p.id === d.eu ? (ctx.fila.length ? "voce" : "trab") : "sem"} />{p.id === d.eu ? "Você" : "Sócio"}</span><span className="sub">{p.nome} · diretor</span>
          </div>))}
        <div className="mn" data-node="e-pub"><span className="k">Clientes e público</span><span className="sub">{conta.tipo === "arvex" ? "leads, clientes, seguidores" : "leads e alunos"}</span></div>
        <span className="spacer" /></div>
      {mem && <>
        <p className="mlabel">MEMÓRIA · tudo consulta antes de agir</p>
        <div className="mrow mem-row">
          <div className="dep">{DEPOSITOS_ARVEX.filter(x => x.lado === "e").map(x => <div key={x.id} className="mn" data-node={x.id}><span className="k">depósito</span><b>{x.t}</b><span className="sub">{x.s}</span></div>)}</div>
          <div className={`mn mem ${modelo.salas.some(vivo) ? "vivo" : ""}`} data-node="mem"><span className="k">company brain</span><b>Memória da ARVEX</b><span className="chips">{mem.map(m => <span key={m.t} className="chip" title={m.f}>{m.t}</span>)}</span></div>
          <div className="dep">{DEPOSITOS_ARVEX.filter(x => x.lado === "d").map(x => <div key={x.id} className="mn" data-node={x.id}><span className="k">depósito</span><b>{x.t}</b><span className="sub">{x.s}</span></div>)}</div>
        </div></>}
      <div className="mrow sede-row"><span className="spacer" />
        <button className={`mn sede ${modelo.salas.some(vivo) ? "vivo" : ""}`} data-node="sede" onClick={() => modelo.centro && ctx.setSel("f:" + modelo.centro.id)}>
          <span className="k">app</span><b>{conta.nome}</b>
          <span className="sub">{modelo.centro ? `no centro, o ${modelo.centro.nome} junta a fila · ` : ""}{modelo.salas.length} salas · {bots.length} funcionários · {esp.length} especialistas no banco · <span style={{ color: "var(--brass)" }}>{modelo.decisoes} com você</span></span>
        </button><span className="spacer" /></div>
      <p className="mlabel">SALAS · tarefas da semana</p>
      <div className="mrow salas-row" style={{ gridTemplateColumns: `repeat(${Math.min(6, Math.max(1, modelo.salas.length))}, minmax(0,1fr))` }}>
        {modelo.salas.map(s => (
          <button key={s.id} className={`mn sala ${vivo(s) ? "vivo" : s.vc ? "voce" : ""} ${ctx.sel === "s:" + s.id ? "sel" : ""}`} data-node={"s-" + s.id} onClick={() => ctx.setSel("s:" + s.id)}>
            <span className="k"><i className="dot" style={{ ["--c" as string]: s.cor }} />{s.nome}<span style={{ marginLeft: "auto" }}>{s.c.abertas}</span></span>
            <span className="ts">{nTask(s).length ? nTask(s).map(t => { const trav = travada(t, idx); return (
              <span key={t.id} className={trav ? "trv" : ""}><IdTag id={t.codigo} cor={s.cor} /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{trav ? "espera " + t.bloqueado_por : t.titulo}</span></span>); })
              : <span className="t3">nada aberto</span>}</span>
          </button>))}
      </div>
      <p className="mlabel">BOTS · rotina + memória + canal · toda rotina nasce desligada</p>
      <div className="mrow func-row">
        {bots.map(f => { const st = stF(f); const ligada = d.rotinas.some(r => r.funcionario_id === f.id && r.ligada); return (
          <button key={f.id} className={`mn ${st === "trab" ? "vivo" : st === "voce" ? "voce" : ""} ${ctx.sel === "f:" + f.id ? "sel" : ""}`} data-node={"f-" + f.id} onClick={() => ctx.setSel("f:" + f.id)}>
            <span className="k"><Av nome={f.nome} st={st} />{VERBO[f.slug] ?? "Trabalha"}{f.centro ? " · centro" : f.sala_id ? ` · ${nomeSala(f.sala_id)}` : ""}{f.de_fora ? ` · da ${f.de_fora}` : ""}</span>
            <b>{f.nome}</b><span className="sub">{f.cargo}{f.status === "desenho" ? " · em desenho" : ""}</span>
            <span className={`chip ${ligada ? "" : "off"}`} style={{ width: "fit-content" }}>{ligada && <span className="pulse" style={{ animation: "none" }} />}{ligada ? "rotina ligada" : "rotina desligada"}</span>
          </button>); })}
      </div>
      <p className="mlabel">SAÍDAS</p>
      <div className="mrow said-row">
        {saidas.map(x => (
          <button key={x.s.id} className="mn" data-node={"o-" + x.s.id} onClick={() => ctx.setSel("s:" + x.s.id)}><span className="k">entrega</span><b>{x.s.nome}</b><span className="sub mono">{x.ts.slice(0, 4).map(t => t.codigo).join(" · ")}</span></button>))}
        <a className={`mn ${ctx.fila.length ? "voce" : ""}`} data-node="o-fila" href={`${ctx.base}/mesa`} style={{ gridColumn: 4 }}><span className="k">decisões</span><b>Fila do OK</b><span className="sub mono">{ctx.fila.length} esperando você</span></a>
      </div>
      {banco.length > 0 && <>
        <p className="mlabel" style={{ marginTop: 28 }}>BANCO DE ESPECIALISTAS · chamados numa sessão · aparecem na Órbita só enquanto trabalham</p>
        <div className="banco">{banco.map(g => (
          <div key={g.id || "sem"} className="tile"><b style={{ fontWeight: 500 }}>{g.nome}</b>
            <span className="chips">{g.xs.map(f => <button key={f.id} className="chip" onClick={() => ctx.setSel("f:" + f.id)}>{f.nome}</button>)}</span></div>))}</div>
      </>}
    </div>
  );
}

const MEMORIA_ARVEX = [
  { t: "Brand book v2", f: "docs/ecossistema/brand-book-marca-pessoal.md" },
  { t: "Oferta", f: "docs/ecossistema/oferta-v1-catalogo-instalacao.md" },
  { t: "Leads, vendas e Projetos", f: "Supabase (a própria sede)" },
  { t: "Fichas dos funcionários", f: "docs/organizacao/*/ficha.md" },
  { t: "Banco de pautas", f: "docs/conteudo/banco-pautas/" },
  { t: "Voz do Vitor", f: "squads/conteudo/voz.md" },
];
const DEPOSITOS_ARVEX = [
  { id: "d-supa", t: "Supabase", s: "sede, leads, vendas, CS", lado: "e" },
  { id: "d-drive", t: "Google Drive", s: "Carros/Crus e Prontos", lado: "e" },
  { id: "d-zernio", t: "Zernio", s: "Instagram: posts e placar", lado: "d" },
  { id: "d-repo", t: "Repositório", s: "docs, squads, ferramentas", lado: "d" },
];

/* ============ FUNCIONÁRIOS (tabela) ============ */
/** Status honesto, como nos cards do Alan: existe hoje · construído, ainda desligado · desenho, não testado. */
const situacao = (f: Funcionario): [string, string] => f.status === "existente" ? ["existe hoje", "trab"]
  : f.status_nota?.startsWith("Construído") ? ["construído, ainda desligado", "voce"] : ["desenho, não testado", "sem"];
const primeiraFrase = (t: string | null) => t ? (t.match(/^.+?[.!?](\s|$)/)?.[0] ?? t).trim() : null;

/** Equipe no jeito do Alan: por time, cada card com lema, uma frase, 3 entregas, "Não faz" e o status honesto. */
function Equipe({ ctx, lista }: { ctx: Ctx; lista: Funcionario[] }) {
  const { d, modelo } = ctx;
  const bots = lista.filter(f => f.tipo !== "especialista");
  const times = [
    { id: "centro", nome: "Centro", fs: bots.filter(f => f.centro) },
    ...modelo.salas.map(s => ({ id: s.id, nome: s.nome, fs: bots.filter(f => !f.centro && f.sala_id === s.id) })),
    { id: "sem", nome: "Sem sala", fs: bots.filter(f => !f.centro && !modelo.salas.some(s => s.id === f.sala_id)) },
    { id: "esp", nome: "Especialistas (chamados numa sessão)", fs: lista.filter(f => f.tipo === "especialista") },
  ].filter(t => t.fs.length);
  return <div className="equipe">{times.map(t => {
    const existem = t.fs.filter(f => f.status === "existente").length;
    return <section key={t.id} aria-label={t.nome}>
      <div className="eq-t"><h2>{t.nome}</h2><span className="t3">{t.fs.length} {t.fs.length === 1 ? "funcionário" : "funcionários"} · {existem ? `${existem} ${existem === 1 ? "existe" : "existem"} hoje` : "nenhum existe hoje"}</span></div>
      <div className="eq-g">{t.fs.map(f => {
        const [rot, cls] = situacao(f), st = stDe(f, d.rotinas, d.eventos);
        return <div key={f.id} className="card eq-c" role="button" tabIndex={0} aria-label={`Abrir a ficha: ${f.nome}`}
          onClick={() => ctx.setSel("f:" + f.id)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ctx.setSel("f:" + f.id); } }}>
          <span className="eq-h"><Av nome={f.nome} st={st.st} /><span><b>{f.nome}</b><small>{f.etiqueta ?? f.cargo ?? ""}</small></span></span>
          {(primeiraFrase(f.faz) ?? (f.etiqueta ? f.cargo : null)) && <p>{primeiraFrase(f.faz) ?? f.cargo}</p>}
          {f.entrega?.length ? <ul>{f.entrega.slice(0, 3).map(x => <li key={x}>{x}</li>)}</ul> : null}
          {f.nunca_sozinho?.[0] && <p className="eq-nao"><b>Não faz:</b> {f.nunca_sozinho[0]}</p>}
          <span className="eq-f"><span className={`pill ${cls}`}>{rot}</span><span className="t3">Abrir a ficha →</span></span>
        </div>;
      })}</div>
    </section>;
  })}</div>;
}

/** "Pedidos que você pode fazer", com botão Copiar em cada um (como no site do Alan). */
function Pedidos({ xs }: { xs: string[] | null }) {
  const [copiado, setCopiado] = useState<string | null>(null);
  if (!xs?.length) return <div><h4>Pedidos que você pode fazer</h4><span className="tag af">a preencher</span></div>;
  return <div><h4>Pedidos que você pode fazer</h4><ul className="pedidos">{xs.map(x => <li key={x}><span>"{x}"</span>
    <button className="bt" onClick={() => navigator.clipboard.writeText(x).then(() => setCopiado(x), () => setCopiado(null))}>{copiado === x ? "Copiado" : "Copiar"}</button></li>)}</ul></div>;
}

function Funcionarios({ ctx }: { ctx: Ctx }) {
  const { d, modelo } = ctx;
  const lista = [...d.funcionarios].sort((a, b) => Number(a.tipo === "especialista") - Number(b.tipo === "especialista") || Number(b.centro) - Number(a.centro) || a.nome.localeCompare(b.nome));
  const ult = (id: string) => recentes(d.eventos.filter(e => e.funcionario_id === id))[0];
  const [vista, setVista] = useState<"equipe" | "tabela">("equipe");
  return (
    <div className="page"><div className="hd"><h1>Funcionários</h1><span className="mono">{lista.filter(f => f.tipo !== "especialista").length} com rotina · {lista.filter(f => f.tipo === "especialista").length} especialistas · {d.membros.filter(m => m.papel === "diretor").length} diretores</span>
        <span style={{ flex: 1 }} /><div className="tabs" role="tablist" aria-label="Como ver"><button role="tab" aria-selected={vista === "equipe"} onClick={() => setVista("equipe")}>Equipe</button><button role="tab" aria-selected={vista === "tabela"} onClick={() => setVista("tabela")}>Tabela</button></div></div>
      {vista === "equipe" ? <Equipe ctx={ctx} lista={lista} /> : <table className="tbl"><thead><tr><th>Funcionário</th><th>Tipo</th><th>Sala</th><th>Agora</th><th>Última atividade</th><th>Rotina</th></tr></thead><tbody>
        {lista.map(f => { const st = stDe(f, d.rotinas, d.eventos), u = ult(f.id), rs = d.rotinas.filter(r => r.funcionario_id === f.id); return (
          <tr key={f.id} className="lkr" tabIndex={0} onClick={() => ctx.setSel("f:" + f.id)} onKeyDown={e => { if (e.key === "Enter") ctx.setSel("f:" + f.id); }}>
            <td><span style={{ display: "flex", gap: 10, alignItems: "center" }}><Av nome={f.nome} st={st.st} /><span><b style={{ fontWeight: 500 }}>{f.nome}</b><br /><span className="t3" style={{ fontSize: 12 }}>{f.cargo}</span></span></span></td>
            <td>{f.centro ? "gerente geral" : f.tipo === "bot" ? "funcionário" : f.tipo === "instalado" ? "instalado" : "especialista"}{f.de_fora ? ` · da ${f.de_fora}` : ""}</td>
            <td>{f.centro ? "centro" : modelo.salas.find(s => s.id === f.sala_id)?.nome ?? "—"}</td>
            <td><span className={`pill ${st.st}`}>{st.rotulo}</span></td>
            <td>{u ? <span style={{ display: "flex", gap: 6, color: "var(--tx2)", fontSize: 12 }}><Act tipo={u.tipo} />{u.resumo ?? ACT_NOME[u.tipo]} <span className="mono t3">{quando(u.criado_em)}</span></span> : <span className="t3">—</span>}</td>
            <td>{rs.length ? <span className={`pill ${rs.some(r => r.ligada) ? "trab" : "sem"}`}>{rs.some(r => r.ligada) ? "ligada" : "desligada"}</span> : <span className="t3">sem rotina</span>}</td>
          </tr>); })}
      </tbody></table>}</div>
  );
}

/* ============ DETALHE (inspetor e painel lateral, como detalhe() do protótipo) ============ */
function Detalhe({ ctx, alvo, voltar, aba0 }: { ctx: Ctx; alvo: string; voltar?: boolean; aba0?: "sessao" | "ficha" }) {
  const { d, modelo } = ctx;
  const [aba, setAba] = useState<"sessao" | "ficha">(aba0 ?? "sessao");
  const i = alvo.indexOf(":"), tp = alvo.slice(0, i), id = alvo.slice(i + 1);
  const fechar = voltar ? <button className="bt" onClick={() => ctx.entrar("")}>← {ctx.conta.nome}</button> : <button className="ib" aria-label="Fechar" onClick={() => ctx.setSel(null)}><Ic n="x" /></button>;
  const cab = (a: ReactNode, s: ReactNode, b: ReactNode) => <div className="dh" style={{ padding: "0 0 12px", border: 0 }}>{a}<span className="tt"><small>{s}</small><b>{b}</b></span>{fechar}</div>;
  const tl = (lista: Evento[]) => lista.length ? <div className="tline">{lista.map(e => (
    <div key={e.id} className="it"><Act tipo={e.tipo} /><p><b style={{ fontWeight: 500, color: "var(--tx)" }}>{nomeF(ctx, e.funcionario_id)}</b> {e.resumo ?? ""}{e.tarefa_codigo && <span className="mono t3"> · {e.tarefa_codigo}</span>}<small>{ACT_NOME[e.tipo]}</small></p><span className="mono">{quando(e.criado_em)}</span></div>))}</div>
    : <p className="t3">Sem atividade registrada.</p>;
  const af = <span className="tag af">a preencher</span>;
  const lst = (tit: string, xs: string[] | null) => <div><h4>{tit}</h4>{xs && xs.length ? <ul>{xs.map(x => <li key={x}>{x}</li>)}</ul> : af}</div>;

  if (tp === "f") {
    const f = d.funcionarios.find(x => x.id === id); if (!f) return null;
    const st = stDe(f, d.rotinas, d.eventos), rs = d.rotinas.filter(r => r.funcionario_id === f.id);
    const sala = modelo.salas.find(s => s.id === f.sala_id);
    const evs = recentes(d.eventos.filter(e => e.funcionario_id === f.id));
    const tipo = f.centro ? "gerente geral" : f.tipo === "bot" ? "funcionário" : f.tipo === "instalado" ? "instalado no cliente" : "especialista";
    const fichaEl = f.tipo !== "especialista" ? (
      <div className="det"><p>{f.faz ?? "—"}</p>{f.fonte && <p className="mono t3" style={{ fontSize: 12 }}>fonte: {f.fonte}</p>}
        {lst("No dia a dia, entrega", f.entrega)}<Pedidos xs={f.pedidos} />{lst("O que ele nunca faz sozinho", f.nunca_sozinho)}
        {f.placar ? <div><h4>Últimos 7 dias</h4><p style={{ margin: "0 0 4px" }}>{f.placar}</p>{f.placar_em && <p className="t3" style={{ fontSize: 12, margin: 0 }}>atualizado {new Date(f.placar_em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</p>}</div> : null}
        {f.nao_testado?.length ? <div><h4>O que ainda não foi testado</h4><ul>{f.nao_testado.map(x => <li key={x}>{x}</li>)}</ul></div> : null}
        <dl className="kv"><dt>Rotina</dt><dd>{rs.length ? rs.map(r => <span key={r.id} style={{ display: "block", marginBottom: 4 }}>{r.descricao}{r.quando ? ` · ${r.quando}` : ""} <span className={`pill ${r.ligada ? "trab" : "sem"}`}>{r.ligada ? "ligada" : "desligada"}</span></span>) : af}</dd>
          <dt>Canal</dt><dd>{f.canal ?? af}</dd><dt>Memória</dt><dd>{f.memoria ?? af}</dd><dt>Modelo</dt><dd>{f.modelo ?? af}</dd><dt>Custo</dt><dd>{f.custo ?? af}</dd>
          {f.de_fora && <><dt>De onde</dt><dd>da {f.de_fora}</dd></>}<dt>Status</dt><dd>{situacao(f)[0]}{f.status_nota ? ` · ${f.status_nota}` : ""}</dd></dl>
        <p className="t3" style={{ fontSize: 12, margin: 0 }}>Funcionário = rotina + memória + canal. Toda rotina nasce desligada; só um diretor liga.</p></div>
    ) : (
      <div className="det"><p>{f.faz ?? "—"}</p>{f.fonte && <p className="mono t3" style={{ fontSize: 12 }}>fonte: {f.fonte}</p>}
        <dl className="kv"><dt>Tipo</dt><dd>especialista · chamado numa sessão</dd><dt>Na Órbita</dt><dd>só enquanto trabalha</dd><dt>Modelo</dt><dd>{f.modelo ?? af}</dd><dt>Rotina</dt><dd>não tem: sem rotina, é ferramenta</dd></dl>
        <p className="t3" style={{ fontSize: 12, margin: 0 }}>Vira funcionário quando ganhar rotina, memória e canal, no molde docs/organizacao/_moldes/ficha.md.</p></div>);
    const entregas = evs.filter(e => e.tipo === "terminou");
    return <>
      {cab(<Av nome={f.nome} st={st.st} lg />, `${tipo} · ${f.centro ? "centro da sede" : sala?.nome ?? "sem sala"}`, `${f.nome}${f.etiqueta ? " · " + f.etiqueta : f.cargo ? " · " + f.cargo : ""}`)}
      <span className={`pill ${st.st}`} style={{ marginBottom: 8 }}>{st.rotulo}</span>
      <div className="tabs" role="tablist" style={{ marginBottom: 14 }}><button role="tab" aria-selected={aba === "sessao"} onClick={() => setAba("sessao")}>Sessão</button><button role="tab" aria-selected={aba === "ficha"} onClick={() => setAba("ficha")}>Ficha</button></div>
      {aba === "ficha" ? fichaEl : (
        <div className="det">
          <div><h4>Linha do tempo da sessão</h4>{tl(evs.slice(0, 12))}</div>
          <div><h4>Entregas ligadas</h4>{entregas.length ? entregas.map(e => <p key={e.id} style={{ margin: "0 0 4px", display: "flex", gap: 6 }}><Act tipo="terminou" />{e.resumo}<span className="mono t3">{quando(e.criado_em)}</span></p>) : <p className="t3">Nenhuma entrega registrada ainda.</p>}</div>
          <a className="mono t3" href={`${ctx.base}/ficha/${f.slug}`} style={{ fontSize: 12 }}>abrir a ficha em página própria →</a>
        </div>)}
    </>;
  }
  if (tp === "s") {
    const s = modelo.salas.find(x => x.id === id); if (!s) return null;
    const idx = porCodigo(d.tarefas);
    const ts = d.tarefas.filter(t => t.sala_id === id && aberta(t));
    return <>{cab(<i className="dot" style={{ ["--c" as string]: s.cor, width: 10, height: 10 }} />, "sala", s.nome)}
      <div className="det">
        <dl className="kv"><dt>Coordenador</dt><dd>{s.coordenador ?? <span className="tag af">a definir</span>}</dd><dt>Calor</dt><dd>{estadoSala(s)}</dd><dt>Abertas</dt><dd className="mono">{s.c.abertas} · {s.c.fazendo} fazendo · {s.c.travadas} travadas</dd></dl>
        <div><h4>Quem está aqui</h4>{s.membros.length ? s.membros.map(m => (
          <button key={m.id} className="srow" style={{ padding: "8px 0" }} onClick={() => { if (!m.humano) ctx.setSel("f:" + m.id); }}><Av nome={m.nome} st={m.st} humano={m.humano} /><span><span className="nm"><b>{m.nome}</b><span className="mono">{m.cargo}</span></span></span><span className={`pill ${m.st}`}>{m.rotulo}</span></button>))
          : <p className="t3">Ninguém trabalhando nesta sala ainda.</p>}</div>
        <div><h4>Tarefas</h4>{ts.length ? ts.map(t => (
          <button key={t.id} className="srow" style={{ padding: "8px 0", gridTemplateColumns: "auto minmax(0,1fr) auto" }} onClick={() => ctx.setSel("t:" + t.id)}><IdTag id={t.codigo} cor={s.cor} /><span>{t.titulo}</span><span className="mono t3">{travada(t, idx) ? "trav." : t.status === "fazendo" ? "fazendo" : "a fazer"}</span></button>))
          : <p className="t3">Nada aberto.</p>}</div>
        {s.humano && <div><h4>O que continua 100% humano</h4><p>{s.humano}</p></div>}
        {!voltar && <div><button className="bt" onClick={() => ctx.entrar(s.id)}>Entrar na sala</button></div>}
      </div></>;
  }
  if (tp === "t") {
    const t = d.tarefas.find(x => x.id === id); if (!t) return null;
    const s = modelo.salas.find(x => x.id === t.sala_id), trav = travada(t, porCodigo(d.tarefas));
    return <>{cab(<IdTag id={t.codigo} cor={s?.cor} />, s?.nome ?? "sem sala", t.titulo)}
      <div className="det">
        <dl className="kv"><dt>Dono</dt><dd>{dono(t)}</dd><dt>Estado</dt><dd>{trav ? `travada · espera ${t.bloqueado_por}` : t.status === "fazendo" ? "em andamento" : t.status === "aberto" ? "a fazer" : t.status}</dd>{t.trilha && <><dt>Trilha</dt><dd>{t.trilha}</dd></>}<dt>Mexida</dt><dd className="mono">{quando(t.atualizado_em)}</dd></dl>
        <div><h4>Atividade</h4>{tl(recentes(d.eventos.filter(e => e.tarefa_codigo === t.codigo)).slice(0, 10))}</div>
        <p className="t3" style={{ fontSize: 12, margin: 0 }}>O status da tarefa ainda se muda no Projetos do CRM.</p>
      </div></>;
  }
  if (tp === "ok") {
    const x = (d.fila ?? []).find(k => k.id === id); if (!x) return null;
    const agir = async (dec: "aprovado" | "adiado" | "recusado") => { await decidir([x.id], dec); ctx.setSel(null); ctx.onMudou(); };
    return <>{cab(<IdTag id={x.tarefa_codigo ?? "OK"} cor="#D4B67C" />, x.tipo === "so_voce" ? "decisão sua" : "a IA resolve, com o seu ok", x.titulo)}
      <div className="det"><p>{x.detalhe ?? "—"}</p><p className="mono t3" style={{ fontSize: 12 }}>pedido por {nomeF(ctx, x.funcionario_id)} · {quando(x.criado_em)}</p>
        <div className="btns"><button className="bt br" onClick={() => agir("aprovado")}><Ic n="ok" />Aprovar</button><button className="bt" onClick={() => agir("adiado")}>Adiar</button><button className="bt" onClick={() => agir("recusado")}>Recusar</button></div></div></>;
  }
  return null;
}

/* ============ BUSCA (Ctrl K) ============ */
function Paleta({ ctx, contas, fechar }: { ctx: Ctx; contas: Conta[]; fechar: () => void }) {
  const [q, setQ] = useState(""), [i, setI] = useState(0);
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const telas: [string, string][] = [["", "Agora"], ["/mesa", "Mesa"], ["/estrutura", "Estrutura"], ["/funcionarios", "Funcionários"], ["/semana", "Semana"], ...(ctx.conta.tipo === "arvex" ? [["/clientes", "Clientes"] as [string, string]] : [])];
  const itens: { g: string; l: string; run: () => void }[] = [
    ...telas.map(([h, l]) => ({ g: "Ir para", l, run: () => { location.hash = ctx.base + h; } })),
    ...ctx.modelo.salas.map(s => ({ g: "Salas", l: s.nome, run: () => ctx.entrar(s.id) })),
    ...ctx.d.funcionarios.map(f => ({ g: "Funcionários", l: `${f.nome}${f.cargo ? " · " + f.cargo : ""}`, run: () => ctx.setSel("f:" + f.id) })),
    ...contas.filter(c => c.id !== ctx.conta.id).map(c => ({ g: "Empresas", l: c.nome, run: () => { location.hash = `#/conta/${c.slug}`; } })),
  ].filter(x => !q || norm(x.l).includes(norm(q))).slice(0, 30);
  const rodar = (k: number) => { const x = itens[k]; fechar(); x?.run(); };
  return (
    <div className="pal" role="dialog" aria-modal="true" aria-label="Busca rápida" onClick={fechar}>
      <div className="pbox" onClick={e => e.stopPropagation()}>
        <input autoFocus placeholder="Buscar sala, funcionário, tela ou empresa…" value={q} onChange={e => { setQ(e.target.value); setI(0); }}
          onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); setI(Math.min(i + 1, itens.length - 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setI(Math.max(i - 1, 0)); } else if (e.key === "Enter") rodar(i); else if (e.key === "Escape") fechar(); }} />
        <ul role="listbox">{itens.map((x, k) => (
          <li key={x.g + x.l + k}>{(k === 0 || itens[k - 1].g !== x.g) && <div className="grp">{x.g}</div>}<button role="option" aria-selected={k === i} onMouseEnter={() => setI(k)} onClick={() => rodar(k)}><span>{x.l}</span><span className="sp" /><span className="t3 mono">↵</span></button></li>))}
          {!itens.length && <li className="t3" style={{ padding: 12 }}>Nada encontrado.</li>}</ul>
      </div>
    </div>
  );
}
