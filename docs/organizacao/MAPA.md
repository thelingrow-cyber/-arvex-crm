# Mapa da organização ARVEX (modelo do Alan)

> Criado em 08/12/2026 a partir do pedido do Vitor: "pode implementar da forma que ele recomenda".
> Base: `docs/aprendizados-ia/engenharia-reversa-organizacao-alan.md`. Este mapa é o **cadastro inicial da sede** (emenda-04).
> Moldes: `_moldes/ficha.md` (funcionário) e `_moldes/time.md` (sala). Status honesto em tudo: **existente** ou **desenho, não testado**.

## 1. Os quatro níveis

```
DIRETORES: Vitor e Gabriel. Nada é enviado, publicado, pago ou apagado sem o sim de um deles.
 │
 ├── GERENTE (centro da Órbita): junta o que todas as salas esperam de vocês numa fila só, com aprovação em lote
 │
 ├── COORDENADOR de cada sala = o dono humano dela
 │     └── BOTS da sala: rotina + memória + canal, cada um com ficha
 │     └── ESPECIALISTAS (agentes do AIOX): chamados numa sessão; aparecem na Órbita só enquanto trabalham
 │     └── AUDITORES: dão parecer independente, fora da linha de produção
 │
 └── RH (fora da árvore): só depois de 3 times rodando
```

**Funcionário de IA = rotina + memória + canal.** Quem não tem rotina é especialista e fica no banco.

## 2. Salas

As salas são cadastro (emenda-03): criar, renomear ou arquivar uma sala leva minutos.

| Sala | Coordenador | O que continua 100% humano | Status do time |
|---|---|---|---|
| Oferta | Vitor | decidir porta de entrada, preço e garantia (OF-01) | desenho |
| Comercial | Gabriel | conduzir a call, negociar fora da faixa e prometer o que não está na ficha da oferta | desenho · **próximo time** |
| Marketing | Vitor | gravar; aprovar roteiro, texto de disparo e post | **existente** (máquina de conteúdo) |
| Entrega | Vitor | combinar escopo e contrapartida com o cliente | existente em parte (edição) |
| Financeiro | Gabriel | pagar e cobrar | desenho |
| Organização | Vitor | abrir e fechar a semana; cargos dos sócios | existente em parte |

**Decidido (Vitor, 08/12):** o Gabriel coordena Comercial e Financeiro.

## 3. Bots (rotina + memória + canal)

