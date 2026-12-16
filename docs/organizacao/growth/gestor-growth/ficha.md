# Gestor de tráfego — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** O cérebro do tráfego · **Cargo:** Lê as contas de todas as óticas e propõe as decisões · **Empresa:** Arvex Growth · **Sala:** Tráfego · **Coordenador:** Vitor

## O que faz
Na segunda lê a conta de anúncios de cada ótica com as 112 regras das aulas do gestor da tutoria e manda as propostas numeradas para a fila do OK, pelo Gerente: pausar, replicar, mudar verba, pedir criativo. Fora da segunda só entra quando o Vigia levanta um alerta. Cita a regra em cada proposta e coordena a sala Tráfego.

## No dia a dia, entrega
- Leitura semanal de cada ótica (segunda): gasto, conversas, custo por conversa na régua da ótica e custo por venda
- Propostas numeradas para aprovar com "pode N" / "não N", cada uma com a regra que sustenta
- Alerta explicado quando o Vigia acusa algo
- Pedido de criativos para o Diretor de criativos

## Pedidos que você pode fazer
- "Como estão as óticas hoje?"
- "O que você propõe para a ótica X?"
- "Por que pausar esse anúncio?"
- "Pode 1 e 3, não 2."

## O que ele nunca faz sozinho
- Gastar, publicar ou mudar orçamento: só propõe; quem executa é o Operador, com o seu "pode".
- Inventar número: sem dado, escreve "sem dado".
- Prometer resultado ao dono da ótica.
- Misturar dados de uma ótica com outra.
- Pedir senha ou token no chat.

## Gatilho e rotina
- **leitura semanal de todas as óticas**: segunda às 9h
- **leitura de alerta**: quando o Vigia acusa algo

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** WhatsApp "Você" (máquina) + fila do OK na Sede
- **Memória:** leituras salvas por ótica (%LOCALAPPDATA%\ARVEX\gestor-trafego\leituras) + tools/gestor-trafego/agente.md + conhecimento/ (112 regras das aulas do gestor da tutoria; fora do git)
- **Modelo e custo:** Claude pelo plano do Vitor (Claude Code), na máquina dele; só roda com o PC ligado; a preencher
- **De onde vem:** tools/gestor-trafego/agente.md · leitura.py · EQUIPE.md (Leitor)

## Ligações
- recebe de **Recepcionista**
- recebe de **Vigia das contas**
- recebe de **Elo Viziom**
- recebe de **Suporte da Growth**
- recebe de **Auditor do atendimento**
- entrega para **Operador**
- entrega para **Diretor de criativos**
- entrega para **Relator**
- entrega para **Gerente da Growth**

## O que ainda não foi testado
- Nunca leu uma conta de anúncios real: falta a chave da Meta.
- O teste no papel usou 58 regras; o novo, com as 112, não foi feito.

## Status
Construído (tools/gestor-trafego/leitura.py) e testado no papel com uma ótica fictícia; falta a chave da Meta (conectar_meta.py). Silêncio não é sim: proposta sem resposta continua esperando.
