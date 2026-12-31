import unittest
from pathlib import Path


class TestEstilo(unittest.TestCase):
    def test_hidden_esconde_mesmo_com_display(self):
        css = Path(__file__).with_name("estilo.css").read_text(encoding="utf-8")
        self.assertIn("[hidden] { display: none !important; }", css)

    def test_botao_de_entrar_e_grande(self):
        pagina = Path(__file__).with_name("index.html").read_text(encoding="utf-8")
        self.assertIn("botao-grande", pagina)

    def test_leiame_tem_botao_centralizado(self):
        for nome in ("README.md", "README.pt-BR.md"):
            texto = Path(__file__).with_name(nome).read_text(encoding="utf-8")
            self.assertIn('<p align="center">', texto)
            self.assertIn('<a href="https://gazzire.github.io/myGIThub/">', texto)

    def test_busca_ocupa_uma_linha_no_celular(self):
        css = Path(__file__).with_name("estilo.css").read_text(encoding="utf-8")
        self.assertIn(".busca { order: 3; flex-basis: 100%;", css.split("@media")[1])

    def test_ficha_rola_em_tela_baixa(self):
        css = Path(__file__).with_name("estilo.css").read_text(encoding="utf-8")
        ficha = css.split(".ficha { position: relative;")[1].split("}")[0]
        self.assertIn("overflow-y: auto", ficha)

    def test_nome_menor_na_capa_no_celular(self):
        css = Path(__file__).with_name("estilo.css").read_text(encoding="utf-8")
        self.assertIn(".capa .titulo { font-size: 16px; }", css.split("@media")[1])


if __name__ == "__main__":
    unittest.main()