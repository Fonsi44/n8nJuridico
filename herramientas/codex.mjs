#!/usr/bin/env node
// NUEVO-PORQUE: ciclo de encargos a Codex por el plugin oficial, con recibo y broker apagado (D7).
// Uso (desde la raíz del repo):
//   node herramientas/codex.mjs preparar <TARJETA> <slug>   worktree ../n8nJuridico-wt-<slug> + recibo con ENCARGO.md
//   node herramientas/codex.mjs comprobar <TARJETA>         secciones obligatorias y huecos
//   node herramientas/codex.mjs lanzar <TARJETA> [--timeout SEG]   modelo gpt-6.2-sol; esfuerzo según «Complejidad:» (D24)   (en segundo plano)
//   node herramientas/codex.mjs estado                      trabajos del plugin
//   node herramientas/codex.mjs cerrar <TARJETA>            quita worktree y rama (solo si ya está integrada)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { comprobarEncargo, componerPrompt, nombreRecibo, elegirVersion, lineasDiff, mcpActivos, esfuerzoDe, MODELO_CODEX } from "./lib/codex.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";

ayudaSiSePide(import.meta.url);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RECIBOS = path.join(RAIZ, "docs/encargos/RECIBOS");
const PLANTILLA = path.join(RAIZ, "docs/encargos/PLANTILLA_ENCARGO.md");
const PLUGIN = path.join(os.homedir(), ".claude/plugins/cache/openai-codex/codex");

const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" }).trim();
const ahora = () => new Date().toISOString();
const fallar = (msg, rc = 1) => { console.error(msg); process.exit(rc); };

function companion() {
  const version = fs.existsSync(PLUGIN) ? elegirVersion(fs.readdirSync(PLUGIN)) : null;
  if (!version) fallar(`no encuentro el plugin de Codex en ${PLUGIN}`);
  return path.join(PLUGIN, version, "scripts/codex-companion.mjs");
}

function reciboDe(tarjeta) {
  const dirs = fs.existsSync(RECIBOS) ? fs.readdirSync(RECIBOS).filter((d) => d.endsWith(`_${tarjeta}`)).sort() : [];
  if (!dirs.length) fallar(`no hay recibo para ${tarjeta}; usa «preparar»`);
  const dir = path.join(RECIBOS, dirs.at(-1));
  return { dir, inicio: JSON.parse(fs.readFileSync(path.join(dir, "INICIO.json"), "utf8")) };
}

function preparar(tarjeta, slug) {
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug ?? "")) fallar("slug no válido (minúsculas, dígitos y guiones)");
  const dir = path.join(RECIBOS, nombreRecibo(new Date(), tarjeta));
  if (fs.existsSync(dir)) fallar(`ya existe ${path.relative(RAIZ, dir)}`);
  if (git(RAIZ, "status", "--porcelain")) console.warn("aviso: hay cambios sin comitear; el worktree parte de HEAD y no los verá");
  const worktree = path.resolve(RAIZ, "..", `${path.basename(RAIZ)}-wt-${slug}`);
  const rama = `codex/${slug}`;
  const existe = git(RAIZ, "branch", "--list", rama) !== "";
  if (existe && !fs.existsSync(worktree)) fallar(`la rama ${rama} existe sin worktree; revísala a mano`);
  if (existe) console.log(`reencargo: reutilizo ${worktree} (rama ${rama})`);
  else git(RAIZ, "worktree", "add", "-b", rama, worktree, "HEAD");
  // En un reencargo la base es el punto de partida de la rama: el diff acumula todo lo hecho en ella.
  const base = existe ? git(RAIZ, "merge-base", "HEAD", rama) : git(RAIZ, "rev-parse", "HEAD");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "ENCARGO.md"), fs.readFileSync(PLANTILLA, "utf8").replaceAll("<<TARJETA>>", tarjeta));
  const inicio = { tarjeta, slug, worktree, rama, base_oid: base, creado_utc: ahora() };
  fs.writeFileSync(path.join(dir, "INICIO.json"), `${JSON.stringify(inicio, null, 2)}\n`);
  console.log(`recibo: ${path.relative(RAIZ, dir)}/ENCARGO.md (rellénalo)\nworktree: ${worktree} (rama ${rama})`);
}

function comprobar(tarjeta) {
  const { dir } = reciboDe(tarjeta);
  const problemas = comprobarEncargo(fs.readFileSync(path.join(dir, "ENCARGO.md"), "utf8"));
  for (const p of problemas) console.log(`- ${p}`);
  console.log(problemas.length ? "encargo NO listo" : "encargo listo");
  return problemas.length === 0;
}

async function apagarBroker(cwd, script) {
  const lib = await import(pathToFileURL(path.join(path.dirname(script), "lib/broker-lifecycle.mjs")).href);
  const sesion = lib.loadBrokerSession(cwd);
  if (!sesion) return false;
  if (sesion.endpoint) {
    await Promise.race([lib.sendBrokerShutdown(sesion.endpoint), new Promise((r) => setTimeout(r, 4000))]);
  }
  if (Number.isFinite(sesion.pid)) { try { process.kill(sesion.pid, "SIGTERM"); } catch { /* ya terminó */ } }
  lib.clearBrokerSession(cwd);
  return true;
}

function opcion(args, nombre) {
  const i = args.indexOf(nombre);
  return i >= 0 ? args[i + 1] : undefined;
}

