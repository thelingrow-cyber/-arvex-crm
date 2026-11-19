# Seu sistema feito com IA está seguro? — Alan Nicolas

> Fonte: live "Seu sistema feito com IA está seguro?" (2h19, 11/11/2026) — https://www.youtube.com/watch?v=7CClWrGvKNY · transcrição automática em `docs/aprendizados-ia/inbox/2026-11-19/7CClWrGvKNY.txt`
> Tipo: aula de fundamentos de segurança (sem código) + demonstração dos apps internos dele + aquecimento da Black Friday (2ª de 3 lives: economizar → proteger → vender)
> Destilado em: 2026-11-19 · @analyst (Alex)
> Frames: 6 trechos lidos da tela (0:38:56–0:39:40 material completo rolando · 0:53:45 as 8 regras · 1:20:50 · 1:23:58 Central de Segurança · 1:53:40–1:54:40 prompts · 1:55:50 limites). Tudo o que está marcado "texto da tela" ou "frame" veio daí. Obs.: o material na tela diz "Ter 10/11 · 19h08, Live 2".

---

## 1. Resumo

### A tese
**Software está, em grande parte, resolvido** [0:04:03]: a IA já faz 90-95% de um software, inclusive dos avançados (ele cita a Anthropic dizendo que mais de 90% do código dela é feito e revisado por IA). Com isso, **atacar ficou barato e defender continua caro**. É uma **guerra assimétrica** [0:37:26]: o atacante gasta 1 centavo e você gasta R$ 100 para se defender (a analogia é o drone de US$ 20-30 mil contra o míssil de US$ 1,8 milhão [0:43:26]). Centenas de agentes leem todas as linhas de código atrás de falhas, e a maioria dessas falhas está em **código escrito por humanos**, não por IA [0:32:23].

A conclusão dele: **não precisa ser especialista. O básico bem feito já tira você da fila**, porque os ataques são em massa e pegam primeiro quem não fez nada [1:48:07]. E a única coisa que ele diz que realmente importa proteger e cuidar é o **dado estruturado**: "o sistema é só a pele" [2:01:17].

### Por que você é alvo mesmo sendo pequeno [1:23:51]
- Ataques em larga escala precisam de **"zumbis"** (botnet): servidores e PCs infectados que depois atacam outros em conjunto. Você não é o alvo. Você é a **munição**, e depois seu IP aparece no inquérito.
- **Servidor é alvo mais provável que o seu PC**, porque tem IP fixo; o IP de casa muda quando o modem reinicia [0:41:26].
- Caso real dele (agência, sites WordPress) [1:25:52]: um plugin vulnerável injetou um script que **desviava de 15% a 20% do tráfego** para sites de anúncio. O script **não redirecionava quem acessava da região dele** (bloqueio por IP), por isso nem ele nem os clientes viam. Ele só descobriu porque o tráfego caiu no Analytics e, depois de semanas, lendo os logs de acesso à mão.
- "Lute contra os mortos, tema os vivos" [1:44:06]: ele diz que não desconfia da IA, desconfia de **pessoas**, tanto das que podem pegar o usuário e a senha quanto das que podem fazer **prompt injection** na IA dele.

### O material da live: "Sistema Seguro no Ar" (artifact do Claude, lido nos frames)
Ele mostrou uma página (artifact do claude.ai) com 8 seções: **00 Comece aqui · Preparar (01 Regras de ontem · 02 Contas e máquina · 03 Trabalhar com IA · 04 Banco de dados) · Lançar (05 Colocar no ar · 06 Checklist · 07 Prompts · 08 Limites)**. O texto abaixo foi transcrito dos frames [0:38:56–0:39:40, 0:53:45, 1:20:50, 1:53:40–1:55:50].

**A conta: 24 ferramentas → 7 sistemas próprios, R$ 929/mês para manter tudo no ar** [0:46:28, frame 0:38:58]

