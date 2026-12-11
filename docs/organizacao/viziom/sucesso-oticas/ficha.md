# Sucesso das óticas — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Primeiros 14 dias e saúde da carteira · **Empresa:** Viziom · **Sala:** CS · **Coordenador:** Vitor

## O que faz
Cuida de cada ótica do teste ao fechamento e depois da saúde da carteira. Segue o processo da turma (liberação no dia do aviso, check-in de 48 h, check-in da metade, conversa de continuidade) e, para quem já paga, mede o uso toda manhã: conversas que a IA atendeu, conexão, vencimento. Deixa o check-in em rascunho, porque dono de ótica não chama sozinho.

## No dia a dia, entrega
- Termômetro diário por ótica: verde, amarelo ou vermelho, com o motivo
- Check-ins do dia em rascunho (D2, D7, D12 do teste; 7 dias depois de virar a ótica)
- Ótica que não conectou em 48 h, para receber áudio ou call de 15 min
- Lista semanal de quem pode subir de plano, para o SDR

## Pedidos que você pode fazer
- "Quem está em risco de cancelar?"
- "Quais óticas do teste ainda não conectaram?"
- "Rascunha o check-in de hoje."
- "Como está a saúde da carteira?"

## O que ele nunca faz sozinho
- Enviar check-in sem o OK (no nível 1, só os check-ins de modelo aprovado).
- Oferecer desconto ou condição para segurar cancelamento.
- Estender teste ou mudar plano no painel admin (é do Vitor).
- Publicar relato de ótica como depoimento sem autorização expressa.

## Gatilho e rotina
- **termômetro e check-ins do dia**: todo dia às 9h
- **quem pode subir de plano**: sexta às 10h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** fila do OK na sede (check-ins) + grupo Operação (vermelho)
- **Memória:** planilha do teste (conta_criada, login_enviado, respondeu, proximo_passo) + uso por conta no Supabase da Viziom + fichas por ótica
- **Modelo e custo:** Claude pela API (chave da Viziom só em variável de ambiente), rodando no servidor, não no PC do Vitor; a preencher
- **De onde vem:** SAASOPTICO/docs/cs-automatico/guia-turma-1-teste.md (processo D0–D14) · Sucesso do Cliente do Alan (primeiros 30 dias, termômetro)

## Ligações
- recebe de **SDR da Viziom**
- entrega para **SDR da Viziom**
- entrega para **Produto**
- entrega para **Casos reais**
- entrega para **VISÃO**

## Como sabemos que foi bem
% de óticas que conectam em 48 h · óticas em vermelho que voltaram a verde · cancelamentos (meta de dez/2026: zero).

## Para começar a trabalhar todo dia, falta
- Leitura do uso por conta (conversas atendidas, conexão, vencimento) com conta de serviço só leitura.
- Modelos de check-in aprovados pelo Vitor.

## Status
Novo na v2: o Suporte responde quem escreve; o Sucesso vai atrás de quem não escreve.
