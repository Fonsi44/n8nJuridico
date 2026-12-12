import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { entornoPostgres } from "./postgres.mjs";

const temporales = "tmp_codex/salidas";

function ejecutar(t, respuesta, variables = {}, codigo = 0) {
  mkdirSync(temporales, { recursive: true });
  const bin = mkdtempSync(path.resolve(temporales, "postgres-"));
  t.after(() => rmSync(bin, { recursive: true, force: true }));
  writeFileSync(path.join(bin, "docker-compose"), `#!/bin/sh
case "$*" in
  *"exec -T db psql "*)
    sql=$(cat)
    echo "$sql" >> "$REGISTRO"
    case "$sql" in
      *pg_stat_database*) printf '%s\\n' "$BASES" ;;
    esac
    exit 0 ;;
esac
[ "$*" = '-p n8njuridico --env-file .env.example -f docker-compose.yml up -d --wait --wait-timeout 60 db' ] || exit 99
${respuesta}
`, { mode: 0o700 });
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    GITHUB_ACTIONS: "",
    DATABASE_URL: "",
    N8N_VERIFICAR: "",
    REGISTRO: path.join(bin, "sql"),
    ...variables,
  };
  const resultado = spawnSync(process.execPath, [
    "herramientas/verificar.mjs", "producto", process.execPath, "-e",
    `console.log(process.env.N8N_VERIFICAR, process.env.DATABASE_URL); process.exitCode = ${codigo}`,
  ], { env, encoding: "utf8", timeout: 5000 });
  return { ...resultado, sql: resultado.status === codigo && !env.GITHUB_ACTIONS
    ? readFileSync(env.REGISTRO, { encoding: "utf8", flag: "a+" }) : "" };
}

test("sin acceso a Docker, indica que hay que arrancar Colima", (t) => {
  const resultado = ejecutar(t, "echo 'Cannot connect to the Docker daemon' >&2; exit 1");
  assert.equal(resultado.status, 1);
  assert.match(resultado.stderr, /arranca colima/);
  assert.equal(resultado.stdout, "");
});

for (const codigo of [0, 7]) {
  test(`producto crea su base y la borra al salir con código ${codigo}`, (t) => {
    const r = ejecutar(t, "exit 0", { DATABASE_URL: "postgres://otro" }, codigo);
    assert.equal(r.status, codigo, r.stderr);
    const [marca, url] = r.stdout.trim().split(" ");
    assert.equal(marca, "1");
    const nombre = new URL(url).pathname.slice(1);
    assert.notEqual(nombre, "chat");
    assert.match(nombre, /^verif_\d+_[a-f0-9]+$/);
    assert.equal(url, `postgres://chat:chat@127.0.0.1:5433/${nombre}`);
    assert.deepEqual(r.sql.trim().split("\n").slice(-2), [
      `CREATE DATABASE ${nombre};`, `DROP DATABASE IF EXISTS ${nombre} WITH (FORCE);`,
    ]);
  });
}

test("solo elimina huérfanas propias de más de seis horas", (t) => {
  const base = (horas) => `verif_99999999_${Date.now() - horas * 3600000}abcd1234abcd1234`;
  const vieja = base(7);
  const reciente = base(5);
  const viva = vieja.replace("99999999", String(process.pid));
  const r = ejecutar(t, "exit 0", { BASES: [vieja, reciente, viva, "verif_manual", "chat"].join("\n") });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.sql.split("\n").filter((linea) => linea.startsWith("DROP") && !linea.includes("FORCE")),
    [`DROP DATABASE IF EXISTS ${vieja};`]);
});

test("rechaza que un parámetro de la URL redirija a la base del proyecto", (t) => {
  mkdirSync(temporales, { recursive: true });
  const cwd = mkdtempSync(path.resolve(temporales, "url-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(path.join(cwd, ".env.example"), "DATABASE_URL=postgres://u:p@127.0.0.1:5433/chat?database=chat");
  assert.throws(() => entornoPostgres(cwd, { PATH: cwd }), /base del proyecto/);
});

test("al vencer la espera del healthcheck, falla antes de ejecutar la verificación", (t) => {
  const resultado = ejecutar(t, "echo 'timeout waiting for container to be healthy' >&2; exit 1");
  assert.equal(resultado.status, 1);
  assert.match(resultado.stderr, /60 s/);
  assert.equal(resultado.stdout, "");
});

test("GitHub Actions usa la URL del servicio sin ejecutar Compose", (t) => {
  const resultado = ejecutar(t, "exit 99", {
    GITHUB_ACTIONS: "true",
    DATABASE_URL: "postgres://chat:chat@127.0.0.1:5433/chat",
  });
  assert.equal(resultado.status, 0, resultado.stderr);
  assert.equal(resultado.stdout.trim(), "1 postgres://chat:chat@127.0.0.1:5433/chat");
});

test("una colisión con .env.local o .env.example falla antes de crear o borrar", (t) => {
  mkdirSync(temporales, { recursive: true });
  const cwd = mkdtempSync(path.resolve(temporales, "colision-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const programa = `
    import crypto from "node:crypto";
    import { syncBuiltinESMExports } from "node:module";
    import { writeFileSync } from "node:fs";
    import { entornoPostgres } from "./herramientas/lib/postgres.mjs";
    crypto.randomBytes = n => Buffer.alloc(n);
    syncBuiltinESMExports();
    Date.now = () => 1700000000000;
    const url = "DATABASE_URL=postgres://u:p@127.0.0.1:5433/";
    writeFileSync(process.argv[1] + "/.env.example", url + "chat");
    writeFileSync(process.argv[1] + "/" + process.argv[2], url + "verif_" + process.pid + "_1700000000000" + "0".repeat(16));
    entornoPostgres(process.argv[1], { PATH: process.argv[1] });
  `;
  for (const archivo of [".env.example", ".env.local"]) {
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", programa, cwd, archivo], { encoding: "utf8" });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /base del proyecto/);
  }
});
