"use strict";

const textos = {
  en: {
    pagina: "myGIThub, your GitHub library",
    busca: "Search a book on the shelf",
    sair: "Switch user",
    titulo: "Your GitHub library",
    apresentacao: "Enter your GitHub username, no password and no key. Your public repositories become books on a shelf, and your favorites stay on this device.",
    rotulo: "GitHub username",
    exemplo: "example: gazzire",
    entrar: "Enter my library",
    fechar: "Close details",
    abrirGitHub: "Open on GitHub",
    rodape: "myGIThub, your GitHub library. Favorites saved on this device only.",
    abrindo: "Opening your library...",
    vazio: "The user {usuario} has no public repositories. Check the name and try again.",
    erro404: "User not found on GitHub. Check the name and try again.",
    erro403: "GitHub asked for a pause in public requests. Wait a few minutes and try again.",
    erro: "Could not read the library right now. Try again shortly.",
    favorito: "★ favorite",
    livro: "book",
    semDescricao: "No description",
    abrirFicha: "Open details of {nome}",
    bibliotecaDe: "Library of {usuario}",
    verFicha: "View details",
    destaque: "Featured book on your shelf.",
    favoritos: "My favorites",
    recentes: "Recently updated",
    comEstrela: "Starred",
    todos: "All my books",
    livrosEm: "Books in {lingua}",
    semLinguagem: "No language set",
    contagem: "{n} book(s) on the shelf of {usuario}.",
    nada: "No book found for this search.",
    detalhes: "Author: {autor} | Stars: {estrelas} | Language: {lingua} | Created on {criado} | Updated on {atualizado}",
    naoMarcada: "not set",
    tirar: "★ Remove from favorites",
    salvar: "☆ Save to favorites",
    data: "en-US",
    outro: "Português"
  },
  pt: {
    pagina: "myGIThub, sua biblioteca do GitHub",
    busca: "Buscar livro na estante",
    sair: "Trocar de usuário",
    titulo: "Sua biblioteca do GitHub",
    apresentacao: "Entre com seu nome de usuário do GitHub, sem senha e sem chave. Seus repositórios públicos viram livros numa estante, e seus favoritos ficam salvos neste aparelho.",
    rotulo: "Nome de usuário do GitHub",
    exemplo: "exemplo: gazzire",
    entrar: "Entrar na minha biblioteca",
    fechar: "Fechar ficha",
    abrirGitHub: "Abrir no GitHub",
    rodape: "myGIThub, sua biblioteca do GitHub. Favoritos salvos só neste aparelho.",
    abrindo: "Abrindo sua biblioteca...",
    vazio: "O usuário {usuario} não tem repositórios públicos. Confira o nome e tente de novo.",
    erro404: "Usuário não achado no GitHub. Confira o nome e tente de novo.",
    erro403: "O GitHub pediu uma pausa nas consultas públicas. Espere alguns minutos e tente de novo.",
    erro: "Não consegui ler a biblioteca agora. Tente de novo em instantes.",
    favorito: "★ favorito",
    livro: "livro",
    semDescricao: "Sem descrição",
    abrirFicha: "Abrir ficha de {nome}",
    bibliotecaDe: "Biblioteca de {usuario}",
    verFicha: "Ver ficha",
    destaque: "Livro em destaque na sua estante.",
    favoritos: "Meus favoritos",
    recentes: "Atualizados há pouco",
    comEstrela: "Com estrela",
    todos: "Todos os meus livros",
    livrosEm: "Livros em {lingua}",
    semLinguagem: "Sem linguagem marcada",
    contagem: "{n} livro(s) na estante de {usuario}.",
    nada: "Nenhum livro achado com essa busca.",
    detalhes: "Autor: {autor} | Estrelas: {estrelas} | Linguagem: {lingua} | Criado em {criado} | Atualizado em {atualizado}",
    naoMarcada: "não marcada",
    tirar: "★ Tirar dos favoritos",
    salvar: "☆ Salvar nos favoritos",
    data: "pt-BR",
    outro: "English"
  }
};

let idioma = localStorage.getItem("mygithub-idioma") === "pt" ? "pt" : "en";

function t(chave, valores = {}) {
  return textos[idioma][chave].replace(/\{(\w+)\}/g, (_, nome) => valores[nome]);
}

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
  return new Date(valor).toLocaleDateString(t("data"));
}