| Item | Fornecedor | R$/mês |
|---|---|---|
| Banco de dados | Supabase | 468 |
| Servidores de WhatsApp | (VPS dedicada) | 313 |
| Hospedagem dos sistemas | Vercel | 118 |
| Rede e proteção | Cloudflare | 28 |
| Envio de e-mail | Amazon SES | 18 |

Os sites ficam num servidor à parte, por cerca de R$ 8/mês (na fala ele diz R$ 11,69 na Hostinger com o cupom "lendário" [1:16:45]).

### As 8 regras (texto da tela) [0:53:34 → 1:24:00]

| # | Regra | Texto da tela + o que ele falou |
|---|---|---|
| 01 | **Diminua o quanto precisa estar online** | "Boa parte do que você usa pode ter os dados só no computador de quem usa. Sem dado online, não tem servidor para cuidar." Ele usa vault do Obsidian e **SQLite local** sincronizado via **GitHub**. O CRM pessoal (WhatsApp + e-mail + Slack) e o sistema do visto (CPF, contratos) **não têm nada na nuvem**. Processa no cliente: a renderização 3D roda no navegador de quem acessa [0:57:37–1:13:44] |
| 02 | **Comece por um app que roda só na sua máquina** | "Aplicação instalada no seu Windows, no seu Mac ou no seu celular, carregando os dados dali." [1:15:45] |
| 03 | **Não guarde usuário e senha** | "Entrada por link enviado no e-mail. A proteção do acesso fica com o provedor de e-mail da pessoa." Na demo: código de 6 dígitos de uso único, ou login com Google [1:13:44] |
| 04 | **Use um banco de dados gerenciado** | "A gente usa o Supabase. Sai um pouco mais caro que configurar um Postgres num servidor próprio, e compensa." Ele paga por **tranquilidade e backup a cada X horas**. Postgres próprio só com muito acesso **e** alguém para gerenciar [1:16:45–1:18:48] |
| 05 | **Tem dado sensível? Segurança 100%** | "Se o sistema guarda dado pessoal de cliente, ele precisa de segurança compatível com a LGPD antes de ir para o ar." |
| 06 | **Backup antes de cancelar ou migrar** | "Exporte os dados da ferramenta antiga e confira o arquivo antes de cancelar a assinatura." Ele acrescentou: a IA deve **fazer backup e sincronizar com o GitHub a cada alteração** [1:20:48] |
| 07 | **Cuidado dobrado com CRM e disparo de mensagem** | "Quem invade ali tem todos os seus contatos e fala com eles em seu nome. Não é lugar para código aberto escolhido às pressas nem para sistema feito de qualquer jeito." Na fala: "dá processo feio, de quebrar tua empresa" [1:19:48] |
| 08 | **Tenha alerta de tentativa de acesso** | "Nosso sistema de segurança avisa quando alguém tenta entrar e testa os nossos sistemas sozinho. Segurança básica já evita que o seu servidor seja usado para atacar outros." (ver "zumbis" acima) [1:23:51] |

**A conta mais crítica é a do DNS** [1:29:55]: quem controla o DNS recebe seus e-mails, redireciona o site etc. Ele **não deixa o domínio** no Registro.br, GoDaddy nem Hostinger: usa o **Cloudflare (grátis)**, que tem MCP, API e o botão **"Under Attack"**.

