# Spike SA-0: resultado

> Preenchido à medida que o spike anda. Executores: @devops (Gage) e @dev (Dex), 07/12/2026.

## Versões fixadas (AC-6)

| Pacote | Versão |
|---|---|
| vite | 8.4.1 |
| @vitejs/plugin-react | 6.3.1 |
| react / react-dom | 19.3.1 |
| typescript | 7.0.2 |
| vite-plugin-pwa | 2.0.0 |
| @supabase/supabase-js | 2.120.0 (mesma major 2 do CRM, que usa `@supabase/supabase-js@2` via CDN) |

Fixadas no `apps/sede/package.json` (sem `^`) e no `package-lock.json`.

## Peso (AC-6)

Esqueleto com React, supabase-js e a tela de login: **122 KB gzip** (104 KB brotli, 431 KB cru) num único arquivo de JS inicial. **Orçamento fixado: 200 KB gzip** para o JS inicial. Isso deixa cerca de 78 KB para a casca, a Órbita (canvas 2D, sem biblioteca) e as regras. O que não for da primeira tela (Estrutura, fichas) entra por carregamento sob demanda. A checagem é `npm --prefix apps/sede run size`, que falha acima do orçamento e vai para o CI na SA-2.

## Estratégia de publicação (PD-2, AC-7)

**Escolhida: o build roda na Vercel a partir do `vercel.json` do branch `master`.** A Vercel monta `saida-vercel/` com o CRM na raiz (cópia de `docs/crm/index.html`) e a sede em `/sede/` (`apps/sede/scripts/montar-saida.mjs`).

- O `main` (produção) **não tem `vercel.json`** e continua publicando o `index.html` da raiz como hoje. A prévia não muda nada no jeito de publicar o CRM.
- Rewrite apenas de `/sede/:caminho*` → `/sede/index.html`, sem catch-all. Arquivos reais (assets, `sw.js`, manifest) têm prioridade sobre o rewrite na Vercel.
- `sw.js` sai com `no-cache, no-store`, e o manifest com `no-cache`.
- Para a produção (fatia 0, SA-2), a mesma montagem vai para o `main`. Antes disso é preciso reconciliar `main` × `docs/crm/index.html` (alerta recorrente de divergência), para que a raiz publicada seja a de produção, e não a do `master`.

## Service worker restrito a /sede/ (AC-1, AC-3)

Verificado no Chrome headless contra a saída montada, servida em `localhost`:

| Momento | Resultado |
|---|---|
| Raiz (CRM) antes de abrir a sede | título "ARVEX CRM — Comercial"; registros: **nenhum**; página sem controller |
| `/sede/` | título "Sede ARVEX"; registros: **`/sede/`**, só ele |
| Raiz depois de abrir a sede | `getRegistration('/')` = **nenhum**; raiz **não controlada** pelo service worker |

Falta repetir na URL de prévia da Vercel.

## Login único (AC-2)

A sede usa o mesmo projeto e a mesma chave publicável do CRM. Com a mesma URL, o supabase-js grava a sessão na mesma chave (`sb-sgeoikzyahhdrncesbpn-auth-token`) da mesma origem. **Falta o teste real:** logar no CRM pela prévia e abrir `/sede/`. Precisa da conta do Vitor.

## iPhone (AC-4)

Ícones 180, 192 e 512 px, manifest `standalone` com escopo `/sede/` e metatags da Apple prontos. A tela traz login por e-mail e senha (o app instalado tem armazenamento separado do Safari) e mostra "Aberto como app instalado: sim/não". **Falta:** o Vitor instalar e testar.

## Realtime com RLS (AC-5)

**Bloqueado:** precisa do projeto de ensaio (OQ-13). A conta do Supabase tem hoje só o `arvex-crm` (produção). O teste nunca roda em produção. Recomendação: criar um projeto gratuito `arvex-crm-ensaio`.

## Prévia na Vercel (07/12, commit f234e09)

- Build da prévia **concluído com sucesso** nos dois projetos ligados ao repositório (`arvex-crm` e `cindy-de-bolso`). A produção dos dois sai do `main` (branch padrão do repositório) e continua respondendo 200, sem mudança.
- URL da prévia: `https://arvex-crm-git-master-compromissiondigital-3107s-projects.vercel.app/` (CRM) e `…/sede/` (sede).
- **A prévia é protegida pelo login da Vercel** (Deployment Protection): sem sessão na Vercel, ela devolve 302. Por isso a verificação de AC-1 e AC-3 na prévia fica para o Vitor, logado.
- **Impacto no iPhone (AC-4):** o app instalado tem armazenamento separado do Safari e pode cair no login da Vercel. Duas saídas: (a) no painel da Vercel, gerar um link de compartilhamento da prévia (Share), que dispensa o login; (b) desligar a proteção das prévias do projeto `arvex-crm` durante o teste.
- O projeto `cindy-de-bolso` também passa a montar esta prévia nos pushes do `master`. Isso não afeta nada (a produção dele sai do `main`/CLI), mas gera ruído. Na SA-2, o @devops limita o build desse projeto à pasta dele (Root Directory ou Ignored Build Step).
