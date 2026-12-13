#!/usr/bin/env node
// NUEVO-PORQUE: una sola verificación para pre-commit, pre-push y la CI (B3, B4, D16).
// Uso: node herramientas/verificar.mjs [todo]   todas las comprobaciones del checkout
//      node herramientas/verificar.mjs ci       todas las comprobaciones salvo Stryker
//      node herramientas/verificar.mjs mutaciones   solo Stryker con Postgres
//      node herramientas/verificar.mjs mutaciones-completas   regenera el incremental con Postgres
//      node herramientas/verificar.mjs push [--forzar-producto]   pre-push: lee de stdin los OID enviados
//      node herramientas/verificar.mjs commit   pre-commit: solo lo preparado (staged)
//      node herramientas/verificar.mjs producto <comando…>   uso interno de pnpm verificar con Postgres
// El formato del asunto lo comprueba commitlint en el gancho commit-msg (lefthook.yml).
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import {
  comprobacionesRepo, directorioVerificados, huellaProducto, huellaWeb, seleccionarComprobaciones, verificarProductoPush,
} from "./lib/verificar.mjs";

if (process.argv[2] !== "producto") ayudaSiSePide(import.meta.url);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_BYTES = 1024 * 1024;
const cargar = createRequire(import.meta.url);
const git = (...a) => execFileSync("git", ["-C", RAIZ, ...a], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const variablesGit = git("rev-parse", "--local-env-vars").trim().split("\n");
const entorno = { ...process.env };
for (const variable of variablesGit) delete entorno[variable];

function comprobarGit(cwd, env, ...args) {
  return execFileSync("git", args, { cwd, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function etapa(nombre, comprobar) {
  const inicio = performance.now();
  let estado = "fallo";
  fs.writeSync(1, `verificar: inicio ${nombre}\n`);
  try {
    const fallo = comprobar();
    if (!fallo) estado = "ok";
    return fallo;
  } finally {
    const segundos = ((performance.now() - inicio) / 1000).toFixed(2);
    fs.writeSync(1, `verificar: fin ${nombre} (${estado}, ${segundos} s)\n`);
  }
}

function paso(nombre, orden, args, cwd, env = entorno, stdio = "pipe") {
  const r = spawnSync(orden, args, { cwd, env, encoding: "utf8", stdio });
  if (r.error?.code === "ENOENT") return `${nombre}: no encuentro «${orden}» (instálalo; no se salta)`;
  return r.status === 0 ? null : `${nombre}: falla «${[orden, ...args].join(" ")}»\n${((r.stdout ?? "") + (r.stderr ?? "")).trim().slice(-2000)}`;
}

function prepararComprobacionesRepo({ cwd, envGit, staged, oid, bytesPreparados }) {
  const env = bytesPreparados ? { ...entorno, GIT_CEILING_DIRECTORIES: path.dirname(cwd) } : entorno;
  const { archivosGrandes, faltaDocumentacion } = cargar(path.join(cwd, "herramientas/lib/ganchos.mjs"));
  const gitCopia = (...args) => comprobarGit(cwd, envGit, ...args);
  const cambios = staged ? gitCopia("diff", "--cached", "--name-only", "-z").split("\0").filter(Boolean) : [];
  const rutas = (staged
    ? gitCopia("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z")
    : gitCopia("ls-files", "-z")).split("\0").filter(Boolean);
  const grandes = archivosGrandes(rutas.map((ruta) => ({
    ruta,
    bytes: bytesPreparados?.get(ruta) ?? fs.statSync(path.join(cwd, ruta), { throwIfNoEntry: false })?.size ?? 0,
  })), MAX_BYTES);
  const tests = fs.readdirSync(path.join(cwd, "herramientas/lib")).filter((f) => f.endsWith(".test.mjs"))
    .map((f) => path.join("herramientas/lib", f));
  const workflows = rutas.filter((r) => /^\.github\/workflows\/.+\.ya?ml$/.test(r));
  const md = rutas.filter((r) => r.endsWith(".md") && !r.startsWith("docs/encargos/RECIBOS/"));
  const locks = ["pnpm-lock.yaml", "web/pnpm-lock.yaml"].filter((ruta) =>
    rutas.includes(ruta) || (!staged && ruta === "pnpm-lock.yaml"));
  return {
    herramientas: () => paso("tests de herramientas", "node", ["--test", ...tests], cwd, env),
    saber: () => paso("lint de docs", "node", ["herramientas/saber.mjs", "lint"], cwd, envGit),
    gitleaks: () => paso("gitleaks", "gitleaks", ["git", ...(staged ? ["--staged"] : []),
      ...(oid ? [`--log-opts=${oid}`] : []), "--redact", "--no-banner", "."], cwd, envGit),
    tamaño: () => grandes.length ? `archivos de más de 1 MiB: ${grandes.join(", ")}` : null,
    documentacion: () => faltaDocumentacion(cambios)
      ? "el commit cambia herramientas, ganchos o config sin tocar docs/ ni CLAUDE.md (D21)" : null,
    actionlint: workflows.length ? () => paso("actionlint", "actionlint", workflows, cwd, env) : null,
    lychee: md.length ? () => paso("lychee (enlaces)", "lychee",
      ["--offline", "--no-progress", "--format", "compact", ...md], cwd, env) : null,
    osv: locks.length ? () => paso("osv-scanner", "osv-scanner",
      ["scan", ...locks.flatMap((ruta) => ["--lockfile", ruta])], cwd, env) : null,
  };
}

function ejecutarComprobaciones(nombres, comprobaciones) {
  return nombres.filter((nombre) => comprobaciones[nombre])
    .map((nombre) => etapa(nombre, comprobaciones[nombre])).filter(Boolean);
}

function tieneProducto(cwd) {
  const pkg = path.join(cwd, "package.json");
  return fs.existsSync(pkg) && JSON.parse(fs.readFileSync(pkg, "utf8")).scripts?.verificar;
}

const incremental = path.resolve(entorno.N8N_STRYKER_INCREMENTAL ||
  path.join(homedir(), ".local/state/n8njuridico/stryker/incremental.json"));
const sello = path.join(path.dirname(incremental), "sello-completa.json");

function tocaCompleta() {
  try {
    const { fecha, oid } = JSON.parse(fs.readFileSync(sello, "utf8"));
    const edad = Date.now() - Date.parse(fecha);
    return !(typeof fecha === "string" && edad >= 0 && edad <= 86_400_000 &&
      typeof oid === "string" && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(oid));
  } catch {
    return true;
  }
}

function mutaciones(oid, completa, env) {
  if (incremental === sello) throw new Error("El incremental y el sello deben ser archivos distintos");
  fs.mkdirSync(path.dirname(incremental), { recursive: true, mode: 0o700 });
  const args = ["mutar", "--incremental", "--incrementalFile", incremental];
  if (completa) args.push("--force");
  const resultado = spawnSync("pnpm", args, { cwd: RAIZ, env, stdio: "inherit" });
  if (resultado.error) throw resultado.error;
  if (resultado.status === 0 && completa) {
    const temporal = `${sello}.${randomUUID()}.tmp`;
    try {
      fs.writeFileSync(temporal, JSON.stringify({ oid, fecha: new Date().toISOString() }) + "\n",
        { flag: "wx", mode: 0o600 });
      fs.renameSync(temporal, sello);
    } finally {
      fs.rmSync(temporal, { force: true });
    }
  }
  return resultado.status ?? 1;
}

function prepararEntornoWeb(cwd) {
  const origen = entorno.N8N_WEB_ENV || path.resolve(
    git("rev-parse", "--path-format=absolute", "--git-common-dir").trim(), "../web/.env.local");
  let variables;
  try {
    variables = parseEnv(fs.readFileSync(origen, "utf8"));
  } catch {
    return "web: no se pudo leer el origen de N8N_WEB_ENV (por defecto web/.env.local del repositorio principal)";
  }
  const lineas = [];
  for (const clave of ["WEB_DATABASE_URL", "WEB_BOE_DATABASE_URL"]) {
    const valor = variables[clave];
    if (!valor?.trim() || /[\r\n"\\]/.test(valor)) return `web: falta ${clave} o es inválida en N8N_WEB_ENV`;
    lineas.push(`${clave}="${valor}"`);
  }
  const almacen = fs.mkdtempSync(path.join(path.dirname(cwd), "almacen-"));
  lineas.push(`WEB_ALMACEN_DIR="${almacen}"`);
  const web = path.join(cwd, "web");
  if (!fs.lstatSync(web).isDirectory()) return "web: se esperaba un directorio en la copia";
  fs.writeFileSync(path.join(web, ".env.local"), lineas.join("\n") + "\n", { flag: "wx", mode: 0o600 });
  return null;
}

function verificarWeb(cwd, env) {
  const fallo = prepararEntornoWeb(cwd);
  if (fallo) return fallo;
  // loadEnvFile respeta las variables heredadas. Las de la copia deben prevalecer.
  const entornoWeb = { ...env };
  for (const clave of Object.keys(entornoWeb)) {
    if (/^(WEB_|AUTH_|N8N_WEB_ENV$)/.test(clave)) delete entornoWeb[clave];
  }
  for (const orden of ["install", "typecheck", "lint", "test", "build"]) {
    const args = ["-C", "web", orden];
    if (orden === "install") args.push("--frozen-lockfile");
    const nombre = `web ${orden}`;
    const pesada = orden === "test" || orden === "build";
    // Los diagnósticos del proceso hijo pueden contener las URL.
    const error = etapa(nombre, () => pesada
      ? paso(nombre, "node", ["herramientas/pesado.mjs", "ejecutar", "--", "pnpm", ...args], cwd, entornoWeb, "ignore")
      : paso(nombre, "pnpm", args, cwd, entornoWeb, "ignore"));
    if (error) return error;
  }
  return null;
}

function verificarCopiaPreparada(contexto) {
  const { cwd, envGit, oid, staged } = contexto;
  const nombres = [...comprobacionesRepo];
  if (staged) nombres.splice(nombres.indexOf("actionlint"), 0, "documentacion");
  const fallos = ejecutarComprobaciones(nombres, prepararComprobacionesRepo(contexto));
  if (!oid) return fallos;

  const env = { ...entorno, GIT_CEILING_DIRECTORIES: path.dirname(cwd) };
  const gitCopia = (...args) => comprobarGit(cwd, envGit, ...args);
  const repoCorrecto = fallos.length === 0;
  const commit = gitCopia("cat-file", "-t", oid).trim() === "commit";

  function verificarParte(web, comprobar) {
    // Solo un commit con huella conocida puede reutilizar o publicar una marca.
    if (!commit) return comprobar();
    let huella;
    try {
      huella = web ? huellaWeb(gitCopia, oid) : huellaProducto(gitCopia, oid);
    } catch {
      console.warn("verificar: no se pudo calcular la huella, se comprueba sin marca");
      return comprobar();
    }
    return verificarProductoPush({
      directorio: directorioVerificados(), huella, oid, repoCorrecto, comprobar, web,
      forzar: contexto.forzar || (!web && tocaCompleta()),
    });
  }

  if (tieneProducto(cwd)) {
    const fallo = verificarParte(false, () => etapa("dependencias del árbol", () => paso("dependencias del árbol",
      "pnpm", ["install", "--frozen-lockfile"], cwd, env, "inherit"))
      ?? etapa("pnpm verificar", () => paso("pnpm verificar", "pnpm", ["verificar"],
        cwd, { ...env, N8N_STRYKER_OID: oid, N8N_STRYKER_INCREMENTAL: incremental }, "inherit")));
    if (fallo) fallos.push(fallo);
  }
  if (fs.existsSync(path.join(cwd, "web"))) {
    const fallo = verificarParte(true, () => verificarWeb(cwd, env));
    if (fallo) fallos.push(fallo);
  }
  return fallos;
}

function verificarCheckout(grupo) {
  const seleccion = seleccionarComprobaciones(grupo);
  const repo = seleccion.filter((nombre) => comprobacionesRepo.includes(nombre));
  const fallos = repo.length ? ejecutarComprobaciones(repo, prepararComprobacionesRepo({
    cwd: RAIZ, envGit: process.env, staged: false,
  })) : [];
  if (grupo === "todo" && !tieneProducto(RAIZ)) return fallos;

  for (const nombre of seleccion.filter((nombre) => !comprobacionesRepo.includes(nombre))) {
    const fallo = etapa(nombre, () => {
      if (["test:cobertura", "mutar"].includes(nombre)) {
        return paso(nombre, "node", ["herramientas/verificar.mjs", "producto", "pnpm", nombre], RAIZ, entorno, "inherit");
      }
      return paso(nombre, "pnpm", [nombre], RAIZ, entorno, "inherit");
    });
    if (fallo) return [...fallos, fallo];
  }
  return fallos;
}

// Lee blobs directamente: una copia de checkout aplicaría filtros y conversiones de fin de línea.
function materializarIndice(cwd, envGit) {
  const tamanos = new Map();
  const entradas = comprobarGit(cwd, envGit, "ls-files", "--stage", "-z").split("\0").filter(Boolean);
  for (let inicio = 0; inicio < entradas.length; inicio += 64) {
    const lote = entradas.slice(inicio, inicio + 64).map((entrada) => {
      const tab = entrada.indexOf("\t");
      const [modo, oid, etapa] = entrada.slice(0, tab).split(" ");
      const ruta = entrada.slice(tab + 1);
      if (etapa !== "0" || !["100644", "100755", "120000"].includes(modo)) {
        throw new Error(`el índice no contiene un archivo verificable para ${ruta}`);
      }
      return { modo, oid, ruta };
    });
    const salida = execFileSync("git", ["cat-file", "--batch"], {
      cwd, env: envGit, input: lote.map(({ oid }) => `${oid}\n`).join(""), maxBuffer: 128 * 1024 * 1024,
    });
    let cursor = 0;
    for (const { modo, oid, ruta } of lote) {
      const finCabecera = salida.indexOf(10, cursor);
      const [objeto, tipo, bytes] = salida.toString("utf8", cursor, finCabecera).split(" ");
      if (objeto !== oid || tipo !== "blob") throw new Error(`blob no disponible para ${ruta}`);
      const fin = finCabecera + 1 + Number(bytes);
      const contenido = salida.subarray(finCabecera + 1, fin);
      tamanos.set(ruta, contenido.length);
      const destino = path.join(cwd, ruta);
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      if (modo === "120000") fs.symlinkSync(contenido, destino);
      else fs.writeFileSync(destino, contenido, { mode: modo === "100755" ? 0o755 : 0o644 });
      cursor = fin + 1;
    }
  }
  return tamanos;
}

function limpiarCopiasAntiguas(temporales) {
  for (const entrada of fs.readdirSync(temporales, { withFileTypes: true })) {
    if (!entrada.isDirectory() || !/^verificar-[A-Za-z0-9]{6}$/.test(entrada.name)) continue;
    const anterior = path.join(temporales, entrada.name);
    const estado = fs.statSync(anterior, { throwIfNoEntry: false });
    if (estado && Date.now() - estado.mtimeMs > 86_400_000
      && fs.lstatSync(path.join(anterior, "arbol"), { throwIfNoEntry: false })?.isDirectory()) {
      fs.rmSync(anterior, { recursive: true, force: true });
    }
  }
}

function verificarCopia(oid, forzar) {
  const temporales = path.join(RAIZ, "tmp_codex/salidas");
  fs.mkdirSync(temporales, { recursive: true });
  limpiarCopiasAntiguas(temporales);
  const dir = fs.mkdtempSync(path.join(temporales, "verificar-"));
  const cwd = path.join(dir, "arbol");
  fs.mkdirSync(cwd);
  const envGit = {
    ...entorno,
    GIT_DIR: git("rev-parse", "--absolute-git-dir").trim(),
    GIT_INDEX_FILE: path.join(dir, "index"),
    GIT_WORK_TREE: cwd,
  };
  try {
    if (oid) {
      comprobarGit(cwd, envGit, "read-tree", oid);
    } else {
      const indice = git("rev-parse", "--path-format=absolute", "--git-path", "index").trim();
      fs.copyFileSync(indice, envGit.GIT_INDEX_FILE);
    }
    const bytesPreparados = materializarIndice(cwd, envGit);
    return verificarCopiaPreparada({ cwd, envGit, staged: !oid, oid, bytesPreparados, forzar });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function verificarPush(entrada, forzar) {
  const oids = new Set();
  for (const linea of entrada.trim().split("\n").filter(Boolean)) {
    const campos = linea.trim().split(/\s+/);
    const oid = campos[1];
    if (campos.length !== 4 || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(oid)) {
      throw new Error("entrada de pre-push inválida");
    }
    if (!/^0+$/.test(oid)) oids.add(git("rev-parse", "--verify", `${oid}^{commit}`).trim());
  }
  return [...oids].flatMap((oid) => verificarCopia(oid, forzar).map((fallo) => `${oid}: ${fallo}`));
}

const [orden = "todo", ...args] = process.argv.slice(2);
if (!["commit", "push", "todo", "ci", "mutaciones", "mutaciones-completas", "mutaciones-push", "producto"].includes(orden)) {
  console.error("uso: node herramientas/verificar.mjs [todo|ci|mutaciones|mutaciones-completas|commit|push]");
  process.exit(2);
}
try {
  if (orden === "mutaciones-completas") {
    const { entornoPostgres } = await import("./lib/postgres.mjs");
    process.exitCode = mutaciones(git("rev-parse", "HEAD").trim(), true, entornoPostgres(RAIZ, entorno));
  } else if (orden === "mutaciones-push") {
    // La copia carece de .git. El proceso padre ya preparó Postgres y resolvió el OID.
    if (!entorno.N8N_STRYKER_OID) throw new Error("Falta el commit del push");
    process.exitCode = mutaciones(entorno.N8N_STRYKER_OID, tocaCompleta(), entorno);
  } else if (orden === "producto") {
    const { entornoPostgres } = await import("./lib/postgres.mjs");
    const [comando, ...argumentos] = args;
    const env = entornoPostgres(RAIZ, entorno);
    const resultado = spawnSync(comando, argumentos, { cwd: RAIZ, env, stdio: "inherit" });
    if (resultado.error) throw resultado.error;
    process.exitCode = resultado.status ?? 1;
  } else {
    const fallos = orden === "push" ? verificarPush(fs.readFileSync(0, "utf8"), args.includes("--forzar-producto"))
      : orden === "commit" ? verificarCopia()
      : verificarCheckout(orden);
    for (const f of fallos) console.error(`verificar: ${f}`);
    if (!fallos.length) console.log(`verificar ${orden}: ok`);
    process.exitCode = fallos.length ? 1 : 0;
  }
} catch (error) {
  console.error(`verificar: ${error.message}`);
  process.exitCode = 1;
}
