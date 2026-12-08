// EC-4: quem entrou mas não é membro de nenhuma conta vê como pedir acesso.
export default function SemConta({ email }: { email?: string }) {
  return (
    <div className="form">
      <h1>Você ainda não faz parte de nenhuma conta</h1>
      <p className="sub">Entrou como <b>{email || "—"}</b>. Peça a um diretor da ARVEX (Vitor ou Gabriel) para incluir você na conta certa.</p>
    </div>
  );
}
