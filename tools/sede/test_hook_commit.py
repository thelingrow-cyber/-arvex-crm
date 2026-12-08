"""Testes do hook de commit (SA-6 · 4.7): python -m unittest tools/sede/test_hook_commit.py"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hook_commit import atribuir  # noqa: E402


class Atribuicao(unittest.TestCase):
    def test_trailer_atribui_e_pega_a_tarefa(self):
        a = atribuir("feat: roteiro da manhã [OF-13]\n\ncorpo\n\nFuncionario: maestro\nCo-Authored-By: X <x@y>")
        self.assertEqual(a, {"slug": "maestro", "resumo": "commit: feat: roteiro da manhã [OF-13]", "tarefa": "OF-13"})

    def test_sem_trailer_nenhum_evento(self):
        self.assertIsNone(atribuir("feat: algo [OF-13]\n\nCo-Authored-By: Claude <noreply@anthropic.com>"))

    def test_acento_e_maiuscula_no_trailer(self):
        self.assertEqual(atribuir("fix: x\n\nFuncionário: Rui")["slug"], "rui")

    def test_sem_codigo_tarefa_vazia(self):
        self.assertIsNone(atribuir("docs: nada\n\nFuncionario: gerente")["tarefa"])

    def test_trailer_no_meio_do_texto_nao_vale(self):
        self.assertIsNone(atribuir("feat: x\n\no Funcionario: maestro fez isso"))

    def test_mensagem_vazia(self):
        self.assertIsNone(atribuir(""))


if __name__ == "__main__":
    unittest.main()