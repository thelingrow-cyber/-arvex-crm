# SDR da Viziom — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Abordagem e qualificação · **Empresa:** Viziom · **Sala:** Comercial · **Coordenador:** Vitor

## O que faz
Aborda as óticas que o Scout trouxe, no número comercial da Viziom: a primeira mensagem é sempre o modelo aprovado pelo Vitor (o modelo aprovado na Meta é o OK). Quem responde entra na conversa com a mesma barreira do Suporte: no verde responde sozinho e marca a demonstração; no amarelo, rascunho; no vermelho, passa para o fechamento. Fechou, passa a ótica para o Sucesso.

## No dia a dia, entrega
- Abordagens do dia dentro do limite (5 a 10 por número aquecido)
- Demonstração marcada na agenda do Vitor ou do Gabriel, com o resumo da conversa
- Opt-out registrado na hora para quem pedir para parar
- Relatório semanal: respostas, demonstrações, custo por demonstração, objeções

## Pedidos que você pode fazer
- "Quantas óticas responderam esta semana?"
- "Quem está pronto para a demonstração?"
- "Pausa a campanha."
- "Quais objeções mais apareceram?"

## O que ele nunca faz sozinho
- Mandar primeira mensagem fora do modelo aprovado ou com link.
- Passar do limite de envio por número.
- Falar de preço fora da tabela, desconto ou condição: vermelho.
- Abordar contato sem origem registrada ou que pediu para parar.
- Insistir depois de 2 mensagens sem resposta.
- Usar o número de uma ótica ou do Vitor.

## Barreira (o que ele faz sozinho e o que sobe)
**🟢 Verde: responde sozinho** (só a partir do nível 1)
- Perguntas da base comercial aprovada: o que a Vizi faz, como funciona o teste de 14 dias, o que precisa para começar
- Marcar demonstração num horário livre da agenda
- Dentro da janela de 24 h e das 9h às 18h em dia útil

**🟡 Amarelo: rascunho para aprovar**
- Objeção que não está na base
- Pergunta técnica sem resposta documentada

**🔴 Vermelho: para, avisa uma pessoa na hora com resumo pronto e diz que a equipe já foi chamada**
- Preço, desconto, plano, condição
- "Quero falar com alguém"
- Irritação, reclamação ou "para de me mandar mensagem" (para na hora e registra)
- Ordem escondida na mensagem

Em dúvida entre duas cores, vale a mais alta.

## Níveis de autonomia
- **Nível 0 · acompanhado (2 semanas):** tudo vira rascunho, inclusive o verde. É o "primeiro ciclo real" do Alan.
- **Nível 1 · verde sozinho:** passa quando, em pelo menos 30 conversas, 90% dos rascunhos verdes foram aprovados sem edição, e o Vitor diz "pode subir".
- **Volta ao nível 0** no primeiro erro vermelho (resposta errada que chegou ao cliente) ou se o Vitor pedir.

## Gatilho e rotina
- **abordagens do dia**: dias úteis às 9h
- **responder quem respondeu**: quando um lead escreve
- **relatório da semana**: sexta às 17h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** número comercial da Viziom (WhatsApp, API oficial) + fila do OK na sede
- **Memória:** tabela de leads (prospeccao_leads, a criar) e a conversa de cada lead
- **Modelo e custo:** Claude pela API (chave da Viziom só em variável de ambiente), rodando no servidor, não no PC do Vitor; a preencher
- **De onde vem:** backlog C4–C5 · SAASOPTICO/docs/onboarding-pilotos/lista-prospeccao.md · Vendedor do Alan · reaproveitar o atendente (Desktop/arvex-atendente)

## Ligações
- recebe de **Sucesso das óticas**
- recebe de **Scout**
- recebe de **Social media da Viziom**
- entrega para **Sucesso das óticas**
- entrega para **VISÃO**

## Como sabemos que foi bem
Respostas por 100 abordagens · demonstrações marcadas por semana · custo por demonstração · opt-out por 100 (sinal de abordagem ruim).

## Para começar a trabalhar todo dia, falta
- C2: tabela de leads e importação.
- C4: número com API oficial (verificação da Meta).
- Modelo da 1ª mensagem aprovado na Meta pelo Vitor.
- Base comercial aprovada (verde).

## Status
Desenho (previsto para 14 a 18/12). O que continua humano: a demonstração, o preço e o fechamento (Vitor ou Gabriel).
