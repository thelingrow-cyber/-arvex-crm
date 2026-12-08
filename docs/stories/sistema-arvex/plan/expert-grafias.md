# Grafias do expert → conta (SA-8 · 6.4) — **para o Vitor aprovar**

Levantamento só leitura na produção em 08/12/2026 (`information_schema` + contagem por valor). Toda coluna `expert` do banco:

| Tabela | Valor | Linhas | Vai para |
|---|---|---|---|
| `leads` | Cindy Batista | 419 | **cindy** |
| `leads` | vazio (null) | 435 | **cindy** (decisão de 07/12: lead sem expert → Cindy) |
| `vendas` | Cindy Batista | 48 | **cindy** |
| `vendas` | Cindy | 2 | **cindy** |
| `vendas` | texto vazio | 7 | herda a conta do lead da venda; sem lead → **cindy** |
| `vendas` | um nome de closer no lugar do expert | 1 | herda a conta do lead da venda (não é expert) |
| `clientes_cs` | cindy | 35 | **cindy** |
| `clientes_cs` | Cindy Batista | 5 | **cindy** |
| `calls_agendadas` | Cindy Batista | 10 | **cindy** |
| `calls_agendadas` | vazio (null) | 8 | herda do lead; sem lead → **cindy** |
| `agente_sdr` | Cindy Batista | 1 | **cindy** |

**Não há "Dr. Alex" nem outro expert nos dados de hoje.** A regra de 07/12 ("Dr. Alex/Outro → ARVEX, histórico") fica no mapa para quando aparecer.

## Regra que a migração vai usar (`public.conta_por_expert`)
1. Normaliza: minúsculas, sem acento, sem pontuação, espaços únicos.
2. Procura no mapa (`expert_mapa`). Achou → a conta do mapa.
3. Vazio ou fora do mapa → **null**: a migração herda a conta do lead ligado; sem lead, vai para o relatório de pendências (nunca para uma conta por suposição).

## O que o Vitor aprova
- [ ] Lead sem expert vai para a Cindy (já decidido em 07/12 — confirmar que vale para os 435).
- [ ] Venda com texto vazio ou com nome de closer herda a conta do lead.
- [ ] "Dr. Alex" e "Outro" vão para a ARVEX (histórico).