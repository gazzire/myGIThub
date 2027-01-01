const cor=i=>`hsl(${(210+i*137.5)%360} 72% 38%)`;
const titulo=n=>n.replace(/(Pro)$/,"<br>$1");
let livros=[];
function desenhar(){
 const q=document.getElementById("busca").value.toLowerCase();
 const cats={};livros.filter(l=>JSON.stringify(l).toLowerCase().includes(q)).forEach(l=>(cats[l.categoria]=cats[l.categoria]||[]).push(l));
 document.getElementById("prateleiras").innerHTML=Object.entries(cats).map(([c,ls])=>
  `<section class="fileira"><h2>${c} (${ls.length})</h2><div class="grade">${ls.map((l,i)=>
   `<a class="livro" style="background:${cor(livros.indexOf(l))}" href="ficha.html?nome=${encodeURIComponent(l.nome)}"><b>${titulo(l.nome)}</b><small>${l.cadeado?"🔒 privado<br>":""}${l.linguagem||""}<br>${l.estado_real}</small></a>`).join("")}</div></section>`).join("");
}
async function carregar(){
 const r=await fetch("../dados/fichas.json");const d=await r.json();livros=d.livros;
 document.getElementById("estado").textContent=`${d.total} livros, ${d.privados} com cadeado, verificado em ${d.verificado_em}`;
 desenhar();
}
document.getElementById("busca").addEventListener("input",desenhar);
document.getElementById("atualizar").addEventListener("click",async()=>{
 const b=document.getElementById("atualizar");b.textContent="Atualizando...";
 try{const r=await fetch("https://api.github.com/users/gazzire/repos?per_page=100&sort=updated");const reais=await r.json();
  const mapa=new Map(reais.map(x=>[x.name,x]));let novos=0;
  livros.forEach(l=>{const x=mapa.get(l.nome);if(x){l.descricao=x.description;l.prova.atualizado_em=x.updated_at;l.prova.estrelas=x.stargazers_count;mapa.delete(l.nome);}});
  mapa.forEach(x=>{novos++;livros.unshift({nome:x.name,categoria:"Outros",linguagem:x.language,cadeado:false,estado_real:"novo, ficha na proxima verificacao",descricao:x.description,onde_fica:x.html_url,prova:{}});});
  desenhar();b.textContent=`Atualizado: ${livros.length} livros${novos?`, ${novos} novo`:""}`;
 }catch(e){b.textContent="Nao consegui ler o GitHub agora, tente de novo";}
 setTimeout(()=>b.textContent="Atualizar biblioteca",4000);
});
carregar();
