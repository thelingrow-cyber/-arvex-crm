# Investigador — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Acha a causa · **Cargo:** Acha a causa nos casos difíceis · **Empresa:** Viziom · **Sala:** Produto e tecnologia · **Coordenador:** Vitor

## O que faz
É o suporte "de antes": um Claude completo dentro do projeto da Viziom, chamado só quando o Suporte ou o Sucesso não acham a causa (resposta ia sair genérica, ótica insistindo no mesmo assunto). Lê o código e os dados da conta (só leitura), acha a causa e devolve a resposta para a ótica e o conserto para a área certa.

## No dia a dia, entrega
- Causa do problema, com a prova (conta, conexão, conversa, código)
- Resposta para a ótica, sem "vou olhar"
- Pedido pronto para Ajustes, Monitor de conexões ou Sustentação

## Pedidos que você pode fazer
- "Investiga a ótica X: a atendente não responde."
- "Por que essa ótica continua reclamando?"

## O que ele nunca faz sozinho
- Gravar no banco, mexer em arquivo ou mandar mensagem (quem envia e conserta é o código e o Vitor).
- Falar com a dona quando não tem certeza.
- Rodar mais de 2 vezes por passada ou mais de 1 vez por hora na mesma ótica.

## Gatilho e rotina
- **investigar caso difícil**: quando o Suporte ou o Sucesso não acha a causa (até 2 por passada) · **ligada**

As ligadas rodam hoje no PC do Vitor (tarefas do Windows).

## Canal · memória · IA
- **Canal:** chamado pelo Suporte e pelo Sucesso
- **Memória:** repositório SAASOPTICO + tools/cs/consultar.py (só leitura)
- **Modelo e custo:** Claude Opus pelo plano do Vitor, na máquina dele; ≈ US$ 1–2 equivalentes por caso
- **De onde vem:** SAASOPTICO/tools/cs/aprofundar.py · pedido do Vitor 16/12 ("resolvam como antes")

## Ligações
- recebe de **Suporte das óticas**
- recebe de **Sucesso das óticas**
- entrega para **Ajustes da Vizi**
- entrega para **Monitor de conexões**
- entrega para **Sustentação**
- entrega para **VISÃO**

## Especialistas que consulta
- (nenhum)

## Como sabemos que foi bem
Casos difíceis resolvidos sem o Vitor · resposta genérica que saiu (meta 0).

## Para começar a trabalhar todo dia, falta
- Registrar na Sede cada caso investigado (hoje aparece como trabalho do Suporte).

## O que ainda não foi testado
- Aparecer na Sede com o próprio nome a cada caso (hoje conta como trabalho do Suporte).

## Status
No ar desde 16/12, chamado só nos casos difíceis.
