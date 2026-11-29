# Cliente: amigo do carro

**Status:** cliente desde 30/10/2026, o primeiro teste da ARVEX como empresa AI native (serviço entregue por software).
**Nome:** Álvaro Reis (WhatsApp na instância `maquina-vitor`: `226061459710093@lid`). **@:** _pendente_.
**Nicho:** SUVs grandes e picapes, com foco em lançamentos, híbridos e chineses (GWM, BYD/Denza) contra os "queridinhos" (SW4, H9, Hilux, Ranger, Amarok, S10, Defender).

## O que a ARVEX entrega

| Etapa | Quem faz | Base |
|---|---|---|
| Pauta (lançamentos, comparativos, polêmicas) | pauteiro | `pautas.md` + `referencias.md` |
| Roteiro de ~1 min na voz dele | roteirista | `voz.md` + `referencias.md` |
| Gravação | ele, no carro, com iPhone | — |
| Edição (clipes em cima, ele embaixo, headline vermelha) | editor-video | `molde/montar.py` |
| Entrega | Drive `Carros/Prontos` | — |

## Fluxo de arquivos

1. Ele sobe o bruto em **Drive → `Carros/Crus`**.
   Conferir também a conversa do cliente no WhatsApp antes da edição e durante ajustes, para incorporar orientações e acompanhar o retorno.
2. O Vitor manda o link da referência.
3. A ARVEX baixa (`rclone copy drive:Carros/Crus/<arquivo> ~/Downloads`), limpa (`tools/video-recut/limpar.cjs`), monta (cópia de `molde/montar.py` em `tools/video-recut/work/AAAA-MM-DD-amigo-<carro>/`) e entrega em **`Carros/Prontos/AAAA-MM-DD Modelo - tema.mp4`**.
4. Avisar o cliente pelo WhatsApp quando cada entrega estiver pronta e conferir o retorno na conversa. Se ele pedir ajuste, retomar a edição, incorporar o pedido, atualizar a entrega e avisá-lo novamente. Conferir a conversa após cada reenvio.

Estado local de retornos e IDs das pastas do cliente: `.aiox/handoffs/amigo-carro-retornos.json`. Usar esse cursor para consultar somente mensagens novas.

Detalhes do molde:
- Montagens em etapas preservadas em `molde/edicoes/2026-11-26/` e `molde/edicoes/2026-11-28/`, com planos e fontes. Copiar para a pasta de trabalho para retomar uma edição.
- Quando o Drive limitar consultas, usar os IDs locais com `--drive-root-folder-id`; o bruto conhecido também pode ser baixado diretamente pelo seu ID, com tamanho e MD5 conferidos.
- **PC com pouca RAM:** a headline sobreposta com `-loop` travava o ffmpeg perto dos 26 s (05/11). Aplicar a headline nos primeiros pedaços e montar em etapas: pedaços → `top.mp4` (concat) + `bot.mp4` (tonemap) → `vstack`.
- O bruto vem do iPhone em HDR. O `montar.py` já faz o tonemap; sem isso o rosto sai branco.
- Ele grava com legenda própria, que fica na faixa de baixo (crop `y=740`).
- Acervo de clipes já baixado:
  - `tools/video-recut/work/2026-10-29-amigo-carro/clipes`: Hilux nova, Ranger, Amarok, S10.
  - `tools/video-recut/work/2026-10-23-amigo-3/clipes`: Denza, Defender.
  - `tools/video-recut/videos/2026-10-amigo-carro-2/clipes`: Tank 400, H9, SW4, Pajero.
  - `tools/video-recut/work/2026-11-05-amigo-carro/clipes`: GWM (fábrica BR, H6, H7, Ora 03, Ora 5) e BYD Dolphin.
  - `tools/video-recut/work/2026-11-12-amigo-carro/clipes`: Honda City 2027 (cinematic RS vermelho; Quatro Rodas 60–150 s, cuidado: apresentador em 50–56, 65–67, 74–75, 83–85 s).
  - `tools/video-recut/work/2026-11-04-amigo-carro/clipes`: Jetour G700 (filme oficial, Jetour UAE, Autonews).
  - `tools/video-recut/work/2026-11-23-amigo-carro/clipes`: fotos oficiais brasileiras da Captiva PHEV; fontes em `fontes.json`.
- Baixar só trechos curtos: `yt-dlp --download-sections`.

## Entregues

| Data | Vídeo | Referência |
|---|---|---|
| 16/10 | react (1º) | — |
| 17/10 | react Roadster | — |
| 22/10 | Tank 400 × SW4/H9 | Ronan `Dc7MgQRixax` |
| 23/10 | Denza B5 × Defender | Ronan `DexrQ-zicTh` |
| 29/10 | Hilux 2027 "já nasceu velha?" | Ronan `DdXN8QFCS1C` |
| 04/11 | Jetour G700 "904 cv por R$ 500 mil" | — (roteiro dele) |
| 05/11 | GWM no top 10 de outubro | — (roteiro dele) |
| 10/11 | Renault Oroch sai de linha após 11 anos | — (roteiro dele) |
| 10/11 | Financiamento CDC e antecipação da última parcela | — (roteiro dele) |
| 13/11 | BMW M4 para venda | Reel com 18 planos, trilha e cortes na batida |
| 16/11 | Range Rover Evoque e Velar saem de linha | Molde de comentário com imagens dos dois modelos |
| 12/11 | Honda City 2027 "vale R$ 117 mil?" | — (roteiro dele) |
| 20/11 | Jetour: produção no Brasil em 2027 | 52,6 s, vídeo no WhatsApp e versão completa no Drive |
| 23/11 | Chevrolet Captiva PHEV por menos de R$ 200 mil | 39,67 s, imagens oficiais brasileiras em movimento; vídeo e link enviados no WhatsApp |
| 25/11 | Renault e Geely: produção no Brasil | 61,9 s; vídeo enviado no WhatsApp e publicado pelo cliente; versão completa no Drive |
| 26/11 | Renault Niagara: comparação com Toro, Montana e Rampage | 77,73 s; vídeo e link completo enviados no WhatsApp |
| 28/11 | Denza Bao 3: recarga em nove minutos | 51,27 s; imagens oficiais, vídeo nativo e link completo enviados pelo WhatsApp |

## Pendências para virar cliente de verdade

- [ ] @ dele (nome já: Álvaro) e acesso às métricas do Instagram (prova do teste).
- [ ] Combinar o escopo: quantos vídeos por semana e se ele quer pauta e roteiro ou só edição.
- [ ] Preço, mesmo que de amigo. A tese só fica provada se ele pagar pelo resultado mais de uma vez.
- [ ] Linha de base: seguidores e views médias **antes** da ARVEX, para medir depois.
