import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { acoes } from "./acoes";
import { ETAPAS, NOME_ETAPA, type LeadV, type Venda } from "./dados";
import { campos, emReais, MOTIVOS_PERDA, numeroEnvio, parcelas, PEDE_PASSO, type RespostaEtapa } from "./regras";

// As perguntas que o CRM fazia em janelas: mudar de etapa, registrar a venda, criar e editar lead.
export function Dialogo({ titulo, sub, onFechar, onEnviar, ok, ocupado, erro, children, extra }: { titulo: string; sub?: string; onFechar: () => void; onEnviar: () => void; ok: string; ocupado?: boolean; erro?: string; children: ReactNode; extra?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  const enviar = (e: FormEvent) => { e.preventDefault(); if (!ocupado) onEnviar(); };
  return (
    <dialog ref={ref} className="dlg" aria-label={titulo} onCancel={e => { e.preventDefault(); onFechar(); }}
      onKeyDown={e => { if (e.key === "Escape") e.stopPropagation(); }}>
      <form onSubmit={enviar}>
        <div className="dlg-h"><div><h2>{titulo}</h2>{sub && <p className="t3">{sub}</p>}</div><button type="button" className="ib" aria-label="Fechar" onClick={onFechar}>✕</button></div>
        <div className="dlg-c">{children}</div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="dlg-p">{extra}<span style={{ flex: 1 }} /><button type="button" className="bt" onClick={onFechar}>Cancelar</button><button className="bt br" disabled={ocupado}>{ocupado ? "Salvando…" : ok}</button></div>
      </form>
    </dialog>
  );
}
export const Campo = ({ nome, dica, children, largo }: { nome: string; dica?: string; children: ReactNode; largo?: boolean }) => <label className={`cp ${largo ? "largo" : ""}`}><span>{nome}</span>{children}{dica && <small>{dica}</small>}</label>;

const p2 = (n: number) => String(n).padStart(2, "0");
const diaLocal = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const PERGUNTA: Record<string, [string, string]> = {
  perdido: ["Por que perdemos?", "Marcar como perdido"], call: ["Agendar a call", "Agendar"], quente: ["Call feita. E agora?", "Salvar"],
  fup1: ["Follow-up 1", "Salvar"], fup2: ["Follow-up 2", "Salvar"], fup3: ["Follow-up 3", "Salvar"], volta_depois: ["Quando abordar de novo?", "Agendar retomada"], fechado: ["Fechamento", "Registrar a venda"],
};

export function MudarEtapa({ lead, para, posicao, forma, onFechar, onFeito }: { lead: LeadV; para: string; posicao?: number; forma?: Venda["metodo"] | null; onFechar: () => void; onFeito: (msg: string) => void }) {
  const amanha = new Date(Date.now() + 86_400_000);
  const [r, setR] = useState<RespostaEtapa>({
    dataCall: lead.data_call?.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/)?.[0] ?? `${diaLocal(amanha)}T10:00`,
    passo: PEDE_PASSO.includes(para) ? lead.proximo_passo ?? "" : "", ticket: lead.ticket ? String(lead.ticket).replace(".", ",") : "", retomar: diaLocal(new Date(Date.now() + 30 * 86_400_000)),
  });
  const [v, setV] = useState<Omit<Venda, "valor" | "parcelas">>({ cliente: lead.nome, condicao: "avista", metodo: forma ?? "pix", responsavel: lead.closer ?? lead.resp ?? "", obs: "" });
  const [np, setNp] = useState(2);
  const [ps, setPs] = useState<{ valor: string; vencimento: string }[]>([]);
  const [soValor, setSoValor] = useState(false);
  const [erro, setErro] = useState(""), [ocupado, setOcupado] = useState(false);
  const m = (c: Partial<RespostaEtapa>) => { setR({ ...r, ...c }); setErro(""); };
  const total = emReais(r.ticket) ?? 0, n = v.condicao === "avista" ? 1 : v.condicao === "entrada_saldo" ? 2 : Math.min(12, Math.max(2, np || 2));
  useEffect(() => { if (para === "fechado") setPs(parcelas(total, n).map(x => ({ valor: x.valor.toFixed(2).replace(".", ","), vencimento: x.vencimento }))); }, [total, n, para]);
  const [titulo, ok] = PERGUNTA[para] ?? ["Mover " + lead.nome, "Mover"];

  async function salvar() {
    const c = campos(para, r); if ("falta" in c) { setErro(c.falta); return; }
    const vende = para === "fechado" && !soValor;
    const lista = ps.map(x => ({ valor: emReais(x.valor) ?? 0, vencimento: x.vencimento }));
    if (vende) {
      if (!total || !v.cliente.trim()) { setErro("Preencha o cliente e o valor da venda."); return; }
      if (lista.some(x => !x.vencimento)) { setErro("Toda parcela precisa de vencimento."); return; }
      if (Math.abs(lista.reduce((a, x) => a + x.valor, 0) - total) > 0.01) { setErro("A soma das parcelas não bate com o valor da venda."); return; }
    }
    setOcupado(true);
    try { await acoes.moverLead(lead.id, para, { ...c.ok, ...(posicao !== undefined ? { posicao } : {}) }); }
    catch (e) { setErro("Não moveu: " + (e as Error).message); setOcupado(false); return; }
    try { if (vende) await acoes.registrarVenda(lead, { ...v, cliente: v.cliente.trim(), valor: total, parcelas: lista }); onFeito(vende ? `${lead.nome}: venda registrada.` : `${lead.nome} foi para ${NOME_ETAPA[para]}.`); }
    catch (e) { onFeito(`${lead.nome} foi para Fechado, mas a venda não foi registrada: ${(e as Error).message}.`); }
  }
  return (
    <Dialogo titulo={titulo} sub={lead.nome} ok={para === "fechado" && soValor ? "Só fechar" : ok} onFechar={onFechar} onEnviar={salvar} ocupado={ocupado} erro={erro}>
      {para === "perdido" && <><div className="chips largo" role="group" aria-label="Motivo da perda">{MOTIVOS_PERDA.map(x => <button key={x} type="button" className="chipb" aria-pressed={r.motivo === x} onClick={() => m({ motivo: x })}>{x}</button>)}</div>
        {r.motivo === "Outro" && <Campo nome="Qual?" largo><input autoFocus value={r.outro ?? ""} onChange={e => m({ outro: e.target.value })} /></Campo>}</>}
      {para === "call" && <Campo nome="Dia e hora" largo><input type="datetime-local" autoFocus value={r.dataCall} onChange={e => m({ dataCall: e.target.value })} /></Campo>}
      {PEDE_PASSO.includes(para) && <Campo nome="Próximo passo" largo dica="Sem próximo passo, o lead para nesta coluna e ninguém percebe."><input autoFocus value={r.passo} placeholder={para === "quente" ? "Ex.: enviar a proposta hoje às 18h" : "Ex.: áudio de retomada na terça"} onChange={e => m({ passo: e.target.value })} /></Campo>}
      {para === "quente" && <Campo nome="Valor da proposta (R$)" dica="Opcional."><input inputMode="decimal" value={r.ticket} placeholder="5.000" onChange={e => m({ ticket: e.target.value })} /></Campo>}
      {para === "volta_depois" && <><Campo nome="Retomar em"><input type="date" autoFocus value={r.retomar} onChange={e => m({ retomar: e.target.value })} /></Campo><Campo nome="Contexto" largo dica="Opcional."><input value={r.passo} placeholder="Ex.: reavalia depois do fim de ano" onChange={e => m({ passo: e.target.value })} /></Campo></>}
      {para === "fechado" && <>
        <Campo nome="Valor da venda (R$)"><input autoFocus inputMode="decimal" value={r.ticket} placeholder="1.500" onChange={e => m({ ticket: e.target.value })} /></Campo>
        <label className="cp marca-l"><input type="checkbox" checked={soValor} onChange={e => setSoValor(e.target.checked)} /><span>Registrar as parcelas depois</span></label>
        {!soValor && <>
          <Campo nome="Cliente"><input value={v.cliente} onChange={e => setV({ ...v, cliente: e.target.value })} /></Campo>
          <Campo nome="Responsável pela cobrança"><input value={v.responsavel} onChange={e => setV({ ...v, responsavel: e.target.value })} /></Campo>
          <Campo nome="Condição"><select value={v.condicao} onChange={e => setV({ ...v, condicao: e.target.value as Venda["condicao"] })}><option value="avista">À vista</option><option value="parcelado">Parcelado</option><option value="entrada_saldo">Entrada + saldo</option></select></Campo>
          <Campo nome="Forma"><select value={v.metodo} onChange={e => setV({ ...v, metodo: e.target.value as Venda["metodo"] })}><option value="pix">Pix</option><option value="boleto">Boleto</option><option value="cartao">Cartão</option></select></Campo>
          {v.condicao === "parcelado" && <Campo nome="Número de parcelas"><input type="number" min={2} max={12} value={np} onChange={e => setNp(Number(e.target.value))} /></Campo>}
          <div className="largo parcs" aria-label="Parcelas">{ps.map((x, i) => <div key={i}><span className="t3">{v.condicao === "entrada_saldo" ? (i ? "Saldo" : "Entrada") : n === 1 ? "Única" : `${i + 1}ª`}</span>
            <input inputMode="decimal" aria-label={`Valor da parcela ${i + 1}`} value={x.valor} onChange={e => setPs(ps.map((y, j) => j === i ? { ...y, valor: e.target.value } : y))} />
            <input type="date" aria-label={`Vencimento da parcela ${i + 1}`} value={x.vencimento} onChange={e => setPs(ps.map((y, j) => j === i ? { ...y, vencimento: e.target.value } : y))} /></div>)}</div>
          <Campo nome="Observação" largo><input value={v.obs} onChange={e => setV({ ...v, obs: e.target.value })} /></Campo>
        </>}
      </>}
    </Dialogo>
  );
}

