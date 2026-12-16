# Recepcionista — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** 11 etapas com portão · **Cargo:** Coloca a ótica nova no ar · **Empresa:** Arvex Growth · **Sala:** Onboarding · **Coordenador:** Vitor

## O que faz
Quando uma ótica fecha, conduz o dono pelas 11 etapas do onboarding: briefing, conta no CNPJ, gerenciador verificado, pagamento, acesso da ARVEX como parceira, WhatsApp ligado à página, atendimento na Viziom, oferta com regulamento, criativos, estrutura aprovada e campanha no ar. Só passa de etapa quando o portão está fechado.

## No dia a dia, entrega
- Mensagem do passo da vez para o dono, com o modelo de onboarding.md
- Conferência de cada portão (pela API quando der)
- Aviso ao Vitor se a ótica travar 48 h na mesma etapa
- Ótica pronta passada ao Gestor

## Pedidos que você pode fazer
- "Em que etapa está a ótica X?"
- "O que falta para a ótica X subir a campanha?"

## O que ele nunca faz sozinho
- Pedir senha ou token no chat.
- Subir campanha antes da etapa 10 aprovada.
- Prometer resultado.

## Gatilho e rotina
- **conduzir o onboarding**: quando uma ótica nova fecha

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** WhatsApp da ótica + projeto de onboarding na Sede
- **Memória:** etapa de cada ótica
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** tools/gestor-trafego/onboarding.md (regras D01, D02, D03, D45)

## Ligações
- recebe de **SDR da Growth**
- entrega para **Gestor de tráfego**
- entrega para **Cobrança da Growth**
- entrega para **Sucesso das óticas**
- entrega para **Ficha do Google**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Desenhado (onboarding.md com mensagens-modelo e os 6 vídeos de tela, V1 a V6: um por etapa, mais o print da tela final). Entra na 1ª leva do piloto.
