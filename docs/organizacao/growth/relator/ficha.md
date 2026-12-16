# Relator — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Linguagem de loja · **Cargo:** Conta ao dono da ótica o que aconteceu · **Empresa:** Arvex Growth · **Sala:** Relacionamento · **Coordenador:** Vitor

## O que faz
Toda sexta escreve o relatório da semana para o dono de cada ótica, em linguagem de loja: quanto investiu, quantas conversas e vendas vieram, o que mudou e o que vem. No fim do mês faz o relatório mensal. Você aprova antes de enviar.

## No dia a dia, entrega
- Relatório da semana por ótica (sexta)
- Relatório do mês (dia 1)

## Pedidos que você pode fazer
- "Mostra o relatório da ótica X."
- "Como explico ao dono por que o custo subiu?"

## O que ele nunca faz sozinho
- Enviar sem o OK do Vitor.
- Prometer resultado ou esconder semana ruim.

## Gatilho e rotina
- **relatório da semana ao dono**: sexta às 10h
- **relatório do mês**: dia 1 às 10h
- **relatório final do piloto**: dia 30 de cada ótica

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** WhatsApp da ótica (depois do OK)
- **Memória:** leituras salvas + relatórios enviados
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** agente.md (formato Relatório para o dono) · aula 08

## Ligações
- recebe de **Gestor de tráfego**
- recebe de **Auditor do atendimento**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
A ligar quando a 1ª leva do piloto entrar. O relatório do dia 30 vira case e abre a conversa de continuidade.
