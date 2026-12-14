import { useCallback, useEffect, useRef, useState } from "react";
import { acoes } from "./acoes";
import type { Conexao, Msg } from "./dados";
import { telInteiro } from "./regras";

// O número do atendimento: estado da conexão, QR que se renova, busca das mensagens novas e o player de mídia.
export interface Zap { c: Conexao | null; erro: boolean; conferir: () => Promise<void> }
const CICLO = 25_000;

/** Confere a conexão e busca as mensagens a cada 25 s com a aba visível (antes, só a tela do CRM buscava). */
export function useWhatsApp(ligado: boolean, aoChegar: () => void): Zap {
  const [c, setC] = useState<Conexao | null>(null), [erro, setErro] = useState(false);
  const chegou = useRef(aoChegar); chegou.current = aoChegar;
  const ocupado = useRef(false);
  const conferir = useCallback(async () => {
    if (ocupado.current) return; ocupado.current = true;
    try {
      const x = await acoes.conexao(); setC(x); setErro(false);
      if (x.conectado && await acoes.sincronizar() > 0) chegou.current();
    } catch { setErro(true); } finally { ocupado.current = false; }
  }, []);
  useEffect(() => {
    if (!ligado) return;
    const f = () => { if (document.visibilityState === "visible") conferir(); };
    f(); const id = setInterval(f, CICLO); document.addEventListener("visibilitychange", f);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", f); };
  }, [ligado, conferir]);
  return { c, erro, conferir };
}

export function BarraZap({ zap, diretor, onConectar }: { zap: Zap; diretor: boolean; onConectar: () => void }) {
  const [certeza, setCerteza] = useState(false), [msg, setMsg] = useState("");
  if (!zap.c) return zap.erro ? <div className="zap off"><span>Não deu para conferir o WhatsApp agora.</span><button className="bt" onClick={zap.conferir}>Tentar de novo</button></div> : null;
  if (!zap.c.conectado) return <div className="zap off" role="alert"><span><b>WhatsApp desconectado.</b> Nada chega nem sai até conectar o número.</span><button className="bt br" onClick={onConectar}>Conectar</button></div>;
  const tirar = async () => { try { await acoes.desconectar(); setCerteza(false); await new Promise(r => setTimeout(r, 1500)); await zap.conferir(); } catch (e) { setMsg((e as Error).message); } };
  return <div className="zap on"><span><i aria-hidden="true" />WhatsApp conectado{zap.c.numero ? ` · ${telInteiro(zap.c.numero)}` : ""}</span>{msg && <span className="erro">{msg}</span>}
    {certeza ? <span className="zap-c">Desconectar este número?<button className="bt" onClick={tirar}>Sim, desconectar</button><button className="bt" onClick={() => setCerteza(false)}>Não</button></span>
      : diretor && <button className="bt" onClick={() => setCerteza(true)}>Trocar número</button>}</div>;
}

/** O código do WhatsApp vence em ~20 s: a imagem se renova sozinha e a tela muda quando conecta. */
export function ConectarZap({ onFeito, onFechar }: { onFeito: () => void; onFechar: () => void }) {
  const [img, setImg] = useState<string | null>(null), [erro, setErro] = useState(""), [vez, setVez] = useState(0);
  const feito = useRef(onFeito); feito.current = onFeito;
  useEffect(() => {
    let vivo = true;
    const buscar = async () => { try { const r = await acoes.qr(); if (!vivo) return; setErro(""); if (r.conectado) feito.current(); else if (r.img) setImg(r.img); } catch (e) { if (vivo) setErro((e as Error).message); } };
    const ver = async () => { try { if ((await acoes.conexao()).conectado && vivo) { vivo = false; feito.current(); } } catch { /* tenta de novo no próximo ciclo */ } };
    buscar(); const a = setInterval(buscar, 20_000), b = setInterval(ver, 3_000);
    return () => { vivo = false; clearInterval(a); clearInterval(b); };
  }, [vez]);
  return (
    <div className="qr-p"><h2>Conectar o WhatsApp</h2>
      <p className="t2">No celular do atendimento: WhatsApp → Aparelhos conectados → Conectar um aparelho.</p>
      {img ? <img src={img} alt="Código QR para conectar o WhatsApp" /> : <div className="qr-v t3">{erro ? "" : "Gerando o código…"}</div>}
      {erro && <p className="erro" role="alert">O código não veio: {erro}</p>}
      <p className="t3">O código se renova sozinho. Quando conectar, as conversas voltam aqui.</p>
      <div className="btns">{erro && <button className="bt br" onClick={() => setVez(vez + 1)}>Tentar de novo</button>}<button className="bt" onClick={onFechar}>Voltar</button></div>
    </div>
  );
}

const TIPO: Record<string, string> = { audio: "Áudio", image: "Imagem", video: "Vídeo", document: "Documento" };
const NOME_MIDIA: Record<string, string> = { audio: "Ouvir áudio", image: "Ver imagem", video: "Ver vídeo", document: "Baixar documento" };
/** Áudio, imagem, vídeo ou documento: o arquivo é buscado no WhatsApp só quando aparece na conversa aberta. */
export function Midia({ m, jaAbre }: { m: Msg; jaAbre: boolean }) {
  const [src, setSrc] = useState<string | null>(null), [st, setSt] = useState<"" | "lendo" | "erro">("");
  const abrir = useCallback(() => { setSt("lendo"); acoes.midia(m.waId!, m.midia!).then(s => { setSrc(s); setSt(""); }).catch(() => setSt("erro")); }, [m.waId, m.midia]);
  useEffect(() => { if (jaAbre && (m.midia === "audio" || m.midia === "image")) abrir(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const legenda = m.texto.replace(/^(📷 imagem|📷|🎤 áudio|🎬 vídeo|📎 documento)\s*/u, "");
  const corpo = src
    ? m.midia === "audio" ? <audio controls src={src} /> : m.midia === "video" ? <video controls src={src} /> : m.midia === "image" ? <img src={src} alt={legenda || "imagem recebida"} /> : <a className="bt" href={src} download="documento">Baixar documento</a>
    : <button className="bt" onClick={abrir} disabled={st === "lendo"}>{st === "lendo" ? "Buscando…" : st === "erro" ? `${TIPO[m.midia!] ?? "Arquivo"} não carregou. Tentar de novo` : NOME_MIDIA[m.midia!] ?? "Abrir arquivo"}</button>;
  return <span className="mid">{corpo}{legenda && <em>{legenda}</em>}</span>;
}
