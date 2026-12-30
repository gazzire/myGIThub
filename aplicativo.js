"use strict";

const telaEntrada = document.getElementById("tela-entrada");
const telaBiblioteca = document.getElementById("tela-biblioteca");
const avisoEntrada = document.getElementById("aviso-entrada");
const avisoBiblioteca = document.getElementById("aviso-biblioteca");
const fileiras = document.getElementById("fileiras");
const destaque = document.getElementById("destaque");
const formBusca = document.getElementById("form-busca");
const campoBusca = document.getElementById("campo-busca");
const botaoSair = document.getElementById("botao-sair");

let usuarioAtual = "";
let livros = [];
let livroAberto = null;

const cores = [
  ["#7b1e2b", "#e50914"], ["#123c69", "#2f80ed"], ["#14532d", "#22c55e"],
  ["#4a2c82", "#9b5de5"], ["#7a3b06", "#f59e0b"], ["#0f4c5c", "#06b6d4"],
  ["#5b2333", "#ef476f"], ["#243b2a", "#84cc16"], ["#33272a", "#ff8fab"],
  ["#1d3557", "#a8dadc"]
];

function corDoLivro(nome) {
  let soma = 0;
  for (const letra of nome) soma += letra.charCodeAt(0);
  return cores[soma % cores.length];
}

function chaveFavoritos() {
  return "mygithub-favoritos-" + usuarioAtual.toLowerCase();
}

function lerFavoritos() {
  try { return new Set(JSON.parse(localStorage.getItem(chaveFavoritos()) || "[]")); }
  catch { return new Set(); }
}

function salvarFavoritos(favoritos) {
  localStorage.setItem(chaveFavoritos(), JSON.stringify([...favoritos]));
}

function ehFavorito(livro) {
  return lerFavoritos().has(livro.full_name);
}

function alternarFavorito(livro) {
  const favoritos = lerFavoritos();
  if (favoritos.has(livro.full_name)) favoritos.delete(livro.full_name);
  else favoritos.add(livro.full_name);
  salvarFavoritos(favoritos);
  desenharBiblioteca(campoBusca.value);
  if (livroAberto && livroAberto.full_name === livro.full_name) preencherFicha(livro);
}

function textoData(valor) {
  return new Date(valor).toLocaleDateString("pt-BR");
}

function criarLivro(livro) {
  const [fundo, brilho] = corDoLivro(livro.name);
  const botao = document.createElement("button");
  botao.className = "livro";
  botao.type = "button";
  botao.setAttribute("aria-label", "Abrir ficha de " + livro.name);
  botao.innerHTML = `
    <span class="capa" style="background:linear-gradient(150deg, ${brilho}, ${fundo} 72%)">
      <span class="selo">${ehFavorito(livro) ? "★ favorito" : (livro.language || "livro")}</span>
      <span class="titulo"></span>
      <span class="autor"></span>
    </span>
    <span class="legenda"></span>`;
  botao.querySelector(".titulo").textContent = livro.name;
  botao.querySelector(".autor").textContent = livro.owner.login;
  botao.querySelector(".legenda").textContent = livro.description || "Sem descrição";
  botao.addEventListener("click", () => abrirFicha(livro));
  return botao;
}

function criarFileira(titulo, lista) {
  if (!lista.length) return null;
  const secao = document.createElement("section");
  secao.className = "fileira";
  const cabecalho = document.createElement("h3");
  cabecalho.textContent = titulo;
  const trilho = document.createElement("div");
  trilho.className = "trilho";
  lista.forEach((livro) => trilho.appendChild(criarLivro(livro)));
  secao.append(cabecalho, trilho);
  return secao;
}

function desenharDestaque(livro) {
  if (!livro) { destaque.innerHTML = ""; return; }
  const [fundo, brilho] = corDoLivro(livro.name);
  destaque.style.setProperty("--fundo-destaque", `linear-gradient(120deg, ${fundo}, ${brilho})`);
  destaque.innerHTML = `
    <div>
      <p>Biblioteca de ${usuarioAtual}</p>
      <h2></h2>
      <p class="descricao"></p>
      <button type="button" class="botao-destaque">Ver ficha</button>
    </div>`;
  destaque.querySelector("h2").textContent = livro.name;
  destaque.querySelector(".descricao").textContent = livro.description || "Livro em destaque na sua estante.";
  destaque.querySelector("button").addEventListener("click", () => abrirFicha(livro));
}

