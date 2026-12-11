# Aulas e eventos — ficha do funcionário

> Molde do Alan (`docs/organizacao/_moldes/ficha.md`) + regras de equipe.lendario.ai (lidas em 10/12/2026). **Status: desenho, não testado** · funcionário com rotina. Gerado por `supabase/seed/gera-funcionarios-viziom.cjs`: edite lá.

**Etiqueta:** Aula da Cindy, inscrição e lembretes · **Empresa:** Viziom · **Sala:** Marketing · **Coordenador:** Vitor

## O que faz
Produz cada aula ao vivo da Viziom com a Cindy: a de dezembro, para os alunos ativos, e a aula aberta de janeiro, para ex-alunos e leads de lançamento. Monta o formulário de inscrição (nome, ótica, cidade, WhatsApp e quantas mensagens chegam por dia), o kit de divulgação que a equipe da Cindy posta (texto do grupo, stories, legenda da collab), a pauta de 40 minutos (método da Cindy, demonstração ao vivo, duas donas da turma 1) e os lembretes. Cada inscrito entra na hora na Base de leads como quem levantou a mão, para o Ruben ligar em até 24 h.

## No dia a dia, entrega
- Formulário de inscrição no ar, depois do OK
- Kit de divulgação para a equipe da Cindy: texto do grupo, 3 stories, legenda da collab
- Pauta da aula e roteiro da demonstração ao vivo
- Lembretes aos inscritos na véspera e 1 h antes, com texto aprovado
- Depois da aula: quem assistiu, quem levantou a mão e o replay

## Pedidos que você pode fazer
- "Quantos inscritos temos?"
- "Monta o kit de divulgação da aula."
- "Qual é a pauta da aula?"
- "Quem assistiu e quem levantou a mão?"

## O que ele nunca faz sozinho
- Postar nos canais da Cindy: quem posta é a equipe dela.
- Divulgar no grupo da mentoria além do que a Cindy liberou.
- Marcar data sem o OK do Vitor e da Cindy.
- Mandar lembrete a quem não se inscreveu.
- Prometer na divulgação o que a Vizi não faz (kit do Ruben §2).

## Gatilho e rotina
- **inscrito vai para a Base de leads**: quando alguém se inscreve
- **lembretes da aula**: na véspera e 1 h antes de cada aula
- **balanço da aula**: no dia seguinte, às 9h

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** fila do OK na sede + formulário de inscrição + lembretes pelo número do SDR
- **Memória:** inscritos de cada aula (entram na Base de leads) e o balanço de cada aula
- **Modelo e custo:** Claude pela API (chave da Viziom só em variável de ambiente), rodando no servidor, não no PC do Vitor; a preencher
- **De onde vem:** estratégia de dezembro §5.2 e §5.7 · processo da base orgânica (ex-alunos e lançamento só pela aula)

## Ligações
- recebe de **Casos reais**
- entrega para **Base de leads**
- entrega para **Vídeos e Reels**
- entrega para **VISÃO**

## Como sabemos que foi bem
Inscritos por canal · % que assistiu · % que levantou a mão · demonstrações que o Ruben marcou a partir da aula.

## Para começar a trabalhar todo dia, falta
- Data da aula de dezembro e da aula aberta de janeiro (Vitor e Cindy).
- Ferramenta do formulário e da transmissão.
- Duas donas da turma 1 topando contar o caso (vem dos Casos reais).

## Status
Novo na v3. A aula é o que transforma ex-alunos e leads de lançamento em quem levantou a mão, sem disparo.
