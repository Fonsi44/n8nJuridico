#!/usr/bin/env node
// NUEVO-PORQUE: ciclo de encargos a Codex por el plugin oficial, con recibo y broker apagado (D7).
// Uso (desde la raíz del repo):
//   node herramientas/codex.mjs preparar <TARJETA> <slug>   worktree ../n8nJuridico-trabajo/<slug> + recibo con ENCARGO.md
//   node herramientas/codex.mjs comprobar <TARJETA>         secciones, huecos, carril y archivos permitidos
//   node herramientas/codex.mjs carriles                   comprueba las rutas versionadas
//   node herramientas/codex.mjs lanzar <TARJETA> [--timeout SEG]   modelo y esfuerzo según «Complejidad:» (D24)   (en segundo plano)
//   node herramientas/codex.mjs estado                      trabajos del plugin
//   node herramientas/codex.mjs integrar <TARJETA>… [--autor-claude <ruta,ruta>]   verifica una vez e integra el lote
//   node herramientas/codex.mjs puntuar-web <web/ruta>…   exige el 85 % por archivo en HEAD
//   node herramientas/codex.mjs cerrar <TARJETA>            quita worktree y rama si está integrada, o si está devuelta y su recibo guarda todo su diff
//   node herramientas/codex.mjs auditar                     prepara un encargo D33 de solo lectura y muestra cómo lanzarlo
//   node herramientas/codex.mjs auditado <hash>             avanza AUDITADO_HASTA si un recibo A<nn>-AUDITORIA verificado cubre el avance
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { setImmediate } from "node:timers/promises";
import { createHash, randomUUID } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { leerTimeout, auditoriasPorCerrar, rutaWorktree, worktreeDeRama, comprobarEncargo, componerPrompt, motivoReutilizacion, nombreRecibo, elegirVersion, lineasDiff, problemaMcp, sincronizarConfigCodex, restaurarConfigCodex, esfuerzoDe,
  archivosDe, esAuditoria, esWeb, comprobarCarriles, modeloDe, localizarProcesos, terminarProcesos, motivoParaNoCerrarDevuelto } from "./lib/codex.mjs";
import { prepararEntornoWeb, entornoSinVariablesWeb, directorioVerificados, huellaProducto, huellaWeb } from "./lib/verificar.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { crearRelojDespierto, vigilarPlazo } from "./lib/reloj.mjs";
import { MARCA_AUDITORIA, RECIBO_AUDITORIA, leerMarcaAuditoria, commitsDelRango, esAncestro,
  bloqueoIntegracion, integracionActiva, tomarCerrojoIntegracion, recibosAuditoria, leerAuditorias, tandasPendientes,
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

function inicios() {
  return (fs.existsSync(RECIBOS) ? fs.readdirSync(RECIBOS, { withFileTypes: true }) : [])
    .filter((entrada) => entrada.isDirectory())
    .map((entrada) => path.join(RECIBOS, entrada.name, "INICIO.json"))
    .filter((archivo) => fs.existsSync(archivo))
    .map((archivo) => ({ ...JSON.parse(fs.readFileSync(archivo, "utf8")), dir: path.dirname(archivo) }));
}

function preparar(tarjeta, slug, auditoria) {
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug ?? "")) fallar("slug no válido (minúsculas, dígitos y guiones)");
  const dir = path.join(RECIBOS, nombreRecibo(new Date(), tarjeta));
  if (fs.existsSync(dir)) fallar(`ya existe ${path.relative(RAIZ, dir)}`);
  if (git(RAIZ, "status", "--porcelain")) console.warn("aviso: hay cambios sin comitear; el worktree parte de HEAD y no los verá");
  const rama = `codex/${slug}`;
  // Una rama viva conserva su carpeta (las anteriores al 14/12 siguen en ../n8nJuridico-wt-<slug>).
  const worktree = worktreeDeRama(git(RAIZ, "worktree", "list", "--porcelain"), rama) ?? rutaWorktree(RAIZ, slug);
  const existe = git(RAIZ, "branch", "--list", rama) !== "";
  if (existe && auditoria) fallar(`la rama ${rama} ya existe; revisa el encargo de auditoría antes de repetirlo`);
  if (existe && !fs.existsSync(worktree)) fallar(`la rama ${rama} existe sin worktree; revísala a mano`);
  if (existe) {
    const recibos = inicios();
    // Conserva los dos caracteres de estado que git() recortaría con trim().
    const sucio = execFileSync("git", ["-C", worktree, "status", "--porcelain"], { encoding: "utf8" });
    const motivo = motivoReutilizacion({ tarjeta, rama, recibos, sucio, worktree });
    if (motivo) fallar(motivo);
    console.log(`reencargo: reutilizo ${worktree} (rama ${rama})`);
  } else git(RAIZ, "worktree", "add", "-b", rama, worktree, auditoria?.head ?? "HEAD");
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

