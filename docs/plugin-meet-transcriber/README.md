# ARVEX Call

Extensão do Chrome para calls de venda no Google Meet. Transcreve pela legenda (não grava áudio), mostra o que falta perguntar e, quando a call termina, manda tudo para a aba **Calls** da Sede, onde a análise aparece em cerca de 1 minuto.

## Como funciona

| Arquivo | O que faz |
|---|---|
| `canal-meet.js` | Roda na página do Meet e lê a legenda no canal de dados (`captions`, `captions_v2`, `collections`). |
| `caption-parser.js`, `transcript-core.js` | Plano B: leem a legenda da tela, se o canal não trouxer nada em 6 s. |
| `nucleo-call.js` | Junta as falas, marca as perguntas do roteiro e dá as dicas por regra fixa (sem IA). |
| `content.js` + `styles.css` | O painel. Só começa no botão **Começar**; ao sair da call, envia sozinho. |
| `fundo.js` | Login (o mesmo da Sede), busca de leads, envio com nova tentativa e acompanhamento da análise. |
| `entrar.*`, `config.js` | Tela de login e endereços públicos. Nenhum segredo fica na extensão: quem protege os dados são o login e as regras do banco. |

A call fica guardada no navegador até o envio dar certo e é apagada 14 dias depois de analisada (60 se nunca foi enviada).
No banco, o gatilho `call_move_card` leva o card do lead para "Call feita".

## Testar

```
node --test tests/nucleo.test.js   # leitura do canal, junção das falas, perguntas e dicas
node tests/run.js                  # plano B (legenda da tela)
node tests/e2e.cjs                 # extensão de verdade num Meet simulado
```

O e2e usa o Chromium do Playwright de `apps/sede` (`npx playwright install chromium`). Ele **não** substitui uma call real: se o Google mudar o formato do canal, só uma call real mostra.

## Publicar versão nova

1. Subir `version` no `manifest.json`.
2. `python empacotar.py` gera `apps/sede/public/plugin/arvex-call.zip` e `versao.json`.
3. Publicar a Sede. Quem já tem o plugin vê o aviso de versão nova no painel.
