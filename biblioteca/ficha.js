(async()=>{
 const nome=new URLSearchParams(location.search).get("nome");
 const d=await(await fetch("../dados/fichas.json")).json();
 const l=d.livros.find(x=>x.nome===nome)||d.livros[0];
 const nota=localStorage.getItem("nota:"+l.nome)||"",cat=localStorage.getItem("cat:"+l.nome)||l.categoria;
 document.getElementById("ficha").innerHTML=`<h1>${l.nome} ${l.cadeado?"🔒":""}</h1>
 <a class="botao" href="${l.onde_fica}" target="_blank" rel="noopener">Abrir no GitHub</a>
 <section class="ficha"><h2>Para que serve</h2><p>${l.para_que_serve||l.descricao||"Sem descricao conferida."}</p>
 <h2>Desenho do fluxo</h2><p>Entrada: ${l.desenho_fluxo.entrada}</p><p>Pecas: ${l.desenho_fluxo.pecas.join(", ")}</p><p>Saida: ${l.desenho_fluxo.saida}</p>
 <h2>Onde fica</h2><p>${l.onde_fica}</p><h2>Quem usa</h2><p>${l.quem_usa}</p><h2>Como usa</h2><p>${l.como_usa}</p>
 <h2>Linguagem e ferramentas</h2><p>${l.linguagem||"nao lida"} | ${l.ferramentas.join(", ")}</p>
 <h2>Estado real com prova</h2><pre>${l.estado_real}\n${JSON.stringify(l.prova,null,2)}</pre>
 <h2>Arquivos lidos na fonte</h2><pre>${l.arquivos.join("\n")||"privado, conteudo nao lido"}</pre></section>
 <section class="ficha"><h2>Categoria e nota sua</h2><input id="cat" value="${cat}"><textarea id="nota" rows="4" placeholder="Sua nota">${nota}</textarea>
 <button class="botao" id="salvar">Salvar no aparelho</button>
 <h2>Caixa de copiar pronta</h2><textarea id="copia" rows="3">${l.nome}: ${l.para_que_serve||l.descricao||""} ${l.onde_fica}</textarea>
 <button class="botao" id="copiar">Copiar</button></section>`;
 document.getElementById("salvar").onclick=()=>{localStorage.setItem("nota:"+l.nome,document.getElementById("nota").value);localStorage.setItem("cat:"+l.nome,document.getElementById("cat").value);alert("Salvo");};
 document.getElementById("copiar").onclick=async e=>{await navigator.clipboard.writeText(document.getElementById("copia").value);e.target.textContent="Copiado";};
})();
