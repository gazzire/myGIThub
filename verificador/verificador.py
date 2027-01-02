"""Verificador da Biblioteca Virtual do GitHub.

Robô que mora dentro da biblioteca e verifica sempre:
lê cada repositório na fonte, confere o texto de apresentação,
marca o que tem ficha completa, o que está curto e o que falta,
e grava o inventário conferível. Não altera nada no GitHub.
"""
import json, urllib.request, datetime, os

USUARIO = "gazzire"
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "inventario.json")

def pegar(endereco):
    pedido = urllib.request.Request(endereco, headers={"User-Agent": "biblioteca-verificador"})
    try:
        with urllib.request.urlopen(pedido, timeout=20) as resposta:
            return resposta.status, resposta.read()
    except Exception:
        return 404, b""

def verificar():
    _, corpo = pegar(f"https://api.github.com/users/{USUARIO}/repos?per_page=100&sort=updated")
    repositorios = json.loads(corpo or b"[]")
    livros = []
    for repo in repositorios:
        nome = repo["name"]
        codigo, texto = pegar(f"https://raw.githubusercontent.com/{USUARIO}/{nome}/main/README.md")
        tamanho = len(texto) if codigo == 200 else 0
        if tamanho >= 2000:
            estado = "texto completo"
        elif tamanho > 0:
            estado = "texto curto"
        else:
            estado = "sem texto lido"
        livros.append({
            "nome": nome,
            "publico": not repo["private"],
            "linguagem": repo.get("language"),
            "descricao": repo.get("description"),
            "endereco": repo["html_url"],
            "atualizado_em": repo["updated_at"],
            "texto_apresentacao_bytes": tamanho,
            "estado": estado,
        })
    inventario = {
        "verificado_em": datetime.datetime.now().isoformat(timespec="seconds"),
        "total": len(livros),
        "texto_completo": sum(1 for l in livros if l["estado"] == "texto completo"),
        "texto_curto": sum(1 for l in livros if l["estado"] == "texto curto"),
        "sem_texto": sum(1 for l in livros if l["estado"] == "sem texto lido"),
        "livros": livros,
    }
    with open(SAIDA, "w", encoding="utf-8") as f:
        json.dump(inventario, f, ensure_ascii=False, indent=2)
    return inventario

if __name__ == "__main__":
    resultado = verificar()
    print("Total:", resultado["total"])
    print("Texto completo:", resultado["texto_completo"])
    print("Texto curto:", resultado["texto_curto"])
    print("Sem texto lido:", resultado["sem_texto"])
    for livro in resultado["livros"]:
        print("-", livro["nome"], "|", livro["estado"], "|", livro["texto_apresentacao_bytes"])