function desenharBiblioteca(busca) {
  const termo = (busca || "").trim().toLowerCase();
  const visiveis = termo
    ? livros.filter((livro) => (livro.name + " " + (livro.description || "") + " " + (livro.language || "")).toLowerCase().includes(termo))
    : livros;
  desenharDestaque(visiveis[0] || livros[0]);
  fileiras.innerHTML = "";
  const favoritos = visiveis.filter(ehFavorito);
  const recentes = [...visiveis].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  const comEstrela = [...visiveis].sort((a, b) => b.stargazers_count - a.stargazers_count).filter((livro) => livro.stargazers_count > 0);
  const porLinguagem = {};
  visiveis.forEach((livro) => {
    const lingua = livro.language || "Sem linguagem marcada";
    (porLinguagem[lingua] = porLinguagem[lingua] || []).push(livro);
  });
  [
    criarFileira("Meus favoritos", favoritos),
    criarFileira("Atualizados há pouco", recentes),
    criarFileira("Com estrela", comEstrela),
    criarFileira("Todos os meus livros", visiveis),
    ...Object.keys(porLinguagem).sort().map((lingua) => criarFileira("Livros em " + lingua, porLinguagem[lingua]))
  ].forEach((fileira) => { if (fileira) fileiras.appendChild(fileira); });
  avisoBiblioteca.textContent = visiveis.length
    ? visiveis.length + " livro(s) na estante de " + usuarioAtual + "."
    : "Nenhum livro achado com essa busca.";
}

async function buscarLivros(usuario) {
  const todos = [];
  for (let pagina = 1; pagina <= 10; pagina++) {
    const resposta = await fetch("https://api.github.com/users/" + encodeURIComponent(usuario) + "/repos?per_page=100&page=" + pagina + "&sort=updated");
    if (resposta.status === 404) throw new Error("Usuário não achado no GitHub. Confira o nome e tente de novo.");
    if (resposta.status === 403) throw new Error("O GitHub pediu uma pausa nas consultas públicas. Espere alguns minutos e tente de novo.");
    if (!resposta.ok) throw new Error("Não consegui ler a biblioteca agora. Tente de novo em instantes.");
    const lote = await resposta.json();
    todos.push(...lote);
    if (lote.length < 100) break;
  }
  return todos;
}

async function entrar(usuario) {
  avisoEntrada.textContent = "Abrindo sua biblioteca...";
  livros = await buscarLivros(usuario);
  usuarioAtual = usuario;
  localStorage.setItem("mygithub-ultimo-usuario", usuario);
  telaEntrada.hidden = true;
  telaBiblioteca.hidden = false;
  formBusca.hidden = false;
  botaoSair.hidden = false;
  campoBusca.value = "";
  desenharBiblioteca("");
}

function preencherFicha(livro) {
  const [fundo, brilho] = corDoLivro(livro.name);
  const capa = document.getElementById("ficha-capa");
  capa.style.background = `linear-gradient(150deg, ${brilho}, ${fundo} 72%)`;
  capa.innerHTML = `<span class="selo">${livro.language || "livro"}</span><strong style="font-size:28px"></strong><span></span>`;
  capa.querySelector("strong").textContent = livro.name;
  capa.querySelector("span:last-child").textContent = livro.owner.login;
  document.getElementById("ficha-titulo").textContent = livro.name;
  document.getElementById("ficha-descricao").textContent = livro.description || "Sem descrição.";
  document.getElementById("ficha-detalhes").textContent =
    "Autor: " + livro.owner.login + " | Estrelas: " + livro.stargazers_count +
    " | Linguagem: " + (livro.language || "não marcada") +
    " | Criado em " + textoData(livro.created_at) +
    " | Atualizado em " + textoData(livro.updated_at);
  const abrir = document.getElementById("ficha-abrir");
  abrir.href = livro.html_url;
  const favorito = document.getElementById("ficha-favorito");
  favorito.textContent = ehFavorito(livro) ? "★ Tirar dos favoritos" : "☆ Salvar nos favoritos";
  favorito.onclick = () => alternarFavorito(livro);
}

function abrirFicha(livro) {
  livroAberto = livro;
  preencherFicha(livro);
  document.getElementById("ficha").hidden = false;
}

function fecharFicha() {
  livroAberto = null;
  document.getElementById("ficha").hidden = true;
}

document.getElementById("form-entrada").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const usuario = document.getElementById("campo-usuario").value.trim().replace(/^@/, "");
  if (!usuario) return;
  try { await entrar(usuario); avisoEntrada.textContent = ""; }
  catch (erro) { avisoEntrada.textContent = erro.message; }
});

formBusca.addEventListener("submit", (evento) => evento.preventDefault());
campoBusca.addEventListener("input", () => desenharBiblioteca(campoBusca.value));

botaoSair.addEventListener("click", () => {
  usuarioAtual = "";
  livros = [];
  telaBiblioteca.hidden = true;
  telaEntrada.hidden = false;
  formBusca.hidden = true;
  botaoSair.hidden = true;
  avisoEntrada.textContent = "";
  localStorage.removeItem("mygithub-ultimo-usuario");
  document.getElementById("campo-usuario").value = "";
});

document.getElementById("ficha-fechar").addEventListener("click", fecharFicha);
document.getElementById("ficha").addEventListener("click", (evento) => {
  if (evento.target.id === "ficha") fecharFicha();
});
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") fecharFicha();
});

const ultimoUsuario = localStorage.getItem("mygithub-ultimo-usuario");
if (ultimoUsuario) {
  document.getElementById("campo-usuario").value = ultimoUsuario;
  entrar(ultimoUsuario)
    .then(() => { avisoEntrada.textContent = ""; })
    .catch((erro) => { avisoEntrada.textContent = erro.message; });
}
