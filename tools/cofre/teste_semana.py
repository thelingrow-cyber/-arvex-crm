"""Testes da rotina de segunda (sem rede, sem Claude). Uso: python -m unittest discover -s tools/cofre -p "teste_*.py" """
import json, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import semana as s


def resp(**k):
    return json.dumps({"mudou": True, "estado": "- um\n- dois", "resumo": "andou", "decidir": "", **k})


class T(unittest.TestCase):
    def test_troca_so_o_estado(self):
        with tempfile.TemporaryDirectory() as d:
            a = Path(d) / "p.md"; a.write_text("---\nupdated: 2026-01-01\n---\nRetrato de 01/01/2026.\n\n## Estado agora\n- velho\n\n## Atividades\n- ⬜ tarefa\n", encoding="utf-8")
            s.grava(a, "- novo"); t = a.read_text(encoding="utf-8")
        self.assertIn("## Estado agora\n- novo\n\n## Atividades\n- ⬜ tarefa\n", t); self.assertNotIn("velho", t); self.assertIn(f"updated: {s.HOJE}", t)

    def test_aceita_json_com_texto_em_volta(self):
        self.assertEqual(s.valida("Segue:\n```json\n" + resp() + "\n```")["estado"], "- um\n- dois")

    def test_barra_reservado_telefone_e_formato(self):
        for k in ({"estado": "- assunto confidencial"}, {"resumo": "ligar 5563999999999"}, {"estado": "texto solto"}, {"resumo": ""}):
            with self.assertRaises(ValueError): s.valida(resp(**k))

    def test_palavra_senha_solta_passa_mas_valor_nao(self):
        s.valida(resp(resumo="painel no ar, com senha")); self.assertRaises(ValueError, s.valida, resp(resumo="senha: abc123"))

    def test_indice_troca_so_a_ultima_coluna(self):
        with tempfile.TemporaryDirectory() as d:
            a = Path(d) / "index.md"; a.write_text("x\n| **A** | [[p\\|Painel]] | [[q\\|V]] | velho |\n| **B** | z | fica |", encoding="utf-8")
            s.indice([("A", {"resumo": "novo | dois"})], a); self.assertEqual(a.read_text(encoding="utf-8"), "x\n| **A** | [[p\\|Painel]] | [[q\\|V]] | novo / dois |\n| **B** | z | fica |")

    def test_painel_sem_secao(self):
        with self.assertRaises(ValueError): s.secao("# nada")

    def test_todo_negocio_tem_painel_com_estado(self):
        if not s.COFRE.exists(): self.skipTest("cofre fora desta máquina")
        for n, pasta, *_ in s.NEGOCIOS:
            with self.subTest(n): s.secao(next((s.COFRE / pasta).glob("📍*.md")).read_text(encoding="utf-8"))

    def test_mensagem(self):
        m = s.mensagem([("A", {"resumo": "andou", "decidir": "preço"})], ["B"]); self.assertIn("*A:* andou", m); self.assertIn("• A: preço", m); self.assertIn("B", m)


if __name__ == "__main__":
    unittest.main()
