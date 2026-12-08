# Emenda 04: organização no modelo do Alan (bots, especialistas, Gerente no centro)

**Data:** 08/12/2026 · **Decisão:** Vitor ("pode implementar da forma que ele recomenda") · **Registro:** @pm (Morgan), com @architect (Aria) no cadastro e @ux-design-expert (Uma) na Órbita
**Fonte:** `docs/aprendizados-ia/engenharia-reversa-organizacao-alan.md` · **Cadastro inicial:** `docs/organizacao/MAPA.md` · **Moldes:** `docs/organizacao/_moldes/`

## O que muda

| Antes | Agora |
|---|---|
| Todo agente com ficha virava lua na Órbita | **Bot** (rotina + memória + canal) é lua fixa. **Especialista** (agente do AIOX chamado numa sessão) aparece só enquanto trabalha e mora no banco de especialistas, na aba Estrutura |
| Centro da Órbita = "Sede ARVEX" | **Centro = Gerente**, o gerente geral que junta a fila do OK de todas as salas; clicar abre a fila |
| `funcionarios_ia` com "os campos da ficha" | campos do molde do Alan: tipo (bot/especialista), etiqueta, faz, entrega[], pedidos[], nunca_sozinho[], canal, memória, modelo, custo, status (existente/desenho), sala, coordenador |
| rotina como texto da ficha | tabela `rotinas` (funcionário, quando, ligada); **toda rotina nasce desligada** e só um diretor liga, com registro |
| uma forma de linha entre salas | três tipos de ligação, numa tabela `ligacoes` (de, para, tipo): **coordenação**, **passagem de trabalho**, **parecer independente** |
| desligar funcionário | desligar = arquivar; nada do que ele produziu é apagado |

## Onde entra

- **SA-3 (subtask da `funcionarios_ia`):** tabelas `funcionarios_ia` (campos acima), `rotinas` e `ligacoes`, com RLS por conta e a semente a partir do `MAPA.md`. Custo: o mesmo da subtask, que já criava a ficha.
- **SA-3 (Órbita):** Gerente no centro; bots como luas; especialistas como luas tracejadas só enquanto trabalham; três estilos de linha.
- **SA-4:** ficha completa no painel e o botão "ligar rotina" (só diretor, com OK na hora).
- **SA-6 (Estrutura):** banco de especialistas por sala.
- **SA-7:** a fila do OK da sede é a mesma do Gerente (uma fila só, aprovação em lote).

## Rastreio

- FR-4 (ficha) e AC-3: continuam; a ficha ganha campos do molde. Campo sem fonte fica "a preencher" (Art. IV).
- FR-2 e AC-2 (Órbita): continuam; muda o centro e a regra de quem é lua.
- Fatia 1c (fila do OK): reforçada; o Gerente é a fila.
- Emenda-03: os bots de mensagem (Disparo, Ester, Rui) entram como bots, com evento pela camada da Evolution.

## Protótipo

`prototipo-v4/` atualizado (v4.1, 08/12): Gerente no centro, bots × especialistas, rotinas com status, três tipos de ligação e o banco de especialistas na Estrutura.