function auditar() {
  if (integracionActiva(RAIZ)) throw new Error("integrar en curso, espera a que termine antes de auditar");
  const head = git(RAIZ, "rev-parse", "HEAD");
  const marca = leerMarcaAuditoria(RAIZ, head, { inicializar: true });
  const { pendientes } = pendientesDeAuditar(commitsDelRango(RAIZ, marca, head));
  if (!pendientes.length) {
    console.log("nada que auditar");
    return;
  }
  const ultimo = recibosAuditoria(RAIZ).reduce((maximo, dir) =>
    Math.max(maximo, Number(RECIBO_AUDITORIA.exec(dir)[2])), 0);
  const numero = String(ultimo + 1).padStart(2, "0");
  const tarjeta = `A${numero}-AUDITORIA`;
  const encargo = encargoAuditoria(tarjeta, marca, head, pendientes, tandasPendientes(RAIZ));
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
  const recibos = leerAuditorias(RAIZ);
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
  // La marca ya está publicada: un recibo ilegible se avisa y no impide cerrar los demás (A16-04).
  const auditorias = recibosAuditoria(RAIZ).flatMap((nombre) => {
    const dir = path.join(RECIBOS, nombre);
    try {
      const archivo = path.join(dir, "INICIO.json");
      if (!fs.existsSync(archivo)) return [];
      const inicio = JSON.parse(fs.readFileSync(archivo, "utf8"));
      return [{ dir, revision: fs.existsSync(path.join(dir, "REVISION.md")), inicio, ...estadoWorktree(inicio) }];
    } catch (error) {
      console.warn(`no reviso ${nombre}: ${error.message}`);
      return [];
    }
  });
  for (const objetivo of auditoriasPorCerrar(auditorias)) {
    // Un worktree con cambios no se borra: git se niega y queda el aviso.
    try { retirar(objetivo); } catch (error) { console.warn(`no cierro ${objetivo.worktree}: ${error.message}`); }
  }
}

function estadoWorktree({ worktree, rama }) {
  const existe = fs.existsSync(worktree);
  let ramaActual = null;
  if (existe) {
    try { ramaActual = git(worktree, "rev-parse", "--abbrev-ref", "HEAD"); } catch { ramaActual = null; }
  }
  return {
    existe, ramaActual,
    integrada: git(RAIZ, "branch", "--merged", "main", "--list", rama) !== "",
    lanzando: existe && fs.existsSync(path.join(worktree, "tmp_codex", ".lanzar.lock")),
  };
}

// Se comprueba justo antes de borrar: la rama integrada, el worktree en esa rama y sin lanzar en curso (A16-01).
function retirar({ worktree, rama }) {
  const estado = estadoWorktree({ worktree, rama });
  if (!estado.integrada) throw new Error(`${rama} no está integrada en main`);
  if (estado.existe && estado.ramaActual !== rama) throw new Error(`${worktree} está en ${estado.ramaActual}, no en ${rama}`);
  if (estado.lanzando) throw new Error(`${worktree} tiene un lanzar en curso`);
  if (estado.existe) git(RAIZ, "worktree", "remove", worktree);
  git(RAIZ, "branch", "-d", rama);
  console.log(`cerrado: ${worktree} y ${rama}`);
}

function carriles() {
  const rutas = execFileSync("git", ["-C", RAIZ, "ls-files", "-z"], {
    encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
  }).split("\0").filter(Boolean);
  const fallos = comprobarCarriles(rutas);
  for (const fallo of fallos) console.log(fallo);
  console.log(`${rutas.length} rutas, ${fallos.length} sin asignación única`);
  if (fallos.length) process.exitCode = 1;
}

// Tras un reencargo solo el último recibo del worktree mantiene su reserva.
function archivosOcupados(actual) {
  const vivos = new Set(git(RAIZ, "worktree", "list", "--porcelain", "-z").split("\0")
    .filter((dato) => dato.startsWith("worktree ")).map((dato) => dato.slice(9)));
  vivos.delete(actual);
  const ultimos = new Map();
  for (const recibo of inicios()) {
    const { worktree, creado_utc } = recibo;
    if (!vivos.has(worktree) || !fs.existsSync(worktree)) continue;
    if (!ultimos.has(worktree) || creado_utc > ultimos.get(worktree).creado_utc) ultimos.set(worktree, recibo);
  }
  const ocupados = new Map();
  for (const { dir, tarjeta } of ultimos.values()) {
    if (esAuditoria(tarjeta)) continue;
    const texto = fs.readFileSync(path.join(dir, "ENCARGO.md"), "utf8");
    for (const ruta of archivosDe(texto)) ocupados.set(ruta, tarjeta);
  }
  return ocupados;
}

