#!/usr/bin/env node
// NUEVO-PORQUE: todos los ganchos de Claude Code del proyecto en un solo punto (D18, D21).
// Uso (desde .claude/settings.json; lee el JSON del gancho por la entrada estándar):
//   node herramientas/gancho.mjs inicio    SessionStart: salud de context-mode y `pjm brief` al contexto (D22)
//   node herramientas/gancho.mjs bash      PreToolUse Bash: normas de lib/normas.mjs (context-mode, rg, git, Codex)
//   node herramientas/gancho.mjs herramienta  PreToolUse Agent|Write|Edit|web: Sonnet y skills, secretos, pjm precheck
//   node herramientas/gancho.mjs edicion   PostToolUse Edit|Write: regenera el índice del conocimiento
//   node herramientas/gancho.mjs cierre    Stop: documentación, lint y auditorías D33 pendientes
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { estadoTrabajo, motivoCierre, ramasEnCurso, regeneraIndice, respuestaInicio } from "./lib/ganchos.mjs";
import { evaluarBash, evaluarHerramienta } from "./lib/normas.mjs";
import { avisosContextMode } from "./lib/salud.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { leerMarcaAuditoria, commitsDelRango, pendientesDeAuditar } from "./lib/auditoria.mjs";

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

const git = (...a) => spawnSync("git", ["-C", RAIZ, ...a], { encoding: "utf8" }).stdout ?? "";

function encargosDelRepo() {
  const dir = path.join(RAIZ, "docs/encargos/RECIBOS");
  const recibos = fs.existsSync(dir) ? fs.readdirSync(dir).sort().map((nombre) => {
    const inicio = path.join(dir, nombre, "INICIO.json");
    let rama;
    try { rama = JSON.parse(fs.readFileSync(inicio, "utf8")).rama; } catch { /* sin rama registrada */ }
    return {
      nombre,
      rama,
      meta: fs.existsSync(path.join(dir, nombre, "META.json")),
      revision: fs.existsSync(path.join(dir, nombre, "REVISION.md")),
    };
  }) : [];
  return { worktrees: git("worktree", "list", "--porcelain"), recibos };
}

// También tras una compactación (SessionStart con source compact): el hilo se recupera del repo.
function estadoDelRepo() {
  const plan = fs.existsSync(path.join(RAIZ, ".projectmem/plan.md")) ? fs.readFileSync(path.join(RAIZ, ".projectmem/plan.md"), "utf8") : "";
  const activo = /## Active plans\n([\s\S]*?)(?=\n## )/.exec(plan)?.[1].replace(/^_.*_$/m, "").trim() ?? "";
  return estadoTrabajo({ ...encargosDelRepo(), commits: git("log", "--oneline", "-5"), planActivo: activo });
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
  responder(respuestaInicio({ avisos, brief, estado: estadoDelRepo() }));
}

const denegar = (motivo) => responder({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: motivo } });
const contexto = (texto) => responder({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: texto } });

function bash(d) {
  const r = evaluarBash(d.tool_input ?? {});
  if (r) denegar(r.motivo);
}

// D28: Agent, escritura y web. Antes de editar, pjm precheck se ejecuta solo y su aviso llega al contexto.
function herramienta(d) {
  const r = evaluarHerramienta(d);
  if (r?.decision === "deny") return denegar(r.motivo);
  const avisos = r?.decision === "recordar" ? [r.motivo] : [];
  const ruta = d.tool_input?.file_path;
  if (ruta && /^(Write|Edit|MultiEdit)$/.test(d.tool_name)) {
    const pre = spawnSync("pjm", ["precheck", "-q", ruta], { cwd: RAIZ, encoding: "utf8", timeout: 5000, env: { ...process.env, NO_COLOR: "1" } });
    const texto = (pre.stdout ?? "").replace(/\x1b\[[0-9;]*m/g, "").trim();
    if (/WARN|BLOCK/.test(texto)) avisos.push(`pjm precheck ${ruta}:\n${texto}`);
  }
  if (avisos.length) contexto(avisos.join("\n\n"));
}

function edicion(d) {
  const ruta = d.tool_input?.file_path ?? d.tool_response?.filePath ?? "";
  if (regeneraIndice(ruta, RAIZ)) spawnSync("node", ["herramientas/saber.mjs", "indice"], { cwd: RAIZ });
}

function cierre(d) {
  if (d.stop_hook_active === true) return;
  const estado = spawnSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: RAIZ, encoding: "utf8" }).stdout ?? "";
  const rutas = estado.split("\n").filter(Boolean).map((l) => l.slice(3).split(" -> ").at(-1));
  const lintOk = spawnSync("node", ["herramientas/saber.mjs", "lint"], { cwd: RAIZ }).status === 0;
  let pendientes;
  try {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: RAIZ, encoding: "utf8" }).trim();
    const marca = leerMarcaAuditoria(RAIZ, head);
    pendientes = pendientesDeAuditar(commitsDelRango(RAIZ, marca, head)).pendientes.length;
  } catch (error) {
    responder({ decision: "block", reason: `No se pudo comprobar la auditoría D33: ${error.message}` });
    return;
  }
  const encargosEnCurso = pendientes > 0 ? ramasEnCurso(encargosDelRepo()).length : 0;
  const respuesta = motivoCierre({ rutas, lintOk, pendientes, encargosEnCurso });
  if (respuesta) responder(respuesta);
}

const acciones = { inicio, bash, herramienta, edicion, cierre };
const accion = acciones[process.argv[2]];
if (!accion) { console.error("uso: node herramientas/gancho.mjs inicio|bash|herramienta|edicion|cierre"); process.exit(2); }
await accion(await entrada());
