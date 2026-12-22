# Base de leads — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Base orgânica · **Cargo:** Organiza a base orgânica para o SDR · **Empresa:** Viziom · **Sala:** Comercial · **Coordenador:** Vitor

## O que faz
Junta toda a base orgânica da Viziom num lugar só: lista oficial da mentoria da Cindy, participantes dos grupos, contas de teste, compradores da Máquina Óptica, inscritos da aula, directs do Instagram e indicações. Completa nome, ótica, cidade e WhatsApp, tira duplicados, separa por lote (A, B, C, D), marca quem não pode ser contatado e monta o histórico de cada lead. Todo dia útil entrega ao SDR a fila do dia. Não fala com ninguém.

## No dia a dia, entrega
- Base única de leads, sem duplicados, com a origem de cada contato
- Lote de cada lead: A testou ou falou de preço · B aluno ativo da mentoria · C ex-aluno e eventos (só se se inscrever) · D leads de lançamento (só orgânico)
- Histórico em 3 linhas por lead: se testou, o que já conversou, em que grupos está
- Lista "não contatar" e lista de ativação (essa é do CS, não do SDR)
- Fila do dia para o SDR (até 25 contatos novos por número)

## Pedidos que você pode fazer
- "Quantos leads temos em cada lote?"
- "Quem entra na fila de amanhã?"
- "Junta os inscritos da aula na base."
- "Esse contato já está na base?"

## O que ele nunca faz sozinho
- Enviar mensagem a qualquer pessoa.
- Mandar nome ou telefone para fora (Dots, planilha pública, repositório).
- Inventar nome, ótica ou telefone: campo vazio fica "falta".
- Usar os leads do Alexandre Borges sem o OK dele e do Vitor.
- Pôr no fluxo de venda quem já é cliente ou está em "não contatar".

## Gatilho e rotina
- **fila do dia para o SDR**: dias úteis às 7h · desligada
- **juntar fonte nova (aula, directs, indicações)**: quando chega lista nova · desligada

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** fila do SDR na sede + resumo semanal no grupo Operação
- **Memória:** base de leads (tabela na sede, a criar; hoje SAASOPTICO/financeiro/base-comercial-2026-12, fora do git)
- **Modelo e custo:** Claude pelo plano do Vitor, na máquina dele, sem mandar dado pessoal para outra empresa; a preencher
- **De onde vem:** SAASOPTICO/docs/comercial/kit-ruben/estrategia-alunos-dez2026.md §3 (lotes) · lista-ruben-alunos-20261210.csv · contas-teste-2026-11.csv · Vendedor do Alan (origem e base legal de cada contato)

## Ligações
- entrega para **SDR da Viziom**

## Especialistas que consulta
- `comercial/sdr-playbook-manager`

## Como sabemos que foi bem
% de leads com nome e WhatsApp válido · duplicados (≤ 2%) · contato feito com quem estava em "não contatar" (meta 0) · % da fila que responde ao SDR.

## Para começar a trabalhar todo dia, falta
- Lista oficial dos alunos com a equipe da Cindy (resolve os 3.419 participantes sem número e os nomes que faltam).
- Tabela de leads na sede no lugar da planilha (C2).
- Base legal da prospecção revisada (regra do Alan).

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
v3 (10/12): era o Scout (prospecção fria pelo Dots). Pela estratégia de dezembro o trabalho é organizar a base quente; pesquisa fria só se um dia precisar.
