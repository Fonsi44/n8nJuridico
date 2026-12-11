#!/usr/bin/env node
// NUEVO-PORQUE: una sola verificación para pre-commit, pre-push y la CI (B3, B4, D16).
// Uso: node herramientas/verificar.mjs [todo]   pre-push y CI: toda la historia, todo el repo y `pnpm verificar`
//      node herramientas/verificar.mjs commit   pre-commit: solo lo preparado (staged)
// El formato del asunto lo comprueba commitlint en el gancho commit-msg (lefthook.yml).
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { archivosGrandes, faltaDocumentacion } from "./lib/ganchos.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";

ayudaSiSePide(import.meta.url);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_BYTES = 1024 * 1024;
const git = (...a) => execFileSync("git", ["-C", RAIZ, ...a], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

function paso(nombre, orden, args) {
  const r = spawnSync(orden, args, { cwd: RAIZ, encoding: "utf8" });
  if (r.error?.code === "ENOENT") return `${nombre}: no encuentro «${orden}» (instálalo; no se salta)`;
  return r.status === 0 ? null : `${nombre}: falla «${[orden, ...args].join(" ")}»\n${(r.stdout + r.stderr).trim().slice(-2000)}`;
}

function tamanos(staged) {
  const rutas = (staged ? git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z") : git("ls-files", "-z"))
    .split("\0").filter(Boolean);
  const bytes = (r) => staged ? Number(git("cat-file", "-s", `:${r}`)) : (fs.existsSync(path.join(RAIZ, r)) ? fs.statSync(path.join(RAIZ, r)).size : 0);
  const grandes = archivosGrandes(rutas.map((ruta) => ({ ruta, bytes: bytes(ruta) })), MAX_BYTES);
  return grandes.length ? `archivos de más de 1 MiB: ${grandes.join(", ")}` : null;
}

// D21: un commit que cambia herramientas, ganchos o config de agentes trae su documentación.
function documentacion() {
  const rutas = git("diff", "--cached", "--name-only", "-z").split("\0").filter(Boolean);
  return faltaDocumentacion(rutas) ? "el commit cambia herramientas, ganchos o config sin tocar docs/ ni CLAUDE.md (D21)" : null;
}

// D27: CLIs probadas. En el commit, solo sobre lo preparado que les toca; en «todo», sobre el repo entero.
function externas(staged) {
  const rutas = staged ? git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").split("\0").filter(Boolean)
    : git("ls-files", "-z").split("\0").filter(Boolean);
  const workflows = rutas.filter((r) => /^\.github\/workflows\/.+\.ya?ml$/.test(r));
  const md = rutas.filter((r) => r.endsWith(".md") && !r.startsWith("docs/encargos/RECIBOS/"));
  return [
    workflows.length ? paso("actionlint", "actionlint", workflows) : null,
    md.length ? paso("lychee (enlaces)", "lychee", ["--offline", "--no-progress", "--format", "compact", ...md]) : null,
    !staged || rutas.includes("pnpm-lock.yaml") ? paso("osv-scanner", "osv-scanner", ["scan", "--lockfile", "pnpm-lock.yaml"]) : null,
  ];
}

function verificar(staged) {
  const tests = fs.readdirSync(path.join(RAIZ, "herramientas/lib")).filter((f) => f.endsWith(".test.mjs"))
    .map((f) => path.join("herramientas/lib", f));
  const fallos = [
    paso("tests de herramientas", "node", ["--test", ...tests]),
    paso("lint de docs", "node", ["herramientas/saber.mjs", "lint"]),
    paso("gitleaks", "gitleaks", ["git", ...(staged ? ["--staged"] : []), "--redact", "--no-banner", "."]),
    tamanos(staged),
    staged ? documentacion() : null,
    ...externas(staged),
  ];
  const pkg = path.join(RAIZ, "package.json");
  if (!staged && fs.existsSync(pkg) && JSON.parse(fs.readFileSync(pkg, "utf8")).scripts?.verificar) {
    fallos.push(paso("pnpm verificar", "pnpm", ["verificar"]));
  }
  return fallos.filter(Boolean);
}

const [orden = "todo"] = process.argv.slice(2);
if (orden !== "commit" && orden !== "todo") { console.error("uso: node herramientas/verificar.mjs [todo|commit]"); process.exit(2); }
const fallos = verificar(orden === "commit");
for (const f of fallos) console.error(`verificar: ${f}`);
if (!fallos.length) console.log(`verificar ${orden}: ok`);
process.exitCode = fallos.length ? 1 : 0;
