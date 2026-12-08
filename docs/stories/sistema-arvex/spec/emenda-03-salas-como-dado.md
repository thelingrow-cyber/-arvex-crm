# Emenda 03: salas e funcionários como cadastro, não como código

**Data:** 08/12/2026 · **Pedido:** Vitor ("vão ter novas áreas que vou adicionar e trocar algumas que estão criadas; outros agentes e funcionários que irei integrar") · **Registro:** @pm (Morgan), com avaliação técnica de @architect (Aria)

## O problema no plano aprovado

O plano fixava **6 salas no código** (risco "Órbita ilegível no celular", CRIT-12) e mantinha o mapa trilha → sala num arquivo versionado. Por isso, criar, renomear ou juntar uma sala exigiria mudar o código e publicar de novo. Os funcionários de IA já eram cadastro (`funcionarios_ia`).

## O que muda

| Antes | Agora |
|---|---|
| 6 salas fixas no código | tabela `salas` por conta: nome, dono humano, cor, ordem e ativa/arquivada |
| mapa trilha → sala em arquivo versionado | tabela `salas_trilhas`; trilha fora do mapa continua indo para "sem sala" (AC-21) |
| Órbita desenhada para 6 | Órbita distribui de 1 a 9 salas; acima de 9, o celular mostra a lista equivalente (3.9) e o computador mantém a órbita |
| sala renomeada = publicação nova | sala renomeada = editar o cadastro; o histórico de tarefas e eventos fica, porque aponta para o id da sala, não para o nome |
| — | sala nunca é apagada, só arquivada; as tarefas dela vão para "sem sala" até serem remapeadas |
| — | cada conta (ARVEX, Cindy, clientes) tem as próprias salas |

## Funcionários de IA

Já eram cadastro. Integrar um funcionário novo = (1) a ficha dele em `funcionarios_ia`, (2) uma chave própria (fatia 1b), (3) o lugar onde ele já roda (n8n, Claude Code, Viziom, script) avisa a sede pela mesma chamada `registrar-evento`. O tempo é o da ligação nesse lugar, não de mudança na sede.

## Onde entra

- **SA-1 (fundação):** tabelas `salas` e `salas_trilhas` com RLS por conta, semeadas com as 6 salas atuais. Custo: +~½ dia.
- **SA-3 (Órbita):** layout para N salas, lido do banco. Custo: absorvido pelo ganho da emenda-02.
- **SA-4:** cadastro simples de salas na Estrutura, só para diretores, com OK na hora (regra do épico).

## Rastreio

- CRIT-12 (Órbita legível no celular): a mitigação "6 salas fixas" vira "até 9 na órbita, lista equivalente acima disso" + orçamento de peso + medição em 4G (3.14). Mesma proteção, sem travar o número.
- AC-21, DEC-1 e FR-2: continuam; só a fonte das salas passa a ser o banco.

## Adendo (08/12): funcionários que trabalham por mensagem

O Vitor citou três funções cujo trabalho sempre termina numa mensagem de WhatsApp: o editor de vídeo (avisa o cliente que o vídeo está pronto), o disparo nos grupos e o suporte ao cliente.

| Funcionário | Sala (proposta) | Situação | O que vira evento |
|---|---|---|---|
| Rui, editor de vídeo | Entrega | já está na v4 | vídeo renderizado; vídeo em Prontos; aviso ao cliente enviado |
| Disparo nos grupos | Marketing | novo | texto escrito → **esperando o OK do Vitor** (regra: texto exato aprovado antes de enviar) → enviado em N grupos |
| Suporte ao cliente (Ester, assistente do Vitor) | Entrega | novo | mensagem do cliente recebida → respondida → escalada para um diretor |

**Consequência para a fatia 1b (SA-5/SA-6):** em vez de ligar cada funcionário de mensagem separadamente, a camada que envia e recebe pela Evolution registra o evento uma vez, marcando qual funcionário mandou. Funcionário novo de mensagem = ficha + marcação na instância, sem ligação nova. Os outros (Claude Code, n8n, scripts) seguem pela chamada `registrar-evento`.

**Cuidado:** o evento guarda quem, quando, para qual cliente/grupo e o estado, **nunca o texto das conversas** (conversas de clientes e grupos não vão para a sede nem para o repo).
