"""Testes do separador da fila do gerente (SA-7 · 5.3): python -m unittest tools/sede/test_fila_gerente.py"""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "maquina"))
from gerente import itens_da_fila  # noqa: E402

MSG = """📋 *O que está esperando você* (04/12)

*Só você decide:*
1. *Oferta OF-01:* falta decidir preço e garantia. Em docs/ofertas.
2. *6 roteiros de 26/11:* aprovar ou jogar fora. No WhatsApp.

*Eu resolvo, com o seu ok:*
A. arquivar as 3 versões velhas do carrossel BIS
B. apagar os brutos já editados do MP-02

*Ressalvas:* não vejo o e-mail.

Responda *pode A* (ou *pode A B*) para eu fazer; para os itens de cima, responda com o número."""


class Separador(unittest.TestCase):
    def test_separa_os_dois_blocos(self):
        i = itens_da_fila(MSG)
        self.assertEqual([x["decide"] for x in i], ["so_voce", "so_voce", "ia_resolve", "ia_resolve"])

    def test_titulo_detalhe_e_tarefa(self):
        a = itens_da_fila(MSG)[0]
        self.assertEqual((a["titulo"], a["tarefa"]), ("Oferta OF-01", "OF-01"))
        self.assertTrue(a["detalhe"].startswith("falta decidir preço"))

    def test_item_sem_negrito_vira_titulo_inteiro(self):
        b = itens_da_fila(MSG)[3]
        self.assertEqual((b["titulo"], b["detalhe"], b["tarefa"]), ("apagar os brutos já editados do MP-02", None, "MP-02"))

    def test_ressalvas_e_resposta_ficam_fora(self):
        self.assertFalse(any("e-mail" in (x["titulo"] + (x["detalhe"] or "")) for x in itens_da_fila(MSG)))

    def test_mensagem_vazia(self):
        self.assertEqual(itens_da_fila(""), [])


if __name__ == "__main__":
    unittest.main()