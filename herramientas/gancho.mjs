#!/usr/bin/env node
// NUEVO-PORQUE: todos los ganchos de Claude Code del proyecto en un solo punto (D18, D21).
// Uso (desde .claude/settings.json; lee el JSON del gancho por la entrada estándar):
//   node herramientas/gancho.mjs inicio    SessionStart: salud de context-mode y `pjm brief` al contexto (D22)
//   node herramientas/gancho.mjs bash      PreToolUse Bash: normas de lib/normas.mjs (context-mode, rg, git, Codex)
//   node herramientas/gancho.mjs herramienta  PreToolUse Agent|Write|Edit|web: Sonnet y skills, secretos, pjm precheck
//   node herramientas/gancho.mjs fallo     PostToolUseFailure Bash: fallos repetidos (D32)
//   node herramientas/gancho.mjs edicion   PostToolUse Edit|Write: regenera el índice del conocimiento
//   node herramientas/gancho.mjs cierre    Stop: documentación y lint
//   node herramientas/gancho.mjs codex-inicio  SessionStart de Codex (.codex/hooks.json): `pjm brief` y estado (D18)
//   node herramientas/gancho.mjs codex     PreToolUse de Codex (Bash, ctx_execute, ctx_batch): solo D18 y D32 (D18)
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, execFileSync, spawn, spawnSync } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { briefCodex, estadoTrabajo, motivoCierre, regeneraIndice, respuestaInicio } from "./lib/ganchos.mjs";
import { estadoAdvisor, resolverAdvisor, rutaTranscripcionSubagente, tercerFallo, ultimaCompactacion } from "./lib/advisor.mjs";
import { leccionesPara, rutasDeAccion } from "./lib/lecciones.mjs";
import { claveOrden, evaluarBash, evaluarBashCodex, evaluarHerramienta, ordenDeHerramienta, ordenDeHerramientaCodex, protegeDesactivacion, requiereAdvisor } from "./lib/normas.mjs";
import { actualizacionesContextMode, avisosContextMode } from "./lib/salud.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { lanzarCierre, raizPrincipal } from "./lib/ramas.mjs";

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
function estadoDelRepo({ conPlan = true } = {}) {
  if (!conPlan) return estadoTrabajo({ ...encargosDelRepo(), commits: git("log", "--oneline", "-3"), planActivo: "" });
  const plan = fs.existsSync(path.join(RAIZ, ".projectmem/plan.md")) ? fs.readFileSync(path.join(RAIZ, ".projectmem/plan.md"), "utf8") : "";
  const activo = /## Active plans\n([\s\S]*?)(?=\n## )/.exec(plan)?.[1].replace(/^_.*_$/m, "").trim() ?? "";
  return estadoTrabajo({ ...encargosDelRepo(), commits: git("log", "--oneline", "-5"), planActivo: activo });
}

/** D21: lanza las actualizaciones en un proceso separado, una sola vez cada 30 min; true si las lanzó. */
function actualizarContextMode(ordenes) {
  if (!ordenes.length) return false;
  const dir = path.join(os.homedir(), ".cache", "n8njuridico");
  const cerrojo = path.join(dir, "ctx-actualizar.lock");
  try { if (Date.now() - fs.statSync(cerrojo).mtimeMs < 30 * 60_000) return false; } catch { /* sin cerrojo */ }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(cerrojo, String(process.pid));
  const registro = fs.openSync(path.join(dir, "ctx-actualizar.log"), "a");
  const programa = "const {spawnSync}=require('node:child_process');for(const [c,a] of JSON.parse(process.argv[1])){" +
    "console.log(new Date().toISOString(),c,a.join(' '));const r=spawnSync(c,a,{stdio:'inherit'});if(r.status!==0)process.exit(1)}";
  spawn(process.execPath, ["-e", programa, JSON.stringify(ordenes)], { detached: true, stdio: ["ignore", registro, registro] }).unref();
  return true;
}

async function inicio(d = {}) {
  // Red de seguridad (19/12): cierra en segundo plano las ramas ya integradas; un fallo aquí nunca estorba al inicio (#0153).
  // Las rutas de la sesión (este checkout, CLAUDE_PROJECT_DIR, el cwd del evento y el del gancho) protegen su worktree.
  try { lanzarCierre({ raiz: raizPrincipal(RAIZ), sesiones: [RAIZ, process.env.CLAUDE_PROJECT_DIR, d.cwd, process.cwd()] }); } catch { /* sin barrido */ }
  const [doctor, cli, npm, brief] = await Promise.all([
    salida("context-mode", ["doctor", "--agents", "claude-code", "--no-input", "-q", "--json"], 10000),
    salida("context-mode", ["--version"], 5000),
    salida("npm", ["view", "context-mode", "version"], 5000),
    run("pjm", ["brief"], { cwd: RAIZ, timeout: 10000, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } })
      .then((r) => r.stdout.replace(/\x1b\[[0-9;]*m/g, ""), () => null),
  ]);
  let checks = null;
  try { checks = JSON.parse(doctor).agents[0].checks; } catch { /* sin doctor: avisosContextMode lo dice */ }
  const versiones = { plugin: versionPlugin(), cli: cli?.trim() || null, npm: npm?.trim() || null };
  const avisos = avisosContextMode({ checks, ...versiones });
  if (actualizarContextMode(actualizacionesContextMode(versiones))) {
    avisos.push("context-mode: actualizando en segundo plano (registro en ~/.cache/n8njuridico/ctx-actualizar.log); el plugin se aplica al reiniciar");
  }
  responder(respuestaInicio({ avisos, brief, estado: estadoDelRepo() }));
}

