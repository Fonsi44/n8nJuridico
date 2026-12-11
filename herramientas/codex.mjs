#!/usr/bin/env node
// NUEVO-PORQUE: ciclo de encargos a Codex por el plugin oficial, con recibo y broker apagado (D7).
// Uso (desde la raíz del repo):
//   node herramientas/codex.mjs preparar <TARJETA> <slug>   worktree ../n8nJuridico-wt-<slug> + recibo con ENCARGO.md
//   node herramientas/codex.mjs comprobar <TARJETA>         secciones obligatorias y huecos
//   node herramientas/codex.mjs lanzar <TARJETA> [--timeout SEG]   modelo gpt-6.2-sol; esfuerzo según «Complejidad:» (D24)   (en segundo plano)
//   node herramientas/codex.mjs estado                      trabajos del plugin
//   node herramientas/codex.mjs cerrar <TARJETA>            quita worktree y rama (solo si ya está integrada)
//   node herramientas/codex.mjs auditar                     prepara un encargo D33 de solo lectura y muestra cómo lanzarlo
//   node herramientas/codex.mjs auditado <hash>             avanza AUDITADO_HASTA si un recibo A<nn>-AUDITORIA verificado cubre el avance
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { comprobarEncargo, componerPrompt, nombreRecibo, elegirVersion, lineasDiff, mcpActivos, esfuerzoDe, MODELO_CODEX } from "./lib/codex.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { MARCA_AUDITORIA, RECIBO_AUDITORIA, leerMarcaAuditoria, commitsDelRango, esAncestro,
  pendientesDeAuditar, encargoAuditoria, exigirVerificacion } from "./lib/auditoria.mjs";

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

function preparar(tarjeta, slug, auditoria) {
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug ?? "")) fallar("slug no válido (minúsculas, dígitos y guiones)");
  const dir = path.join(RECIBOS, nombreRecibo(new Date(), tarjeta));
  if (fs.existsSync(dir)) fallar(`ya existe ${path.relative(RAIZ, dir)}`);
  if (git(RAIZ, "status", "--porcelain")) console.warn("aviso: hay cambios sin comitear; el worktree parte de HEAD y no los verá");
  const worktree = path.resolve(RAIZ, "..", `${path.basename(RAIZ)}-wt-${slug}`);
  const rama = `codex/${slug}`;
  const existe = git(RAIZ, "branch", "--list", rama) !== "";
  if (existe && auditoria) fallar(`la rama ${rama} ya existe; revisa el encargo de auditoría antes de repetirlo`);
  if (existe && !fs.existsSync(worktree)) fallar(`la rama ${rama} existe sin worktree; revísala a mano`);
  if (existe) console.log(`reencargo: reutilizo ${worktree} (rama ${rama})`);
  else git(RAIZ, "worktree", "add", "-b", rama, worktree, auditoria?.head ?? "HEAD");
  // En un reencargo la base es el punto de partida de la rama: el diff acumula todo lo hecho en ella.
  const base = existe ? git(RAIZ, "merge-base", "HEAD", rama) : git(RAIZ, "rev-parse", rama);
  fs.mkdirSync(dir, { recursive: true });
  const encargo = auditoria?.encargo ?? fs.readFileSync(PLANTILLA, "utf8").replaceAll("<<TARJETA>>", tarjeta);
  fs.writeFileSync(path.join(dir, "ENCARGO.md"), encargo);
  const inicio = { tarjeta, slug, worktree, rama, base_oid: base, creado_utc: ahora() };
  fs.writeFileSync(path.join(dir, "INICIO.json"), `${JSON.stringify(inicio, null, 2)}\n`);
  const instruccion = auditoria ? "" : " (rellénalo)";
  console.log(`recibo: ${path.relative(RAIZ, dir)}/ENCARGO.md${instruccion}\nworktree: ${worktree} (rama ${rama})`);
}

function recibosAuditoria() {
  return fs.readdirSync(RECIBOS, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory() && RECIBO_AUDITORIA.test(entrada.name))
    .map((entrada) => entrada.name);
}

function auditar() {
  const head = git(RAIZ, "rev-parse", "HEAD");
  const marca = leerMarcaAuditoria(RAIZ, head, { inicializar: true });
  const { pendientes } = pendientesDeAuditar(commitsDelRango(RAIZ, marca, head));
  if (!pendientes.length) {
    console.log("nada que auditar");
    return;
  }
  const ultimo = recibosAuditoria().reduce((maximo, dir) =>
    Math.max(maximo, Number(RECIBO_AUDITORIA.exec(dir)[2])), 0);
  const numero = String(ultimo + 1).padStart(2, "0");
  const tarjeta = `A${numero}-AUDITORIA`;
  const encargo = encargoAuditoria(tarjeta, marca, head, pendientes);
  const problemas = comprobarEncargo(encargo);
  if (problemas.length) fallar(problemas.join("\n"));
  preparar(tarjeta, `auditoria-a${numero}`, { head, encargo });
  console.log(`node herramientas/codex.mjs lanzar ${tarjeta}`);
}