| Bot | Sala | Faz | Rotina | Canal | Memória | Status |
|---|---|---|---|---|---|---|
| **Gerente** | centro | junta a fila do seu OK de todas as salas | 8h todo dia · **desligada** | WhatsApp "Você" | `docs/organizacao/gerente/filas/` | existente · em prévia |
| **Maestro** | Marketing | ponte da máquina de conteúdo: aprova roteiro ("ok"), sobe vídeo ("pode"), agenda no Instagram, puxa vídeo novo do Drive e monta | a cada 30 s (WhatsApp) e 2 min (Drive) · **ligada** | WhatsApp "Você" + Drive | `maestro.log`, `docs/conteudo/maquina/` | existente |
| **Radar** | Marketing | coleta reels dos concorrentes, ganchos e virais do dia | diária · **desligada desde 01/12** | painel radar-vs.vercel.app | `docs/conteudo/maquina/05-Concorrentes`, `07-Radar` | existente |
| **Revisor** | Marketing (auditor) | confere o roteiro antes de chegar ao Vitor (até 2 voltas) | junto do roteiro da manhã · desligada | — (devolve ao Maestro) | `docs/conteudo/maquina/_paginas/revisor.md` | existente |
| **Rui** (editor de vídeo) | Entrega | recebe o bruto do cliente, corta, monta no molde e entrega pronto | sob demanda · ligada | Drive Carros/Crus → Prontos | `tools/video-recut`, `docs/clientes/` | existente |
| **Disparo** | Marketing | envia texto aprovado nos grupos, 4–9 s entre grupos, pula o OFICIAL | por campanha, **só com o texto exato aprovado** | grupos de WhatsApp (Evolution) | logs de disparo | existente · hoje trabalha para a **Cindy** (cliente) |
| **Gestor de tráfego** | Marketing | acompanha as campanhas pagas, alerta e propõe pausar, escalar ou testar; pede criativos | a preencher · desligada | a preencher | a preencher | **desenho** · ficha em `gestor-trafego/ficha.md` (base: media-buyer) |
| **Ester** (suporte ao cliente) | Entrega | responde o cliente como assistente do Vitor e passa para um diretor o que não resolve | quando o cliente escreve | WhatsApp do Vitor | a preencher | **desenho** (hoje feito numa sessão) |
| **Follow-up** | Comercial (atende Cindy) | reativa lead parado: rascunho de retomada por lead, na fila do OK | 9h todo dia · **desligada** | fila do OK na sede | histórico do lead no CRM | **desenho** · ficha `docs/organizacao/follow-up/ficha.md` |
| **Coach de call** | Comercial | depois de cada call, resumo de onde a venda foi ganha ou perdida e um ponto para treinar | quando chega call nova · **desligada** | WhatsApp do closer e do Gabriel | calls analisadas, `sales_knowledge` | **desenho** (a análise já existe; falta a rotina) · ficha `docs/organizacao/coach-call/ficha.md` |
| **Cobrança** | Financeiro (atende Cindy) | parcelas vencidas e a vencer, lembrete em rascunho; aponta "pendente" que já venceu | 9h todo dia · **desligada** | fila do OK na sede | vendas e parcelas do CRM | **desenho** · ficha `docs/organizacao/cobranca/ficha.md` |
| **Caixa** | Financeiro (auditor) | fechamento da semana, a receber em 30 dias, o que não bate no cadastro; parecer sobre a Cobrança | sexta 17h · **desligada** | fila do OK na sede | fechamentos semanais | **desenho** · ficha `docs/organizacao/caixa/ficha.md` |
| **Contas fixas** | Financeiro | assinaturas e contas a pagar, aviso antes de vencer, proposta de corte | 8h todo dia · **desligada** | fila do OK na sede | lista de contas (a criar) | **desenho** · falta a fonte (extrato ou planilha) · ficha `docs/organizacao/contas-fixas/ficha.md` |

Campos que faltam (pedidos prontos, nunca faz sozinho, modelo e custo) entram em cada ficha seguindo `_moldes/ficha.md`, a partir das fontes. A ficha do Gerente já está completa.

**Instalados em clientes** (aparecem no cartão do cliente, SA-15): Disparo (Cindy); Carol, a SDR da Cindy no n8n (status a verificar).

## 4. Banco de especialistas (AIOX, chamados numa sessão)

Ficam na aba **Estrutura**, por sala. Na Órbita, aparecem só enquanto uma sessão os usa.

| Sala | Especialistas |
|---|---|
| Oferta | offer-strategist (Grand), pricing-analyst (Costa) |
| Comercial | sales-director (Blake), proposal-writer (Quill), closer-coach (Wolf), sdr-playbook-manager (Cady), cso |
| Marketing | marketing-director, cmo, copy-chief (Halbert), social-content-strategist (Nina), media-buyer (base do Gestor de tráfego), email-crm-marketer, analytics-tracker · conteúdo: roteirista (Téo), pauteiro (Caio), analista-referencias (Bia) · branding: brand-director, identity-keeper, positioning-strategist · **web design (10):** creative-director, web-designer, frontend-developer, copywriter, brand-strategist, ux-researcher, cro-analyst, seo-specialist, motion-designer, storytelling-expert |
| Entrega | editor-video (base do Rui) |
| Financeiro | cfo, controller (Ledger) |
| Organização | coo-orchestrator · research: deep-researcher, competitive-intel, evidence-auditor (auditor) |
| sem sala (candidata: **Tecnologia**) | AIOX: dev, qa, architect, pm, po, sm, analyst, data-engineer, ux-design-expert, devops · security: appsec-auditor, opsec-guardian |