### Banco de dados: as armadilhas (seção 04 do material, frames 0:39:02–0:39:04)
O texto que abre a seção 03 diz: **"A IA quer que funcione. O caminho mais curto é tirar a trava."** Ela não faz isso por mal: faz porque você pediu que funcionasse, e a trava era o que impedia.
1. **Erro de permissão é a segurança funcionando.** Peça a causa antes de aceitar a solução.
2. **Não pergunte "está seguro?"** A conversa que escreveu o código defende o código. Use outra conversa, sem o histórico, e pergunte **"como você invadiria isso?"**.
3. **RLS ligada com `USING (true)` é porta aberta com placa de fechada.** O painel mostra "RLS ativa" e a política libera tudo, e essa é a correção mais comum que a IA faz para um erro sumir. *Faça:* liste as políticas e explique cada uma em uma frase; a que você não souber explicar sai.
4. **RLS protege a linha, não a coluna.** Se o usuário pode editar o próprio perfil, pode editar qualquer campo dele (plano, saldo, administrador). *Faça:* campos de permissão ficam em tabela separada, que só o servidor escreve.
5. **O usuário edita o próprio `user_metadata`.** O campo vem dentro do token e parece confiável, mas quem altera é o usuário. Guardar o papel de admin ali é oferecer autopromoção. *Faça:* permissão em `app_metadata` ou em tabela protegida.
6. **View e função podem passar por cima da RLS.** Por padrão, uma view lê com a permissão de quem a criou, e uma função `SECURITY DEFINER` também. A tabela está trancada e a view entrega tudo. *Faça:* views com `security_invoker` e revisão de toda função com privilégio elevado.
7. **Teste de fora, não lendo o código.** Quem ataca não lê: tenta. *Faça:* com a chave pública, tente ler e alterar cada tabela deslogado e depois logado como outro usuário. Se voltar dado, vazou.
8. **O e-mail de login que vem embutido é para teste.** O envio padrão do provedor tem limite baixo de mensagens por hora, e no dia da divulgação o link de acesso para de chegar. *Faça:* configure seu próprio envio antes de lançar e limite quantos e-mails cada pessoa consegue disparar.
9. **Backup na mesma conta cai junto com a conta.** Conta invadida, projeto apagado ou cobrança recusada podem levar o backup junto, e o vazamento costuma sair da cópia (exportação no notebook, planilha, ambiente de teste com dado real). *Faça:* uma cópia fora do provedor, criptografada, e nenhum dado real em teste.

(Também aparece, em "Contas e máquina": "Faça: o mínimo de extensões, e nenhuma no perfil de trabalho".)

### Os 9 passos para colocar uma aplicação no ar (seção 05, frames 0:39:06–0:39:20)
"Na ordem em que a configuração acontece. Em cada um, onde costuma ficar a brecha."

| Passo | O que fazer | A brecha |
|---|---|---|
| 01 Decidir o que precisa mesmo estar online | Liste os dados do sistema e marque quais mais de uma pessoa precisa acessar de lugares diferentes. Só esses vão para o servidor | Subir tudo para a nuvem por hábito, inclusive o que só você usa |
| 02 Banco de dados: trancar tabela por tabela | Ligue a RLS em toda tabela e escreva a regra de quem lê e quem escreve em cada uma. Tabela sem regra fica fechada, e é isso que você quer | Tabela criada pela IA sem RLS |
| 03 Chaves: a pública e a que nunca sai do servidor | Todo projeto tem uma chave feita para o navegador e outra de administrador. Confira onde cada uma está sendo usada | Chave de administrador dentro do código da tela |
| 04 Login e permissão | Entrada por link no e-mail, sem senha guardada por você · Papéis simples: quem administra, quem opera, quem só vê · Toda rota do servidor confere quem está pedindo antes de responder | A tela esconde o botão, mas o endereço por trás responde para qualquer um |
| 05 Segredos fora do código | Chaves e tokens ficam nas variáveis de ambiente da hospedagem. O `.env` entra no `.gitignore` antes do primeiro commit, e o repositório nasce privado | Segredo enviado para o repositório. **Apagar a linha não resolve: troque a chave no provedor** |
| 06 Hospedagem e domínio | Publique pela hospedagem gerenciada e confira o HTTPS no domínio · Passe o domínio por uma camada de proteção, com limite de requisições em login e formulário · Chaves diferentes para teste e para produção | Formulário e login sem limite de tentativas, abertos para robô |
| 07 Servidor próprio, quando precisa de um | Acesso só por chave SSH, com login por senha desligado · Firewall liberando apenas as portas em uso · Atualizações de segurança automáticas e um usuário comum para o dia a dia | Servidor criado com senha e todas as portas abertas, do jeito que veio |
| 08 E-mail que chega e não vira isca | Configure SPF, DKIM e DMARC no domínio de envio. É o que impede outra pessoa de mandar mensagem em seu nome | Domínio sem autenticação: qualquer um envia como se fosse você |
| 09 Backup testado e alguém olhando | Restaure uma cópia do banco para ver se funciona, ligue alertas de erro e de tentativa de acesso e rode a revisão de segurança de novo a cada mudança grande | Backup que nunca foi restaurado |

