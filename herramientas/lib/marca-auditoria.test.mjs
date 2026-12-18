// NUEVO-PORQUE: fija lo que hace «codex.mjs auditado» con la marca D33 antes y después de sacar su cerrojo a lib (18/12).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const MARCA = "docs/encargos/AUDITADO_HASTA";

function repoConAuditoria(t) {
  const raiz = fileURLToPath(new URL("../../", import.meta.url));
  const salidas = path.join(raiz, "tmp_codex/salidas");
  fs.mkdirSync(salidas, { recursive: true });
  const caja = fs.mkdtempSync(path.join(salidas, "marca-"));
  t.after(() => fs.rmSync(caja, { recursive: true, force: true }));
  const repo = path.join(caja, "repo");
  fs.mkdirSync(path.join(repo, "herramientas"), { recursive: true });
  fs.copyFileSync(path.join(raiz, "herramientas/codex.mjs"), path.join(repo, "herramientas/codex.mjs"));
  fs.copyFileSync(path.join(raiz, "herramientas/carriles.json"), path.join(repo, "herramientas/carriles.json"));
  fs.cpSync(path.join(raiz, "herramientas/lib"), path.join(repo, "herramientas/lib"), {
    recursive: true, filter: (ruta) => !ruta.endsWith(".test.mjs"),
  });
  const env = { ...process.env, HOME: caja, TMPDIR: caja };
  for (const variable of execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n")) {
    delete env[variable];
  }
  const git = (...args) => execFileSync("git", args, { cwd: repo, env, encoding: "utf8" }).trim();
  const escribir = (ruta, contenido) => {
    fs.mkdirSync(path.dirname(path.join(repo, ruta)), { recursive: true });
    fs.writeFileSync(path.join(repo, ruta), contenido);
  };
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Prueba marca");
  git("config", "user.email", "marca@example.invalid");
  escribir(".gitignore", "tmp_codex/\nherramientas/\ndocs/encargos/\n");
  escribir("LEEME.md", "base\n");
  git("add", ".gitignore", "LEEME.md");
  git("commit", "-qm", "docs: base");
  const base = git("rev-parse", "HEAD");
  escribir("src/a.ts", "export const a = 1;\n");
  git("add", "src/a.ts");
  git("commit", "-qm", "feat(src): un cambio de Claude");
  const head = git("rev-parse", "HEAD");
  escribir(MARCA, `${base}\n`);
  const recibo = "docs/encargos/RECIBOS/20261218_A01-AUDITORIA";
  escribir(`${recibo}/ENCARGO.md`, `# A01-AUDITORIA\n\nRango: \`${base}..${head}\`\n\n- \`${head}\` feat(src)\n`);
  escribir(`${recibo}/REVISION.md`, "verificado: SÍ\n");
  const auditado = (hash) => spawnSync(process.execPath, ["herramientas/codex.mjs", "auditado", hash], {
    cwd: repo, env, encoding: "utf8", timeout: 15_000,
  });
  const marca = () => fs.readFileSync(path.join(repo, MARCA), "utf8");
  return { repo, base, head, auditado, marca, escribir };
}

test("auditado con un recibo verificado avanza la marca al hash y no deja el cerrojo", (t) => {
  const { repo, head, auditado, marca } = repoConAuditoria(t);
  const r = auditado(head);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`AUDITADO_HASTA: ${head}`));
  assert.equal(marca(), `${head}\n`);
  assert.equal(fs.existsSync(path.join(repo, `${MARCA}.lock`)), false);
});

test("auditado con el cerrojo ocupado falla, no toca la marca y respeta el cerrojo ajeno", (t) => {
  const { repo, base, head, auditado, marca, escribir } = repoConAuditoria(t);
  escribir(`${MARCA}.lock`, "otra sesión\n");
  const r = auditado(head);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /EEXIST/);
  assert.equal(marca(), `${base}\n`);
  assert.equal(fs.readFileSync(path.join(repo, `${MARCA}.lock`), "utf8"), "otra sesión\n");
});

test("auditado sin recibo que cubra los pendientes falla y no toca la marca", (t) => {
  const { repo, base, head, auditado, marca } = repoConAuditoria(t);
  fs.rmSync(path.join(repo, "docs/encargos/RECIBOS"), { recursive: true });
  const r = auditado(head);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /ningún recibo A<nn>-AUDITORIA verificado/);
  assert.equal(marca(), `${base}\n`);
});

test("escribirMarca no pisa una marca que cambió desde que se leyó y libera su cerrojo", async (t) => {
  const { escribirMarca } = await import("./auditoria.mjs");
  const { repo, base, head, marca, escribir } = repoConAuditoria(t);
  escribir(MARCA, `${head}\n`);
  // Dentro del pre-commit, GIT_DIR y GIT_INDEX_FILE apuntan al repo real: escribirMarca debe leer el temporal.
  const locales = execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n");
  const guardadas = Object.fromEntries(locales.filter((v) => v in process.env).map((v) => [v, process.env[v]]));
  for (const variable of locales) delete process.env[variable];
  t.after(() => Object.assign(process.env, guardadas));
  assert.throws(() => escribirMarca(repo, head, base, head), /AUDITADO_HASTA cambió/);
  assert.equal(marca(), `${head}\n`);
  assert.equal(fs.existsSync(path.join(repo, `${MARCA}.lock`)), false);
});
