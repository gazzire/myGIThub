(async()=>{
 const d=await(await fetch("../dados/codex.json")).json();
 document.getElementById("codex").innerHTML=`<h1>Cruzamento CODEX</h1>
 <p>Biblioteca diz o que cada projeto e por dentro. EXTRATOR guarda as ferramentas. CODEX cruza os dois e diz qual ferramenta casa com cada projeto. Gerado em ${d.gerado_em}, ${d.projetos.length} projetos.</p>
 <a class="botao" href="../dados/codex.json" download>Baixar codex.json para o CODEX</a>`+
 d.projetos.map(p=>`<section class="ficha"><h2>${p.nome}</h2><p>${p.categoria} | ${p.estado_real}</p><p>${p.para_que_serve||""}</p><p>Temas: ${p.temas.join(", ")}</p><p>Ferramentas: ${p.ferramentas.join(", ")}</p><a class="botao" href="${p.onde_fica}" target="_blank" rel="noopener">Abrir no GitHub</a></section>`).join("");
})();
