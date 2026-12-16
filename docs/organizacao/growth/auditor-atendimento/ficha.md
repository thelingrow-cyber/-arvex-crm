# Auditor do atendimento — ficha do funcionário

> Arvex Growth · molde do Alan (`docs/organizacao/_moldes/ficha.md`). **Status: desenho** · funcionário com rotina. Gerado por `supabase/seed/gera-growth.cjs`: edite lá.

**Etiqueta:** A culpa certa · **Cargo:** Mede se a loja converte as conversas que o anúncio traz · **Empresa:** Arvex Growth · **Sala:** Relacionamento · **Coordenador:** Vitor

## O que faz
Toda segunda lê na Viziom, para cada ótica, quanto tempo a loja levou para responder quem veio do anúncio, quantas conversas ficaram sem resposta e quantas viraram venda. Quando o anúncio traz conversa e a loja não converte, avisa o Gestor (segurar a escala) e põe o número no relatório do dono, para a culpa não cair no anúncio.

## No dia a dia, entrega
- Tempo de resposta da loja às conversas do anúncio
- Conversas sem resposta e conversas que viraram venda
- Alerta ao Gestor quando o atendimento segura o resultado
- Trecho para o relatório do dono, com o número

## Pedidos que você pode fazer
- "A ótica X está respondendo rápido?"
- "Quantas conversas do anúncio ficaram sem resposta?"

## O que ele nunca faz sozinho
- Escrever no banco da Viziom.
- Mostrar ao dono a conversa de um cliente final; só números.
- Culpar funcionário da loja pelo nome.

## Gatilho e rotina
- **medir o atendimento da loja**: segunda às 8h30

Todas nascem **desligadas**; quem liga é o diretor, uma por uma.

## Canal · memória · IA
- **Canal:** banco da Viziom (só leitura) → Gestor e Relator
- **Memória:** atendimento de cada ótica, semana a semana
- **Modelo e custo:** sem IA (código), na máquina do Vitor; sem custo de IA
- **De onde vem:** aulas do gestor da tutoria (segurar a escala quando o atendimento está lento; teste no papel de 16/12: 11 min) · Viziom (origem='anuncio')

## Ligações
- entrega para **Gestor de tráfego**
- entrega para **Relator**

## O que ainda não foi testado
- Tudo: ainda é desenho, não foi construído.

## Status
Desenho. Só a Growth consegue: a ótica atende pela Viziom (etapa 7 do onboarding).