const ORIGENS = ["WhatsApp", "Instagram", "Indicação", "Tráfego Pago"];
const com = (l: string[], atual?: string | null) => atual && !l.includes(atual) ? [...l, atual] : l;   // o valor de hoje sempre aparece, para não trocar sem querer
export function FormLead({ lead, equipe, eu, diretor, onFechar, onFeito }: { lead: LeadV | null; equipe: string[]; eu: string; diretor: boolean; onFechar: () => void; onFeito: (msg: string, id?: string) => void }) {
  const [f, setF] = useState({ nome: lead?.semLead ? "" : lead?.nome ?? "", tel: lead?.tel ?? "", origem: lead?.origem ?? "WhatsApp", resp: lead ? lead.resp ?? "" : equipe.includes(eu) ? eu : "", closer: lead?.closer ?? "", socio: lead?.socio ?? "Não informado",
    ticket: lead?.ticket ? String(lead.ticket).replace(".", ",") : "", proximo_passo: lead?.proximo_passo ?? "", reabordar_em: lead?.reabordar_em ?? "", data_call: lead?.data_call ?? "", obs: lead?.obs ?? "", status: "novo" });
  const [erro, setErro] = useState(""), [ocupado, setOcupado] = useState(false);
  const novo = !lead || !!lead.semLead, p = (c: Partial<typeof f>) => { setF({ ...f, ...c }); setErro(""); };
  async function salvar() {
    if (!f.nome.trim()) { setErro("Falta o nome."); return; }
    if (f.tel.trim() && f.tel !== lead?.tel && !numeroEnvio(f.tel)) { setErro("Telefone incompleto: DDD + número."); return; }
    if (f.ticket.trim() && emReais(f.ticket) === undefined) { setErro("O valor precisa ser um número."); return; }
    const c = { nome: f.nome.trim(), tel: f.tel.trim() || null, origem: f.origem || null, resp: f.resp || null, closer: f.closer || null, socio: f.socio || null, obs: f.obs.trim() || null, proximo_passo: f.proximo_passo.trim() || null, reabordar_em: f.reabordar_em || null, data_call: f.data_call || null,
      ...(diretor ? { ticket: emReais(f.ticket) ?? null } : {}) };
    setOcupado(true);
    try {
      if (novo) { const id = await acoes.criarLead({ ...c, status: lead?.semLead ? "contato" : f.status, ...(lead?.semLead ? { origem: "whatsapp-agente-sdr" } : {}) }); onFeito(`${c.nome} entrou no Pipeline.`, id); }
      else { await acoes.editarLead(lead!.id, c); onFeito(`${c.nome}: salvo.`); }
    } catch (e) { setErro("Não salvou: " + (e as Error).message); setOcupado(false); }
  }
  const sel = (k: "resp" | "closer" | "origem", ops: string[], vazio?: string) => <select value={f[k]} onChange={e => p({ [k]: e.target.value })}>{vazio && <option value="">{vazio}</option>}{com(ops, f[k]).map(x => <option key={x}>{x}</option>)}</select>;
  return (
    <Dialogo titulo={!lead ? "Novo lead" : lead.semLead ? "Salvar como lead" : "Editar lead"} sub={lead && !lead.semLead ? lead.nome : undefined} ok="Salvar" onFechar={onFechar} onEnviar={salvar} ocupado={ocupado} erro={erro}>
      <Campo nome="Nome"><input autoFocus value={f.nome} onChange={e => p({ nome: e.target.value })} /></Campo>
      <Campo nome="WhatsApp"><input inputMode="tel" value={f.tel} placeholder="(85) 99999-9999" onChange={e => p({ tel: e.target.value })} readOnly={!!lead?.semLead} /></Campo>
      {!lead?.semLead && <Campo nome="Origem">{sel("origem", ORIGENS)}</Campo>}
      {!lead && <Campo nome="Etapa"><select value={f.status} onChange={e => p({ status: e.target.value })}>{ETAPAS.filter(e => e.id === "novo" || e.id === "contato").map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}</select></Campo>}
      <Campo nome="Quem atende">{sel("resp", equipe, "Ninguém")}</Campo>
      <Campo nome="Closer">{sel("closer", equipe, "Ninguém")}</Campo>
      <Campo nome="Tem sócio"><select value={f.socio} onChange={e => p({ socio: e.target.value })}>{com(["Não informado", "Sim", "Não"], f.socio).map(x => <option key={x}>{x}</option>)}</select></Campo>
      {diretor && <Campo nome="Valor (R$)"><input inputMode="decimal" value={f.ticket} onChange={e => p({ ticket: e.target.value })} /></Campo>}
      {!novo && <><Campo nome="Call"><input type={!f.data_call || /^\d{4}-\d{2}-\d{2}T/.test(f.data_call) ? "datetime-local" : "text"} value={/^\d{4}-\d{2}-\d{2}T/.test(f.data_call) ? f.data_call.slice(0, 16) : f.data_call} onChange={e => p({ data_call: e.target.value })} /></Campo>
        <Campo nome="Retomar em"><input type="date" value={f.reabordar_em} onChange={e => p({ reabordar_em: e.target.value })} /></Campo>
        <Campo nome="Próximo passo" largo><input value={f.proximo_passo} onChange={e => p({ proximo_passo: e.target.value })} /></Campo></>}
      <Campo nome="Observações" largo><textarea rows={3} value={f.obs} onChange={e => p({ obs: e.target.value })} /></Campo>
    </Dialogo>
  );
}

export function NovaConversa({ onFechar, onAbrir }: { onFechar: () => void; onAbrir: (tel: string) => void }) {
  const [tel, setTel] = useState(""), [erro, setErro] = useState("");
  return (
    <Dialogo titulo="Nova conversa" ok="Abrir" onFechar={onFechar} erro={erro} onEnviar={() => { const n = numeroEnvio(tel); if (n) onAbrir(n); else setErro("Telefone incompleto: DDD + número."); }}>
      <Campo nome="WhatsApp do lead" largo dica="Com DDD. Nada é enviado até você escrever."><input autoFocus inputMode="tel" value={tel} placeholder="(85) 99999-9999" onChange={e => { setTel(e.target.value); setErro(""); }} /></Campo>
    </Dialogo>
  );
}
