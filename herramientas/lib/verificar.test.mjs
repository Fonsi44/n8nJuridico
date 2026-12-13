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

test("push comparte incremental entre árboles y solo sella una completa correcta", (t) => {
  const cwd = fileURLToPath(new URL("../../", import.meta.url));
  const base = path.join(cwd, "tmp_codex/salidas");
  fs.mkdirSync(base, { recursive: true });
  const dir = fs.mkdtempSync(path.join(base, "stryker-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const archivo = path.join(dir, "con espacio", "incremental.json");
  const sello = path.join(path.dirname(archivo), "sello-completa.json");
  const oid = "a".repeat(40);
  const { scripts } = JSON.parse(fs.readFileSync(path.join(cwd, "package.json")));
  assert.doesNotMatch(scripts.mutar, /--incremental/);
  fs.writeFileSync(path.join(dir, "pnpm"), `#!/bin/sh
if [ "$1" = mutar ]; then
  printf '%s\\n' "$@"
  exit "$FALLO"
fi
`, { mode: 0o700 });
  fs.writeFileSync(path.join(dir, "git"), `#!/bin/sh
case "$*" in *--local-env-vars*) exit 0;; *) echo ${"b".repeat(40)};; esac
`, { mode: 0o700 });
  function ejecutar(fallo = 0, manual = false) {
    const [cmd, ...args] = manual
      ? [process.execPath, "herramientas/verificar.mjs", "mutaciones-completas"]
      : ["sh", "-c", scripts.verificar];
    const r = spawnSync(cmd, args, {
      cwd, encoding: "utf8", timeout: 5000,
      env: {
        ...process.env, PATH: dir + path.delimiter + process.env.PATH,
        GITHUB_ACTIONS: "true", DATABASE_URL: "postgresql://127.0.0.1:5433/prueba",
        N8N_PESADO_TITULAR: "exclusivo", N8N_STRYKER_INCREMENTAL: archivo,
        N8N_STRYKER_OID: manual ? "" : oid, FALLO: String(fallo),
      },
    });
    assert.equal(r.status, fallo, r.stderr);
    return r.stdout.trim().split("\n");
  }
  const incremental = ["mutar", "--incremental", "--incrementalFile", archivo];
  const completa = [...incremental, "--force"];
  assert.deepEqual(ejecutar(7), completa);
  assert.equal(fs.existsSync(sello), false);
  assert.deepEqual(ejecutar(), completa);
  const leer = () => JSON.parse(fs.readFileSync(sello));
  const inicial = leer();
  assert.equal(inicial.oid, oid);
  assert.ok(Date.now() - Date.parse(inicial.fecha) < 5000);
  assert.deepEqual(ejecutar(), incremental);
  assert.deepEqual(leer(), inicial);
  assert.deepEqual(ejecutar(0, true), completa);
  assert.equal(leer().oid, "b".repeat(40));
  for (const edad of [86_400_001, -60_000]) {
    const viejo = { oid, fecha: new Date(Date.now() - edad).toISOString() };
    fs.writeFileSync(sello, JSON.stringify(viejo));
    assert.deepEqual(ejecutar(7), completa);
    assert.deepEqual(leer(), viejo);
  }
  fs.writeFileSync(sello, "{");
  assert.deepEqual(ejecutar(), completa);
});
