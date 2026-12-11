#!/usr/bin/env node
// NUEVO-PORQUE: una sola verificación para pre-commit, pre-push y la CI (B3, B4, D16).
// Uso: node herramientas/verificar.mjs [todo]   pre-push y CI: historia completa y `pnpm verificar`
//      node herramientas/verificar.mjs commit   pre-commit: solo lo preparado (staged)
//      node herramientas/verificar.mjs mensaje <archivo>   commit-msg
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { problemaMensaje, archivosGrandes, faltaDocumentacion } from "./lib/ganchos.mjs";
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

function verificar(staged) {
  const tests = fs.readdirSync(path.join(RAIZ, "herramientas/lib")).filter((f) => f.endsWith(".test.mjs"))
    .map((f) => path.join("herramientas/lib", f));
  const fallos = [
    paso("tests de herramientas", "node", ["--test", ...tests]),
    paso("lint de docs", "node", ["herramientas/saber.mjs", "lint"]),
    paso("gitleaks", "gitleaks", ["git", ...(staged ? ["--staged"] : []), "--redact", "--no-banner", "."]),
    tamanos(staged),
    staged ? documentacion() : null,
  ];
  const pkg = path.join(RAIZ, "package.json");
  if (!staged && fs.existsSync(pkg) && JSON.parse(fs.readFileSync(pkg, "utf8")).scripts?.verificar) {
    fallos.push(paso("pnpm verificar", "pnpm", ["verificar"]));
  }
  return fallos.filter(Boolean);
}

const [orden = "todo", arg] = process.argv.slice(2);
let fallos;
if (orden === "mensaje") fallos = [problemaMensaje(fs.readFileSync(arg, "utf8"))].filter(Boolean);
else if (orden === "commit" || orden === "todo") fallos = verificar(orden === "commit");
else { console.error("uso: node herramientas/verificar.mjs [todo|commit|mensaje <archivo>]"); process.exit(2); }
for (const f of fallos) console.error(`verificar: ${f}`);
if (!fallos.length && orden !== "mensaje") console.log(`verificar ${orden}: ok`);
process.exitCode = fallos.length ? 1 : 0;
