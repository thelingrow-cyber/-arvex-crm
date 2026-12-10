# Monitor de conexões — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Alerta de IA de ótica parada · **Empresa:** Viziom · **Sala:** Suporte · **Coordenador:** Vitor

## O que faz
A cada 15 minutos confere a conexão de WhatsApp de cada ótica: caída, ou "surda" (sem mensagem recebida há horas em horário comercial). Avisa no grupo Operação antes de a ótica reclamar.

## No dia a dia, entrega
- Alerta de conexão caída ou surda, com a ótica e há quanto tempo
- Aviso de volta quando a conexão normaliza

## Pedidos que você pode fazer
- "Alguma ótica está fora do ar?"
- "Quais conexões caíram esta semana?"

## O que ele nunca faz sozinho
- Reiniciar, virar ou desconectar a conexão de uma ótica.
- Avisar a ótica: quem fala com ela é o CS das óticas, com o OK do Vitor.

## Rotina
**conferir conexões**, a cada 15 minutos · desligada (quem liga é o diretor)

## Canal · memória · IA
- **Canal:** grupo Operação no WhatsApp
- **Memória:** histórico de quedas por ótica (a criar)
- **Modelo e custo:** sem IA (rotina em código no N8N); sem custo de IA
- **De onde vem:** backlog A2 (monitor de conexão no N8N) · contrato §10 (IA de ótica parada)

## Ligações
- entrega para **CS das óticas**

## Status
Desenho. A2 está TRAVADO: falta acesso ao N8N/VPS.
