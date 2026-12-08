# Emenda 01: visual v4 da sede

**Data:** 07/12/2026 · **Decisão:** Vitor ("vamos começar", depois de ver a v4) · **Registro:** @pm (Morgan), com ajuste do plano por @architect (Aria)
**Referência visual:** `docs/stories/sistema-arvex/prototipo-v4/` (commit 17107e4), publicada em https://claude.ai/artifact/2q1VpRW2DiiS1AJ8R4yFeZ

## O que mudou e por quê

O Vitor reprovou a v1 ("slide"), achou a v2 datada e validou a organização da v3. Ao comparar as três vistas da v3, decidiu que todas ficam, mas cada uma com o próprio papel. Não haverá três versões da mesma tela trocadas por tecla. O acabamento da Órbita segue uma referência que ele trouxe (agencymachine: profundidade, partículas, brilho, pulso), mas apenas o acabamento. A organização continua a da ARVEX, em três níveis e com um dono humano em cada sala.

| Antes (spec v4 / plano) | Agora (emenda-01) |
|---|---|
| Recepção com saudação do gerente e frase de estado, depois a órbita | **Órbita é a tela de entrada**; a saudação e a frase de estado ficam no topo do palco |
| Órbita das 6 salas (SVG) | Órbita em canvas: esferas de partículas, órbitas inclinadas, **funcionários como luas da sala**, pulso do trabalho, travas em latão, brilho = calor |
| Sala aberta como página própria (`/sede/sala/x`) | **Zoom**: a câmera entra na sala (dono no centro, membros em volta, portais das salas que travam ou esperam); Esc volta |
| Sistema / Órbita / Mapa como vistas trocadas por V | **Agora** (Órbita) · **Mesa** (fila, fluxo da semana, sessões) · **Estrutura** (memória → sede → salas → funcionários → saídas) no menu lateral |

## Rastreio

- FR-2, FR-3, FR-7, FR-18 e AC-2, AC-7, AC-18: continuam valendo. Só muda a forma visual da órbita (subtask 3.8).
- FR-17 e AC-17: a frase de estado de 4 regras continua; muda só o lugar onde aparece (3.5 e 3.7).
- DEC-1 (sala do A): a sala aberta vira o zoom, com o mesmo conteúdo (mesas = membros com tarefa e status) (3.10).
- AC-19 (acessibilidade da órbita): a camada HTML clicável sobre o canvas, a lista equivalente no celular e a versão parada com `prefers-reduced-motion` já existem no protótipo (3.9).
- NFR-4 (peso): o canvas 2D é desenhado à mão, sem biblioteca 3D. O orçamento fixado no spike vale também para ele.
- A Mesa é nova como tela (3.15), mas não traz requisito novo: reúne o fluxo da semana (projetos_*), a fila do OK (FR da fatia 1c) e as sessões (fatia 1b).
- A Estrutura entra na SA-6 (fatia 1b), porque o valor dela é mostrar o trabalho passando, o que depende dos eventos.

## Mudanças no `implementation.yaml`

Status `approved`. Fatia 1a renomeada. Subtasks 3.5, 3.7, 3.8 e 3.10 reescritas. Nova 3.15 (Mesa). SA-3, SA-4 e SA-6 com títulos novos. Pendência "aprovar o protótipo" marcada como feita.

## O que não muda

Contas e RLS, a migração da Cindy em 4 passos, o portão de segurança, o login de cliente, a ordem das fatias e tudo o que depende do Vitor nas fatias seguintes.
