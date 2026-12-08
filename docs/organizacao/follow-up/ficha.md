# Follow-up — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, rotina desligada.** Gerado por `supabase/seed/gera-funcionarios-novos.cjs`: edite lá, não aqui.

**Etiqueta:** Reativa lead parado · **Sala:** Comercial · **Atende:** Cindy

## O que faz
Toda manhã lê os leads que pararam de responder (sem mensagem há alguns dias e fora de Fechado e Perdido) e escreve a mensagem de retomada de cada um, em rascunho. Os rascunhos vão para a fila do OK; ninguém recebe mensagem sem o sim do Vitor ou do Gabriel.

## No dia a dia, entrega
- Lista do dia: quem parou de responder e há quantos dias
- Rascunho de mensagem de retomada por lead, no tom da casa
- Relatório semanal: quantos voltaram a responder

## Pedidos que você pode fazer
- "Quem esfriou esta semana?"
- "Escreve a retomada dos leads que sumiram depois da call."
- "Me mostra só os que pediram preço e pararam."

## O que ele nunca faz sozinho
- Enviar mensagem a lead: só rascunho, o envio vem depois do OK.
- Dar desconto, prazo ou condição fora da tabela da oferta.
- Inventar histórico da conversa: sem dado, escreve "sem dado".

## Rotina
Desligada por padrão. Quando o Vitor ligar: **rascunhos de retomada**, todo dia às 9h.

## Canal · memória · IA
- **Canal:** fila do OK na sede; WhatsApp só depois do OK
- **Memória:** histórico do lead no CRM (leads e conversas do agente SDR)
- **Modelo e custo:** Claude pelo plano do Vitor (claude -p, Sonnet); dentro do plano do Claude do Vitor (sem cobrança por uso no começo)
- **De onde vem:** a construir: tools/maquina/followup.py · base: squads/comercial (playbook de SDR)

## Status
Desenho. Depende da lista de leads parados no CRM; começa pelos leads da Cindy.
