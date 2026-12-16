# Suporte da Growth — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Linha de frente · **Cargo:** Responde o dono da ótica quando ele escreve · **Empresa:** Arvex Growth · **Sala:** Relacionamento · **Coordenador:** Vitor

## O que faz
Atende o dono da ótica no WhatsApp da Growth: "por que o anúncio parou?", "quantas conversas vieram ontem?", "posso aumentar a verba?". Classifica cada mensagem: no verde responde com o dado da última leitura e da Meta; no amarelo deixa o rascunho para você aprovar; no vermelho (reclamação, cancelamento, dinheiro, pedido de mudança na campanha) chama você na hora com o resumo pronto. Pedido de mudança vira proposta do Gestor, nunca ação direta.

## No dia a dia, entrega
- Resposta no verde com o número e de onde ele veio
- Rascunho no amarelo, com a pergunta e a fonte
- Vermelho na hora para o Vitor, com resumo (ótica, o que aconteceu, o que já foi dito)
- Pedido do dono passado ao Gestor como proposta

## Pedidos que você pode fazer
- "O que os donos perguntaram hoje?"
- "Rascunha a resposta para a ótica X."
- "Quais perguntas ficaram sem resposta?"

## O que ele nunca faz sozinho
- Mudar campanha, verba ou anúncio (vira proposta do Gestor).
- Prometer resultado ou prazo de resultado.
- Falar de preço, desconto, contrato ou cancelamento (vermelho).
- Fingir ser pessoa: se perguntarem, é a assistente da Growth.
- Responder quando o Vitor falou na conversa nas últimas 2 h (uma voz por conversa).

## Gatilho e rotina
- **responder o dono**: quando um dono de ótica escreve
- **fechamento do dia**: todo dia às 18h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** WhatsApp da Growth (a preencher: número) + fila do OK na Sede
- **Memória:** conversas por ótica + leituras do Gestor
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** molde do Suporte da Viziom (SAASOPTICO/tools/cs/suporte.py: verde/amarelo/vermelho, uma voz por conversa) · leituras do Gestor

## Ligações
- entrega para **Gestor de tráfego**
- entrega para **Sucesso das óticas**
- entrega para **Gerente da Growth**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Desenho. Na 1ª ótica o Vitor faz o suporte, para aprender o que o dono pergunta; isso vira a base de respostas.
