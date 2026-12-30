import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const ler = (nome) => readFileSync(new URL(nome, import.meta.url), "utf8");
const codigo = ler("./aplicativo.js");
const textos = vm.runInNewContext(codigo.slice(0, codigo.indexOf("let idioma")) + "textos");

test("ingles e portugues tem as mesmas chaves", () => {
  assert.deepEqual(Object.keys(textos.en).sort(), Object.keys(textos.pt).sort());
});

test("toda marca da pagina tem texto", () => {
  const marcas = [...ler("./index.html").matchAll(/data-i18n(?:-\w+)?="(\w+)"/g)].map((m) => m[1]);
  assert.ok(marcas.length > 5);
  for (const marca of marcas) assert.ok(textos.en[marca], marca);
});