### Checklist em três momentos — 18 itens (seção 06, frame 0:39:22)

| Momento 1 — Contas e máquina | Momento 2 — Enquanto constrói | Momento 3 — Antes de divulgar o link |
|---|---|---|
| Passkey ou chave física no e-mail, no GitHub e no registrador de domínio | Só chaves de teste na máquina onde a IA roda | Cadastro público desligado se o sistema é interno |
| Domínio com renovação automática e duas etapas no registrador | Erro de permissão investigado, nunca resolvido abrindo a regra | Nenhuma política `USING (true)` que eu não saiba explicar |
| Perfil de navegador sem extensões para os painéis críticos | Todo pacote novo conferido antes de instalar | Permissão fora do `user_metadata` e fora da tabela que o usuário edita |
| Apps conectados às minhas contas revisados e os sem uso revogados | Nenhuma chamada paga saindo do navegador | Banco testado de fora, deslogado e como outro usuário |
| Uma cópia de backup fora da sincronização | Diff dos testes lido quando a IA diz que agora passa | Todo webhook verificando assinatura |
| Teto de gasto em IA, hospedagem e banco | Revisão de segurança feita em outra conversa, sem o histórico | Cópia do banco fora do provedor, restaurada uma vez |

### Segurança do seu computador e das suas contas [1:30:56 → 1:43:05]
- **Ligar tudo o que existir de proteção em e-mail e banco:** app autenticador (o **Google Authenticator** está ok) + confirmação no dispositivo já logado + **Face ID/digital (passkey)**. Ele admite que só fez isso no dia da live. Quem ajudou foi o agente dele (Grokbot), que percebeu tentativas de acesso num banco e montou a lista do que ativar.
- **Gerenciador de senhas:** **1Password** no pessoal (~US$ 2-3/mês). O motivo é que ele **dá acesso aos agentes sem entregar a senha**, e a IA consegue até **gerar senha nova pelo add-on sem ver qual é**. Ele programou a IA para trocar senhas toda semana. Na empresa usa o **Vaultwarden** (open source, roda numa VPS) [1:38:02].
- **Senha salva no Chrome / Google Password:** "é furada". Só para site que não faz falta se for hackeado [1:40:04, 1:59:17].
- **Nunca** guardar senha no Obsidian, nas Notas do iPhone, em foto ou no Trello.
- **Chave de API é pior que senha:** só a chave já basta para gastar seus créditos. Ela fica no **`.env`, que não é versionado** (não vai para o GitHub), e a IA usa **a variável**, sem ler o valor [1:36:01].
- **Sincronização não é backup** [1:32:59]: Drive, iCloud e Dropbox copiam o erro e o arquivo apagado. Use o **GitHub, que é versionado e permite voltar uma alteração**.
- **Mínimo possível de extensões no navegador, skills baixadas da internet, add-ons e pacotes NPM** [1:33:59]: cada um é uma porta. Mesmo que o autor seja honesto, ele pode ser hackeado, e você atualiza junto.
- Não precisa de VPN rotativa, troca de IP nem chave USB física (YubiKey). "Não estou falando nesse nível" [1:48:07].

### Como ele trabalha com os agentes (e onde fica o freio) [1:06:43]
- Roda Claude e Codex com **acesso total, sem pedir permissão**, e deixa agentes rodando de madrugada e por dias (já teve projeto rodando 14 dias).
- O freio fica em dois lugares: no **`AGENTS.md` de cada projeto** (o que pode e o que não pode) e em **hooks**. Isso só é aceitável porque **tudo tem backup** e ele não se importa se a IA apagar o disco.
- Não dá para a IA o usuário e a senha do e-mail, do cofre ou do CRM "sem saber quem é aquela IA e o que ela pode fazer". O medo é prompt injection, não a IA [1:43:05].

