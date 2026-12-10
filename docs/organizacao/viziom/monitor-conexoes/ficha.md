# Monitor de conexões — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Alerta de IA de ótica parada · **Empresa:** Viziom · **Sala:** Suporte · **Coordenador:** Vitor

## O que faz
A cada 15 minutos confere a conexão de WhatsApp de cada ótica: caída, ou "surda" (sem mensagem recebida há horas em horário comercial). Avisa no grupo Operação antes de a ótica reclamar e passa ao Suporte o rascunho do aviso para a ótica.

## No dia a dia, entrega
- Alerta vermelho de conexão caída ou surda, com a ótica e há quanto tempo
- Aviso de volta quando normaliza
- Histórico semanal de quedas por ótica (vai para o Produto)

## Pedidos que você pode fazer
- "Alguma ótica está fora do ar?"
- "Quais conexões caíram esta semana?"

## O que ele nunca faz sozinho
- Reiniciar, virar ou desconectar a conexão de uma ótica.
- Avisar a ótica direto (quem fala com ela é o Suporte).

## Gatilho e rotina
- **conferir conexões**: a cada 15 minutos

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** grupo Operação no WhatsApp
- **Memória:** histórico de quedas por ótica (a criar)
- **Modelo e custo:** sem IA (rotina em código no N8N); sem custo de IA
- **De onde vem:** backlog A2 · contrato §10 (IA de ótica parada)

## Ligações
- entrega para **Suporte das óticas**
- entrega para **Produto**
- entrega para **VISÃO**

## Como sabemos que foi bem
Tempo até alguém saber da queda (meta < 15 min) · quedas descobertas pela ótica antes de nós (meta 0).

## Para começar a trabalhar todo dia, falta
- Acesso ao N8N/VPS (A2 travado).

## Status
Desenho. A2 está travado sem acesso ao N8N/VPS.
