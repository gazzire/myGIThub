import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const codigo = readFileSync(new URL("./aplicativo.js", import.meta.url), "utf8");

async function abrir(salvo, repos = [{ name: "a", full_name: "x/a", owner: { login: "x" }, stargazers_count: 0 }]) {
  const elementos = {};
  const criar = () => ({
    hidden: false, value: "", textContent: "", innerHTML: "", ouvintes: {},
    style: { setProperty() {} },
    addEventListener(tipo, f) { this.ouvintes[tipo] = f; },
    querySelector: criar, appendChild() {}, append() {}, setAttribute() {},
  });
  const document = {
    documentElement: {},
    querySelectorAll: () => [],
    getElementById: (id) => (elementos[id] ??= criar()),
    createElement: criar,
    addEventListener() {},
  };
  const guardado = new Map(salvo ? [["mygithub-ultimo-usuario", salvo]] : []);
  const localStorage = {
    getItem: (k) => guardado.get(k) ?? null,
    setItem: (k, v) => guardado.set(k, v),
    removeItem: (k) => guardado.delete(k),
  };
  const pedidos = [];
  const fetch = async (url) => { pedidos.push(url); if (repos === null) throw new TypeError("Failed to fetch"); return { ok: true, status: 200, json: async () => repos }; };
  vm.runInNewContext(codigo, { document, localStorage, fetch });
  await new Promise((r) => setImmediate(r));
  return { elementos, guardado, pedidos };
}

test("entra sozinho com o ultimo usuario", async () => {
  const { elementos, pedidos } = await abrir("alguem");
  assert.equal(pedidos.length, 1);
  assert.equal(elementos["tela-entrada"].hidden, true);
  assert.equal(elementos["tela-biblioteca"].hidden, false);
});

test("sem usuario salvo fica na tela de entrada", async () => {
  const { pedidos } = await abrir(null);
  assert.equal(pedidos.length, 0);
});

test("trocar de usuario esquece o salvo", async () => {
  const { elementos, guardado } = await abrir("alguem");
  elementos["botao-sair"].ouvintes.click();
  assert.equal(guardado.has("mygithub-ultimo-usuario"), false);
  assert.equal(elementos["campo-usuario"].value, "");
});

test("usuario sem repositorio publico fica na entrada, com aviso, e nao e salvo", async () => {
  const { elementos, guardado } = await abrir("vazio", []);
  assert.notEqual(elementos["tela-entrada"]?.hidden, true);
  assert.match(elementos["aviso-entrada"].textContent, /vazio has no public repositories/);
  assert.equal(guardado.has("mygithub-ultimo-usuario"), false);
});

test("sem internet mostra aviso no idioma da pagina", async () => {
  const { elementos } = await abrir("alguem", null);
  assert.match(elementos["aviso-entrada"].textContent, /Could not read the library/);
});
