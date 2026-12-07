# Sistema ARVEX — pesquisa de dependências e referências

> Fase 3b do Spec Pipeline · @analyst (Alex) · 07/12/2026
> Entradas: `requirements.json`, `complexity.json`, `assessment.md` · Saída formal: `research.json`
> Context7 e EXA estavam indisponíveis; usei busca web priorizando documentação oficial. O que só tem fonte comunitária está marcado.

## 1. Isolamento entre contas no Supabase

**Padrão recomendado (doc oficial de desempenho de RLS):**
- Tabela `membros` (conta, pessoa, papel) e **uma função de pertencimento** que devolve as contas da pessoa. A função é `security definer`, com `search_path` vazio e `(select auth.uid())`. Cada tabela filtra `conta_id in (select minhas_contas())`.
- **Índices** em `membros(user_id)`, `membros(conta_id)` e em `conta_id` de toda tabela de dados.
- O papel de diretor é checado em `membros` da conta, e não no papel global de `profiles`.

**Onde costuma vazar:**
| Armadilha | O que fazer |
|---|---|
| Views ignoram RLS por padrão | toda view com `security_invoker = on`; conferir à mão, porque a CLI já omitiu isso em migrations |
| Views materializadas | não aplicam RLS: nunca expor ao usuário logado |
| Funções `security definer` | só para pertencimento, com `search_path` vazio |
| Edge Functions com `service_role` | ignoram RLS: carimbar a conta a partir de fonte confiável, nunca do corpo da requisição |
| Realtime | `postgres_changes` respeita RLS; Presence e Broadcast precisam de política própria em `realtime.messages` |

**Teste de acesso cruzado:** pgTAP com `supabase test db`. A pessoa A (conta 1) tenta ler e escrever na conta 2 e precisa receber vazio ou erro. Mais um teste pela API com a chave pública, que é o caminho de um cliente logado. Não vale testar no SQL Editor nem como superusuário, porque os dois ignoram RLS. Esse teste vira **o portão do login de cliente** (fatia 4). Rodar em CI, porque o Supabase local precisa de Docker e a máquina está sem folga.

## 2. Referências de "espaço, não sistema": o mecanismo de cada uma

| Referência | O que cria a sensação | O que levar para a sede |
|---|---|---|
| **Linear** (agentes) | o agente é responsável pela tarefa como um colega; abre uma sessão com estado visível (trabalhando, esperando você, erro, feito); um humano continua responsável | o status do funcionário de IA nasce do evento que ele emite; "sem resposta" aparece explícito |
| **Gather** | presença: ver quem está ali sem precisar falar; o espaço tem a cara da empresa | presença de relance, sim. **Mapa com avatar andando, não:** é o que cansou os usuários e esvaziou o escritório virtual |
| **Liveblocks / Slack** | o agente aparece na sala com um status curto ao lado do que está mexendo | verbo no presente junto da tarefa real ("editando o vídeo do Álvaro") |
| **Equipe do Alan** | ficha por funcionário e status honesto do time | ficha completa; "desenho, não testado" quando for o caso |
| **Arc Spaces** | sem fonte nesta rodada. *Dedução:* cada espaço com cor e contexto próprios | inspirar a troca de conta como "trocar de prédio" |

## 3. App da sede em `/sede` (Vite + React + TypeScript + PWA)

- `base: '/sede/'` no Vite e o mesmo caminho no roteador. O escopo do PWA segue o `base`, então o service worker fica restrito a `/sede/` e **não intercepta o CRM** na raiz.
- Na Vercel: rewrite só de `/sede/(.*)` para `/sede/index.html`, sem catch-all na raiz. Os arquivos `sw.js` e manifest vão sem cache.
- **Login único:** funciona no navegador, porque é a mesma origem. **No iPhone com o app instalado na tela de início, o armazenamento é separado do Safari:** a pessoa faz login uma vez dentro do app instalado. Link mágico por e-mail abre no Safari, então o certo é manter e-mail e senha, que o CRM já usa. App instalado não sofre o limite de 7 dias do Safari. (Fontes: bug WebKit e relatos de desenvolvedores; a Apple não documenta.)
- Nenhuma fonte mostra a configuração completa dessas peças juntas: **recomendo um spike de 1 dia** antes da fatia 0, com deploy de teste e instalação num iPhone.