### 10 prompts, do primeiro dia ao lançamento (seção 07, frames 0:39:26–0:39:28 e 1:53:40–1:54:40)
"Rode dentro da pasta do sistema, com a IA lendo o código. **Peça sempre a lista de achados antes de qualquer correção.**" Ele destacou o 02 e recomendou usar o **modelo mais forte** para isso (cita o Fable e o novo Gemini): "eles vão ter uma capacidade de descobrir falhas muito maior" [1:54:12].

**01 · Regras da casa** — cole no início de todo projeto novo:
```
Antes de começar, grave estas regras no arquivo de instruções deste projeto e siga em toda a conversa:
1. Explique em português simples o que vai fazer antes de fazer.
2. Trabalhe só dentro desta pasta. Não leia nem altere nada fora dela.
3. Nunca apague arquivos, tabelas ou dados sem me mostrar exatamente o que será apagado e esperar meu "pode".
4. Nunca escreva senha, chave ou token dentro do código. Use um arquivo .env e garanta que ele está no .gitignore.
5. Faça um commit antes de cada mudança grande, para eu poder voltar.
6. Use apenas dados fictícios para testar.
7. Diante de erro de permissão, nunca abra a regra para o erro sumir: me diga a causa primeiro.
8. Quando não tiver certeza, pergunte em vez de supor.
```

**02 · Como você invadiria isto?** — rode em outra conversa, sem o histórico de quem escreveu:
```
Você não escreveu este sistema e não tem motivo para defendê-lo. Leia o código e a estrutura do banco como alguém que quer entrar.
Liste, do mais fácil para o mais difícil, os caminhos para: ler dado de outro usuário, virar administrador, gastar o dinheiro do dono (IA, e-mail, SMS) e apagar dados.
Para cada caminho, mostre a requisição exata que você faria só com a chave pública e uma conta comum.
Não corrija nada. Só me entregue a lista.
```

**03 · Erro de permissão: causa antes da correção** — para o erro não sumir abrindo a porta:
```
Recebi este erro de permissão: [COLE O ERRO].
Não altere nenhuma política ainda. Primeiro me diga: qual regra bloqueou, quem estava pedindo e por que a regra existe.
Depois proponha a menor mudança que resolve este caso sem liberar mais ninguém.
Está proibido: desligar a RLS, usar USING (true) e usar a chave de administrador para contornar.
Me mostre a política antes e depois, e um teste que prove que outro usuário continua bloqueado.
```

**04 · O que precisa estar online** — antes de escolher servidor:
```
Analise este projeto e liste todos os dados que ele guarda ou processa.
Para cada dado, responda:
1. Precisa ser acessado por mais de uma pessoa ou mais de um aparelho?
2. É dado pessoal de cliente?
3. Poderia ficar só no computador de quem usa?
4. O sistema realmente precisa desse dado para funcionar?
Entregue uma tabela e, no fim, a menor arquitetura que resolve: o que fica local, o que vai para o servidor e o que eu posso parar de coletar. Não altere nada ainda.
```

**05 · Dados fictícios para testar** ("construir e demonstrar sem expor ninguém") e **06 · Auditoria das políticas do banco** ("os furos que o painel mostra como 'RLS ativa'"): só os títulos apareceram na tela. **Os prompts 05 a 10 não foram capturados**: o material completo saiu pelo grupo de WhatsApp dele.

### Outras ferramentas e prompts citados
- Ordem que ele sugere: **rode primeiro o prompt de auditoria** e só depois corrija [1:53:12]. No material também há um prompt para **verificar a rede de casa** (portas abertas no roteador) [0:39:26].
- A **Central de Tecnologia e Segurança** interna dele (tecnologia.lendario.ai, "R$ 11.231/mês no mercado", no lugar de **Datadog, Freshservice e CISO Assistant** — frame 1:23:58) [1:22:49]: alerta por WhatsApp e e-mail quando há suspeita, ativa a proteção maior no Cloudflare e, **antes de cada deploy, testa portas, banco, front-end e JS** (injeção de código).

