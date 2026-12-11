import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const temporales = "tmp_codex/salidas";

function ejecutar(t, respuesta, variables = {}) {
  mkdirSync(temporales, { recursive: true });
  const bin = mkdtempSync(path.resolve(temporales, "postgres-"));
  t.after(() => rmSync(bin, { recursive: true, force: true }));
  writeFileSync(path.join(bin, "docker-compose"), `#!/bin/sh
[ "$*" = '-p n8njuridico --env-file .env.example -f docker-compose.yml up -d --wait --wait-timeout 60 db' ] || exit 99
${respuesta}
`, { mode: 0o700 });
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    GITHUB_ACTIONS: "",
    DATABASE_URL: "",
    N8N_VERIFICAR: "",
    ...variables,
  };
  return spawnSync(process.execPath, [
    "herramientas/verificar.mjs", "producto", process.execPath, "-p",
    "[process.env.N8N_VERIFICAR, process.env.DATABASE_URL].join(' ')",
  ], { env, encoding: "utf8", timeout: 5000 });
}

test("sin acceso a Docker, indica que hay que arrancar Colima", (t) => {
  const resultado = ejecutar(t, "echo 'Cannot connect to the Docker daemon' >&2; exit 1");
  assert.equal(resultado.status, 1);
  assert.match(resultado.stderr, /arranca colima/);
  assert.equal(resultado.stdout, "");
});

test("con Postgres sano, exporta la URL de desarrollo a la verificación", (t) => {
  const resultado = ejecutar(t, "exit 0", { DATABASE_URL: "postgres://otro" });
  assert.equal(resultado.status, 0, resultado.stderr);
  assert.equal(resultado.stdout.trim(), "1 postgres://chat:chat@127.0.0.1:5433/chat");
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
