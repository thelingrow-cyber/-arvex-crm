# Casos reais — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Transforma o resultado das óticas em prova · **Empresa:** Viziom · **Sala:** Marketing · **Coordenador:** Vitor

## O que faz
Sete dias depois de uma ótica ligar a atendente, lê os números dela (conversas atendidas, quantas fora do horário, clientes marcados na agenda) e monta o resumo para a dona, que vai em rascunho pelo Sucesso. Com a permissão escrita da dona, transforma isso em prova: um número medido e datado, o print da conversa sem dado do cliente final e o pedido de um áudio de 30 s. Entrega a mesma prova a quem precisa dela: o SDR (mensagem do D4), o Ruben, a aula da Cindy, o Carrossel, o Social media e os Vídeos.

## No dia a dia, entrega
- Resumo dos 7 dias de cada ótica, em rascunho (sai pelo Sucesso)
- Pedido de permissão à dona, dizendo o que vai ser mostrado e onde
- Banco de provas: ótica, número com data, print tratado, áudio, permissão e onde pode ser usado (Instagram, aula, venda)
- Número da semana para o D4 do SDR e para o anúncio da Cindy
- Um caso por semana pronto para o Instagram

## Pedidos que você pode fazer
- "Quais casos temos liberados?"
- "Qual é o melhor número da turma esta semana?"
- "Monta o resumo dos 7 dias da ótica X."
- "Prepara o caso da semana para o Instagram."

## O que ele nunca faz sozinho
- Usar nome, print ou número de uma ótica sem a permissão escrita da dona.
- Mostrar nome, telefone ou receita do cliente final.
- Arredondar ou inventar número: só o que foi medido, com a data.
- Mandar o resumo à dona sem o OK.
- Mostrar preço ou tática de venda da loja (não queimar a loja).

## Gatilho e rotina
- **resumo dos 7 dias**: quando uma ótica completa 7 dias de atendente
- **número e caso da semana**: segunda às 9h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** fila do OK na sede + banco de provas
- **Memória:** banco de provas (a criar em SAASOPTICO/docs/marketing/casos) + uso por conta no Supabase da Viziom
- **Modelo e custo:** Claude pela API (chave da Viziom só em variável de ambiente), rodando no servidor, não no PC do Vitor; a preencher
- **De onde vem:** estratégia de dezembro §5.3 (casos reais a partir de 14/12) · kit do Ruben, decisão 5 (permissão das donas) · regra da casa: criativo sem preço nem tática da loja

## Ligações
- recebe de **Sucesso das óticas**
- entrega para **SDR da Viziom**
- entrega para **Social media da Viziom**
- entrega para **Aulas e eventos**
- entrega para **Vídeos e Reels**
- entrega para **VISÃO**

## Como sabemos que foi bem
Casos com permissão por semana (meta 1) · provas usadas pelo SDR, pelo Ruben e no Instagram · prova usada sem permissão (meta 0).

## Para começar a trabalhar todo dia, falta
- Leitura do uso por conta (a mesma do Sucesso).
- Permissão das donas da turma 1 (decisão 5 do kit do Ruben).
- Modelo do resumo dos 7 dias aprovado pelo Vitor.

## Status
Novo na v3. É a peça que mais falta hoje: o D4 do SDR, o anúncio da Cindy, a aula e o tráfego dependem de prova real.