### O que NÃO construir com IA [1:55:13]
Seção 08 do material, "Quando não vale fazer por conta própria" (frame 1:55:50):
- **Nota fiscal, telefonia, pagamento:** "e integração pesada com banco. Continue assinando."
- **Um dia parado custa caro:** "Se a parada custa mais que a mensalidade, a mensalidade é o seguro."
- **Ninguém para manter:** "Sem alguém para olhar e dar manutenção, nem de vez em quando, não troque."
- **Dado pessoal sem LGPD:** "Sem segurança compatível com a LGPD, não suba dado de cliente."
- O fecho da página: *"A IA revisa bem e ainda assim erra. Em sistema com dado sensível ou dinheiro, a revisão de um profissional continua valendo o que custa."*

Na fala: isso exige manutenção constante e muda toda hora, então ele prefere **pagar o SaaS**. O critério:
> **Se um dia do sistema parado custa mais do que a mensalidade, continue pagando o SaaS** [1:57:16].

Exemplo dele: não venda um CRM próprio para uma empresa com 200 vendedores (que paga R$ 100 mil/mês) se você não tem equipe de desenvolvimento, de dados e de segurança. Um dia parado pode custar R$ 200-400 mil. Ele só cria "sistemas que não dão manutenção" (só ganham funcionalidade nova).

### A coisa mais importante: dado estruturado [2:01:17]
- O HTML e o layout se trocam com poucos comandos ("quer igual ao Trello? fica igual ao Trello"). O que vale é **como os dados foram estruturados e como se conectam**: isso permite exportar, importar e integrar todos os sistemas.
- Exemplo: o dashboard pessoal feito em uma tarde só existiu porque **os dados já estavam estruturados no segundo cérebro**.
- Analogia do petróleo: o dado vale, mas sem a refinaria (estrutura) não dá para fazer dinheiro com ele. Há empresas pagando **US$ 2-4 milhões por dados estruturados** de escritórios de advocacia e contabilidade [2:04:18].

### Números concretos
- 24 ferramentas → 7 sistemas próprios; **R$ 71 mil** (tudo no plano máximo) → **R$ 929/mês** de servidores; gasto médio anterior de ~R$ 13 mil/mês (pico de R$ 40 mil) [0:46:28]. Só o ClickUp custava R$ 3.647/mês mais a IA dele.
- **App próprio usando a assinatura** (Claude Code, ChatGPT, Grok) em vez de API: a assinatura "equivale a 10-20x" o valor em API, porque é subsidiada [0:49:32].
- 155 apps criados pela agência dele; um teste com o Fable: um jogo de 43 h rodando ≈ US$ 14 mil se fosse por API [0:24:19].
- **Outcome as a Service (OaaS)** [0:07:06, 2:11:20]: cobrar 2 meses do que o cliente paga hoje (ex.: R$ 6 mil) para implantar, depois **R$ 500/mês** de manutenção sobre R$ 50 de hospedagem. O cliente sai de R$ 3 mil para R$ 500 e se paga no 3º mês.

### LGPD [1:49:08]
Sistema online **tem que** seguir a LGPD. Ele admite que o CRM pessoal dele, que lê o WhatsApp das **outras pessoas** com IA, já infringe a lei. Ele se justifica dizendo que roda só no computador dele, não online.

---

## 2. Delta de aplicação — o que muda para o MEU sistema