## O que muda o desenho

1. O **teste de acesso cruzado** precisa existir antes do login de cliente e rodar fora da máquina do Vitor (CI).
2. As **Edge Functions que recebem webhooks** são o ponto mais provável de vazamento: a conta tem de vir de um mapeamento confiável.
3. **Presença de relance, sem mapa navegável:** confirma a direção de "espaço" sem cair no que fez o Gather cansar.
4. **App instalado no iPhone** exige login dentro dele: precisa constar na spec e no onboarding.

## Pendente para a fase 4 (spec do @pm)

- Regra de migração dos leads sem `expert` (435 de 854): decisão do Vitor (vem do assessment).
- Destino das frentes que não são da ARVEX (OQ-3).
- Se a sede usa Presence do Realtime ("quem está na sala agora") ou só o status dos eventos.
- Incluir o spike de front e o teste de acesso cruzado como pré-requisitos das fatias 0 e 4.

## Fontes

- [Supabase — RLS performance](https://supabase.com/docs/guides/database/postgres/row-level-security-performance)
- [Supabase — AI prompts: RLS policies](https://supabase.com/docs/guides/ai-tools/ai-prompts/database-rls-policies)
- [Supabase — Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Splinter 0010 — Security Definer View](https://supabase.github.io/splinter/0010_security_definer_view)
- [Supabase CLI issue #792 (security_invoker omitido)](https://github.com/supabase/cli/issues/792)
- [GuardLayer — security definer views](https://www.guardlayer.io/blog/supabase-security-definer-view) *(comunitária)*
- [Supabase — Realtime Authorization](https://supabase.com/docs/guides/realtime/authorization)
- [Supabase — Testing RLS with pgTAP](https://supabase.com/docs/guides/database/postgres/testing-row-level-security)
- [Supabase — pgTAP extended](https://supabase.com/docs/guides/local-development/testing/pgtap-extended)
- [DEV — recursão em políticas multi-tenant](https://dev.to/mateuszingano/the-supabase-rls-gotcha-nobody-warns-you-about-infinite-recursion-in-multi-tenant-policies-42jm) *(comunitária)*
- [Linear — Assign and delegate issues](https://linear.app/docs/assigning-issues)
- [Linear — Agent interaction](https://linear.app/developers/agent-interaction)
- [Gather — virtual office](https://www.gather.town/use-cases/virtual-office)
- [Working remotely from a virtual office](https://gsaslis.github.io/posts/working-from-a-virtual-office) *(relato)*
- [Room for improvement in the video conferencing "space" (SPIR 2021)](https://doi.org/10.5210%2Fspir.v2021i0.12188)
- [Liveblocks — humans and AI in the next generation of apps](https://liveblocks.io/blog/how-humans-and-ai-will-work-together-in-the-next-generation-of-apps)
- [Slack — agent design](https://docs.slack.dev/concepts/agent-design)
- [vite-plugin-pwa — deploy na Vercel](https://vite-pwa-org.netlify.app/deployment/vercel)
- [vite-plugin-pwa issue #23 (base e escopo)](https://github.com/vite-pwa/vite-plugin-pwa/issues/23)
- [TanStack Router issue #4021 (escopo do service worker na Vercel)](https://github.com/TanStack/router/issues/4021)
- [Vercel — Rewrites](https://vercel.com/docs/routing/rewrites)
- [Convex — vários apps num domínio](https://stack.convex.dev/multiple-apps-on-a-single-domain)
- [WebKit bug 181849 (tela de início não compartilha armazenamento com o Safari)](https://bugs.webkit.org/show_bug.cgi?id=181849)
- [Ionic — Is Apple trying to kill PWAs? (limite de 7 dias)](https://ionic.io/blog/is-apple-trying-to-kill-pwas)
