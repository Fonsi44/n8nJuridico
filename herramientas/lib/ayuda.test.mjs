import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { textoAyuda } from "./ayuda.mjs";

test("la ayuda es el comentario inicial sin «//» ni la marca NUEVO-PORQUE", () => {
  const fuente = "#!/usr/bin/env node\n// NUEVO-PORQUE: qué es.\n// Uso: node x.mjs a | b\n//   detalle\nimport fs from 'node:fs';\n// otro\n";
  assert.equal(textoAyuda(fuente), "qué es.\nUso: node x.mjs a | b\n  detalle");
});

test("D23: cada herramienta responde a --help con su uso y sale a 0, sin hacer nada más", () => {
  const clis = fs.readdirSync("herramientas").filter((f) => f.endsWith(".mjs"));
  assert.ok(clis.length >= 4);
  for (const f of clis) {
    const r = spawnSync("node", [`herramientas/${f}`, "--help"], { encoding: "utf8", input: "" });
    assert.equal(r.status, 0, `${f}: ${r.stderr}`);
    assert.match(r.stdout, /Uso/, f);
  }
});
