import unittest
from pathlib import Path


class TestEstilo(unittest.TestCase):
    def test_hidden_esconde_mesmo_com_display(self):
        css = Path(__file__).with_name("estilo.css").read_text(encoding="utf-8")
        self.assertIn("[hidden] { display: none !important; }", css)


if __name__ == "__main__":
    unittest.main()