async function lanzarEnCola(args) {
  if (process.env.N8N_PESADO_TITULAR) return lanzar(args[0], args.slice(1));
  const cola = path.join(RAIZ, "herramientas/pesado.mjs");
  const orden = [cola, "ejecutar", "--sin-estancado", "--max-min", "60", "--",
    process.execPath, fileURLToPath(import.meta.url), "lanzar", ...args];
  const hijo = spawn(process.execPath, orden, { stdio: "inherit" });
  process.exitCode = await new Promise((resolver, rechazar) => {
    hijo.once("error", rechazar);
    hijo.once("close", (codigo, senal) => resolver(codigo ?? (128 + os.constants.signals[senal])));
  });
}

async function ejecutarCompanion(orden, { cwd, log, timeout, script }) {
  const hijo = spawn(process.execPath, orden, { cwd, stdio: ["ignore", log, log] });
  let vencido = false;
  const terminar = () => hijo.kill("SIGTERM");
  const senales = ["SIGINT", "SIGTERM", "SIGHUP"];
  // El broker del plugin vive en otro grupo. Mantén vivo el coordinador para apagarlo.
  for (const senal of senales) process.on(senal, terminar);
  const reloj = setTimeout(() => { vencido = true; terminar(); }, timeout * 1000);
  try {
    const rc = await new Promise((resolver, rechazar) => {
      hijo.once("error", rechazar);
      hijo.once("close", (codigo, senal) => resolver(codigo ?? (128 + os.constants.signals[senal])));
    });
    clearTimeout(reloj);
    return { rc, vencido, brokerCerrado: await apagarBroker(cwd, script) };
  } finally {
    clearTimeout(reloj);
    for (const senal of senales) process.off(senal, terminar);
  }
}

async function lanzar(tarjeta, args) {
  if (!comprobar(tarjeta)) fallar("corrige el ENCARGO antes de lanzar");
  const { dir, inicio } = reciboDe(tarjeta);
  const mcp = JSON.parse(execFileSync("codex", ["mcp", "list", "--json"], { cwd: inicio.worktree, encoding: "utf8" }));
  const activos = mcpActivos(mcp);
  if (activos.length) fallar(`D22: el encargo debe ir sin MCP y hay activos (${activos.join(", ")}); revisa .codex/config.toml`);
  const script = companion();
  const encargo = fs.readFileSync(path.join(dir, "ENCARGO.md"), "utf8");
  const promptRuta = path.join(dir, "PROMPT.md");
  fs.writeFileSync(promptRuta, componerPrompt(encargo));
  fs.mkdirSync(path.join(inicio.worktree, "tmp_codex"), { recursive: true });
  const modelo = MODELO_CODEX;              // D24: siempre el mismo modelo
  const esfuerzo = esfuerzoDe(encargo);     // D24: según «Complejidad:» del encargo
  const timeout = Number(opcion(args, "--timeout") ?? 1800);
  const orden = [script, "task", "--write", "--cwd", inicio.worktree, "--prompt-file", promptRuta,
    "--model", modelo, "--effort", esfuerzo];

  const t0 = Date.now();
  const log = fs.openSync(path.join(dir, "codex_salida.log"), "w");
  const { rc, vencido, brokerCerrado } = await ejecutarCompanion(orden, {
    cwd: inicio.worktree, log, timeout, script,
  }).finally(() => fs.closeSync(log));

  const resultado = path.join(inicio.worktree, "tmp_codex/RESULTADO.md");
  if (fs.existsSync(resultado)) fs.copyFileSync(resultado, path.join(dir, "RESULTADO.md"));
  git(inicio.worktree, "add", "-A"); // tmp_codex/ ya está en .gitignore
  const diff = execFileSync("git", ["-C", inicio.worktree, "diff", "--cached", inicio.base_oid],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  fs.writeFileSync(path.join(dir, "codex.diff"), diff);
  const meta = {
    tarjeta, rama: inicio.rama, worktree: inicio.worktree, base_oid: inicio.base_oid,
    modelo, esfuerzo,
    exit: rc, vencido, segundos: Math.round((Date.now() - t0) / 1000), lineas_diff: lineasDiff(diff),
    resultado_md: fs.existsSync(resultado), broker_cerrado: brokerCerrado,
    encargo_sha256: createHash("sha256").update(encargo).digest("hex"), fin_utc: ahora(),
  };
  fs.writeFileSync(path.join(dir, "META.json"), `${JSON.stringify(meta, null, 2)}\n`);
  console.log(JSON.stringify(meta, null, 2));
  process.exitCode = rc;
}

function estado() {
  execFileSync("node", [companion(), "status", "--all"], { stdio: "inherit" });
}

function cerrar(tarjeta) {
  const { inicio } = reciboDe(tarjeta);
  const integrada = git(RAIZ, "branch", "--merged", "main", "--list", inicio.rama);
  if (!integrada) fallar(`${inicio.rama} no está integrada en main; no la cierro`);
  // projectmem regenera .projectmem/summary.md también en el worktree; es generado, se descarta antes de borrar.
  if (fs.existsSync(inicio.worktree)) git(inicio.worktree, "checkout", "--", ".projectmem/summary.md");
  if (fs.existsSync(inicio.worktree)) git(RAIZ, "worktree", "remove", inicio.worktree);
  git(RAIZ, "branch", "-d", inicio.rama);
  console.log(`cerrado: ${inicio.worktree} y ${inicio.rama}`);
}

const [orden, ...args] = process.argv.slice(2);
switch (orden) {
  case "preparar": preparar(args[0], args[1]); break;
  case "comprobar": process.exitCode = comprobar(args[0]) ? 0 : 1; break;
  case "lanzar": await lanzarEnCola(args); break;
  case "estado": estado(); break;
  case "cerrar": cerrar(args[0]); break;
  default: fallar("uso: node herramientas/codex.mjs preparar|comprobar|lanzar|estado|cerrar …", 2);
}
