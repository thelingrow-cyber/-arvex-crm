# Sucesso das óticas — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Onboarding e retenção · **Cargo:** Vai atrás de quem não escreve · **Empresa:** Viziom · **Sala:** CS · **Coordenador:** Vitor

## O que faz
Toda manhã mede a saúde de cada ótica (conversas que a IA atendeu, conexão, vencimento) e investiga sozinho quem caiu, clientes primeiro. Achou a causa, passa para a área que conserta (Ajustes, Monitor de conexões, Sustentação) e, com certeza alta, avisa a dona. Teste acabando e decisão comercial vão para o Vitor. O Suporte responde quem escreve; o Sucesso vai atrás de quem não escreve.

## No dia a dia, entrega
- Termômetro diário por ótica, com o motivo
- Investigação de quem caiu (clientes antes), com a causa e a passagem para a área certa
- Aviso à dona quando a causa é certa
- Teste acabando: conversa de continuidade com o Vitor

## Pedidos que você pode fazer
- "Quem está em risco de cancelar?"
- "Quais óticas do teste ainda não conectaram?"
- "Como está a saúde da carteira?"

## O que ele nunca faz sozinho
- Oferecer desconto ou condição para segurar cancelamento.
- Estender teste ou mudar plano no painel admin (é do Vitor).
- Falar com a dona quando a causa não é certa.
- Publicar relato de ótica como depoimento sem autorização.

## Gatilho e rotina
- **termômetro, check-ins e investigação da carteira**: todo dia às 9h · **ligada**
- **quem pode subir de plano**: sexta às 10h · desligada

As ligadas rodam hoje no PC do Vitor (tarefas do Windows).

## Canal · memória · IA
- **Canal:** WhatsApp da dona (só com certeza alta) + passagens + Sede
- **Memória:** carteira (cliente, aluno da Máquina, teste) no cs.db + uso por conta no Supabase da Viziom
- **Modelo e custo:** Claude pelo plano do Vitor, na máquina dele; plano do Vitor
- **De onde vem:** SAASOPTICO/tools/cs/sucesso.py · guia-turma-1-teste.md · decisão do Vitor 16/12 ("já tem que fazer isso sem perguntar")

## Ligações
- recebe de **SDR da Viziom**
- entrega para **Investigador**
- entrega para **Ajustes da Vizi**
- entrega para **Monitor de conexões**
- entrega para **Sustentação**
- entrega para **SDR da Viziom**
- entrega para **Produto**
- entrega para **Casos reais**
- entrega para **VISÃO**

## Especialistas que consulta
- `comercial/offer-strategist`

## Como sabemos que foi bem
Óticas em vermelho que voltaram a verde · quedas que achamos antes da ótica reclamar · cancelamentos (meta: zero).

## Para começar a trabalhar todo dia, falta
- Lista de quem pode subir de plano (sexta): ainda não construída.
- Modelos de check-in D2 e D7 aprovados pelo Vitor.

## O que ainda não foi testado
- Os modelos de check-in D2 e D7 ainda não foram aprovados.
- A lista de quem pode subir de plano não foi construída.

## Status
No ar desde 16/12: investiga sozinho e passa para a área. Roda no PC do Vitor às 9h.