function criarLivro(livro) {
  const [fundo, brilho] = corDoLivro(livro.name);
  const botao = document.createElement("button");
  botao.className = "livro";
  botao.type = "button";
  botao.setAttribute("aria-label", t("abrirFicha", { nome: livro.name }));
  botao.innerHTML = `
    <span class="capa" style="background:linear-gradient(150deg, ${brilho}, ${fundo} 72%)">
      <span class="selo">${ehFavorito(livro) ? t("favorito") : (livro.language || t("livro"))}</span>
      <span class="titulo"></span>
      <span class="autor"></span>
    </span>
    <span class="legenda"></span>`;
  botao.querySelector(".titulo").textContent = livro.name;
  botao.querySelector(".autor").textContent = livro.owner.login;
  botao.querySelector(".legenda").textContent = livro.description || t("semDescricao");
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
      <p>${t("bibliotecaDe", { usuario: usuarioAtual })}</p>
      <h2></h2>
      <p class="descricao"></p>
      <button type="button" class="botao-destaque">${t("verFicha")}</button>
    </div>`;
  destaque.querySelector("h2").textContent = livro.name;
  destaque.querySelector(".descricao").textContent = livro.description || t("destaque");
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
    const lingua = livro.language || t("semLinguagem");
    (porLinguagem[lingua] = porLinguagem[lingua] || []).push(livro);
  });
  [
    criarFileira(t("favoritos"), favoritos),
    criarFileira(t("recentes"), recentes),
    criarFileira(t("comEstrela"), comEstrela),
    criarFileira(t("todos"), visiveis),
    ...Object.keys(porLinguagem).sort().map((lingua) => criarFileira(t("livrosEm", { lingua }), porLinguagem[lingua]))
  ].forEach((fileira) => { if (fileira) fileiras.appendChild(fileira); });
  avisoBiblioteca.textContent = visiveis.length
    ? t("contagem", { n: visiveis.length, usuario: usuarioAtual })
    : t("nada");
}

async function buscarLivros(usuario) {
  const todos = [];
  for (let pagina = 1; pagina <= 10; pagina++) {
    let resposta;
    try { resposta = await fetch("https://api.github.com/users/" + encodeURIComponent(usuario) + "/repos?per_page=100&page=" + pagina + "&sort=updated"); }
    catch { throw new Error(t("erro")); }
    if (resposta.status === 404) throw new Error(t("erro404"));
    if (resposta.status === 403 || resposta.status === 429) throw new Error(t("erro403"));
    if (!resposta.ok) throw new Error(t("erro"));
    const lote = await resposta.json();
    todos.push(...lote);
    if (lote.length < 100) break;
  }
  return todos;
}

let pedidoAtual = 0;

async function entrar(usuario) {
  const pedido = ++pedidoAtual;
  avisoEntrada.textContent = t("abrindo");
  let achados;
  try { achados = await buscarLivros(usuario); }
  catch (erro) { if (pedido !== pedidoAtual) return; throw erro; }
  // Só o último nome pedido vale: a resposta atrasada de outro é ignorada.
  if (pedido !== pedidoAtual) return;
  if (!achados.length) {
    localStorage.removeItem("mygithub-ultimo-usuario");
    throw new Error(t("vazio", { usuario }));
  }
  livros = achados;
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
  capa.innerHTML = `<span class="selo">${livro.language || t("livro")}</span><strong style="font-size:28px"></strong><span></span>`;
  capa.querySelector("strong").textContent = livro.name;
  capa.querySelector("span:last-child").textContent = livro.owner.login;
  document.getElementById("ficha-titulo").textContent = livro.name;
  document.getElementById("ficha-descricao").textContent = livro.description || t("semDescricao") + ".";
  document.getElementById("ficha-detalhes").textContent =
    t("detalhes", {
      autor: livro.owner.login,
      estrelas: livro.stargazers_count,
      lingua: livro.language || t("naoMarcada"),
      criado: textoData(livro.created_at),
      atualizado: textoData(livro.updated_at)
    });
  const abrir = document.getElementById("ficha-abrir");
  abrir.href = livro.html_url;
  const favorito = document.getElementById("ficha-favorito");
  favorito.textContent = ehFavorito(livro) ? t("tirar") : t("salvar");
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

function aplicarIdioma() {
  document.documentElement.lang = idioma === "pt" ? "pt-BR" : "en";
  document.title = t("pagina");
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.getElementById("botao-idioma").textContent = t("outro");
}

document.getElementById("botao-idioma").addEventListener("click", () => {
  idioma = idioma === "en" ? "pt" : "en";
  localStorage.setItem("mygithub-idioma", idioma);
  aplicarIdioma();
  avisoEntrada.textContent = "";
  if (usuarioAtual) desenharBiblioteca(campoBusca.value);
  if (livroAberto) preencherFicha(livroAberto);
});

aplicarIdioma();

const ultimoUsuario = localStorage.getItem("mygithub-ultimo-usuario");
if (ultimoUsuario) {
  document.getElementById("campo-usuario").value = ultimoUsuario;
  entrar(ultimoUsuario)
    .then(() => { avisoEntrada.textContent = ""; })
    .catch((erro) => { avisoEntrada.textContent = erro.message; });
}