Ficam **fora da sede**: Karen (vida pessoal) e os clones de pensadores (são consulta, não trabalho).

## 5. Ligações (três tipos, como no organograma dele)

| Tipo | Na Órbita | Exemplos |
|---|---|---|
| **Coordenação** | linha fina do dono da sala para cada membro | Vitor → Maestro, Rui |
| **Passagem de trabalho** | linha com partículas; tracejada em latão quando trava | Oferta → Comercial (OF-14 espera OF-01); Maestro → Rui |
| **Parecer independente** | pontilhado fino, fora da linha | Revisor → roteiros da máquina; Caixa → Cobrança |

## 6. Próximos passos, na ordem dele

1. **Feito:** moldes, mapa, Gerente no centro (protótipo), fila única (Gerente em prévia).
2. **Próximo time: Comercial da implementação** (proposta, follow-up, demonstração da operação). Começa depois da **OF-01** (oferta decidida). Cada função ganha ficha e capítulo no molde `time.md`; nasce como desenho e só vira bot com rotina, memória e canal.
3. **Heurísticas com trava:** o Gerente decide pequenas coisas lendo `docs/aprendizados-ia/heuristicas-vitor.md`. Enviar, publicar e gastar continuam no "pode".
4. **RH:** só com 3 times rodando. Avalia a cada 2 semanas e desliga sem apagar.

**Não copiar agora:** voz e palavra de ativação, centenas de funcionários, troca de plataforma de bots, clones de copywriters, benchmark contra bots de fora.

## 7. O que depende do Vitor

- Criar a sala **Tecnologia**? (hoje os agentes de desenvolvimento e segurança ficam sem sala)
- Ester (suporte) na Entrega ou numa sala própria de Suporte.

> 08/12/2026: Comercial e Financeiro ganharam funcionários (Follow-up, Coach de call, Cobrança, Caixa, Contas fixas), todos em desenho com rotina desligada e IA pelo plano do Claude do Vitor no começo. Fonte única: `supabase/seed/gera-funcionarios-novos.cjs`.

> **08/12/2026 — fechamento do cadastro** (referências: aulas do Alan e agencymachine, com o Orquestrador no centro = nosso Gerente).
> Fonte única: `supabase/seed/gera-funcionarios-fechamento.cjs` (fichas em `docs/organizacao/<slug>/ficha.md`).
> - **Status honesto:** Disparo, Ester e Follow-up passam a **existe** (já rodam).
> - **Já rodavam fora da sede:** Clone dos grupos (Organização, atende Cindy, rotina 7h50 ligada), Agente SDR (instalado na Cindy, parado), Karen (conta pessoal, radar ligado).
> - **Novos funcionários (desenho, rotina desligada):** Social media (Marketing), Clipador (Marketing → Rui), Auditor de promessas (Marketing, parecer sobre Gestor de tráfego e Disparo, **outro fornecedor**: revisão cruzada), **Oráculo** (sala **Oferta**, espionagem de mercado: anúncios, ofertas, preços e lançamentos dos concorrentes → Gestor de tráfego).
> - **Novos especialistas:** Imagem (**Codex**, como o time do Alan), Mestre de Skills (o Vitor confirmou: temos que ter; vira o RH com 3+ times).
> - **Fora do cadastro:** Cindy de Bolso (sistema das alunas, não é funcionário da ARVEX).

## 8. Viziom (empresa com sede própria)

> v1 em 09–10/12 (8 funcionários); **v2 em 10/12/2026**, pedido do Vitor: "avaliar o que melhorar em cada um, para trabalharem todos os dias", suporte que responde com barreira, marketing além do social media, carrossel todo dia no padrão do Codex, "modelar as regras do Alan".
> Fonte única: `supabase/seed/gera-funcionarios-viziom.cjs` → `20270205000100_funcionarios_viziom_v2.sql` + fichas em `docs/organizacao/viziom/<slug>/ficha.md` (cada uma com gatilho, barreira, avaliação e "para começar a trabalhar falta").
> Regras do Alan lidas no site dele em 10/12 (`/docs/aprovacao`, `/docs/atendente`, `/docs/social-media`, `/docs/gestor-de-trafego`, `/docs/vendedor`, `/docs/rh`, `/operacao`).

