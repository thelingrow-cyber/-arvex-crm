# Gestor de tráfego da Viziom — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Anúncios pagos, sempre pausados · **Empresa:** Viziom · **Sala:** Marketing · **Coordenador:** Vitor

## O que faz
Acompanha os anúncios da Viziom: calcula o retorno líquido (desconta impostos, taxas e custo), avisa quando o anúncio cansa e prepara o pacote de subida sempre PAUSADO, dentro do teto diário que o Vitor assinou. Pede ao Carrossel os criativos de que precisa.

## No dia a dia, entrega
- Leitura diária: custo por conversa, custo por demonstração, retorno líquido por anúncio
- Aviso de fadiga (mesmo público vendo de novo)
- Pacote de subida 100% pausado: pelo menos 3 variações, gancho dos 3 primeiros segundos, link da demonstração
- Relatório da semana na segunda

## Pedidos que você pode fazer
- "Quanto custou cada demonstração esta semana?"
- "Qual anúncio cansou?"
- "Monta 3 variações para testar."

## O que ele nunca faz sozinho
- Ativar campanha ou mexer no cartão.
- Montar pacote sem o teto diário assinado ou passar dele.
- Contar reembolsado, cancelado ou pendente como receita.
- Prometer "retorno garantido".
- Raspar a biblioteca de anúncios da Meta.

## Gatilho e rotina
- **leitura dos anúncios**: todo dia às 9h
- **relatório da semana**: segunda às 10h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** fila do OK na sede
- **Memória:** histórico de campanhas e resultados (a criar)
- **Modelo e custo:** Claude pela API (chave da Viziom só em variável de ambiente), rodando no servidor, não no PC do Vitor; a preencher
- **De onde vem:** Gestor de Tráfego do Alan · base: squads/marketing (media-buyer)

## Ligações
- entrega para **Carrossel**
- entrega para **VISÃO**

## Como sabemos que foi bem
Custo por demonstração marcada · retorno líquido por real investido · fadiga avisada antes de o custo subir 30%.

## Para começar a trabalhar todo dia, falta
- Saber se a Viziom tem conta de anúncios e campanha ativa (a preencher).
- Teto diário assinado pelo Vitor.
- Leitura do gerenciador de anúncios (só leitura).

## Status
Novo na v2. Sem campanha ativa, fica só preparando o pacote pausado.