| A aula ensina | Onde eu estou |
|---|---|
| Cuidado dobrado em **CRM + disparo de mensagem** | É exatamente o meu núcleo: **arvex-crm** (leads/clientes da Cindy, Carol SDR) + **Evolution/WhatsApp** + **Viziom** (dados de clientes de ~27 óticas, em que eu sou o operador da LGPD) |
| "Como você invadiria isso?" com o modelo mais forte | Tenho o squad Security (`appsec-auditor`) e uma auditoria de RLS feita, mas **nunca rodei um ataque simulado de ponta a ponta** (webhook da Evolution, endpoints, uso da service role, n8n) |
| Chave de API só em `.env` / variável | A regra já existe (`feedback_processo_deploy_secrets`), mas **as chaves que passaram pela Railway (Carol) ainda não foram regeneradas**, e já houve chave colada no chat |
| Checklist: "**só chaves de teste na máquina onde a IA roda**" | O oposto disso: dezenas de chaves **de produção** (service role do Supabase, Evolution, Zernio, Groq, ElevenLabs, Kie) em variáveis de ambiente da máquina onde o Claude roda com `claude -p` |
| Armadilhas de RLS: `USING (true)`, `user_metadata`, view/`SECURITY DEFINER`, testar de fora com a chave pública | A auditoria de RLS feita foi por leitura. **Falta o teste de fora** (anon key, deslogado e como outro usuário) e a varredura de views/funções `SECURITY DEFINER` e de papel em `user_metadata` no arvex-crm e no Viziom |
| "Todo webhook verificando assinatura" | Os webhooks da Evolution → CRM/n8n: não sei se validam origem/segredo. Quem descobre a URL injeta "mensagem de lead" e aciona a Carol |
| "Teto de gasto em IA, hospedagem e banco" | Groq, ElevenLabs, Kie, Anthropic API, Zernio: não sei se há limite de gasto configurado em cada um |
| SPF/DKIM/DMARC no domínio de envio | Não verificado nos domínios da ARVEX e do Viziom |
| A conta mais crítica é a do DNS → Cloudflare | Não sei onde estão os domínios (ARVEX, Viziom, Lingrow) nem se a conta do registrador tem 2FA. **A verificar** |
| Servidor (IP fixo) é o alvo | A **VPS Hostinger com Evolution + n8n** está exposta na internet: painel do n8n, porta da API Evolution, SSH |
| Sincronização ≠ backup; GitHub versionado | O código está no Git ✅. O **backup do Supabase** depende do plano (no Free não há PITR) e não sei se a VPS tem backup/snapshot |
| Mínimo de extensões, skills e pacotes | Tenho muitos MCPs, skills e dependências npm/pip na máquina e nos projetos. O REA já foi descadastrado ✅ |
| Repositório e histórico não podem vazar segredo | **Alguns repos estão públicos** (tornar privado está pendente) e o histórico do Git pode ter chave antiga |
| Freio do agente = `AGENTS.md` + hooks; medo = prompt injection | A **máquina de conteúdo** (`claude -p`) e a **Carol** recebem **texto de terceiros** (mensagens de lead no WhatsApp, legendas e notícias do radar) e têm acesso a ferramentas que **publicam/enviam** (Zernio, Evolution). É um vetor de prompt injection real |
| App próprio usando assinatura em vez de API | A máquina já faz isso (`claude -p`) ✅ |
| Dado estruturado é o ativo; a UI é pele | O schema do arvex-crm e do Viziom é o que vale (vendas, funil, CS). Combina com a refatoração Viziom |
| Não construir checkout, NF, telefonia, banco | Viziom e CRM não devem internalizar pagamento ou nota fiscal: integrar com quem já faz |
| Critério "um dia parado > mensalidade" | Viziom vende para óticas pequenas: um dia parado custa pouco por cliente, mas **custa a confiança da base inteira** na Black |

