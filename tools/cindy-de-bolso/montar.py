"""Monta o conhecimento da Cindy de Bolso para a Edge Function.

Lê  tools/cindy-de-bolso/conhecimento/persona.md   (regras e voz, vira o PERSONA)
    tools/cindy-de-bolso/conhecimento/moldes.md    (moldes das 4 funções)
    tools/cindy-de-bolso/destilado/lote-*.md       (método destilado das aulas e encontros)
Gera supabase/functions/cindy-de-bolso/conhecimento.ts (fora do git: conteúdo pago da Cindy).

Uso: python tools/cindy-de-bolso/montar.py
"""
import glob
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, "..", ".."))
SAIDA = os.path.join(RAIZ, "supabase", "functions", "cindy-de-bolso", "conhecimento.ts")


def ler(caminho):
    with open(caminho, encoding="utf-8") as f:
        return f.read().strip()


def main():
    persona = ler(os.path.join(AQUI, "conhecimento", "persona.md"))
    partes = ["# Conhecimento da Cindy de Bolso\n\nTudo abaixo é o método da Cindy Batista, destilado das aulas e encontros. "
              "Use como fonte única das respostas."]
    moldes = os.path.join(AQUI, "conhecimento", "moldes.md")
    if os.path.exists(moldes):
        partes.append("# Moldes das funções\n\n" + ler(moldes))
    lotes = sorted(glob.glob(os.path.join(AQUI, "destilado", "lote-*.md")))
    if not lotes:
        raise SystemExit("Nenhum lote em destilado/.")
    for caminho in lotes:
        partes.append(f"# Material: {os.path.basename(caminho)[:-3]}\n\n" + ler(caminho))
    conhecimento = "\n\n---\n\n".join(partes)
    with open(SAIDA, "w", encoding="utf-8", newline="\n") as f:
        f.write("// GERADO por tools/cindy-de-bolso/montar.py. Não editar à mão. Fora do git (conteúdo pago da Cindy).\n")
        f.write(f"export const PERSONA = {json.dumps(persona, ensure_ascii=False)};\n")
        f.write(f"export const CONHECIMENTO = {json.dumps(conhecimento, ensure_ascii=False)};\n")
    palavras = len(conhecimento.split()) + len(persona.split())
    print(f"ok: {len(lotes)} lotes, moldes={'sim' if os.path.exists(moldes) else 'não'}, "
          f"~{palavras} palavras (~{int(palavras * 1.45)} tokens) -> {os.path.relpath(SAIDA, RAIZ)}")


if __name__ == "__main__":
    main()
