import type { Conta } from "../dados/tipos";

const TIPO = { arvex: "sede", cliente: "cliente", pessoal: "projetos", produto: "empresa" } as const;

// Seletor mínimo (FR-1): só aparecem as contas que o banco devolve para quem está logado.
export default function SeletorContas({ contas }: { contas: Conta[] }) {
  return (
    <>
      <div><h1>Onde você vai trabalhar?</h1><p className="sub">Você é membro de {contas.length} contas.</p></div>
      <div className="cartoes">
        {contas.map(c => (
          <a key={c.id} className="cartao" href={`#/conta/${c.slug}`}>
            <span className={`etiqueta ${c.tipo === "arvex" ? "brass" : ""}`}>{TIPO[c.tipo]}</span>
            <b>{c.nome}</b>
          </a>
        ))}
      </div>
    </>
  );
}
