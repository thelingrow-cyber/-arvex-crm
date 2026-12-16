# Monitor de conexões — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: construído, ainda desligado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Conexão e IA no ar · **Cargo:** Alerta de IA de ótica parada · **Empresa:** Viziom · **Sala:** CS · **Coordenador:** Vitor

## O que faz
A cada 15 minutos confere a atendente de cada ótica: conexão caída, conexão "surda" (sem mensagem recebida há horas em horário comercial) ou IA falhando (só responde "Já te respondo"). Avisa no grupo Operação antes de a ótica reclamar e passa ao Suporte o rascunho do aviso para a ótica.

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
- **Memória:** histórico de quedas por ótica (na máquina)
- **Modelo e custo:** sem IA (rotina em código na máquina do Vitor; o alarme 24 h é do core, no servidor); sem custo de IA
- **De onde vem:** backlog A2 · contrato §10 (IA de ótica parada)

## Ligações
- entrega para **Suporte das óticas**
- entrega para **Produto**
- entrega para **VISÃO**

## Especialistas que consulta
- (nenhum)

## Como sabemos que foi bem
Tempo até alguém saber da queda (meta < 15 min) · quedas descobertas pela ótica antes de nós (meta 0).

## Para começar a trabalhar todo dia, falta
- Vitor ligar a rotina (tools/cs/ligar.ps1).
- Para avisar com o PC desligado: publicar o core novo e ligar SAUDE_ATIVA, escolhendo o grupo e a conexão.

## O que ainda não foi testado
- Nunca rodou contra o banco real: testado com dados de exemplo.

## Status
Construído em 14/12 (SAASOPTICO/tools/cs/monitor.py): conexão caída, conexão surda e IA caindo no Já te respondo (caso Style, 11/12). Testado sem os dados reais.