function comprobar(tarjeta) {
  const { dir, inicio } = reciboDe(tarjeta);
  const encargo = fs.readFileSync(path.join(dir, "ENCARGO.md"), "utf8");
  const ocupados = esAuditoria(tarjeta) ? new Map() : archivosOcupados(inicio.worktree);
  const problemas = comprobarEncargo(encargo, { tarjeta, ocupados });
  for (const p of problemas) console.log(`- ${p}`);
  console.log(problemas.length ? "encargo NO listo" : "encargo listo");
  return problemas.length ? null : { encargo, dir, inicio };
}

async function apagarProcesos(cwd, script, hijo) {
  const lib = await import(pathToFileURL(path.join(path.dirname(script), "lib/broker-lifecycle.mjs")).href);
  const sesion = lib.loadBrokerSession(cwd);
  if (!hijo && !sesion) return false;
  // Captura también los nietos antes de que la muerte de un padre los reasigne a otro proceso.
  const tienePidBroker = Number.isSafeInteger(sesion?.pid) && sesion.pid > 1;
  const procesos = localizarProcesos([hijo?.pid, sesion?.pid], tienePidBroker ? undefined : cwd);
  if (hijo) console.log(`corte de Codex en ${cwd}. Procesos: ${procesos.join(", ") || "ninguno"}`);
  else if (sesion?.endpoint) {
    let reloj;
    try {
      await Promise.race([lib.sendBrokerShutdown(sesion.endpoint), new Promise((resolver) => {
        reloj = setTimeout(resolver, 4000);
      })]);
    } catch (error) {
      console.warn(`falló el cierre por socket del bróker. ${error.message}`);
    } finally { clearTimeout(reloj); }
  }
  await terminarProcesos(procesos);
  if (sesion) lib.clearBrokerSession(cwd);
  return Boolean(sesion || hijo);
}

async function ejecutarCompanion(orden, { cwd, log, timeout, script, env }) {
  const hijo = spawn(process.execPath, orden, { cwd, env, stdio: ["ignore", log, log] });
  let vencido = false;
  let corte;
  let limpieza;
  const { promise: falloDeCorte, reject: rechazarCorte } = Promise.withResolvers();
  const terminar = () => {
    corte ??= (limpieza ??= apagarProcesos(cwd, script, hijo));
    corte.catch(rechazarCorte);
  };
  const senales = ["SIGINT", "SIGTERM", "SIGHUP"];
  for (const senal of senales) process.on(senal, terminar);
  // El plazo cuenta solo tiempo despierto: con el Mac suspendido Node sigue contando (lib/reloj.mjs).
  const despierto = crearRelojDespierto();
  const plazo = vigilarPlazo(timeout * 1000, () => { vencido = true; terminar(); }, { despierto, periodo: 1000 });
  try {
    const fin = new Promise((resolver, rechazar) => {
      hijo.once("error", rechazar);
      hijo.once("close", (codigo, senal) => resolver(codigo ?? (128 + os.constants.signals[senal])));
    });
    const rc = await Promise.race([fin, falloDeCorte]);
    plazo.cancelar();
    // Un cierre entre la última revisión y el plazo no se acredita como puntual (#0074).
    if (!vencido && despierto() >= timeout * 1000) vencido = true;
    const brokerCerrado = await (limpieza ??= apagarProcesos(cwd, script));
    return { rc: rc || (corte ? 1 : 0), vencido, brokerCerrado, segundosDespierto: Math.round(despierto() / 1000) };
  } finally {
    plazo.cancelar();
    for (const senal of senales) process.off(senal, terminar);
  }
}

async function lanzar(tarjeta, args) {
  let timeout;
  try { timeout = leerTimeout(args); } catch (error) { fallar(error.message); } // antes de crear nada (#0072)
  const listo = comprobar(tarjeta);
  if (!listo) fallar("corrige el ENCARGO antes de lanzar");
  const { dir, inicio, encargo } = listo;
  sincronizarConfigCodex(git, inicio.worktree, RAIZ); // D22: context-mode aislado también en worktrees antiguos
  const mcp = JSON.parse(execFileSync("codex", ["mcp", "list", "--json"], { cwd: inicio.worktree, encoding: "utf8" }));
  const problema = problemaMcp(mcp);
  if (problema) fallar(`${problema}; revisa .codex/config.toml`);
  const script = companion();
  const promptRuta = path.join(dir, "PROMPT.md");
  const modelo = modeloDe(encargo);        // D24: sol para baja y media, astra para alta y muy alta
  const esfuerzo = esfuerzoDe(encargo);     // D24: según «Complejidad:» del encargo
  const orden = [script, "task", "--write", "--cwd", inicio.worktree, "--prompt-file", promptRuta,
    "--model", modelo, "--effort", esfuerzo];

  const temporal = path.join(inicio.worktree, "tmp_codex");
  fs.mkdirSync(temporal, { recursive: true });
  const bloqueo = path.join(temporal, ".lanzar.lock");
  fs.mkdirSync(bloqueo);
  try {
    const base = git(inicio.worktree, "merge-base", "HEAD", "refs/heads/main");
    fs.writeFileSync(promptRuta, componerPrompt(encargo));
    await ejecutarEncargo({ tarjeta, dir, inicio, base, encargo, orden, modelo, esfuerzo, timeout, script, temporal, bloqueo });
  } finally {
    fs.rmSync(bloqueo, { recursive: true, force: true });
  }
}

