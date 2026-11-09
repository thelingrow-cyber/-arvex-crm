# Plano — Instagram arrumado + funil da newsletter (para executar em 05/11/2026)

> Itens do backlog: **MP-10** (pesquisar funil) · **MP-11** (página de inscrição) · **MP-12** (stories para cadastrar).
> Escrito na madrugada de 05/11. 👤 = Vitor · 🤖 = máquina/Claude.

## 0. Onde estamos (dados de hoje, Zernio)

- **1.375 seguidores** · +42 / −4 nos últimos 30 dias · 90 posts.
- Melhor reel dos 30 dias: 9,4 mil views (19/10). Os reels de fala com pesquisa (Instagram/Burbn, Acton) puxam salvamento e compartilhamento.
- **Bio atual:**
  > Co-owner @arvexcompany
  > Construindo negócios AI Native:
  > Empresas autônomas e lucrativas por arquitetura.
  > Aplique para um Diagnóstico da sua ↓
- **Problema nº 1: a bio aponta "↓" para um link que não existe** (campo de site vazio). Quem chega pelo reel não tem para onde ir. Hoje o perfil não captura ninguém.

## 1. O funil (como vai funcionar)

```
REEL (todo dia)  ──►  PERFIL (bio com 1 promessa + link)  ──►  PÁGINA DA NEWSLETTER
                                                                   │  nome + e-mail
STORIES (3×/semana, figurinha de link) ───────────────────────────►│
                                                                   ▼
                                                    E-MAIL DE BOAS-VINDAS (na hora)
                                                    quem eu sou · o que chega · "me responde: qual é o seu negócio?"
                                                                   ▼
                                                    EDIÇÃO SEMANAL (1 dia fixo)
                                                                   ▼
                                                    a cada 4 edições: convite pro Diagnóstico (oferta)
```

- **Por que newsletter:** o Instagram decide quem vê o seu vídeo; o e-mail é seu. É a lista que vende o Diagnóstico depois e que viaja com você (EUA em dezembro).
- **O que alimenta:** a máquina já produz pesquisa todo dia (as 3 notícias da manhã, os roteiros com fonte, como o do Reddit). A newsletter é o resumo da semana dessa pesquisa, com a leitura de dono. Custo extra baixo.
- **A resposta do e-mail de boas-vindas** ("qual é o seu negócio?") é a pesquisa de ICP de graça e abre conversa 1-a-1.

### A newsletter (proposta para decidir)
- **Frequência:** 1×/semana, sempre no mesmo dia (sugestão: **domingo à noite** ou **terça 7h**).
- **Formato fixo, ~4 min de leitura:**
  1. **A história da semana** — 1 caso de empresa contado como nos reels (com fonte).
  2. **O que isso muda pra quem tem negócio** — 1 parágrafo.
  3. **3 links rápidos** — o que mais importou, uma linha cada.
  4. **Bastidor** — 1 coisa que eu construí/testei na semana.
- **Promessa (rascunho, lapidar com a voz dele):** "Toda semana, as histórias de negócio que a IA está mudando, explicadas pra quem tem empresa."
- **Nome:** decidir amanhã (ver §5). Não usar nenhum dos 6 nomes do cemitério do brand book.

## 2. Ferramenta (decisão de amanhã — recomendação: Kit)

| | **Kit (ex-ConvertKit) — recomendado** | Beehiiv | Página própria + Supabase/Resend |
|---|---|---|---|
| Grátis até | **10.000 inscritos** | 2.500 inscritos | sem limite (paga envio) |
| Página de inscrição | formulário + landing; e a nossa página própria envia pra ele | landing hospedada pronta | 100% nossa |
| E-mail de boas-vindas automático | sim | **não no grátis** (automação é paga) | tem que construir |
| Arquivo web das edições | básico | ótimo | construir |
| Tempo pra ficar no ar | ~1 h | ~30 min | 1–2 dias |