> **14/12/2026:** o CS foi construído (`SAASOPTICO/tools/cs/`, desligado, nível 0). Só SDR e VISÃO ficam no servidor; os demais rodam na máquina pelo plano do Vitor. Cada ficha lista os especialistas do AIOX que o funcionário consulta.

### Regras que valem para todos (do Alan)
- Nada é enviado, publicado, pago ou apagado sem o sim do Vitor. Rotinas nascem desligadas.
- Primeiro ciclo real acompanhado em cada canal de fora antes de ligar qualquer automação.
- Faltou informação na fonte: aponta o que falta, não inventa. Ordem escondida na mensagem do cliente vai para pessoa.
- Texto livre só na janela de 24 h do WhatsApp; se perguntarem, é assistente virtual.
- Um faz, outro fornecedor revisa (Codex faz a arte, o Claude confere).
- Silêncio não é sim: o item fica esperando; a VISÃO relembra às 17h e o vermelho também vai para o Gabriel.

### Onde divergimos do Alan (decisão do Vitor)
O **Suporte das óticas** e o **SDR** respondem sozinhos, mas só no **verde** (resposta documentada, dentro da janela, ninguém da equipe na conversa), e só depois de 2 semanas em rascunho com 90% aprovado sem edição. Amarelo vira rascunho; vermelho para tudo e chama uma pessoa com resumo pronto.

**16/12/2026, decisão do Vitor ("isso aqui eu não preciso liberar"):** o CS da Viziom responde as óticas sozinho desde o primeiro dia, sem as 2 semanas de rascunho e sem o "pode" por mensagem. Ficam com ele só duas coisas: o vermelho (a ótica recebe a mensagem de espera e ele é chamado no WhatsApp) e o rascunho que prometeu preço, prazo ou desconto (esse não sai). Liga com `cs.py autonomo sim`.

