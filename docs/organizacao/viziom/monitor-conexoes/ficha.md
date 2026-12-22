# Monitor de conexões — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Conexão e IA no ar · **Cargo:** WhatsApp e atendente de cada ótica no ar · **Empresa:** Viziom · **Sala:** Produto e tecnologia · **Coordenador:** Vitor

## O que faz
A cada 15 minutos confere a atendente de cada ótica: conexão caída, conexão "surda" (sem receber há horas em horário comercial) ou IA falhando. Avisa a ótica com o passo do QR antes de ela reclamar, cuida dos pedidos de conexão que o Suporte passa (confere, e quando volta avisa a ótica) e tira da fila do OK o alerta que se resolveu sozinho. Instância duplicada ou apagada vai para o Vitor na hora.

## No dia a dia, entrega
- Aviso à ótica com o passo do QR quando a conexão cai
- Pedido de conexão conferido e fechado, com o "está ok" para a ótica
- Alerta que voltou ao normal sai sozinho da fila do OK
- Histórico de quedas por ótica (vai para o Produto)

## Pedidos que você pode fazer
- "Alguma ótica está fora do ar?"
- "Quais conexões caíram esta semana?"

## O que ele nunca faz sozinho
- Reiniciar, apagar ou desconectar a conexão de uma ótica (é do Vitor).

## Gatilho e rotina
- **conferir conexões e pedidos de conexão**: a cada 15 minutos · **ligada**

As ligadas rodam hoje no PC do Vitor (tarefas do Windows).

## Canal · memória · IA
- **Canal:** WhatsApp da ótica (aviso de queda) + passagens + Sede
- **Memória:** estado das conexões e histórico de quedas no cs.db
- **Modelo e custo:** sem IA (rotina em código na máquina do Vitor); sem custo de IA
- **De onde vem:** SAASOPTICO/tools/cs/monitor.py · backlog A2

## Ligações
- recebe de **Suporte das óticas**
- recebe de **Sucesso das óticas**
- recebe de **Investigador**
- entrega para **Suporte das óticas**
- entrega para **Produto**
- entrega para **VISÃO**

## Especialistas que consulta
- (nenhum)

## Como sabemos que foi bem
Tempo até alguém saber da queda (meta < 15 min) · quedas descobertas pela ótica antes de nós (meta 0).

## Para começar a trabalhar todo dia, falta
- Para avisar com o PC desligado: alarme 24 h do core no servidor (SAUDE_ATIVA).

## O que ainda não foi testado
- Limpar da Sede o alerta que voltou: entrou em 22/12, ainda sem caso real.

## Status
No ar desde 16/12. 22/12: acha a ótica pela conta quando o nome não bate com a planilha, e limpa da Sede o alerta que voltou.
