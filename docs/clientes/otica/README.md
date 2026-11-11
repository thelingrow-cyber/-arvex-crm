# Cliente: ótica (teste de anúncios editados)

**Status:** em teste desde 11/11/2026. É o 2º teste de cliente da ARVEX AI native, no mesmo modelo do [amigo do carro](../amigo-carro/README.md).
**Ótica:** Refletto. **Responsável:** Nay (mentorada da Cindy; também em teste da VIZIOM até 24/11). **WhatsApp:** `556399343172` / `91890892468427@lid` na `maquina-vitor`. **@:** _pendente_.
**Cidade:** Paraíso do Tocantins (TO).

**Pedido (11/11):** anúncios de Black no molde que a Cindy passou na aula de 04/11 ("9 funis da Black"), com os vídeos dela segurando ou usando os óculos, sem fala. Prometido para 11/11 às 19h.
**Respostas dela (11/11):** logo (azul e marrom), oferta "Armações a partir de 139,90", prazo igual ao da Cindy (até sábado, 21/11; extensão até 30/11).

## O que a ARVEX entrega

| Etapa | Quem faz | Base |
|---|---|---|
| Pauta | pauteiro | `pautas.md` + `referencias.md` |
| Roteiro na voz dela | roteirista | `voz.md` + `referencias.md` |
| Gravação | ela, na loja, com o celular | — |
| Edição | editor-video | `molde/camada.py` (molde A da Cindy refeito: fundo preto com brilho azul, vídeo à direita com moldura dourada, R$ grande, selo de prazo, endereço) |
| Entrega | Drive `Otica/Prontos` | — |

Escopo do teste (11/11): **vários anúncios editados** a partir dos vídeos que ela já tem, modelados nas referências de anúncio que o Vitor sobe em `Otica/Referencias`.

## Fluxo de arquivos

1. Referências de anúncio em **Drive → `Otica/Referencias`**; brutos em **`Otica/Crus`** (pastas criadas em 11/11).
2. O Vitor avisa quando subir.
3. A ARVEX baixa (`rclone copy`), limpa (`tools/video-recut/limpar.cjs`), monta (cópia do molde em `tools/video-recut/work/AAAA-MM-DD-otica-<tema>/`) e entrega em **`Otica/Prontos/AAAA-MM-DD anuncio-NN tema.mp4`**.
4. Conferir o retorno dela no WhatsApp depois da entrega e incorporar os ajustes.

Cuidados herdados do amigo do carro:
- Bruto de iPhone vem em HDR: fazer tonemap, senão o rosto sai branco.
- PC com pouca RAM: montar em etapas, nunca overlay com `-loop` no vídeo inteiro.
- Baixar só trechos curtos de referência (`yt-dlp --download-sections`).

## Material recebido (11/11, `Otica/Crus`)

Cópia local em `tools/video-recut/work/2026-11-11-otica/crus/` (prévias em `prev/`).

| Arquivo | O que é | Dur. | Obs. |
|---|---|---|---|
| `IMG_3801.mov` | flat lay: armação oval + versão solar sobre cesto de palha | 20,5 s | 1080p HDR (tonemap) |
| `IMG_3664.mp4` | selfie na loja, troca grau → solar | 13 s | 576p |
| `fee33fd7…mp4` | selfie, armação oval preta, ajustando e falando | 16 s | 464p, tem áudio |
| `IMG_3800.mp4` | selfie no espelho, oval grau → solar | 11,5 s | 576p, sem áudio |
| `4379395e…mp4` | POV mão segurando armação dourada fina | 9,5 s | 464p |
| `b5163d5c…mp4` | selfie no espelho com armação dourada | 10 s | 576p, sem áudio |
| 5 fotos (`IMG_6363–6368`) | flat lay na mesa, selfies com armação, POV | — | — |
| 2 fotos (`1889735f`, `85001daa`) | POV mão segurando armação | — | — |

Os vídeos de 464p/576p parecem ter passado pelo WhatsApp. Se houver os originais do iPhone, a qualidade sobe.

## Entregues

| Data | Vídeo | Referência |
|---|---|---|
| 11/11 | 6 anúncios Black "Ofertas exclusivas" (`Otica/Prontos/refletto-black-01..06.mp4`), aguardando ok do Vitor antes de mandar à Nay | molde A da Cindy, melhorado |

## Pendências para virar cliente de verdade

- [ ] Nome da ótica, responsável, @ e WhatsApp.
- [ ] Linha de base **antes** da ARVEX: seguidores e views médias, para medir depois.
- [ ] Escopo: quantos vídeos por semana; só edição ou pauta + roteiro também.
- [ ] Molde visual definido e aprovado no 1º vídeo.
- [ ] Preço. A tese só fica provada se ela pagar pelo resultado mais de uma vez.