const denegar = (motivo) => responder({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: motivo } });
const contexto = (texto) => responder({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: texto } });

// En un subagente (trae agent_id) solo vale su propia transcripción: la consulta del padre no le sirve y, si falta la
// suya, se lee vacía para que D32 deniegue en vez de dejar pasar con aviso (propietario, 18/12).
function transcripcion(d) {
  if (d.agent_id === undefined) return fs.readFileSync(d.transcript_path, "utf8");
  const ruta = rutaTranscripcionSubagente(d);
  if (!ruta) return "";
  try { return fs.readFileSync(ruta, "utf8"); } catch { return ""; }
}

// Ruta real, sin enlaces simbólicos (de su antepasado existente más cercano).
function rutaReal(ruta) {
  let actual = path.resolve(ruta);
  const resto = [];
  for (;;) {
    try { return path.join(fs.realpathSync.native(actual), ...resto); } catch {
      const padre = path.dirname(actual);
      if (padre === actual) return path.resolve(ruta);
      resto.unshift(path.basename(actual));
      actual = padre;
    }
  }
}

// Lo que un subagente no hace nunca, aunque haya consultado: lanzar pnpm eval o codex.mjs lanzar, y escribir o comitear
// rutas protegidas del checkout principal (allí solo escribe Dirección). Fuera de RAIZ todo cuenta como no protegido.
function motivoSubagente(d, contexto) {
  if (d.agent_id === undefined) return null;
  // Lanzar se detecta como en el hilo principal: requiereAdvisor sin ninguna ruta protegida solo puede dar verdadero
  // por pnpm eval o codex.mjs lanzar. Tiene sus mismos límites (envoltorios de shell), escritos en gancho-advisor.md.
  const fuera = (ruta) => path.join("..fuera-del-principal", path.basename(ruta));
  const sinProtegidas = { ...contexto, rutaRelativa: fuera, rutasEnIndice: () => [], rutasCambiadas: () => [] };
  if (requiereAdvisor(d, sinProtegidas, null)) return "D32: pnpm eval y codex.mjs lanzar solo los lanza Dirección, no un subagente";
  const raiz = rutaReal(RAIZ);
  const dentro = (ruta) => {
    const r = rutaReal(ruta);
    return r === raiz || r.startsWith(raiz + path.sep);
  };
  const soloPrincipal = {
    ...contexto,
    rutaRelativa: (ruta) => dentro(ruta) ? path.relative(raiz, rutaReal(ruta)) : fuera(ruta),
    rutasEnIndice: (dir) => dentro(dir) ? contexto.rutasEnIndice(dir) : [],
    rutasCambiadas: (add, dirCommit) => dentro(add.cwd) ? contexto.rutasCambiadas(add, dirCommit) : [],
  };
  if (requiereAdvisor(d, soloPrincipal, null)) {
    return "D32: un subagente no escribe ni comitea rutas protegidas del checkout principal; trabaja en su worktree";
  }
  return null;
}

function archivoFallos(sessionId) {
  const nombre = createHash("sha256").update(sessionId).digest("hex");
  return path.join(os.homedir(), ".cache/n8njuridico/ganchos", `${nombre}.jsonl`);
}

function fallo(d) {
  if (d.tool_name !== "Bash" || !d.session_id) return;
  try {
    const clave = claveOrden(d.tool_input?.command, d.error);
    if (!clave) return;
    const { ultimaConsulta } = estadoAdvisor(transcripcion(d));
    const archivo = archivoFallos(d.session_id);
    fs.mkdirSync(path.dirname(archivo), { recursive: true, mode: 0o700 });
    const registro = { clave, ultimaConsulta, id: d.tool_use_id };
    fs.appendFileSync(archivo, JSON.stringify(registro) + "\n", { mode: 0o600 });
  } catch {
    responder({ systemMessage: "D32: no se pudo registrar el fallo. Comprueba la transcripción y la caché de ganchos." });
  }
}