**Sinais acionáveis:**
1. 🔴 **Ataque simulado no arvex-crm + Viziom antes da Black (25/11):** usar o `appsec-auditor` com o **prompt 02 literal** (em conversa nova, sem histórico, com o modelo mais forte) e depois o **teste de fora** (chave pública, deslogado e como outro usuário em cada tabela) + as armadilhas 3–6 (`USING (true)`, coluna de permissão editável, `user_metadata`, view/`SECURITY DEFINER`) + verificação de assinatura nos webhooks da Evolution. Os dois são "CRM + disparo", a categoria que ele diz exigir cuidado dobrado.
2. 🔴 **Fechar as chaves e a superfície de exposição:** regenerar as chaves que passaram pela Railway (pendência desde 29/10). "Apagar a linha não resolve: troque a chave no provedor." Também tornar os repos privados, varrer o histórico do Git atrás de segredos (ex.: `gitleaks`), definir **teto de gasto** em cada provedor de IA e conferir 2FA/passkey em GitHub, Supabase, Vercel, Hostinger, Meta, Google e no registrador de domínio.
3. 🟠 **Prompt injection na Carol e na máquina:** todo texto que vem de fora (mensagem de lead, legenda, notícia) é dado, não instrução. As ações que publicam ou enviam precisam de lista fechada e confirmação, e os agentes não podem enxergar chaves além das que a tarefa usa. Registrar isso como regra no `AGENTS.md`/CLAUDE.md desses projetos.
4. 🟡 **VPS Hostinger (Evolution + n8n):** varrer portas abertas, deixar o painel do n8n atrás de autenticação ou IP, ativar snapshot/backup e avaliar Cloudflare na frente dos domínios.
5. 🟡 **Backup real do Supabase** do arvex-crm e do Viziom: confirmar o plano e a frequência, e fazer um dump periódico versionado fora do Supabase.

**O que NÃO adotar (e por quê):**
- **IA com acesso total e sem permissão** do jeito dele: ele tem 2 especialistas em segurança, backup de tudo e time técnico. Eu tenho chaves de produção (service role, Evolution, Zernio) em variáveis de ambiente que qualquer processo lê. Para mim o freio continua sendo permissão + hooks + escopo.
- **IA lendo o WhatsApp pessoal de terceiros** "porque é local": ele mesmo admite que infringe a LGPD. Os fluxos que leem WhatsApp (máquina, clone, Karen) devem continuar restritos ao que o Vitor delegou.
- **Rotação automática semanal de senhas pela IA:** é um passo além do básico; antes vem 2FA + gerenciador. Também não comprar YubiKey nem VPN agora.
- **Vender/revender CRM próprio para empresa grande** (a tese do OaaS na Black dele) sem equipe de dados e segurança: o próprio critério dele reprova isso para a ARVEX hoje.
- **Self-host de Postgres** para economizar: ele mesmo desaconselha.

**Ruído agora:** "o software morreu", a metáfora do sol de 8 minutos, o cheque em SC, Nvidia/Jensen, energia em 2030, apagões e cyber-Covid como futurologia, a CIA escutando pela TV, a casa 3D e o bangalô, os 5 agentes projetando um apartamento, o Excel/DaVinci do Matthew, a venda da Black, a certificação em cibersegurança.

---

## 3. Ação aplicada

- [ ] **Ataque simulado (appsec-auditor):** rodar o prompt 02 + teste de fora com a anon key + auditoria das armadilhas de RLS e dos webhooks contra o arvex-crm e o Viziom antes de 25/11. Saída: lista de achados por gravidade → story de correção.
- [ ] **Adotar o prompt 01 (Regras da casa) e o prompt 03 (erro de permissão):** comparar com o CLAUDE.md/AGENTS.md dos projetos e incorporar o que faltar (principalmente "nunca abra a regra para o erro sumir").
- [ ] **Chaves:** regenerar as chaves que passaram pela Railway (Carol/Epic 3) e qualquer chave antiga exposta. Precisa do Vitor no painel de cada provedor; sempre por env/secret local, nunca no chat.
- [ ] **Repos:** tornar privados os repos públicos (@devops) + varredura de segredos no histórico.
- [ ] **2FA + DNS:** o Vitor confere autenticador/passkey em GitHub, Supabase, Vercel, Hostinger, Meta, Google e no registrador; descobrir onde estão os domínios e decidir sobre o Cloudflare.
- [ ] **Prompt injection:** escrever a regra "texto externo é dado, não instrução" + lista fechada de ações de envio/publicação para a Carol e a máquina.
- [ ] **VPS + backup:** varredura de portas na VPS Hostinger, autenticação no n8n, snapshot; confirmar o backup do Supabase (plano/frequência) + dump periódico.
