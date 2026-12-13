import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import * as verificar from "./verificar.mjs";

function temporal(t) {
  const salidas = fileURLToPath(new URL("../../tmp_codex/salidas/", import.meta.url));
  fs.mkdirSync(salidas, { recursive: true });
  const dir = fs.mkdtempSync(path.join(salidas, "verificar-producto-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function repositorio(t) {
  const cwd = temporal(t);
  const env = { ...process.env };
  const git = (...args) => execFileSync("git", args, { cwd, env, encoding: "utf8" });
  for (const variable of git("rev-parse", "--local-env-vars").trim().split("\n")) delete env[variable];
  git("init", "--quiet");
  return { cwd, git };
}

test("la huella del núcleo conserva todo el árbol salvo docs/ y web/", (t) => {
  const { cwd, git } = repositorio(t);
  fs.mkdirSync(path.join(cwd, "docs"));
  fs.writeFileSync(path.join(cwd, "package.json"), "{}");
  fs.writeFileSync(path.join(cwd, "docs.txt"), "fuera de docs/");
  fs.writeFileSync(path.join(cwd, "docs/recepción.md"), "primero");
  const arbol = () => {
    git("add", "--", "package.json", "docs.txt", "docs/recepción.md");
    return git("write-tree").trim();
  };
  const inicial = arbol();
  fs.writeFileSync(path.join(cwd, "docs/recepción.md"), "segundo");
  const conRecibo = arbol();
  fs.mkdirSync(path.join(cwd, "web"));
  fs.writeFileSync(path.join(cwd, "web/índice.ts"), "web");
  git("add", "web");
  const conWeb = arbol();
  fs.writeFileSync(path.join(cwd, "package.json"), '{"scripts":{}}');
  const conPaquete = arbol();
  assert.notEqual(inicial, conRecibo);
  const listado = git("ls-tree", "-r", inicial, "--", "package.json", "docs.txt");
  const esperada = createHash("sha256").update(listado).digest("hex");
  assert.equal(verificar.huellaProducto(git, inicial), esperada);
  assert.equal(verificar.huellaProducto(git, conRecibo), esperada);
  assert.equal(verificar.huellaProducto(git, conWeb), esperada);
  assert.notEqual(verificar.huellaProducto(git, conPaquete), esperada);
});

test("cada ruta invalida solo las huellas que le corresponden", (t) => {
  const { cwd, git } = repositorio(t);
  const huellas = () => {
    const oid = git("write-tree").trim();
    return [verificar.huellaProducto(git, oid), verificar.huellaWeb(git, oid)];
  };
  let antes = huellas();
  for (const [ruta, nucleo, web] of [
    ["web/niño.ts", false, true], ["docs/web/a.md", false, false],
    ["herramientas/verificar.mjs", true, true], ["herramientas/lib/verificar.mjs", true, true],
    ["db/migrations/á.sql", true, true], ["db/migrations.txt", true, false],
    ["herramientas/lib/verificar.test.mjs", true, false], ["web.txt", true, false],
    ["otra/web/a", true, false], ["nueva/ruta", true, false],
  ]) {
    fs.mkdirSync(path.dirname(path.join(cwd, ruta)), { recursive: true });
    fs.writeFileSync(path.join(cwd, ruta), "contenido");
    git("add", "--", ruta);
    const despues = huellas();
    assert.deepEqual(despues.map((h, i) => h !== antes[i]), [nucleo, web], ruta);
    antes = despues;
  }
});

test("la web rechaza una marca válida copiada de otra huella", (t) => {
  const directorio = temporal(t);
  const anterior = "a".repeat(64);
  const huella = "b".repeat(64);
  const opciones = { directorio, web: true, oid: "c".repeat(40) };
  verificar.verificarProductoPush({ ...opciones, huella: anterior, comprobar: () => null });
  fs.copyFileSync(path.join(directorio, `web-${anterior}`), path.join(directorio, `web-${huella}`));
  assert.equal(verificar.verificarProductoPush({
    ...opciones, huella, comprobar: () => "pendiente",
  }), "pendiente");
});

for (const [nombre, fallo, argumentos] of [
  ["un fallo", "falló Stryker", []],
  ["un éxito sin mutantes", null, ["--sin-mutantes"]],
  ["un éxito con mutación focal", null, ["--mutate", "src/a.ts"]],
]) {
  test(`${nombre} deja el producto pendiente de verificar`, (t) => {
    const directorio = temporal(t);
    const huella = "a".repeat(64);
    const oid = "b".repeat(40);
    const verificarOk = { directorio, huella, oid, comprobar: () => null };
    assert.equal(verificar.verificarProductoPush({
      ...verificarOk, argumentos, comprobar: () => fallo,
    }), fallo);
    assert.deepEqual(fs.readdirSync(directorio), []);
    assert.equal(verificar.verificarProductoPush(verificarOk), null);
    assert.deepEqual(fs.readdirSync(directorio), [huella]);
  });
}

test("reutiliza un éxito completo e informa del OID que se verificó", (t) => {
  const directorio = temporal(t);
  const huella = "a".repeat(64);
  const oid = "b".repeat(40);
  const mensajes = [];
  const opciones = { directorio, huella, oid, comprobar: () => null };
  assert.equal(verificar.verificarProductoPush(opciones), null);
  const marca = JSON.parse(fs.readFileSync(path.join(directorio, huella), "utf8"));
  assert.equal(marca.oid, oid);
  assert.equal(new Date(marca.fecha).toISOString(), marca.fecha);
  assert.equal(verificar.verificarProductoPush({
    ...opciones, oid: "c".repeat(40), comprobar: () => assert.fail("repitió el producto"),
    anunciar: (mensaje) => mensajes.push(mensaje),
  }), null);
  assert.deepEqual(mensajes, [`producto ya verificado en ${oid}`]);
  assert.equal(verificar.verificarProductoPush({
    ...opciones, huella: "d".repeat(64), comprobar: () => "hay que verificar el nuevo árbol",
  }), "hay que verificar el nuevo árbol");
});

test("forzar ignora una marca y conserva la anterior si falla la comprobación", (t) => {
  const directorio = temporal(t);
  const huella = "a".repeat(64);
  const opciones = { directorio, huella, oid: "b".repeat(40), comprobar: () => null };
  assert.equal(verificar.verificarProductoPush(opciones), null);
  const archivo = path.join(directorio, huella);
  const original = fs.readFileSync(archivo, "utf8");
  assert.equal(verificar.verificarProductoPush({
    ...opciones, forzar: true, comprobar: () => "falló Stryker",
  }), "falló Stryker");
  assert.equal(fs.readFileSync(archivo, "utf8"), original);
});
