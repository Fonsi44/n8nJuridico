#!/usr/bin/env node
// NUEVO-PORQUE: línea de estado de Claude Code (como la de corpushonduras): modelo, rama, commits sin
// subir, contexto hasta compactar y caché de prompt del último mensaje; debajo, el coste de `ccusage`.
// Uso (desde .claude/settings.json, statusLine): node herramientas/linea.mjs   (JSON por la entrada estándar)
import { spawnSync } from "node:child_process";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { lineaEstado, ramaDeGit } from "./lib/linea.mjs";

ayudaSiSePide(import.meta.url);

let entrada = "";
for await (const trozo of process.stdin) entrada += trozo;
let d = {};
try { d = JSON.parse(entrada); } catch { /* sin JSON: línea mínima */ }

const cwd = d.workspace?.current_dir ?? process.cwd();
const estado = spawnSync("git", ["-C", cwd, "status", "--porcelain=v2", "--branch", "--untracked-files=no"], { encoding: "utf8", timeout: 2000 }).stdout ?? "";
console.log(lineaEstado({ modelo: d.model?.display_name, ...ramaDeGit(estado), ventana: d.context_window }));

// ccusage es opcional: si no está o tarda, la línea sigue sin él.
const coste = spawnSync("ccusage", ["statusline"], { input: entrada, encoding: "utf8", timeout: 5000 });
if (coste.status === 0 && coste.stdout.trim()) console.log(coste.stdout.trim());
