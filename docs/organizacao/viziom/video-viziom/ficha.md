# Vídeos e Reels — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Reels e demonstração · **Cargo:** Demonstração gravada, Reels e anúncio em vídeo · **Empresa:** Viziom · **Sala:** Marketing · **Coordenador:** Vitor

## O que faz
Transforma gravação e roteiro em vídeo curto da Viziom: a demonstração real (a IA atendendo do "oi" à visita marcada), Reels a partir dos roteiros do Redator e das pautas das Referências, e as versões de anúncio. Entrega cada vídeo em Reel, story e anúncio, com legenda e capa do Designer, no molde de edição da casa.

## No dia a dia, entrega
- Demonstração gravada em 3 versões: Reel (até 60 s), story (15 s) e anúncio (gancho nos 3 primeiros segundos)
- Reels da semana a partir do banco de pautas
- Versões de anúncio para o Tráfego
- Prévia na fila do OK antes de qualquer publicação

## Pedidos que você pode fazer
- "Faz a versão de anúncio da demonstração."
- "Monta o Reel do roteiro de hoje."
- "Quais vídeos estão prontos para aprovar?"

## O que ele nunca faz sozinho
- Publicar sem o OK.
- Mostrar nome, telefone ou receita de cliente final na tela.
- Acelerar a voz ou cortar as pausas (fica robótica).

## Gatilho e rotina
- **Reels da semana**: segunda às 11h · desligada
- **vídeo pedido**: quando o Chefe passa uma tarefa · desligada

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** linha de produção na sede (prévia) + pasta de vídeos prontos
- **Memória:** brutos e vídeos prontos (pasta a definir) + molde de edição
- **Modelo e custo:** edição em código (ffmpeg e moldes da casa) + Claude pelo plano do Vitor para escolher trechos e escrever legendas; a preencher
- **De onde vem:** plano de dezembro, etapa 2 (a demonstração gravada vira Reel, story, anúncio e material de venda) · ferramentas de edição da casa (ARVEX tools/video-recut) · SAASOPTICO/docs/comercial/VIZIOM-apresentacao-1min.mp4

## Ligações
- recebe de **Chefe de marketing**
- recebe de **Referências e pautas**
- recebe de **Redator**
- recebe de **Designer**
- entrega para **Social media da Viziom**
- entrega para **Gestor de tráfego da Viziom**
- entrega para **VISÃO**

## Especialistas que consulta
- `conteudo/editor-video`
- `conteudo/roteirista`

## Como sabemos que foi bem
Vídeos aprovados na 1ª prévia (≥ 70%) · retenção nos 3 primeiros segundos · conversas vindas de vídeo.

## Para começar a trabalhar todo dia, falta
- Bruto da demonstração real (tela da IA atendendo).
- Pasta de brutos e de prontos da Viziom.
- Molde de vídeo da Viziom aprovado (os de hoje são da marca do Vitor).

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Novo na v3.