function gitAdvisor(cwd, args) {
  return execFileSync("git", ["--no-optional-locks", ...args], { cwd, encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "pipe"] });
}

const ACCIONES_TRAS_TERCER_FALLO = new Set(["Bash", "Edit", "Write", "MultiEdit", "NotebookEdit", "Agent"]);

function commitEncargoLimpio(dir, tarjeta) {
  if (!/^[A-Za-z0-9._-]+$/.test(tarjeta)) return null;
  try {
    // Mismo recibo que reciboDe en codex.mjs, también si se reutilizó la tarjeta.
    const raiz = "docs/encargos/RECIBOS";
    const recibo = fs.readdirSync(path.join(dir, raiz)).filter((d) => d.endsWith(`_${tarjeta}`)).sort().at(-1);
    if (!recibo) return null;
    const ruta = `${raiz}/${recibo}/ENCARGO.md`;
    if (!fs.statSync(path.join(dir, ruta)).isFile()) return null;
    const cambios = gitAdvisor(dir, ["status", "--porcelain=v1", "--untracked-files=all", "--ignored", "--", ruta]);
    if (cambios) return null;
    return gitAdvisor(dir, ["log", "-1", "--format=%cI", "--", ruta]).trim();
  } catch {
    return null; // Sin prueba de un encargo limpio no se concede la excepción.
  }
}

function contextoAdvisor(cwd, home) {
  let worktrees;
  return {
    cwd,
    home,
    commitEncargoLimpio,
    rutaRelativa: (ruta) => {
      if (ruta.startsWith(RAIZ + path.sep)) return path.relative(RAIZ, ruta);
      worktrees ??= gitAdvisor(RAIZ, ["worktree", "list", "--porcelain", "-z"]).split("\0")
        .filter((campo) => campo.startsWith("worktree ")).map((campo) => campo.slice("worktree ".length))
        .sort((a, b) => b.length - a.length);
      const raiz = worktrees.find((dir) => ruta.startsWith(dir + path.sep));
      return raiz ? path.relative(raiz, ruta) : path.relative(RAIZ, ruta);
    },
    rutasEnIndice: (dir) => gitAdvisor(dir, ["diff", "--cached", "--no-renames", "--name-only", "-z"]).split("\0"),
    rutasCambiadas: ({ cwd: dir, rutas, soloRastreados }, dirCommit) => {
      if (gitAdvisor(dir, ["rev-parse", "--show-toplevel"]) !== gitAdvisor(dirCommit, ["rev-parse", "--show-toplevel"])) return [];
      const untracked = soloRastreados ? "--untracked-files=no" : "--untracked-files=all";
      return gitAdvisor(dir, ["status", "--porcelain=v1", "-z", "--no-renames", untracked, "--", ...rutas])
        .split("\0").map((entrada) => entrada.slice(3));
    },
  };
}

async function comprobarAdvisor(d) {
  const home = os.homedir();
  const contexto = contextoAdvisor(d.cwd || RAIZ, home);
  if (protegeDesactivacion(d, contexto)) {
    return { motivo: "D32: solo el propietario puede modificar advisor-off o su carpeta" };
  }
  try {
    const motivo = motivoSubagente(d, contexto);
    if (motivo) return { motivo };
  } catch {
    if (d.agent_id !== undefined) return { motivo: "D32: no se pudo comprobar la acción del subagente" };
  }
  try {
    fs.lstatSync(path.join(home, ".config/n8njuridico/advisor-off"));
    return { aviso: "D32: control del advisor en modo aviso por advisor-off." };
  } catch (error) {
    if (error.code !== "ENOENT") return { aviso: "D32: no se pudo comprobar advisor-off." };
  }
  let estado;
  try {
    estado = await resolverAdvisor(d, contexto, { leer: () => transcripcion(d) });
  } catch {
    if (d.agent_id !== undefined) return { motivo: "D32: no se pudo comprobar la consulta del subagente" };
    return { aviso: "D32: transcripción ausente o ilegible. Se permite continuar." };
  }
  try {
    if (d.session_id && ACCIONES_TRAS_TERCER_FALLO.has(d.tool_name)) {
      const archivo = archivoFallos(d.session_id);
      let historial = "";
      try { historial = fs.readFileSync(archivo, "utf8"); } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
      const clave = tercerFallo(historial, estado.ultimaConsulta);
      if (clave) return { motivo: `D32: tercer fallo de ${clave}; consulta al advisor` };
    }
    if (estado.errorIndice) throw estado.errorIndice;
    if (estado.requiereConsulta) return { motivo: "D32: consulta antes al advisor" };
    return {};
  } catch {
    if (d.agent_id !== undefined) return { motivo: "D32: no se pudo comprobar el estado del subagente" };
    return { aviso: "D32: no se pudo comprobar el estado de los fallos o del índice. Se permite continuar." };
  }
}