async function ejecutarConEntorno(orden, opciones, bloqueo, web) {
  if (!web) return ejecutarCompanion(orden, opciones);
  const error = prepararEntornoWeb(opciones.cwd, bloqueo);
  if (error) throw new Error(error);
  try {
    return await ejecutarCompanion(orden, { ...opciones, env: entornoSinVariablesWeb(process.env) });
  } finally {
    // Retirar antes de git add, incluso si el encargo cambió .gitignore.
    fs.rmSync(path.join(opciones.cwd, "web/.env.local"), { force: true });
  }
}

async function ejecutarEncargo({ tarjeta, dir, inicio, base, encargo, orden, modelo, esfuerzo, timeout, script, temporal, bloqueo }) {
  const resultado = path.join(temporal, "RESULTADO.md");
  const entrega = path.join(dir, "RESULTADO.md");
  fs.rmSync(resultado, { force: true });
  fs.rmSync(entrega, { force: true });
  fs.rmSync(path.join(dir, "META.json"), { force: true });
  const t0 = Date.now();
  const log = fs.openSync(path.join(dir, "codex_salida.log"), "w");
  const opciones = { cwd: inicio.worktree, log, timeout, script };
  const { rc, vencido, brokerCerrado, segundosDespierto } = await ejecutarConEntorno(orden, opciones, bloqueo, esWeb(encargo))
    .finally(() => fs.closeSync(log));

  const estado = fs.lstatSync(resultado, { throwIfNoEntry: false });
  const resultadoActual = Boolean(estado?.isFile() && estado.mtimeMs > t0);
  if (resultadoActual) fs.copyFileSync(resultado, entrega);
  git(inicio.worktree, "add", "-A"); // tmp_codex/ ya está en .gitignore
  const diff = diffDelIndice(inicio.worktree, base);
  fs.writeFileSync(path.join(dir, "codex.diff"), diff);
  const meta = {
    tarjeta, rama: inicio.rama, worktree: inicio.worktree, base_oid: base,
    modelo, esfuerzo,
    exit: rc, vencido, segundos: Math.round((Date.now() - t0) / 1000), segundos_despierto: segundosDespierto, lineas_diff: lineasDiff(diff.toString("utf8")),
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

// Una sola fuente para codex.diff: lo que lanzar guarda y lo que cerrar compara.
// En bytes (Buffer), nunca como texto: un byte que no es UTF-8 se perdería al guardarlo y al compararlo (A20-01).
function diffDelIndice(worktree, base) {
  return execFileSync("git", ["-C", worktree, "diff", "--cached", base], { maxBuffer: 64 * 1024 * 1024 });
}

function cerrar(tarjeta) {
  const { dir, inicio } = reciboDe(tarjeta);
  const archivo = path.join(dir, "REVISION.md");
  const revision = fs.existsSync(archivo) ? fs.readFileSync(archivo, "utf8") : "";
  if (/^integrar la rama: NO[ \t]*$/m.test(revision)) return cerrarDevuelto(tarjeta, dir, inicio, revision);
  try { retirar(inicio); } catch (error) { fallar(`no cierro ${tarjeta}: ${error.message}`); }
}

// Un devuelto guarda su trabajo en codex.diff; se retira a la fuerza solo si el recibo lo conserva entero.
function cerrarDevuelto(tarjeta, dir, { worktree, rama, base_oid: base }, revision) {
  const estado = estadoWorktree({ worktree, rama });
  const ultimo = inicios().filter((i) => i.worktree === worktree).map((i) => i.dir).sort().at(-1);
  const porcelana = estado.existe
    ? execFileSync("git", ["-C", worktree, "status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" }) : "";
  const reciboDiff = path.join(dir, "codex.diff");
  const motivo = motivoParaNoCerrarDevuelto({
    revision,
    diffRecibo: fs.existsSync(reciboDiff) ? fs.readFileSync(reciboDiff) : null,
    diffWorktree: estado.existe ? diffDelIndice(worktree, base) : Buffer.alloc(0),
    fueraDelIndice: porcelana.split("\n").filter((linea) => linea && linea[1] !== " ").length,
    ramaEnMain: git(RAIZ, "rev-list", "--count", `main..${rama}`) === "0",
    esUltimoRecibo: ultimo === dir,
    lanzando: estado.lanzando,
  });
  if (motivo) fallar(`no cierro ${tarjeta}: ${motivo}`);
  if (estado.existe) git(RAIZ, "worktree", "remove", "--force", worktree);
  git(RAIZ, "branch", "-D", rama);
  console.log(`cerrado (devuelto; su trabajo queda en ${path.relative(RAIZ, reciboDiff)}): ${worktree} y ${rama}`);
}

function revisionParaIntegrar(tarjeta, dir) {
  const archivo = path.join(dir, "REVISION.md");
  const existe = fs.existsSync(archivo);
  const revision = existe ? fs.readFileSync(archivo, "utf8") : "";
  const bloque = /^## Commit[ \t]*\r?\n([\s\S]*?)(?=^#{1,2} |(?![\s\S]))/m.exec(revision)?.[1].trim();
  if (!bloque) {
    const meta = fs.readFileSync(path.join(dir, "META.json"), "utf8");
    const resultado = fs.readFileSync(path.join(dir, "RESULTADO.md"), "utf8");
    const evidencia = `${meta.trim()}\n\n${resultado.trim()}`.split("\n").map((linea) => `> ${linea}`).join("\n");
    const borrador = `## Commit\n\n${tarjeta}: <<asunto por completar>>\n\n<<Por qué, qué y cómo se probó.>>\n\n## Evidencia del encargo\n\n${evidencia}\n`;
    if (!existe) {
      fs.writeFileSync(archivo, `# Revisión de ${tarjeta}\n\nintegrar la rama: NO\n\nAprendido: nada nuevo\n\n${borrador}`, { flag: "wx" });
    } else if (!/^## Commit[ \t]*\r?$/m.test(revision)) {
      fs.appendFileSync(archivo, `\n\n${borrador}`);
    } else {
      fs.writeFileSync(archivo, revision.replace(/^## Commit[^\S\n]*\n(?:[ \t]*\r?\n)*/m, `${borrador}\n`));
    }
    throw new Error(`${tarjeta}: completa el borrador de ${archivo}`);
  }
  const veredictos = revision.match(/^integrar la rama:[^\r\n]*$/gm) ?? [];
  if (veredictos.length !== 1 || veredictos[0].trim() !== "integrar la rama: SÍ" || /<<[^>]*>>/.test(bloque)) {
    throw new Error(`${tarjeta}: completa REVISION.md con «integrar la rama: SÍ» y el mensaje de commit`);
  }
  if (/^Autor-(?:codigo|claude):/im.test(bloque)) {
    throw new Error(`${tarjeta}: los trailers de autoría los añade integrar`);
  }
  const [asunto, ...lineas] = bloque.split(/\r?\n/);
  const cuerpo = lineas.join("\n").trim();
  return [asunto, cuerpo].filter(Boolean).join("\n\n");
}

const RESUMEN = ".projectmem/summary.md";
const cambiosEn = (cwd, base, punta) => git(cwd, "diff", "--name-only", "--no-renames", "-z", base, punta).split("\0").filter(Boolean);

function prepararIntegracion(tarjeta, main, autorClaude, temporal, indice) {
  const { dir, inicio: { worktree, rama } } = reciboDe(tarjeta);
  const mensaje = revisionParaIntegrar(tarjeta, dir);
  const comun = (cwd) => git(cwd, "rev-parse", "--path-format=absolute", "--git-common-dir");
  if (!rama.startsWith("codex/") || comun(worktree) !== comun(RAIZ) || git(worktree, "symbolic-ref", "--short", "HEAD") !== rama) {
    throw new Error(`${tarjeta}: el worktree no tiene activa su rama ${rama} del proyecto`);
  }
  const head = git(worktree, "rev-parse", "HEAD");
  const anterior = !esAncestro(RAIZ, head, main);
  if (anterior && git(worktree, "log", "-1", "--format=%B").split(/\n\nAutor-codigo: codex(?:\n|$)/)[0] !== mensaje) {
    throw new Error(`${tarjeta}: hay commits previos sin integrar en ${rama}`);
  }
  const base = anterior ? git(worktree, "rev-parse", "HEAD^") : head;
  const rutas = new Set([
    ...cambiosEn(worktree, base, head),
    ...git(worktree, "diff", "--name-only", "--no-renames", "-z", "HEAD").split("\0"),
    ...git(worktree, "ls-files", "--others", "--exclude-standard", "-z").split("\0"),
  ]);
  for (const config of ["stryker.config.json", "web/stryker.config.json"]) {
    if (rutas.has(config)) throw new Error(`${tarjeta}: ${config} está reservado al coordinador`);
  }
  const autoria = autorClaude.filter((ruta) => rutas.has(ruta) && ruta !== RESUMEN);
  const trailers = ["Autor-codigo: codex"];
  if (autoria.length) trailers.push(`Autor-claude: ${autoria.join(", ")}`);
  const texto = `${mensaje}\n\n${trailers.join("\n")}\n`;
  const archivo = path.join(temporal, `mensaje-${indice}.txt`);
  fs.writeFileSync(archivo, texto);
  const validacion = spawnSync("pnpm", ["exec", "commitlint", "--edit", archivo], { cwd: worktree, stdio: "inherit" });
  if (validacion.status !== 0) throw new Error(`${tarjeta}: falla commitlint (${validacion.error?.message ?? validacion.status})`);
  return { tarjeta, rama, worktree, base, anterior, archivo, texto, autoria };
}

function aplicarTarjeta(plan, punta) {
  const { tarjeta, worktree, base, anterior, archivo, texto } = plan;
  restaurarConfigCodex(git, worktree); // la copia de lanzar no entra en el commit ni bloquea el rebase
  // En las ramas actuales summary.md está ignorado. Solo restaura si la rama lo versiona.
  if (git(worktree, "ls-tree", "--name-only", "HEAD", "--", RESUMEN)) {
    git(worktree, "restore", "--source=HEAD", "--staged", "--worktree", "--", RESUMEN);
  }
  git(worktree, "add", "-A");
  try {
    if (!anterior) git(worktree, "commit", "--cleanup=verbatim", "--file", archivo);
    else if (git(worktree, "diff", "--cached", "--name-only") || git(worktree, "log", "-1", "--format=%B") !== texto.trim()) {
      throw new Error("el reintento requiere el mismo commit y un worktree limpio");
    }
  } catch (error) {
    throw new Error(`${tarjeta}: falla el commit. ${error.message}`);
  }
  // Solo rebasa el commit de esta tarjeta. Un reintento puede elegir un subconjunto del lote anterior.
  try {
    git(worktree, "rebase", "--onto", punta, base);
  } catch (error) {
    for (const dir of ["rebase-merge", "rebase-apply"]) {
      if (fs.existsSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", dir))) {
        git(worktree, "rebase", "--abort");
        break;
      }
    }
    throw new Error(`${tarjeta}: falla el rebase sobre ${punta}. ${error.message}`);
  }
  return git(worktree, "rev-parse", "HEAD");
}

function verificarPunta(temporal, punta, main, { forzar = false, soloWeb = false } = {}) {
  // verificar push destruye su copia del árbol al salir. Conserva el informe justo
  // después de la única llamada a pnpm verificar, en el mismo directorio que la produjo.
  const informe = path.join(temporal, "mutation.json");
  fs.writeFileSync(path.join(temporal, "pnpm"), `#!/bin/sh
PATH="$N8N_INTEGRAR_PATH"
export PATH
pnpm "$@" || exit $?
if [ "$#" -eq 1 ] && [ "$1" = verificar ] && [ -f reports/mutation/mutation.json ]; then
  cp reports/mutation/mutation.json "$N8N_INTEGRAR_INFORME"
fi
`, { mode: 0o700 });
  const args = ["herramientas/verificar.mjs", "push"];
  if (forzar) args.push("--forzar-producto");
  const registro = fs.openSync(path.join(temporal, "verificar.log"), "w");
  let verificacion;
  try {
    verificacion = spawnSync(process.execPath, args, {
      cwd: RAIZ,
      env: { ...process.env, PATH: `${temporal}${path.delimiter}${process.env.PATH}`,
        N8N_INTEGRAR_PATH: process.env.PATH, N8N_INTEGRAR_INFORME: informe },
      input: `refs/heads/main ${punta} refs/heads/main ${main}\n`,
      stdio: ["pipe", registro, "inherit"],
    });
  } finally {
    fs.closeSync(registro);
  }
  const salida = fs.readFileSync(path.join(temporal, "verificar.log"), "utf8");
  process.stdout.write(salida);
  if (verificacion.status !== 0) {
    throw new Error(`falla verificar push (${verificacion.error?.message ?? verificacion.status}); revisa la comprobación indicada arriba`);
  }
  if (fs.existsSync(informe)) return JSON.parse(fs.readFileSync(informe, "utf8"));
  if (soloWeb) return null;
  if (!forzar && /^producto ya verificado en (?:[a-f0-9]{40}|[a-f0-9]{64})$/m.test(salida)) return null;
  throw new Error("verificar push no produjo el informe JSON de Stryker");
}

const gitArbol = (...args) => execFileSync("git", args, {
  cwd: RAIZ, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
});

function rutasDePunta(punta, cambios, prefijo = "", exigirPresentes = false) {
  const finales = new Set(gitArbol("ls-tree", "-r", "--name-only", "-z", punta).split("\0"));
  if (exigirPresentes) {
    for (const { rutas } of cambios) {
      for (const ruta of rutas) if (!finales.has(ruta)) throw new Error(`${ruta} no existe en HEAD`);
    }
  }
  const config = prefijo + "stryker.config.json";
  if (!finales.has(config)) throw new Error(`falta ${config} en la punta`);
  const { mutate } = JSON.parse(gitArbol("show", `${punta}:${config}`));
  return mutacion.rutasPuntuables(cambios, finales, mutate, prefijo);
}

function leerPuntuaciones(archivo) {
  try { return JSON.parse(fs.readFileSync(archivo, "utf8")); } catch { /* Se vuelve a verificar. */ }
}

function guardarPuntuaciones(archivo, puntuaciones) {
  const provisional = `${archivo}.${randomUUID()}.tmp`;
  try {
    fs.mkdirSync(path.dirname(archivo), { recursive: true, mode: 0o700 });
    fs.writeFileSync(provisional, JSON.stringify(puntuaciones), { flag: "wx", mode: 0o600 });
    fs.renameSync(provisional, archivo);
  } catch (error) {
    console.warn(`integrar: no se pudieron guardar las puntuaciones (${error.message})`);
    try { fs.rmSync(provisional, { force: true }); } catch { /* No se publicó la caché. */ }
  }
}

function verificarNucleo(temporal, punta, main, cambios, { soloWeb }) {
  const rutas = rutasDePunta(punta, cambios);
  const archivo = path.join(directorioVerificados(), `${huellaProducto(gitArbol, punta)}.stryker.json`);
  let informe = verificarPunta(temporal, punta, main, { soloWeb });
  if (informe === null) {
    if (!rutas.length) return;
    const guardadas = leerPuntuaciones(archivo);
    if (guardadas && rutas.every(({ ruta }) => Object.hasOwn(guardadas, ruta) && mutacion.puntuacionValida(guardadas[ruta]))) {
      mutacion.comprobarPuntuaciones(rutas, guardadas);
      return;
    }
    informe = verificarPunta(temporal, punta, main, { forzar: true });
  }
  const puntuaciones = mutacion.extraerPuntuaciones(informe);
  guardarPuntuaciones(archivo, puntuaciones);
  mutacion.comprobarPuntuaciones(rutas, puntuaciones);
}

function mutarWeb(punta, patrones) {
  const salidas = path.join(RAIZ, "tmp_codex/salidas");
  fs.mkdirSync(salidas, { recursive: true });
  const dir = fs.mkdtempSync(path.join(salidas, "mutar-web-"));
  const cwd = path.join(dir, "arbol");
  try {
    fs.mkdirSync(cwd);
    const env = entornoSinVariablesWeb(process.env);
    for (const variable of gitArbol("rev-parse", "--local-env-vars").trim().split("\n")) delete env[variable];
    const indice = { cwd: RAIZ, env: { ...env, GIT_INDEX_FILE: path.join(dir, "index") } };
    execFileSync("git", ["read-tree", punta], indice);
    execFileSync("git", ["checkout-index", "--all", `--prefix=${cwd}/`], indice);
    const fallo = prepararEntornoWeb(cwd, dir);
    if (fallo) throw new Error(fallo);
    // Como en verificarWeb, los diagnósticos de los hijos pueden incluir URL privadas.
    const opciones = { cwd, env, stdio: "ignore" };
    const instalar = spawnSync("pnpm", ["-C", "web", "install", "--frozen-lockfile"], opciones);
    if (instalar.status !== 0) throw new Error("web: falla pnpm install --frozen-lockfile");
    const informe = path.join(cwd, "web/reports/mutation/mutation.json");
    fs.rmSync(informe, { force: true });
    const paso = spawnSync(process.execPath, ["herramientas/pesado.mjs", "ejecutar", "--",
      "pnpm", "-C", "web", "mutar", "--mutate", patrones.join(",")], opciones);
    // Stryker puede salir con 1 por el umbral agregado. Solo decide el informe de esta pasada.
    if (!fs.existsSync(informe)) throw new Error(`web: Stryker no produjo informe (${paso.error?.message ?? paso.signal ?? paso.status})`);
    return JSON.parse(fs.readFileSync(informe, "utf8"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function verificarWeb(punta, cambios, { exigirPresentes = false } = {}) {
  const rutas = rutasDePunta(punta, cambios, "web/", exigirPresentes);
  if (!rutas.length) return;
  const archivo = (huella) => path.join(directorioVerificados(), `web-${huella}.stryker.json`);
  mutacion.puntuarWeb(rutas, huellaWeb(gitArbol, punta), {
    leer: (huella) => leerPuntuaciones(archivo(huella)),
    guardar: (huella, datos) => guardarPuntuaciones(archivo(huella), datos),
    mutar: (patrones) => mutarWeb(punta, patrones),
  });
}

function puntuarHead(rutas) {
  if (!rutas.length || rutas.some((ruta) => !ruta.startsWith("web/"))) {
    throw new Error("uso: node herramientas/codex.mjs puntuar-web <web/ruta>…");
  }
  const punta = git(RAIZ, "rev-parse", "HEAD");
  verificarWeb(punta, [{ tarjeta: "HEAD", rutas }], { exigirPresentes: true });
}

const cambiosVersionados = () => git(RAIZ, "status", "--porcelain", "--untracked-files=no", "--",
  ".", ":(exclude)docs/encargos/RECIBOS/");

async function integrar(args) {
  const candado = path.join(RAIZ, "tmp_codex/salidas/.integrar.lock");
  const liberar = tomarCerrojoIntegracion(bloqueoIntegracion(RAIZ), candado);
  try {
    await integrarTarjetas(args, candado);
  } finally {
    // Los hijos síncronos pueden haber diferido la entrega de una señal.
    await setImmediate();
    liberar();
  }
}

async function integrarTarjetas(args, candado) {
  const opcionAutor = args.indexOf("--autor-claude");
  const tarjetas = opcionAutor < 0 ? args : args.slice(0, opcionAutor);
  const rutas = opcionAutor < 0 ? [] : args[opcionAutor + 1]?.split(",").map((ruta) => ruta.trim());
  if (!tarjetas.length || new Set(tarjetas).size !== tarjetas.length || tarjetas.some((t) => !/^[A-Z0-9][A-Z0-9-]{1,39}$/.test(t)) ||
      (opcionAutor >= 0 && (args.length !== opcionAutor + 2 || !rutas?.every((ruta) => ruta && !/[\r\n]/.test(ruta))))) {
    throw new Error("uso: node herramientas/codex.mjs integrar <TARJETA>… [--autor-claude <ruta,ruta>]");
  }
  if (git(RAIZ, "symbolic-ref", "--short", "HEAD") !== "main" || cambiosVersionados()) {
    throw new Error("integrar requiere main activo y limpio de cambios versionados");
  }
  const main = git(RAIZ, "rev-parse", "HEAD");
  fs.mkdirSync(path.dirname(candado), { recursive: true });
  try {
    fs.mkdirSync(candado);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    fs.rmSync(candado, { recursive: true, force: true });
    console.error(`directorio huérfano de integrar (${candado}) retirado`);
    fs.mkdirSync(candado);
  }
  await integrarLote(tarjetas, main, rutas, candado);
}

async function integrarLote(tarjetas, main, rutas, temporal) {
  const planes = tarjetas.map((tarjeta, i) => prepararIntegracion(tarjeta, main, rutas, temporal, i));
  for (const ruta of rutas) {
    if (!planes.some(({ autoria }) => autoria.includes(ruta))) throw new Error(`ruta de Autor-claude sin cambios: ${ruta}`);
  }
  if (new Set(planes.map(({ rama }) => rama)).size !== planes.length) throw new Error("el lote repite una rama de encargo");
  let punta = main;
  const cambios = [];
  for (const plan of planes) {
    const siguiente = aplicarTarjeta(plan, punta);
    cambios.push({ tarjeta: plan.tarjeta, rutas: cambiosEn(RAIZ, punta, siguiente) });
    punta = siguiente;
  }
  mutacion.verificarPuertas(cambios,
    (opciones) => verificarNucleo(temporal, punta, main, cambios, opciones),
    () => verificarWeb(punta, cambios));
  await setImmediate();
  if (git(RAIZ, "symbolic-ref", "HEAD") !== "refs/heads/main" || git(RAIZ, "rev-parse", "HEAD") !== main ||
      cambiosVersionados()) {
    throw new Error("main cambió durante la integración; vuelve a verificar el lote");
  }
  git(RAIZ, "merge", "--ff-only", punta);
  for (const tarjeta of tarjetas) cerrar(tarjeta);
}

const [orden, ...args] = process.argv.slice(2);
const mutacion = ["integrar", "puntuar-web"].includes(orden) ? await import("./lib/mutacion-web.mjs") : null;
switch (orden) {
  case "preparar": preparar(args[0], args[1]); break;
  case "carriles": carriles(); break;
  case "comprobar": process.exitCode = comprobar(args[0]) ? 0 : 1; break;
  // No ocupa la cola: el encargo casi todo el tiempo espera a la API; su pnpm verificar sí pasa por ella.
  case "lanzar": await lanzar(args[0], args.slice(1)); break;
  case "estado": estado(); break;
  case "cerrar": cerrar(args[0]); break;
  case "puntuar-web":
  case "integrar":
  case "auditar":
  case "auditado":
    try {
      if (orden === "integrar") await integrar(args);
      else if (orden === "puntuar-web") puntuarHead(args);
      else if (orden === "auditar") auditar();
      else auditado(args[0]);
    } catch (error) {
      fallar(error.message);
    }
    break;
  default: fallar("uso: node herramientas/codex.mjs preparar|comprobar|carriles|lanzar|estado|integrar|puntuar-web|cerrar|auditar|auditado …", 2);
}