**Recomendação:** **Kit no grátis + página própria** feita por mim, no visual da marca (preto, Times como na ligação), publicada na Vercel com domínio dele. O formulário da página manda direto pro Kit. Boas-vindas automáticas já no grátis. Fontes: [Beehiiv pricing 2026](https://www.beehiiv.com/blog/beehiiv-pricing-2026) · [Beehiiv free plan](https://costbench.com/software/email-marketing/beehiiv/free-plan) · [comparativo](https://www.sendx.io/blog/beehiiv-pricing-plans-costs-alternatives-for-newsletter-publishers-2026).

## 3. Página da newsletter (MP-11)

Estrutura (mobile primeiro; 90% vem do Instagram):
1. **Foto dele** + nome + @.
2. **Título** = a promessa da newsletter (1 frase).
3. **3 linhas do que chega** (a história da semana · o que muda pro negócio · bastidor).
4. **Formulário:** nome + e-mail + botão. Nada mais.
5. **Prova curta:** "lida por X donos de empresa" só quando tiver número real (nunca inventar).
6. **Rodapé:** "1 e-mail por semana. Sai quando quiser."

Endereço sugerido: `vitorsimoes.com.br/newsletter` (ou subdomínio Vercel enquanto o domínio não existe).
Medição: pixel/evento de inscrição para saber a conversão perfil → página → inscrito.

## 4. Instagram (arrumar)

### Bio (3 opções — escolher 1)
- **A:** Construindo negócios AI Native · Co-owner @arvexcompany · Toda semana, as histórias de negócio que a IA está mudando ↓
- **B:** Co-owner @arvexcompany · Eu conto como a IA está mudando os negócios. Toda semana, no seu e-mail ↓
- **C:** (mantém a atual) só que com o link de verdade e "Receba a newsletter ↓" no lugar de "Aplique para um Diagnóstico".

**Links da bio (o Instagram aceita até 5):** 1º Newsletter · 2º Diagnóstico (aplicação). A newsletter vem primeiro: quem chega de um reel ainda não quer diagnóstico, quer mais conteúdo.

### Destaques (4, capas iguais: fundo preto, texto em Times branco como na ligação)
1. **Comece aqui** — 4–5 stories: quem é o Vitor, o que é negócio AI Native em 1 frase, os 3 melhores reels.
2. **Newsletter** — print da edição + figurinha de link pra página.
3. **Bastidores** — estúdio, gravação, máquina editando (os takes que ele já tem servem).
4. **Diagnóstico** — o que é, pra quem é, link de aplicação.

Os destaques antigos que não servem a esses 4: arquivar (não apagar).

### Rotina de captação (MP-12)
- **Stories 3×/semana** (seg/qua/sex) com figurinha de link: 1 story de bastidor + 1 "essa semana na newsletter: …".
- **Reels:** 1 a cada 3 vídeos fecha com "o caso completo tá na newsletter, link na bio" (sem trocar o fecho nos outros).
- **Comentário→DM automático:** possível pela Zernio, mas **está pausado por decisão do Vitor (23/10)**. Só religar se ele quiser.

## 5. Decisões que só o Vitor toma (amanhã, ~15 min)

1. **Ferramenta:** Kit (recomendado) ou Beehiiv.
2. **Nome da newsletter** — levo 5 opções na hora, ele escolhe.
3. **Dia de envio:** domingo à noite ou terça 7h.
4. **Bio:** A, B ou C.
5. **Domínio:** tem `vitorsimoes.com.br`? Se não, sobe no subdomínio da Vercel e compra depois.

## 6. Ordem de execução de amanhã

| # | O quê | Quem | Tempo |
|---|---|---|---|
| 1 | As 5 decisões da §5 | 👤 | 15 min |
| 2 | Criar conta no Kit (e-mail dele) e me passar a chave da API **por variável de ambiente**, nunca no chat | 👤 | 10 min |
| 3 | Página da newsletter (prévia → aprovação → no ar) | 🤖 | 1–2 h |
| 4 | E-mail de boas-vindas (texto na voz dele, aprovação) | 🤖 → 👤 | 30 min |
| 5 | Capas dos 4 destaques (prévia) | 🤖 | 30 min |
| 6 | Gravar os stories do "Comece aqui" e do "Diagnóstico" | 👤 | 20 min |
| 7 | Trocar bio + links no app | 👤 | 5 min |
| 8 | Teste ponta a ponta: inscrever um e-mail, receber as boas-vindas | 🤖 + 👤 | 10 min |
| 9 | 1º story com link pra newsletter | 👤 | 5 min |
| 10 | Edição nº 1 (rascunho a partir da pesquisa da semana) | 🤖 → 👤 | domingo |

**Total do Vitor: ~1h10.** O resto a máquina faz enquanto ele grava.

## 7. Como saber se funcionou (olhar no domingo, 09/11)

- Inscritos na 1ª semana (minha estimativa pra 1.375 seguidores, sem dado de base: 30–80).
- Cliques no link da bio (Instagram mostra em "toques no link").
- Respostas ao e-mail de boas-vindas (cada uma é uma conversa com possível cliente).

---

## Anexo — como funciona um funil de newsletter (pesquisa de 05/11)

**As etapas:** atrair (conteúdo no Instagram) → capturar (página com 1 pedido só) → boas-vindas (o e-mail mais lido de todos) → nutrir (edição semanal) → converter (oferta de vez em quando) → indicação (leitor traz leitor, depois de ~1.000 inscritos).

**Números de referência (quase todos de empresas do setor; servem de ordem de grandeza):**
- Página de captura: mediana ~4–7% de quem visita ([PageStrike](https://pagestrike.com/blog/landing-page-conversion-rate-benchmarks-2026)); 1 botão só converte 13,5% contra 2,5% com 5+ botões (Unbounce, via [LaunchLeads](https://www.launchleads.com/lead-generation-strategies/lead-magnets/)).
- Formulário "assine a newsletter" genérico: 17,5%, um dos que menos convertem ([MailerLite, 41 mil formulários](https://www.mailerlite.com/blog/best-lead-magnet-statistics)) → oferecer **algo com nome** converte mais ([CreatorFlow](https://creatorflow.so/blog/substack-instagram-dm-subscriber-growth/)).
- E-mail de boas-vindas: ~84% de abertura, 16,6% de clique (GetResponse, via [Digital Applied](https://www.digitalapplied.com/blog/lead-magnet-conversion-benchmarks-2026-b2b-data-reference)).
- Edição comum: ~43–49% de abertura, ~2% de clique, descadastro ~0,2% ([MailerLite 2025](https://www.mailerlite.com/blog/email-marketing-benchmarks) · [GlueLetter](https://glueletter.com/?p=787)).
- Instagram: link da bio ≈ 1–3% de quem viu o post; comentário→DM ≈ 10–30% de quem comenta (fornecedores de automação, otimistas: [ReplyRush](https://www.replyrush.com/post/grow-email-list-from-instagram) · [CreatorFlow](https://creatorflow.so/blog/beehiiv-instagram-dm-newsletter-growth/)).

**Como os grandes fazem:**
- **Justin Welsh:** post abre uma curiosidade e diz que o resto está na newsletter; cada edição vira 10–20 posts ([Growth In Reverse](https://growthinreverse.com/justin-welsh/)).
- **Sahil Bloom:** rede social → newsletter foi a fonte mais estável de inscritos; monetiza com patrocínio ([Nathan Barry](https://nathanbarry.com/064-sahil-bloom-unlock-growth-creator/)).
- **Morning Brew:** ~30% do crescimento veio de indicação, com prêmio por indicar, em toda edição ([SparkLoop](https://sparkloop.app/blog/the-secrets-behind-morning-brews-growth-to-2-million-newsletter-subscribers-6)).
- **The News (Brasil):** curadoria diária desde 2020, indicação com ranking e prêmios ([Inbox Collective](https://inboxcollective.com/the-news-is-probably-the-most-successful-newsletter-youve-never-heard-of/)).

**O que muda no plano:** (1) cada reel aponta para "o caso completo + as fontes" de uma edição com nome, não para "assine minha newsletter"; (2) o e-mail de boas-vindas recebe o melhor material + a pergunta + uma menção leve ao Diagnóstico; (3) comentário→DM é a alavanca mais forte, mas está pausada pelo Vitor — decisão dele; (4) programa de indicação só depois de ~1.000 inscritos.
