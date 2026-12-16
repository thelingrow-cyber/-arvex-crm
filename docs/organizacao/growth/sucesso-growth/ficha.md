# Sucesso das óticas — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Retenção e renovação · **Cargo:** Cuida da saúde de cada ótica e avisa antes de cancelar · **Empresa:** Arvex Growth · **Sala:** Relacionamento · **Coordenador:** Vitor

## O que faz
Toda segunda, depois da leitura, mede a saúde de cada ótica: o resultado está dentro do esperado, o dono gravou os criativos no prazo, ele responde, o custo por venda está subindo. Marca verde, amarelo ou vermelho com o motivo e avisa antes do cancelamento. Acompanha os primeiros 30 dias e prepara a conversa de renovação.

## No dia a dia, entrega
- Termômetro semanal da carteira, com o motivo de cada cor
- Check-ins dos primeiros 30 dias em rascunho (D7, D15, D30)
- Ótica em risco com o que fazer, para o Vitor
- Lista de renovações do mês

## Pedidos que você pode fazer
- "Quem está em risco de cancelar?"
- "Como está a carteira?"
- "Quem renova este mês?"

## O que ele nunca faz sozinho
- Oferecer desconto, mês grátis ou condição para segurar cliente.
- Enviar check-in sem o OK (até haver modelo aprovado).

## Gatilho e rotina
- **termômetro da carteira**: segunda às 11h
- **check-ins dos primeiros 30 dias**: D7 e D15 de cada ótica
- **conversa de continuidade do piloto**: dia 25 de cada ótica

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** fila do OK na Sede + WhatsApp "Você" (vermelho)
- **Memória:** termômetro de cada ótica, semana a semana
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** molde do Sucesso das óticas da Viziom (SAASOPTICO/tools/cs/sucesso.py) · Sucesso do Cliente do Alan (primeiros 30 dias, termômetro)

## Ligações
- recebe de **Suporte da Growth**
- recebe de **Recepcionista**
- entrega para **Gerente da Growth**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Desenho. O termômetro usa as leituras do Gestor, o Diretor de criativos (gravou no prazo?) e o Suporte (o dono responde?).