### Quem é quem
| Funcionário | Sala | Gatilho | Barreira | Falta para trabalhar |
|---|---|---|---|---|
| **VISÃO** | centro | 8h placar e fila · vermelho na hora · 17h relembra | não fala com cliente | N8N/VPS (A4), fila da conta viziom |
| **Suporte das óticas** | CS | a ótica escreve · 18h fechamento | verde sozinho (nível 1) · erro da IA da ótica: avisa a ótica e registra, sem chamar o Vitor · amarelo rascunho · vermelho para | G1 (Codex fora da turma), base verde aprovada, número no trabalhador com takeover |
| **Sucesso das óticas** (novo) | CS | 9h termômetro e check-ins (D2, D7, D12) · sexta upsell | check-in só com OK | leitura do uso por conta, modelos de check-in |
| **Ajustes da Vizi** (novo) | CS | pedido da ótica ou erro da IA dela, vindo do Suporte | sem risco e só naquela ótica: aplica na hora (teste antes e depois, cópia da ficha), avisa a ótica e registra no banco de melhorias · arriscado ou para todas: OK do Vitor | empacotar aplicar_ficha.py, criar o banco de melhorias gerais |
| **Monitor de conexões** | CS | a cada 15 min | sem IA; não mexe na conexão | N8N/VPS (A2) |
| **Base de leads** (era Scout) | Comercial | 7h fila do dia para o SDR · lista nova chegou | não fala com ninguém; nome e telefone não saem para outra empresa; lote A–D e "não contatar" | lista oficial dos alunos (Cindy), tabela de leads (C2), base legal |
| **SDR da Viziom** | Comercial | 9h mensagens e sequência D0–D7 · lead escreve · 13h lista de ligações do Ruben · domingo placar | texto aprovado sai sozinho; conversa livre verde/amarelo/vermelho; preço e fechamento são do Ruben; ligação pela IA na fase 2 | número comercial aquecido, textos aprovados, agenda do Ruben |
| **Carrossel** (novo) | Marketing | dias úteis 7h, prévia até 11h | só o padrão do Codex (posts_v2.py, G1–G10); publica com "pode" | handoff diário, banco de 20 pautas, horário da grade |
| **Social media** | Marketing | segunda 8h fila · 8h30 métricas · 12h e 18h comentários | tudo rascunho; DM > 24 h vai para pessoa | comentários/DM pelo Zernio |
| **Gestor de tráfego** | Marketing | 9h leitura · segunda relatório | só depois de site novo, demonstração gravada e SDR respondendo; teste 40/40/20 com a verba do Vitor; tudo pausado, teto assinado; clique cai no WhatsApp do SDR | pré-requisitos do plano, conta de anúncios?, verba e teto |
| **Chefe de marketing** (novo, v3) | Marketing | 8h linha de produção · sexta 15h resumo e plano | fala com o Vitor e o Gabriel e distribui; não publica, não gasta, não muda marca | ficha da Viziom num lugar só, linha de produção na sede |
| **Redator** (novo, v3) | Marketing | quando o Chefe passa tarefa | revisão do Copy Chief; anúncio também por outro fornecedor; nada fora do vizi-faz-nao-faz | ficha da Viziom, banco de textos |
| **Designer** (novo, v3) | Marketing | tarefa do Chefe · segunda 10h stories | só a identidade da Viziom; sem cliente real | guia de marca num arquivo, molde de criativo |
| **Vídeos e Reels** (novo, v3) | Marketing | segunda 11h Reels da semana · tarefa do Chefe | tudo em prévia; sem dado de cliente final | bruto da demonstração, pasta de vídeos, molde da Viziom |
| **Analista de métricas** (novo, v3) | Marketing | 8h30 alerta · segunda painel · dia 1 ranking | só recomenda; conta conversa, não curtida | métricas do IG (Zernio), origem das conversas do SDR, leitura dos anúncios |
| **Referências e pautas** (novo, v3) | Marketing | 7h referências · sexta banco de 20 pautas | do Brasil só a essência; sem raspar | perfis e concorrentes no radar |
| **Páginas e site** (novo, v3) | Marketing | 7h30 confere site e botões | publica só com OK; o Codex constrói | subir o site novo, pixel, domínio |
| **Casos reais** (novo, v3) | Marketing | ótica completa 7 dias · segunda 9h caso da semana | só com permissão escrita da dona; número medido e datado | leitura do uso por conta, permissão das donas, modelo do resumo |
| **Produto** | Produto | sexta 16h (inclui o crivo do banco de melhorias: o que replicar para todas) · bug vermelho na hora | não decide o que entra | GitHub Issues (G4) ou MISSOES.md |
| **Codex** | Produto | handoff | não toca produção; não muda o padrão | ON2 |

Passagens: Monitor → Suporte → Ajustes → Produto (banco de melhorias) · Base de leads → SDR → Ruben (demonstração e fechamento) → Sucesso → SDR (upsell) · Social media → SDR (direct com intenção de compra) · Tráfego → Carrossel → Social media · Chefe de marketing → Redator, Designer, Carrossel, Vídeos, Social media, Páginas e Tráfego · Referências → Carrossel e Vídeos · Analista → Chefe (e parecer sobre o Tráfego) · Sucesso → Casos reais → Redator, Social media e SDR · Tráfego → SDR (clique no anúncio) · Páginas → Codex · Codex → Carrossel · Produto → Codex (e parecer da entrega) · todos → VISÃO.
**O que continua 100% humano:** demonstração, preço e fechamento; aprovar envio, post, campanha e ajuste de IA; mudar plano e validade no admin; decidir o que entra no produto.
**Fora do mapa:** o atendente de cada ótica (é o produto). Financeiro da Viziom (alerta de vencimento A1, reativação pela Cakto A3) é a próxima rodada.
**Quem vê:** por enquanto só os diretores; o acesso por sala é a próxima peça da sede.
