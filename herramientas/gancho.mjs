#!/usr/bin/env node
// NUEVO-PORQUE: todos los ganchos de Claude Code del proyecto en un solo punto (D18, D21).
// Uso (desde .claude/settings.json; lee el JSON del gancho por la entrada estándar):
//   node herramientas/gancho.mjs inicio    SessionStart: salud de context-mode y `pjm brief` al contexto (D22)
//   node herramientas/gancho.mjs bash      PreToolUse Bash: bloquea git destructivo o sin ganchos
//   node herramientas/gancho.mjs edicion   PostToolUse Edit|Write: regenera el índice del conocimiento
//   node herramientas/gancho.mjs cierre    Stop: no cierra con cambios sin documentar o lint roto
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, spawnSync } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { motivoGitPeligroso, motivoCierre, regeneraIndice, respuestaInicio } from "./lib/ganchos.mjs";
import { avisosContextMode } from "./lib/salud.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";

ayudaSiSePide(import.meta.url);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const run = promisify(execFile);
const salida = (orden, args, ms) => run(orden, args, { timeout: ms, encoding: "utf8" }).then((r) => r.stdout, (e) => e.stdout || null);
const responder = (obj) => console.log(JSON.stringify(obj));

async function entrada() {
  let texto = "";
  for await (const trozo of process.stdin) texto += trozo;
  return texto.trim() ? JSON.parse(texto) : {};
}

function versionPlugin() {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude/plugins/installed_plugins.json"), "utf8"));
    return (d.plugins["context-mode@context-mode"] ?? []).find((e) => e.scope === "user")?.version ?? null;
  } catch { return null; }
}

async function inicio() {
  const [doctor, cli, npm, brief] = await Promise.all([
    salida("context-mode", ["doctor", "--agents", "claude-code", "--no-input", "-q", "--json"], 10000),
    salida("context-mode", ["--version"], 5000),
    salida("npm", ["view", "context-mode", "version"], 5000),
    run("pjm", ["brief"], { cwd: RAIZ, timeout: 10000, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } })
      .then((r) => r.stdout.replace(/\x1b\[[0-9;]*m/g, ""), () => null),
  ]);
  let checks = null;
  try { checks = JSON.parse(doctor).agents[0].checks; } catch { /* sin doctor: avisosContextMode lo dice */ }
  const avisos = avisosContextMode({ checks, plugin: versionPlugin(), cli: cli?.trim() || null, npm: npm?.trim() || null });
  responder(respuestaInicio({ avisos, brief }));
}

function bash(d) {
  const motivo = motivoGitPeligroso(d.tool_input?.command ?? "");
  if (motivo) {
    responder({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: `Bloqueado: ${motivo}.` } });
  }
}

function edicion(d) {
  const ruta = d.tool_input?.file_path ?? d.tool_response?.filePath ?? "";
  if (regeneraIndice(ruta, RAIZ)) spawnSync("node", ["herramientas/saber.mjs", "indice"], { cwd: RAIZ });
}

function cierre(d) {
  const estado = spawnSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: RAIZ, encoding: "utf8" }).stdout ?? "";
  const rutas = estado.split("\n").filter(Boolean).map((l) => l.slice(3).split(" -> ").at(-1));
  const lintOk = spawnSync("node", ["herramientas/saber.mjs", "lint"], { cwd: RAIZ }).status === 0;
  const motivo = motivoCierre({ rutas, lintOk, yaBloqueado: d.stop_hook_active === true });
  if (motivo) responder({ decision: "block", reason: motivo });
}

const acciones = { inicio, bash, edicion, cierre };
const accion = acciones[process.argv[2]];
if (!accion) { console.error("uso: node herramientas/gancho.mjs inicio|bash|edicion|cierre"); process.exit(2); }
await accion(await entrada());
