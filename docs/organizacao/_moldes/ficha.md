# Molde — ficha de funcionário de IA

> Molde do Alan (`docs/aprendizados-ia/engenharia-reversa-organizacao-alan.md`, 2.1), adotado em 08/12/2026 (emenda-04 da sede).
> Exemplo preenchido: `docs/organizacao/gerente/ficha.md`.
> A ficha é também o cadastro da sede: cada campo abaixo é uma coluna de `funcionarios_ia`.

**Funcionário de IA = rotina + memória + canal.** Sem rotina, é ferramenta (vai para o banco de especialistas). Sem memória, recomeça do zero. Sem canal, você precisa ir até ele.

```markdown
# <Nome> — ficha do funcionário

**Etiqueta:** <2 a 4 palavras>
**Sala:** <sala> · **Coordenador:** <dono humano da sala> · **Tipo:** bot | especialista
**Status:** existente | desenho, não testado

## O que faz
<um parágrafo>

## No dia a dia, entrega
- **<item>:** <descrição>

## Pedidos que você pode fazer
- "<frase pronta>"

## O que ele nunca faz sozinho
- <proibição> (enviar, publicar, pagar e apagar sempre estão aqui)

## Rotina
<dia e hora de cada rotina> · **todas nascem desligadas**; quem liga é o diretor, uma por uma

## Canal
<onde ele fala com você: WhatsApp "Você", grupo, painel, e-mail>

## Memória
<onde guarda o que já fez e consulta antes de agir: pasta, tabela, arquivo>

## Ligações
- coordenação: <quem supervisiona>
- passagem de trabalho: recebe de <quem> · entrega para <quem>
- parecer independente: audita <quem> | é auditado por <quem>

## Modelo e custo
<modelo · onde roda · custo estimado por mês>

## Como instalar / onde roda
<script, tarefa agendada, plataforma>
```

## Regras

1. Campo desconhecido fica escrito **"a preencher"**. Nunca inventar.
2. Sem rotina, não é bot: entra no **banco de especialistas** (agentes do AIOX chamados numa sessão).
3. Desligar nunca apaga o que ele produziu.
