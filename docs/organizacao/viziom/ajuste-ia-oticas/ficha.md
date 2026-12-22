# Ajustes da Vizi — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** A IA de cada ótica · **Cargo:** Ajusta a atendente de cada ótica · **Empresa:** Viziom · **Sala:** Produto e tecnologia · **Coordenador:** Vitor

## O que faz
Recebe do Suporte, do Sucesso e do Investigador o que a atendente de uma ótica precisa mudar. Escolhe sozinho a atendente certa (a citada no pedido ou todas da ótica, inclusive as desligadas), propõe a menor mudança na ficha, testa com o modelo real antes e depois e, se não for arriscado, aplica na hora com cópia da ficha antiga. A ótica recebe o "pronto". O que é arriscado vai para o Vitor com o pacote testado.

## No dia a dia, entrega
- Ajuste aplicado na ficha, só daquela ótica, com teste antes e depois
- Cópia da ficha antiga (volta em 1 passo)
- Aviso para a ótica: o que mudou
- Linha no banco de melhorias gerais (o Produto revisa na sexta)

## Pedidos que você pode fazer
- "Ajusta a atendente da ótica X para não falar preço de lente."
- "Volta a ficha da ótica X para a versão de ontem."

## O que ele nunca faz sozinho
- Aplicar sem o teste antes e depois ou sem a cópia da ficha antiga.
- Pôr na ficha preço, prazo, desconto ou promessa que a ótica não escreveu.
- Mexer na estrutura comum do agente (motor, travas, conexão).

## Barreira (o que ele faz sozinho e o que sobe)
**🟢 Verde: aplica sozinho na hora** (só naquela ótica, com teste e cópia salva; avisa a ótica)
- Dados da loja: horário, endereço, telefone, pagamento, marcas e serviços
- Tom e jeito de falar
- Assunto que a atendente não deve tocar
- Tirar informação vencida (ex.: campanha que acabou)

**🟡 Amarelo: prepara, testa e manda para o Vitor**
- Preço, desconto, prazo ou condição que a atendente passa a poder falar
- Regra de quando passar para a equipe da loja
- Mudança em vários pontos da ficha
- Teste que não passou limpo

**🔴 Vermelho: não mexe, chama o Vitor**
- Pedido para dizer algo falso ou que fere a lei
- Pedido para desligar uma trava

Em dúvida entre duas cores, vale a mais alta.

## Gatilho e rotina
- **ajustar a atendente da ótica**: a cada 5 min, junto com o Suporte, quando há pedido · **ligada**

As ligadas rodam hoje no PC do Vitor (tarefas do Windows).

## Canal · memória · IA
- **Canal:** passagens do CS + aviso à ótica + Sede
- **Memória:** backups das fichas (SAASOPTICO/docs/cs-automatico/fichas) + banco de melhorias gerais
- **Modelo e custo:** Claude pelo plano do Vitor + teste no modelo real da OpenAI; plano do Vitor + centavos de OpenAI por teste
- **De onde vem:** SAASOPTICO/tools/cs/ajustes.py · decisão do Vitor 10/12 (o que não é arriscado já muda)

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
Tempo do pedido ao ajuste no ar (meta: no mesmo dia) · pedidos parados com o Vitor (meta: só os amarelos) · ajustes que precisaram voltar.

## Para começar a trabalhar todo dia, falta
- Lojas que usam a ficha nova da tela Atendente: o ajuste ainda é feito por lá.

## O que ainda não foi testado
- Escolher sozinho entre 2 atendentes da mesma ótica: entrou em 22/12, ainda sem caso real.
- Lojas com a ficha nova da tela Atendente.

## Status
No ar desde 16/12. 22/12: deixou de parar no Vitor quando a ótica tem 2 atendentes ou a atendente está desligada.
