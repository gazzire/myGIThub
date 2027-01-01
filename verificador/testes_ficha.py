import json, os, sys
base=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
f=json.load(open(os.path.join(base,"dados","fichas.json"),encoding="utf-8"))
c=json.load(open(os.path.join(base,"dados","codex.json"),encoding="utf-8"))
assert f["total"]==len(f["livros"])>=27
assert f["publicos"]+f["privados"]==f["total"]
assert all(x["onde_fica"] and x["categoria"] and x["desenho_fluxo"] for x in f["livros"])
assert all(x["cadeado"] for x in f["livros"] if x["privado"])
assert len(c["projetos"])==f["total"]
print("testes da ficha: OK", f["total"], "livros,", f["privados"], "com cadeado")
