import { useEffect, useMemo, useState } from "react";
import { quando } from "../casca/ui";
import { Conversa, type ComercialCtx } from "./AoVivo";
import { avulso, NOME_ETAPA, type LeadV } from "./dados";
import { NovaConversa } from "./Dialogos";
import { Ficha } from "./Ficha";
import { callAConfirmar, chaveTel, grupoConversa, iaPediu, nomeAtendente, resolvida, type Grupo } from "./regras";
import { BarraZap, ConectarZap } from "./WhatsApp";

// A caixa do atendimento: todas as conversas do número, com ou sem lead. Os grupos saem da própria conversa; só "resolvida" é marcada à mão.
type G = Grupo | "todas" | "resolvidas" | "arquivadas";
const VAZIO: Record<G, string> = { todas: "Nenhuma conversa aberta.", esperando: "Ninguém esperando resposta.", ia: "Nenhuma conversa com a IA agora.", aguardando: "Nada aguardando o lead.", resolvidas: "Nenhuma conversa resolvida.", arquivadas: "Nenhuma conversa arquivada." };

// não lida = o lead falou depois da última vez que esta pessoa abriu a conversa (guardado neste navegador)
const CHAVE = "sede_vistas";
type Vistas = { base: number; v: Record<string, number> };
function lerVistas(): Vistas | null { try { return JSON.parse(localStorage.getItem(CHAVE) ?? "null"); } catch { return null; } }
function gravarVistas(v: Vistas) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch { /* navegador sem espaço: só perde o aviso de nova */ } }

