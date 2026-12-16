# Operador — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** Só com "pode N" · **Cargo:** Executa na Meta o que você aprovou · **Empresa:** Arvex Growth · **Sala:** Tráfego · **Coordenador:** Vitor

## O que faz
Quando você responde "pode N", executa a proposta N na Meta: pausa, ativa ou muda o orçamento do conjunto. Respeita a trava de mudanças por hora e registra quem aprovou, o quê e quando.

## No dia a dia, entrega
- Mudança feita na Meta, com confirmação
- Registro de cada escrita (quem aprovou, o quê, quando)
- Aviso se a Meta recusar ou se a trava por hora segurar

## Pedidos que você pode fazer
- "O que foi feito hoje nas contas?"
- "Desfaz a mudança de ontem na ótica X."

## O que ele nunca faz sozinho
- Mexer em qualquer coisa sem "pode N".
- Passar de 3 mudanças de orçamento por hora no mesmo conjunto.
- Criar campanha ou publicar anúncio novo.

## Gatilho e rotina
- **executar o que foi aprovado**: quando o diretor responde "pode N"

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** Meta Marketing API + registro em %LOCALAPPDATA%\ARVEX\gestor-trafego\escritas.jsonl
- **Memória:** escritas.jsonl
- **Modelo e custo:** sem IA (código), na máquina do Vitor; sem custo de IA
- **De onde vem:** tools/gestor-trafego/meta_ads.py (mudar_status, orcamento_diario)

## Ligações
- recebe de **Gestor de tráfego**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Código pronto (meta_ads.py, recusa sem aprovação); falta ligar ao "pode N" do maestro e a chave da Meta.
