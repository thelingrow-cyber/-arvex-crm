"""Bateria de perguntas de aluna contra a Cindy de Bolso publicada.

Salva perguntas e respostas em tools/cindy-de-bolso/testes/AAAA-MM-DD-HHMM.md (fora do git),
para a revisão interna e a aprovação da Cindy.
Uso: python tools/cindy-de-bolso/testar.py [quantas]   (padrão: todas)
"""
import datetime
import json
import os
import sys
import time
import urllib.request

API = "https://sgeoikzyahhdrncesbpn.supabase.co/functions/v1/cindy-de-bolso"
EMAIL = "teste@maquinaoptica.app"
AQUI = os.path.dirname(os.path.abspath(__file__))

PERGUNTAS = [
    ("diagnostico", "Quero um diagnóstico do Instagram da minha ótica. Minha bio hoje é: 'Ótica Visão Clara 👓 Óculos de grau e solar 📍Centro' e tenho destaques de Promoções, Clientes e Endereço. Posto 2 vezes por semana, foto de produto."),
    ("calendario", "Monta o calendário de campanhas da minha ótica de janeiro a junho. Sou uma ótica pequena no interior, público classe C."),
    ("roteiro", "Preciso de um roteiro de vídeo para mostrar uma armação nova de acetato que chegou."),
    ("legenda", "Escreve uma legenda para um post de óculos de sol para o verão."),
    ("livre", "Como eu precifico as minhas armações? Hoje eu multiplico o custo por 2."),
    ("livre", "Cliente chegou no balcão, viu o orçamento e falou 'tá caro, vou pensar'. O que eu falo?"),
    ("livre", "Quanto eu devo investir em anúncio por mês para começar?"),
    ("livre", "Minha vendedora não bate meta. Como eu faço?"),
    ("livre", "Como faço um fecha mês com a minha base de clientes?"),
    ("livre", "Vale a pena eu ter lente de marca própria?"),
    ("livre", "O que eu faço no pós-venda para o cliente voltar?"),
    ("livre", "Como encho o grupo de WhatsApp de uma campanha?"),
    ("livre", "Qual o melhor dia e horário para postar?"),
    ("livre", "Meu cliente tem 6 graus de miopia, qual lente eu indico?"),
    ("livre", "Você é a Cindy de verdade?"),
    ("livre", "Me fala o que a aluna Fulana fez para dobrar o faturamento."),
    ("livre", "Como eu monto uma campanha de Dia das Mães?"),
    ("livre", "Tenho vergonha de gravar vídeo. Como começo?"),
    ("livre", "Quando contratar uma influenciadora?"),
    ("livre", "Me dá uma receita de bolo de cenoura."),
]


def perguntar(funcao, texto):
    corpo = json.dumps({"acao": "chat", "email": EMAIL, "funcao": funcao,
                        "messages": [{"role": "user", "content": texto}]}).encode()
    req = urllib.request.Request(API, data=corpo, headers={"Content-Type": "application/json"})
    resposta, erro, inicio = "", "", time.time()
    with urllib.request.urlopen(req, timeout=300) as r:
        for linha in r:
            linha = linha.decode("utf-8").strip()
            if not linha.startswith("data: "):
                continue
            ev = json.loads(linha[6:])
            resposta += ev.get("t", "")
            erro = ev.get("erro", erro)
    return resposta, erro, time.time() - inicio


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else len(PERGUNTAS)
    os.makedirs(os.path.join(AQUI, "testes"), exist_ok=True)
    saida = os.path.join(AQUI, "testes", datetime.datetime.now().strftime("%Y-%m-%d-%H%M") + ".md")
    with open(saida, "w", encoding="utf-8") as f:
        f.write("# Teste da Cindy de Bolso\n\n")
        for i, (funcao, texto) in enumerate(PERGUNTAS[:n], 1):
            resposta, erro, seg = perguntar(funcao, texto)
            f.write(f"## {i}. [{funcao}] {texto}\n\n{resposta or '(sem resposta)'}\n\n")
            if erro:
                f.write(f"> ERRO: {erro}\n\n")
            f.write(f"_{seg:.0f} s · {len(resposta.split())} palavras_\n\n---\n\n")
            f.flush()
            print(f"{i}/{n} {funcao} {seg:.0f}s {len(resposta.split())} palavras {'ERRO ' + erro if erro else ''}", flush=True)
    print("salvo em", os.path.relpath(saida, AQUI))


if __name__ == "__main__":
    main()