export default function Conversas({ c }: { c: ComercialCtx }) {
  const [q, setQ] = useState(""), [lim, setLim] = useState(60), [nova, setNova] = useState(false), [qr, setQr] = useState(false);
  const [novoTel, setNovoTel] = useState<string | null>(null);
  // no primeiro uso, o que já existia conta como visto: senão a caixa abriria com centenas de "novas"
  const [vistas, setVistas] = useState<Vistas>(() => { const v = lerVistas(); if (v) return v; const n = { base: c.d.msgs.reduce((m, x) => Math.max(m, x.n ?? 0), 0), v: {} }; gravarVistas(n); return n; });
  const convs = useMemo(() => {
    const porChave = new Map<string, LeadV>();
    const arq = new Set(c.d.arquivados.map(l => l.id)), porData = (a: LeadV, b: LeadV) => a.created_at.localeCompare(b.created_at);
    const antigosPrimeiro = [...[...c.d.arquivados].sort(porData), ...[...c.d.leads].sort(porData)];   // o do quadro ganha do arquivado com o mesmo número
    for (const l of antigosPrimeiro) { const k = chaveTel(l.tel); if (k) porChave.set(k, l); }   // dois cadastros do mesmo número: fica o mais novo
    for (const l of c.d.avulsos) porChave.set(chaveTel(l.tel), l);
    return [...c.d.porTel].flatMap(([k, ms]) => {
      const l = porChave.get(k), ult = ms[ms.length - 1]; if (!l || !ult) return [];
      const g: G = arq.has(l.id) ? "arquivadas" : resolvida(c.d.estados.get(k), ms) ? "resolvidas" : grupoConversa(c.comIa(l), ult.autor, iaPediu(l, ult.autor));
      const pediu = g === "esperando" && iaPediu(l, ult.autor);
      return [{ k, l, ult, g, pediu, nova: ult.autor === "lead" && (ult.n ?? 0) > Math.max(vistas.base, vistas.v[k] ?? 0) }];
    }).sort((a, b) => Number(b.pediu) - Number(a.pediu) || (b.ult.em ?? "").localeCompare(a.ult.em ?? "") || (b.ult.n ?? 0) - (a.ult.n ?? 0));
  }, [c.d, vistas]);
  const doGrupo = (g: G) => g === "todas" ? convs.filter(x => x.g !== "resolvidas" && x.g !== "arquivadas") : convs.filter(x => x.g === g);
  const grupos = ([["esperando", "Esperando resposta"], ...(c.d.ia.ligada ? [["ia", "Com o Agente SDR"]] : []), ["aguardando", "Aguardando o lead"], ["todas", "Todas"], ["resolvidas", "Resolvidas"], ...(convs.some(x => x.g === "arquivadas") ? [["arquivadas", "Arquivadas"]] : [])] as [G, string][]);
  const [g, setG] = useState<G>(() => doGrupo("esperando").length ? "esperando" : "todas");
  const t = q.trim().toLowerCase(), qd = t.replace(/\D/g, "");
  const lista = t ? convs.filter(x => x.l.nome.toLowerCase().includes(t) || (qd.length >= 4 && x.k.includes(chaveTel(qd)))) : doGrupo(g);   // a busca olha todos os grupos

  // o aberto pode ser um lead, um número avulso (que vira lead no meio do caminho) ou uma conversa nova ainda sem mensagem
  const aberto = useMemo(() => {
    if (!c.sel) return undefined;
    const todos = [...c.d.leads, ...c.d.arquivados], l = todos.find(x => x.id === c.sel); if (l) return l;
    if (!c.sel.startsWith("tel:")) return undefined;
    const k = c.sel.slice(4);
    return todos.find(x => chaveTel(x.tel) === k) ?? c.d.avulsos.find(x => x.id === c.sel) ?? (novoTel && chaveTel(novoTel) === k ? avulso(k, [], novoTel) : undefined);
  }, [c.sel, c.d, novoTel]);
  const kAberta = aberto ? chaveTel(aberto.tel) : "", msgs = c.d.porTel.get(kAberta) ?? [], ultN = msgs[msgs.length - 1]?.n ?? 0;
  useEffect(() => {
    if (!kAberta || !ultN || document.visibilityState !== "visible") return;
    setVistas(v => { if ((v.v[kAberta] ?? 0) >= ultN) return v; const n = { ...v, v: { ...v.v, [kAberta]: ultN } }; gravarVistas(n); return n; });
  }, [kAberta, ultN]);
  const novas = convs.filter(x => x.nova).length;
  return (
    <div className={`salamod caixa ${aberto || qr ? "aberta" : ""}`}>
      <div className="mod-lista">
        <div className="hd" style={{ marginBottom: 10 }}><h1>Conversas</h1><span className="mono">{novas ? `${novas} com mensagem nova` : `${doGrupo("todas").length} abertas`}</span><span style={{ flex: 1 }} /><button className="bt br" onClick={() => setNova(true)}>Nova</button></div>
        <BarraZap zap={c.zap} diretor={c.diretor} onConectar={() => setQr(true)} />
        <input className="busca-mod larga" placeholder="Buscar nome ou telefone…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar conversa" />
        {!t && <div className="chips" role="group" aria-label="Grupo de conversas">{grupos.map(([id, nome]) => <button key={id} className="chipb" aria-pressed={g === id} onClick={() => { setG(id); setLim(60); }}>{nome} <span className="mono">{doGrupo(id).length}</span></button>)}</div>}
        <div className="sess" style={{ marginTop: 10 }}>
          {lista.length ? lista.slice(0, lim).map(({ k, l, ult, g: gr, pediu, nova: nv }) => (
            <button key={k} className={`srow ${kAberta === k ? "sel-row" : ""} ${nv ? "nova" : ""}`} onClick={() => { setQr(false); c.setSel(l.id); }}>
              <span className={`av ${c.comIa(l) ? "ia" : "h"}`} aria-hidden="true">{l.semLead ? "?" : l.nome.slice(0, 2).toUpperCase()}</span>
              <span><span className="nm"><b>{l.nome}</b></span>
                <span className="la"><span className="corta">{ult.autor === "lead" ? "" : ult.autor === "agente" ? "IA: " : "Equipe: "}{ult.texto}</span></span>
                <span className="mono t3 et">{l.semLead ? "sem cadastro" : NOME_ETAPA[l.status] ?? l.status}{l.atendente ? ` · ${nomeAtendente(l.atendente)}` : ""}</span></span>
              <span className="tm">{ult.em ? quando(ult.em) : ""}{c.digitando.has(l.id) ? <span className="pill trab">digitando</span> : pediu ? <span className="pill voce">precisa de você</span> : callAConfirmar(l) ? <span className="pill voce">confirmar call</span> : nv ? <span className="pill voce">nova</span> : gr === "esperando" && (t || g !== "esperando") ? <span className="pill voce">responder</span> : null}</span>
            </button>)) : <div className="vazio">{t ? "Nada encontrado." : VAZIO[g]}</div>}
        </div>
        {lista.length > lim && <button className="bt" style={{ marginTop: 10 }} onClick={() => setLim(lim + 120)}>Mostrar mais ({lista.length - lim})</button>}
      </div>
      <section className="vivo-conv glass mod-painel" aria-label="Conversa">
        {qr ? <ConectarZap onFechar={() => setQr(false)} onFeito={() => { setQr(false); c.zap.conferir(); c.avisar("WhatsApp conectado. Buscando as mensagens."); }} />
          : aberto ? <Conversa key={kAberta} c={c} lead={aberto} msgs={msgs} modo="caixa" seguindo={false} onVoltar={() => c.setSel(null)} /> : <div className="vazio">Escolha uma conversa.</div>}
      </section>
      {aberto && !qr && <aside className="glass mod-ficha" aria-label="Ficha do lead"><Ficha key={aberto.id} c={c} l={aberto} naCaixa /></aside>}
      {nova && <NovaConversa onFechar={() => setNova(false)} onAbrir={tel => { setNova(false); setQr(false); setNovoTel(tel); const k = chaveTel(tel); c.setSel([...c.d.leads, ...c.d.arquivados].find(x => chaveTel(x.tel) === k)?.id ?? "tel:" + k); }} />}
    </div>
  );
}
