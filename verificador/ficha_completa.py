"""Ficha completa de cada livro, lida no codigo na fonte.
Robo da Biblioteca Virtual do GitHub como CODEX: le cada repositorio
publico na fonte (apresentacao, arvore de arquivos e linguagens),
monta a ficha inteira e grava inventario com data e hora, fichas
e o cruzamento que alimenta o CODEX. So le, nao altera o GitHub.
Privados entram so com nome, cadeado e metadados da lista conferida,
sem ler conteudo.
Uso: python3 verificador/ficha_completa.py [--lista lista.json]
"""
import json, urllib.request, datetime, os, re, sys
USUARIO="gazzire"
BASE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def pegar(url):
    req=urllib.request.Request(url,headers={"User-Agent":"biblioteca-verificador","Accept":"application/vnd.github+json"})
    try:
        with urllib.request.urlopen(req,timeout=25) as r: return r.status,r.read()
    except Exception: return 404,b""
CATEGORIAS=[("IA e agentes",["ia","agent","claude","mcp","skill","auditor","anti","fusion","conexao","ponte","bridge"]),
("Seguranca e auditoria",["seguranca","security","auditor","atalaia","radar","sentinela","chave","risco"]),
("Biblioteca e organizacao",["biblioteca","catalog","alexandria","inventario","organiza","savegit"]),
("Negocio e vendas",["crm","mercado","loja","venda","empresa","nota","estoque","restaurante","pdv"]),
("Editorial e documentos",["livro","editorial","idml","word","pdf","revisor","documento","edpub"]),
("Aparelhos e casa",["esp32","android","celular","nas","midia","wifi","sensor","trilha","mapa","gazmap"]),
("Computador e reparo",["windows","pc","disco","reparo","limpeza","codigo","review","dev"]),
("Arquivo e transferencia",["arquivo","transfer","aparelho para aparelho","arq"])]
def categoria(nome,desc,texto):
    alvo=(nome+" "+(desc or "")+" "+texto[:1500]).lower()
    melhor,pts="Outros",0
    for cat,palavras in CATEGORIAS:
        n=sum(1 for p in palavras if p in alvo)
        if n>pts: melhor,pts=cat,n
    return melhor
def secoes(texto):
    out={}; atual="inicio"; out[atual]=[]
    for linha in texto.splitlines():
        m=re.match(r"^#{1,3}\s+(.*)",linha)
        if m: atual=m.group(1).strip().lower(); out.setdefault(atual,[])
        else: out.setdefault(atual,[]).append(linha)
    return {k:"\n".join(v).strip() for k,v in out.items()}
def trecho(sec,chaves,limite=600):
    for k,v in sec.items():
        if any(c in k for c in chaves) and len(v)>40:
            return re.sub(r"\s+"," ",re.sub(r"[`*#>\[\]()!]","",v))[:limite]
    return ""
def ficha(repo):
    nome=repo["name"]; privado=bool(repo.get("private"))
    texto=""; arquivos=[]; linguagens={}
    if not privado:
        cod,corpo=pegar(f"https://raw.githubusercontent.com/{USUARIO}/{nome}/{repo.get('default_branch','main')}/README.md")
        if cod==200: texto=corpo.decode("utf-8","replace")
        cod,corpo=pegar(f"https://api.github.com/repos/{USUARIO}/{nome}/git/trees/{repo.get('default_branch','main')}?recursive=1")
        if cod==200:
            try: arquivos=[a["path"] for a in json.loads(corpo).get("tree",[]) if a.get("type")=="blob"][:80]
            except Exception: pass
        cod,corpo=pegar(f"https://api.github.com/repos/{USUARIO}/{nome}/languages")
        if cod==200:
            try: linguagens=json.loads(corpo)
            except Exception: pass
    sec=secoes(texto)
    para=trecho(sec,["inicio","sobre","o que","what","about"]) or (repo.get("description") or "")
    como=trecho(sec,["como usar","uso","usage","instala","install","comec","quick","rodar","run"])
    ferramentas=sorted(linguagens,key=linguagens.get,reverse=True) or ([repo["language"]] if repo.get("language") else [])
    estado="texto completo" if len(texto)>=2000 else ("texto curto" if texto else ("privado, conteudo nao lido" if privado else "sem texto lido"))
    return {"nome":nome,"privado":privado,"cadeado":privado,"categoria":categoria(nome,repo.get("description"),texto),
      "descricao":repo.get("description"),"para_que_serve":para[:600],"onde_fica":repo.get("html_url"),
      "quem_usa":trecho(sec,["quem","para quem","who"]) or "Quem abrir o livro na biblioteca; uso conforme a apresentacao do projeto.",
      "como_usa":como or "Abrir no GitHub e seguir a apresentacao do projeto.",
      "linguagem":repo.get("language"),"ferramentas":ferramentas,"arquivos":arquivos,
      "desenho_fluxo":{"entrada":"Pessoa abre o livro ou o programa","pecas":arquivos[:8] or ["apresentacao do projeto"],"saida":para[:200] or "Resultado descrito na apresentacao"},
      "estado_real":estado,"prova":{"texto_apresentacao_bytes":len(texto.encode()),"arquivos_lidos":len(arquivos),"estrelas":repo.get("stargazers_count",0),"atualizado_em":repo.get("updated_at")},
      "temas":[t for t in re.findall(r"[a-zA-Z][a-zA-Z0-9-]{3,}",(nome+" "+(repo.get("description") or "")))][:12]}
def main():
    lista=None
    if "--lista" in sys.argv: lista=json.load(open(sys.argv[sys.argv.index("--lista")+1],encoding="utf-8"))
    if lista is None:
        _,corpo=pegar(f"https://api.github.com/users/{USUARIO}/repos?per_page=100&sort=updated")
        lista=json.loads(corpo or b"[]")
    fichas=[ficha(r) for r in lista]
    agora=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")
    inv={"verificado_em":agora,"total":len(fichas),"publicos":sum(1 for f in fichas if not f["privado"]),
      "privados":sum(1 for f in fichas if f["privado"]),
      "texto_completo":sum(1 for f in fichas if f["estado_real"]=="texto completo"),
      "texto_curto":sum(1 for f in fichas if f["estado_real"]=="texto curto"),
      "sem_texto":sum(1 for f in fichas if f["estado_real"]=="sem texto lido")}
    os.makedirs(os.path.join(BASE,"dados"),exist_ok=True)
    json.dump({**inv,"livros":fichas},open(os.path.join(BASE,"dados","fichas.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=2)
    json.dump(inv,open(os.path.join(BASE,"dados","inventario.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=2)
    codex={"gerado_em":agora,"fonte":"Biblioteca Virtual do GitHub, ficha lida na fonte",
      "projetos":[{"nome":f["nome"],"categoria":f["categoria"],"temas":f["temas"],"ferramentas":f["ferramentas"],
        "para_que_serve":f["para_que_serve"],"onde_fica":f["onde_fica"],"estado_real":f["estado_real"]} for f in fichas]}
    json.dump(codex,open(os.path.join(BASE,"dados","codex.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=2)
    print(json.dumps(inv,ensure_ascii=False))
if __name__=="__main__": main()