function avisoLecciones(d) {
  try {
    const rutas = rutasDeAccion({ cwd: RAIZ, ...d }, RAIZ);
    if (!rutas.length) return;
    const eventos = fs.readFileSync(path.join(RAIZ, ".projectmem/events.jsonl"), "utf8");
    const archivo = d.session_id && `${archivoFallos(d.session_id)}.lecciones`;
    // Dos PreToolUse simultáneos no deben anunciar los mismos ids.
    if (archivo) {
      fs.mkdirSync(path.dirname(archivo), { recursive: true });
      fs.mkdirSync(archivo + ".lock");
    }
    try {
      const guardado = archivo && fs.existsSync(archivo) ? JSON.parse(fs.readFileSync(archivo, "utf8")) : [];
      // Compatibilidad con la lista de ids de H15. Sin transcripción conservamos lo visto.
      const anterior = Array.isArray(guardado) ? { compactacion: null, ids: guardado } : guardado;
      let compactacion = anterior.compactacion;
      if (d.transcript_path) {
        try { compactacion = ultimaCompactacion(transcripcion(d)) ?? compactacion; }
        catch { /* La transcripción puede no estar disponible todavía. */ }
      }
      const vistas = new Set(compactacion === anterior.compactacion ? anterior.ids : []);
      const lecciones = leccionesPara(eventos, rutas, { vistas });
      if (!lecciones.length) return;
      if (archivo) {
        for (const { id } of lecciones) vistas.add(id);
        fs.writeFileSync(archivo, JSON.stringify({ compactacion, ids: [...vistas] }), { mode: 0o600 });
      }
      const lista = lecciones.map(({ tipo, texto }) => `- [${tipo}] ${texto}`);
      return [`Lecciones de projectmem para ${rutas.join(", ")}:`, ...lista].join("\n");
    } finally {
      if (archivo) fs.rmdirSync(archivo + ".lock");
    }
  } catch { /* La memoria es opcional y nunca bloquea una acción. */ }
}

async function bash(d) {
  const advisor = await comprobarAdvisor({ ...d, tool_name: "Bash" });
  if (advisor.motivo) return denegar(advisor.motivo);
  const r = evaluarBash(d.tool_input ?? {});
  if (r) return denegar(r.motivo);
  const avisos = [advisor.aviso, avisoLecciones({ ...d, tool_name: "Bash" })].filter(Boolean);
  if (avisos.length) contexto(avisos.join("\n\n"));
}

// D28: Agent, escritura y web. Antes de editar, pjm precheck se ejecuta solo y su aviso llega al contexto.
async function herramienta(d) {
  if (d.tool_name === "Bash") return bash(d);
  // context-mode es una segunda shell (14/12): D18 y el interruptor de D32 también valen para ctx_execute y ctx_batch.
  if (/__ctx_(execute|batch)$/.test(d.tool_name)) {
    const command = ordenDeHerramienta(d.tool_name, d.tool_input ?? {});
    const r = command && evaluarBashCodex({ command }, { cwd: d.cwd || RAIZ, home: os.homedir() });
    if (r) return denegar(r.motivo);
  }
  const advisor = await comprobarAdvisor(d);
  if (advisor.motivo) return denegar(advisor.motivo);
  const r = evaluarHerramienta(d);
  if (r?.decision === "deny") return denegar(r.motivo);
  const avisos = [advisor.aviso, r?.decision === "recordar" ? r.motivo : null, avisoLecciones(d)].filter(Boolean);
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
  const respuesta = motivoCierre({ rutas, lintOk });
  if (respuesta) responder(respuesta);
}

// D18 (Codex): Codex solo recibe las normas neutrales. Lo que no es Bash pasa sin respuesta.
async function codexInicio() {
  const brief = await run("pjm", ["brief"], { cwd: RAIZ, timeout: 10000, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } })
    .then((r) => r.stdout.replace(/\x1b\[[0-9;]*m/g, ""), () => null);
  // Codex (14/12): solo lo útil. Las prioridades están en la mesa; los planes enteros, en .projectmem/plan.md.
  responder(respuestaInicio({ avisos: [], brief: brief && briefCodex(brief), estado: estadoDelRepo({ conPlan: false }) }));
}

function codex(d) {
  const command = ordenDeHerramientaCodex(d.tool_name, d.tool_input ?? {});
  if (command === null) return;
  const r = evaluarBashCodex({ command }, { cwd: d.cwd || RAIZ, home: os.homedir() });
  if (r) denegar(r.motivo);
}

const acciones = { inicio, bash, herramienta, fallo, edicion, cierre, "codex-inicio": codexInicio, codex };
const accion = acciones[process.argv[2]];
if (!accion) { console.error("uso: node herramientas/gancho.mjs inicio|bash|herramienta|fallo|edicion|cierre"); process.exit(2); }
await accion(await entrada());
