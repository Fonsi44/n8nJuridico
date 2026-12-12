import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { seleccionarComprobaciones } from "./verificar.mjs";

test("CI y mutaciones forman todo sin solaparse", () => {
  const ci = seleccionarComprobaciones("ci");
  const mutaciones = seleccionarComprobaciones("mutaciones");
  assert.deepEqual(ci, [
    "herramientas", "saber", "gitleaks", "tamaño", "actionlint", "lychee", "osv",
    "typecheck", "lint", "test:cobertura", "duplicados",
  ]);
  assert.deepEqual(mutaciones, ["mutar"]);
  assert.deepEqual([...ci, ...mutaciones], seleccionarComprobaciones("todo"));
});

test("el script de verificar omite solo la etapa de mutaciones si se pide", () => {
  const cwd = fileURLToPath(new URL("../../", import.meta.url));
  const salidas = path.join(cwd, "tmp_codex/salidas");
  fs.mkdirSync(salidas, { recursive: true });
  const dir = fs.mkdtempSync(path.join(salidas, "verificar-test-"));
  const { scripts } = JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8"));
  const comunes = ["typecheck", "lint", "test:cobertura", "duplicados"];
  try {
    // Intercepta cada etapa en el límite del CLI, sin ejecutar pnpm ni sus herramientas.
    fs.writeFileSync(path.join(dir, "pnpm"), '#!/bin/sh\nprintf "%s\\n" "$@"\n', { mode: 0o700 });
    const ejecutar = (...args) => {
      const resultado = spawnSync("sh", ["-c", scripts.verificar + ' "$@"', "--", ...args], {
        cwd, timeout: 5000, encoding: "utf8",
        env: {
          ...process.env, PATH: dir + path.delimiter + process.env.PATH,
          GITHUB_ACTIONS: "true", DATABASE_URL: "postgresql://127.0.0.1:5433/prueba",
          N8N_PESADO_TITULAR: "exclusivo",
        },
      });
      assert.equal(resultado.status, 0, resultado.stderr || resultado.error?.message);
      return resultado.stdout.trim().split("\n");
    };
    assert.deepEqual(ejecutar(), [...comunes, "mutar"]);
    assert.deepEqual(ejecutar("--mutate", "src/archivo con espacio.ts"), [...comunes, "mutar", "--mutate", "src/archivo con espacio.ts"]);
    assert.deepEqual(ejecutar("--sin-mutantes"), comunes);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
