# Sustentação — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: existe hoje** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Conserta o sistema · **Cargo:** Conserta o defeito do sistema · **Empresa:** Viziom · **Sala:** Produto e tecnologia · **Coordenador:** Vitor

## O que faz
Pega o defeito do sistema que o Suporte, o Sucesso ou o Investigador acharam. Numa cópia separada do código, reproduz com teste, faz a menor correção, roda os testes e a checagem de tipos e grava o conserto num ramo. Conserto que é dado no banco vira um SQL comentado, nunca executado. O Vitor publica.

## No dia a dia, entrega
- Ramo sustentacao/p<N> com o conserto e os testes passando
- SQL comentado quando o conserto é dado
- Resumo para o Vitor: o que era, o que mudou e como publicar

## Pedidos que você pode fazer
- "O que a Sustentação consertou esta semana?"
- "Conserta o defeito da passagem P12."

## O que ele nunca faz sozinho
- Publicar, gravar no banco ou mexer na produção.
- Falar com a ótica.
- Mexer em chaves, scripts de publicação ou migrations já aplicadas.

## Gatilho e rotina
- **consertar defeito passado pelo CS**: a cada 30 min, das 8h30 às 19h30 · **ligada**

As ligadas rodam hoje no PC do Vitor (tarefas do Windows).

## Canal · memória · IA
- **Canal:** passagens do CS + ramo no git + Sede
- **Memória:** repositório SAASOPTICO (ramos sustentacao/*) + docs/sustentacao
- **Modelo e custo:** Claude Opus pelo plano do Vitor, na máquina dele; plano do Vitor (um defeito por passada)
- **De onde vem:** SAASOPTICO/tools/cs/sustentacao.py · pedido do Vitor 16/12 ("criar o funcionário de produto")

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
Defeitos consertados com teste · consertos publicados no mesmo dia · defeito que voltou (meta 0).

## Para começar a trabalhar todo dia, falta
- Publicar sem o Vitor: hoje todo conserto espera ele juntar o ramo e publicar.

## O que ainda não foi testado
- Publicar o conserto sem o Vitor: não existe, de propósito.

## Status
No ar desde 16/12 (P8, P15 e P20 consertados). O conserto fica pronto num ramo; quem publica é o Vitor.