function auditado(destino) {
  if (!/^[0-9a-f]{7,64}$/i.test(destino ?? "")) fallar("uso: node herramientas/codex.mjs auditado <hash>");
  const head = git(RAIZ, "rev-parse", "HEAD");
  const marca = leerMarcaAuditoria(RAIZ, head);
  const hash = git(RAIZ, "rev-parse", "--verify", `${destino}^{commit}`);
  if (!esAncestro(RAIZ, marca, hash) || !esAncestro(RAIZ, hash, head)) {
    fallar("el destino debe estar entre AUDITADO_HASTA y HEAD");
  }
  const recibos = recibosAuditoria().flatMap((nombre) => {
    const dir = path.join(RECIBOS, nombre);
    const revision = path.join(dir, "REVISION.md");
    const encargo = path.join(dir, "ENCARGO.md");
    if (!fs.existsSync(revision) || !fs.existsSync(encargo)) return [];
    return [{ revision: fs.readFileSync(revision, "utf8"), encargo: fs.readFileSync(encargo, "utf8") }];
  });
  const { pendientes } = pendientesDeAuditar(commitsDelRango(RAIZ, marca, hash));
  exigirVerificacion(hash, pendientes.map((commit) => commit.hash), recibos,
    (desde, hasta) => esAncestro(RAIZ, desde, hasta)
      ? commitsDelRango(RAIZ, desde, hasta).map((commit) => commit.hash)
      : []);
  const archivo = path.join(RAIZ, MARCA_AUDITORIA);
  const temporal = `${archivo}.lock`;
  const fd = fs.openSync(temporal, "wx");
  try {
    try {
      if (leerMarcaAuditoria(RAIZ, head) !== marca) throw new Error("AUDITADO_HASTA cambió; vuelve a ejecutar auditado");
      fs.writeFileSync(fd, `${hash}\n`);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temporal, archivo);
  } catch (error) {
    fs.rmSync(temporal, { force: true });
    throw error;
  }
  console.log(`AUDITADO_HASTA: ${hash}`);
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
  const modelo = MODELO_CODEX;              // D24: siempre el mismo modelo
  const esfuerzo = esfuerzoDe(encargo);     // D24: según «Complejidad:» del encargo
  const timeout = Number(opcion(args, "--timeout") ?? 1800);
  const orden = [script, "task", "--write", "--cwd", inicio.worktree, "--prompt-file", promptRuta,
    "--model", modelo, "--effort", esfuerzo];

  const temporal = path.join(inicio.worktree, "tmp_codex");
  fs.mkdirSync(temporal, { recursive: true });
  const bloqueo = path.join(temporal, ".lanzar.lock");
  fs.mkdirSync(bloqueo);
  try {
    fs.writeFileSync(promptRuta, componerPrompt(encargo));
    await ejecutarEncargo({ tarjeta, dir, inicio, encargo, orden, modelo, esfuerzo, timeout, script, temporal });
  } finally {
    fs.rmdirSync(bloqueo);
  }
}

async function ejecutarEncargo({ tarjeta, dir, inicio, encargo, orden, modelo, esfuerzo, timeout, script, temporal }) {
  const resultado = path.join(temporal, "RESULTADO.md");
  const entrega = path.join(dir, "RESULTADO.md");
  fs.rmSync(resultado, { force: true });
  fs.rmSync(entrega, { force: true });
  fs.rmSync(path.join(dir, "META.json"), { force: true });
  const t0 = Date.now();
  const log = fs.openSync(path.join(dir, "codex_salida.log"), "w");
  const { rc, vencido, brokerCerrado } = await ejecutarCompanion(orden, {
    cwd: inicio.worktree, log, timeout, script,
  }).finally(() => fs.closeSync(log));

  const estado = fs.lstatSync(resultado, { throwIfNoEntry: false });
  const resultadoActual = Boolean(estado?.isFile() && estado.mtimeMs > t0);
  if (resultadoActual) fs.copyFileSync(resultado, entrega);
  git(inicio.worktree, "add", "-A"); // tmp_codex/ ya está en .gitignore
  const diff = execFileSync("git", ["-C", inicio.worktree, "diff", "--cached", inicio.base_oid],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  fs.writeFileSync(path.join(dir, "codex.diff"), diff);
  const meta = {
    tarjeta, rama: inicio.rama, worktree: inicio.worktree, base_oid: inicio.base_oid,
    modelo, esfuerzo,
    exit: rc, vencido, segundos: Math.round((Date.now() - t0) / 1000), lineas_diff: lineasDiff(diff),
    resultado_md: resultadoActual, broker_cerrado: brokerCerrado,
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
  // No ocupa la cola: el encargo casi todo el tiempo espera a la API; su pnpm verificar sí pasa por ella.
  case "lanzar": await lanzar(args[0], args.slice(1)); break;
  case "estado": estado(); break;
  case "cerrar": cerrar(args[0]); break;
  case "auditar":
  case "auditado":
    try {
      if (orden === "auditar") auditar();
      else auditado(args[0]);
    } catch (error) {
      fallar(error.message);
    }
    break;
  default: fallar("uso: node herramientas/codex.mjs preparar|comprobar|lanzar|estado|cerrar|auditar|auditado …", 2);
}
