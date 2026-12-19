// NUEVO-PORQUE: 19/12. Las ramas y worktrees se quedaban abiertos. Antes los cerraba `codex.mjs integrar` con
// `git branch --merged`; desde el 18/12 Dirección integra por cherry-pick o `git apply`, el hash cambia y `--merged`
// no ve nunca la rama integrada. Aquí se mira el CONTENIDO (registro y merge-tree; cherry solo informa) y se cierra sin perder nada.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { integracionActiva, tomarCerrojoIntegracion } from "./auditoria.mjs";

export const MINUTOS_INACTIVIDAD = 120;
const PRINCIPAL = "main";
const REGENERABLES_DIR = new Set(["node_modules", "coverage", "reports", ".stryker-tmp", "graphify-out", ".next", ".cache"]);
const REGENERABLES_ARCHIVO = new Set(["next-env.d.ts"]);
// Los trata el propio cierre: tmp_codex se archiva y events.jsonl se guarda aparte.
const GESTIONADOS = new Set(["tmp_codex", ".projectmem/events.jsonl"]);

const entorno = () => ({
  ...Object.fromEntries(Object.entries(process.env).filter(([clave]) => !clave.startsWith("GIT_"))),
  GIT_OPTIONAL_LOCKS: "0", // `git status` no debe reescribir el índice: su mtime es la señal de actividad
});
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], {
  encoding: "utf8", env: entorno(), maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"],
});
const gitONulo = (cwd, ...args) => { try { return git(cwd, ...args); } catch { return null; } };
const lineas = (texto) => texto.split("\n").filter(Boolean);
const dentro = (candidata, ruta) => candidata === ruta || candidata.startsWith(ruta + path.sep);
const humano = (n) => n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`;

/** Lo que se rehace solo (instalar, compilar, medir): no cuenta como trabajo del worktree. */
export function esRegenerable(ruta) {
  const limpia = ruta.replace(/\/+$/, "");
  const tramos = limpia.split("/");
  const nombre = tramos.at(-1);
  // Un secreto no se rehace: vale en cualquier ruta, también dentro de node_modules. Una plantilla copiada sí es regenerable.
  if (nombre.startsWith(".env")) return /\.(example|sample|template|dist)$/.test(nombre);
  return limpia === ".projectmem/summary.md" || tramos.some((t) => REGENERABLES_DIR.has(t)) || REGENERABLES_ARCHIVO.has(nombre)
    || nombre.endsWith(".tsbuildinfo");
}

/** Checkout principal, resuelto por el directorio común de git: vale desde cualquier worktree. */
export function raizPrincipal(cwd) {
  return path.dirname(git(cwd, "rev-parse", "--path-format=absolute", "--git-common-dir").trim());
}

/** Los worktrees enlazados (sin el principal): ruta, rama (null si HEAD suelto), bloqueado y ausente. */
export function listarWorktrees(raiz) {
  return git(raiz, "worktree", "list", "--porcelain").split("\n\n").map((b) => b.trim()).filter(Boolean).slice(1).map((bloque) => {
    const campos = bloque.split("\n");
    const marca = (clave) => campos.some((c) => c === clave || c.startsWith(`${clave} `));
    const rama = campos.find((c) => c.startsWith("branch refs/heads/"));
    return {
      ruta: campos[0].slice("worktree ".length),
      rama: rama ? rama.slice("branch refs/heads/".length) : null,
      bloqueado: marca("locked"),
      ausente: marca("prunable"),
    };
  });
}

/** Directorios de trabajo de todos los procesos del usuario (lsof); null si no se pudo saber. */
export function procesosCwd() {
  const sacar = (texto) => lineas(texto).filter((l) => l.startsWith("n/")).map((l) => l.slice(1));
  try {
    return sacar(execFileSync("lsof", ["-a", "-d", "cwd", "-Fn"], {
      encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 30_000, stdio: ["ignore", "pipe", "ignore"],
    }));
  } catch (error) {
    return error.stdout ? sacar(String(error.stdout)) : null; // lsof sale a 1 si no ve algún proceso, pero lista el resto
  }
}

const rutaReal = (ruta) => { try { return fs.realpathSync(ruta); } catch { return ruta; } };
const mtime = (ruta) => { try { return fs.statSync(ruta).mtimeMs; } catch { return 0; } };

function recorrerTmp(dir) {
  const r = { archivos: 0, bytes: 0, ultima: mtime(dir) };
  const ir = (d) => {
    for (const entrada of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entrada.name);
      if (entrada.isDirectory()) { r.ultima = Math.max(r.ultima, mtime(p)); ir(p); continue; }
      if (!entrada.isFile()) continue;
      r.ultima = Math.max(r.ultima, mtime(p));
      if (entrada.name === ".lanzar.lock") continue;
      r.archivos += 1;
      r.bytes += fs.statSync(p).size;
    }
  };
  if (fs.existsSync(dir)) ir(dir);
  return r;
}

const idDe = (linea) => { try { return JSON.parse(linea).id ?? null; } catch { return null; } };

// El id cambia al integrar (otro commit, otro evento): lo que main ya tiene se reconoce por summary y type.
const claveEvento = (e) => `${e.type}\u0000${e.summary}`;

function eventosDePrincipal(raiz) {
  const ruta = path.join(raiz, ".projectmem", "events.jsonl");
  const todas = fs.existsSync(ruta) ? lineas(fs.readFileSync(ruta, "utf8")) : [];
  const ids = new Set();
  const claves = new Set();
  for (const l of todas) {
    try { const e = JSON.parse(l); if (e.id) ids.add(e.id); if (e.summary) claves.add(claveEvento(e)); } catch { /* línea rota */ }
  }
  return { lineas: new Set(todas), ids, claves };
}

function eventosPropios(raiz, ruta, principal) {
  const archivo = path.join(ruta, ".projectmem", "events.jsonl");
  const propias = fs.existsSync(archivo) ? lineas(fs.readFileSync(archivo, "utf8")) : [];
  const nuevos = [];
  let auto = 0;
  for (const l of propias) {
    if (principal.lineas.has(l)) continue;
    let e = null;
    try { e = JSON.parse(l); } catch { /* una línea rota se conserva como propia */ }
    if (e && (principal.ids.has(e.id) || (e.summary && principal.claves.has(claveEvento(e))))) continue;
    nuevos.push(l);
    if (e?.auto_captured === true) auto += 1;
  }
  return { nuevos, manuales: nuevos.length - auto, auto, total: propias.length };
}

const rutaRegistro = (raiz) => path.join(raiz, "tmp_codex", "ramas-integradas.jsonl");
const puntaDe = (raiz, rama) => gitONulo(raiz, "rev-parse", "-q", "--verify", `refs/heads/${rama}^{commit}`)?.trim() ?? null;

/** Anota que `rama` (con su punta actual) ya está en main: lo que ni cherry ni merge-tree reconocen tras retoques posteriores. */
export function registrarIntegracion(raiz, rama) {
  const punta = puntaDe(raiz, rama);
  if (punta === null) throw new Error(`la rama ${rama} no existe`);
  const registro = { rama, punta, main: git(raiz, "rev-parse", PRINCIPAL).trim(), fecha: new Date().toISOString() };
  fs.mkdirSync(path.dirname(rutaRegistro(raiz)), { recursive: true });
  fs.appendFileSync(rutaRegistro(raiz), `${JSON.stringify(registro)}\n`);
  return registro;
}

// Solo vale mientras la rama siga en la punta que se integró: si avanzó, lo nuevo no está en main.
function registroDe(raiz, rama) {
  const punta = rama ? puntaDe(raiz, rama) : null;
  if (punta === null || !fs.existsSync(rutaRegistro(raiz))) return null;
  const entradas = lineas(fs.readFileSync(rutaRegistro(raiz), "utf8")).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  return entradas.findLast((r) => r.rama === rama && r.punta === punta) ?? null;
}

// Solo informa (y da los commits que aplicar en `integrar`): git cherry no ve los merges ni distingue lo revertido.
function pendientesPorContenido(raiz, rama) {
  const salida = gitONulo(raiz, "cherry", "-v", PRINCIPAL, rama);
  if (salida === null) return [{ hash: "?", asunto: "no se pudo comparar con main" }];
  return lineas(salida).flatMap((l) => {
    const m = /^\+ (\S+) ?(.*)$/.exec(l);
    return m ? [{ hash: m[1], asunto: m[2] }] : [];
  });
}

// merge-tree manda: si fusionar la rama en main deja el árbol de main, no queda nada por integrar. Un conflicto, un
// árbol distinto (retoques posteriores, un revert) o un fallo la dejan abierta.
function arbolContenido(raiz, rama) {
  try {
    const arbol = git(raiz, "merge-tree", "--write-tree", PRINCIPAL, rama).split("\n")[0].trim();
    return arbol === git(raiz, "rev-parse", `${PRINCIPAL}^{tree}`).trim();
  } catch { return false; } // conflicto o fallo: no es cerrable
}

// Los .env* de cualquier ruta se buscan aparte: con --directory un node_modules entero sale como una sola entrada.
function ignoradosPropios(raiz, ruta) {
  const listar = (...extra) => (gitONulo(ruta, "ls-files", "--others", "--ignored", "--exclude-standard", "-z", ...extra) ?? "").split("\0").filter(Boolean);
  const propio = (p) => !esRegenerable(p) && !GESTIONADOS.has(p.replace(/\/+$/, ""));
  // Con --directory un directorio entero ignorado sale como una sola entrada: los que no se regeneran se abren.
  const sueltos = listar("--directory").filter(propio).flatMap((p) => p.endsWith("/") ? listar("--", p).filter(propio) : [p]);
  const envs = listar("--", ":(glob)**/.env*").filter((p) => propio(p) && !p.startsWith("tmp_codex/")); // tmp_codex ya se archiva entero
  return [...new Set([...sueltos, ...envs])]
    .filter((p) => { try { return !fs.readFileSync(path.join(ruta, p)).equals(fs.readFileSync(path.join(raiz, p))); } catch { return true; } });
}

/** Todo lo observable de un worktree. `procesos` = cwd de los procesos vivos (null si no se pudo listar). */
export function inspeccionar(raiz, wt, { ahora = Date.now(), procesos = null, cwdActual = null, disposicion = {}, eventosRaiz } = {}) {
  const existe = fs.existsSync(wt.ruta);
  const real = rutaReal(wt.ruta);
  const e = { slug: path.basename(wt.ruta), ruta: wt.ruta, rama: wt.rama, existe, bloqueado: wt.bloqueado, disposicion: disposicion[wt.rama] ?? null };
  e.actual = [].concat(cwdActual ?? []).some((c) => dentro(rutaReal(c), real));
  e.enUso = procesos === null ? null : procesos.some((p) => dentro(p, real));
  e.sucios = []; e.ignorados = []; e.lock = false; e.actividadMin = null;
  e.tmp = { archivos: 0, bytes: 0, ultima: 0 };
  if (existe) {
    // La actividad se mide antes de ejecutar git en el worktree, aunque ya no escriba el índice.
    const gitdir = gitONulo(wt.ruta, "rev-parse", "--path-format=absolute", "--git-dir")?.trim();
    e.tmp = recorrerTmp(path.join(wt.ruta, "tmp_codex"));
    const marcas = [mtime(wt.ruta), e.tmp.ultima, mtime(path.join(wt.ruta, ".projectmem", "events.jsonl")),
      ...(gitdir ? ["HEAD", "index", "logs/HEAD"].map((f) => mtime(path.join(gitdir, f))) : [])];
    e.actividadMin = (ahora - Math.max(...marcas)) / 60_000;
    // assume-unchanged (h) y skip-worktree (S) esconden cambios a `git status`: `ls-files -v` los delata.
    const ocultos = lineas(gitONulo(wt.ruta, "ls-files", "-v") ?? "").filter((l) => !l.startsWith("H ")).map((l) => `${l[0]} (oculto a git status) ${l.slice(2)}`);
    e.sucios = [...lineas(gitONulo(wt.ruta, "status", "--porcelain", "--untracked-files=all") ?? "?? (git status falló)"), ...ocultos];
    e.ignorados = ignoradosPropios(raiz, wt.ruta);
    e.lock = fs.existsSync(path.join(wt.ruta, "tmp_codex", ".lanzar.lock"));
  }
  e.pendientes = wt.rama ? pendientesPorContenido(raiz, wt.rama) : [];
  e.registro = registroDe(raiz, wt.rama);
  e.registrada = e.registro !== null;
  e.contenidoEnMain = wt.rama !== null && !e.registrada && arbolContenido(raiz, wt.rama);
  e.eventos = eventosPropios(raiz, wt.ruta, eventosRaiz ?? eventosDePrincipal(raiz));
  return e;
}

/** ¿Se puede cerrar? Todo lo que lo impide, por escrito. Una rama descartada por Dirección salva solo los commits. */
export function veredicto(e, { inactividadMin = MINUTOS_INACTIVIDAD } = {}) {
  const motivos = [];
  if (e.rama === null) motivos.push("HEAD desprendido (sin rama)");
  if (e.bloqueado) motivos.push("bloqueado con git worktree lock");
  if (e.actual) motivos.push("es el worktree desde el que se ejecuta");
  if (e.rama !== null && !e.registrada && !e.contenidoEnMain && !e.disposicion) {
    motivos.push(e.pendientes.length > 0 ? `${e.pendientes.length} commits sin integrar por contenido`
      : "el árbol de la rama no está en main (¿integrada y revertida, o retocada después?): marcar o disposición");
  }
  if (e.sucios.length > 0) motivos.push(`cambios sin comitear (${e.sucios.length})`);
  if (e.ignorados.length > 0) motivos.push(`ignorados no regenerables: ${e.ignorados.join(", ")}`);
  if (e.lock) motivos.push(".lanzar.lock presente");
  if (e.enUso === true) motivos.push("proceso con su directorio de trabajo dentro");
  if (e.enUso === null) motivos.push("no se pudo comprobar los procesos");
  if (e.actividadMin !== null && e.actividadMin < inactividadMin) {
    motivos.push(`actividad hace ${Math.round(e.actividadMin)} min (menos de ${inactividadMin})`);
  }
  return { cerrable: motivos.length === 0, motivos };
}

function acciones(e) {
  const hechas = [];
  hechas.push(`crearía la etiqueta archivo/${e.rama}`);
  if (e.tmp.archivos > 0) hechas.push(`archivaría tmp_codex (${e.tmp.archivos} archivos, ${humano(e.tmp.bytes)})`);
  if (e.eventos.nuevos.length > 0) hechas.push(`archivaría ${e.eventos.nuevos.length} eventos propios`);
  hechas.push(`retiraría el worktree y borraría ${e.rama}`);
  return hechas;
}

function estados(raiz, { ahora, procesos, inactividadMin, cwdActual, disposicion = {} }) {
  const eventosRaiz = eventosDePrincipal(raiz);
  const lista = procesos === undefined ? procesosCwd() : procesos;
  return listarWorktrees(raiz).map((wt) => {
    const e = inspeccionar(raiz, wt, { ahora, procesos: lista, cwdActual, disposicion, eventosRaiz });
    return { ...e, ...veredicto(e, { inactividadMin }) };
  });
}

/** El estado de cada worktree con su veredicto. No escribe nada. */
export function estadoRamas(raiz, opciones = {}) {
  return estados(raiz, { ahora: Date.now(), inactividadMin: MINUTOS_INACTIVIDAD, cwdActual: process.cwd(), ...opciones });
}

export function textoEstado(lista) {
  const salida = [];
  for (const e of lista) {
    salida.push(`${e.slug} (${e.rama ?? "HEAD suelto"}): ${e.cerrable ? "cerrable" : "abierto"}`);
    for (const m of e.motivos) salida.push(`  - ${m}`);
    if (e.registrada) salida.push(`  integrada por registro (main ${e.registro.main.slice(0, 7)})`);
    if (e.contenidoEnMain && e.pendientes.length > 0) salida.push(`  integrada por árbol (${e.pendientes.length} commits «+» por cherry)`);
    if (e.disposicion) salida.push(`  disposición de Dirección: ${e.disposicion.estado}${e.disposicion.motivo ? ` (${e.disposicion.motivo})` : ""}`);
    if (e.tmp.archivos > 0) salida.push(`  tmp_codex: ${e.tmp.archivos} archivos, ${humano(e.tmp.bytes)}`);
    if (e.eventos.nuevos.length > 0) {
      salida.push(`  eventos propios: ${e.eventos.nuevos.length} (${e.eventos.manuales} manuales, ${e.eventos.auto} auto)`);
    }
  }
  const cerrables = lista.filter((e) => e.cerrable).length;
  salida.push(`${lista.length} worktrees: ${cerrables} cerrables, ${lista.length - cerrables} abiertos`);
  return salida.join("\n");
}

const raizArchivo = (raiz) => path.join(raiz, "tmp_codex", "archivo-worktrees");

function libre(dir, slug, extension) {
  for (let n = 1; ; n += 1) {
    const ruta = path.join(dir, n === 1 ? `${slug}${extension}` : `${slug}.${n}${extension}`);
    if (!fs.existsSync(ruta)) return ruta;
  }
}

function archivarEventos(raiz, slug, nuevos) {
  const dir = path.join(raizArchivo(raiz), slug);
  fs.mkdirSync(dir, { recursive: true });
  const destino = path.join(dir, "events-propios.jsonl");
  const previas = fs.existsSync(destino) ? lineas(fs.readFileSync(destino, "utf8")) : [];
  const vistas = new Set(previas);
  const ids = new Set(previas.map(idDe).filter(Boolean));
  const todas = [...previas];
  for (const l of nuevos) {
    const id = idDe(l);
    if (vistas.has(l) || (id && ids.has(id))) continue;
    todas.push(l);
  }
  const temporal = `${destino}.tmp`;
  fs.writeFileSync(temporal, `${todas.join("\n")}\n`);
  fs.renameSync(temporal, destino);
}

const ejecutarTar = (args) => execFileSync("tar", args, { stdio: "ignore" });

function archivarTmp(raiz, e, tar) {
  fs.mkdirSync(raizArchivo(raiz), { recursive: true });
  const destino = libre(raizArchivo(raiz), e.slug, ".tgz");
  const temporal = `${destino}.tmp`;
  try {
    tar(["-czf", temporal, "-C", e.ruta, "tmp_codex"]);
    tar(["-tzf", temporal]); // lo escrito se lee antes de borrar nada
    fs.renameSync(temporal, destino);
  } catch (error) {
    fs.rmSync(temporal, { force: true });
    throw error;
  }
  return destino;
}

function etiquetar(raiz, rama, punta) {
  for (let n = 1; ; n += 1) {
    const nombre = n === 1 ? `archivo/${rama}` : `archivo/${rama}-${n}`;
    const actual = gitONulo(raiz, "rev-parse", "-q", "--verify", `refs/tags/${nombre}^{commit}`)?.trim();
    if (actual === punta) return nombre;
    if (!actual) { git(raiz, "tag", nombre, punta); return nombre; }
  }
}

function integrada(raiz, rama) {
  return registroDe(raiz, rama) !== null || arbolContenido(raiz, rama);
}

// update-ref con la punta evaluada borra solo si nadie la movió; a diferencia de `branch -D`, no mira los worktrees: se mira aquí.
function borrarRama(raiz, rama, punta) {
  if (listarWorktrees(raiz).some((w) => w.rama === rama)) throw new Error(`${rama} tiene un worktree: no la borro`);
  git(raiz, "update-ref", "-d", `refs/heads/${rama}`, punta);
}

function cerrarUno(raiz, e, { tar, disposicion }) {
  const tip = git(raiz, "rev-parse", `refs/heads/${e.rama}`).trim(); // antes de mirar: si se mueve después, update-ref lo niega
  const fresco = inspeccionar(raiz, { ruta: e.ruta, rama: e.rama, bloqueado: e.bloqueado }, { ...e.contexto, disposicion });
  const v = veredicto(fresco, e.contexto);
  if (!v.cerrable) return { hecho: false, cerrable: false, motivos: v.motivos.map((m) => `cambió antes de cerrar: ${m}`) };
  const resultado = { hecho: false, tip, etiqueta: etiquetar(raiz, e.rama, tip) };
  if (fresco.eventos.nuevos.length > 0) archivarEventos(raiz, fresco.slug, fresco.eventos.nuevos);
  if (fresco.tmp.archivos > 0) resultado.tgz = archivarTmp(raiz, fresco, tar);
  if (fresco.existe) git(raiz, "worktree", "remove", fresco.ruta); // nunca --force
  else git(raiz, "worktree", "prune");
  borrarRama(raiz, e.rama, tip);
  resultado.hecho = true;
  return resultado;
}

// El mismo cerrojo con PID y tomas anunciadas que usa integrar: dos procesos con un cerrojo huérfano no lo retiran a la vez.
function cerrojoCierre(raiz) {
  const ruta = path.join(git(raiz, "rev-parse", "--path-format=absolute", "--git-common-dir").trim(), "n8n-cerrando-ramas");
  try { return tomarCerrojoIntegracion(ruta, `${ruta}.tmp`); } catch (error) {
    if (error.code === "EEXIST") return null;
    throw error;
  }
}

function procesar(raiz, opciones) {
  const { aplicar = false, ahora = Date.now(), procesos, cwdActual = process.cwd(), inactividadMin = MINUTOS_INACTIVIDAD,
    tar = ejecutarTar, soloRama = null } = opciones;
  const disposicion = Object.fromEntries(Object.entries(opciones.disposicion ?? {})
    .map(([rama, v]) => [rama, typeof v === "string" ? { estado: v, motivo: "" } : v]));
  const contexto = { ahora, procesos: procesos === undefined ? procesosCwd() : procesos, cwdActual, inactividadMin };
  const lista = estados(raiz, { ...contexto, disposicion }).filter((e) => soloRama === null || e.rama === soloRama);
  const resultados = lista.map((e) => ({
    slug: e.slug, ruta: e.ruta, rama: e.rama, cerrable: e.cerrable, motivos: e.motivos,
    acciones: e.cerrable ? acciones(e) : [], hecho: false,
  }));
  const ramasConWorktree = new Set(listarWorktrees(raiz).map((w) => w.rama));
  // Sin worktree: las de la disposición y las claude/ y codex/ ya integradas (de las demás no se sabe de quién son).
  const huerfanas = soloRama === null
    ? [...new Set([...Object.keys(disposicion), ...lineas(gitONulo(raiz, "for-each-ref", "--format=%(refname:short)", "refs/heads/claude", "refs/heads/codex") ?? "")])]
    : [soloRama];
  for (const rama of huerfanas) {
    const tip = puntaDe(raiz, rama);
    if (ramasConWorktree.has(rama) || rama === PRINCIPAL || tip === null) continue;
    if (!disposicion[rama] && !integrada(raiz, rama)) continue;
    resultados.push({
      slug: rama, ruta: null, rama, cerrable: true, motivos: [], hecho: false,
      acciones: [`crearía la etiqueta archivo/${rama}`, `borraría ${rama}`], sinWorktree: true, tip,
    });
  }
  if (!aplicar) return { resultados };
  for (const r of resultados) {
    if (!r.cerrable) continue;
    try {
      if (r.sinWorktree) {
        r.etiqueta = etiquetar(raiz, r.rama, r.tip);
        borrarRama(raiz, r.rama, r.tip);
        r.hecho = true;
      } else {
        Object.assign(r, cerrarUno(raiz, { ...lista.find((e) => e.rama === r.rama), contexto }, { tar, disposicion }));
      }
    } catch (error) {
      r.error = error.message.trim();
    }
  }
  return { resultados };
}

/**
 * Para cada worktree sin nada pendiente (por contenido), limpio, sin lock ni uso: archiva eventos y tmp_codex, retira
 * el worktree y borra la rama. Sin `aplicar` solo dice qué haría. Una rama de la disposición de Dirección se etiqueta antes.
 */
export function cerrarRamas(raiz, opciones = {}) {
  if (integracionActiva(raiz)) return { integrando: true, resultados: [] };
  if (!opciones.aplicar) return procesar(raiz, opciones);
  const liberar = cerrojoCierre(raiz);
  if (!liberar) return { ocupado: true, resultados: [] };
  try { return procesar(raiz, opciones); } finally { liberar(); }
}

/** Lo que dijo Dirección de ramas que nunca saldrán integradas: { rama: { estado, motivo } }. Sin archivo, vacío. */
export function leerDisposicion(ruta) {
  if (!fs.existsSync(ruta)) return {};
  const datos = JSON.parse(fs.readFileSync(ruta, "utf8"));
  if (datos === null || typeof datos !== "object" || Array.isArray(datos)) throw new Error(`${ruta}: debe ser una tabla rama → estado`);
  return Object.fromEntries(Object.entries(datos).map(([rama, valor]) => {
    const estado = typeof valor === "string" ? valor : valor?.estado;
    if (estado !== "descartada" && estado !== "aparcada") throw new Error(`${ruta}: «${rama}» debe ser descartada o aparcada`);
    return [rama, { estado, motivo: (typeof valor === "object" && valor.motivo) || "" }];
  }));
}

/**
 * Integra en main (cherry-pick de lo pendiente) y cierra la rama en la misma orden, como hacía `codex.mjs integrar`.
 * No empuja ni verifica: de eso se ocupan los ganchos de git y Dirección.
 */
export function integrarRama(raiz, rama, opciones = {}) {
  if (gitONulo(raiz, "rev-parse", "-q", "--verify", `refs/heads/${rama}`) === null) return { ok: false, error: `la rama ${rama} no existe` };
  if (integracionActiva(raiz)) return { ok: false, error: "integración en curso" };
  const actual = git(raiz, "rev-parse", "--abbrev-ref", "HEAD").trim();
  if (actual !== PRINCIPAL) return { ok: false, error: `el checkout principal está en ${actual}, no en ${PRINCIPAL}` };
  if (git(raiz, "status", "--porcelain", "--untracked-files=no").trim()) return { ok: false, error: "main tiene cambios sin comitear" };
  const liberar = cerrojoCierre(raiz);
  if (!liberar) return { ok: false, error: "otro cierre en curso" };
  try {
    const yaEnArbol = arbolContenido(raiz, rama);
    // cherry no ve los merges: lo que un merge aporta por sí mismo no se puede aplicar commit a commit.
    if (!yaEnArbol && Number(git(raiz, "rev-list", "--merges", "--count", `${PRINCIPAL}..${rama}`).trim()) > 0) {
      return { ok: false, error: `${rama} tiene merges propios sin integrar: aplícalos a mano (cherry no los ve)` };
    }
    const integrados = yaEnArbol ? [] : pendientesPorContenido(raiz, rama).map((p) => p.hash);
    if (integrados.length > 0) {
      try { git(raiz, "cherry-pick", ...integrados); } catch (error) {
        gitONulo(raiz, "cherry-pick", "--abort");
        return { ok: false, error: `conflicto al aplicar ${rama} en main (abortado, main intacta): ${String(error.stderr ?? error.message).trim().split("\n")[0]}` };
      }
    }
    if (!yaEnArbol && !arbolContenido(raiz, rama)) {
      return { ok: false, integrados, error: `tras aplicar ${integrados.length} commits el árbol de ${rama} sigue sin estar en main (¿integrada y revertida?): no la registro ni la cierro` };
    }
    const registro = registrarIntegracion(raiz, rama); // antes de cerrar: si algo corta, queda dicho qué entró en qué commit
    const { resultados } = procesar(raiz, { ...opciones, aplicar: true, soloRama: rama, disposicion: {} });
    return { ok: true, integrados, registro, cierre: resultados[0] ?? null };
  } finally { liberar(); }
}

export function textoCierre(res, { aplicar }) {
  if (res.ocupado) return "otro cierre en curso: no hago nada";
  if (res.integrando) return "integración en curso: no cierro nada";
  const salida = [aplicar ? "CIERRE" : "ENSAYO (sin --aplicar no se toca nada)"];
  for (const r of res.resultados) {
    if (r.hecho) salida.push(`cerrado: ${r.slug} (${r.rama}) punta ${r.tip}${r.etiqueta ? `, etiqueta ${r.etiqueta}` : ""}${r.tgz ? `, tmp_codex en ${r.tgz}` : ""}`);
    else if (r.error) salida.push(`FALLO ${r.slug}: ${r.error}`);
    else if (r.cerrable) salida.push(`cerraría ${r.slug} (${r.rama}):`, ...r.acciones.map((a) => `  - ${a}`));
    else salida.push(`abierto ${r.slug} (${r.rama ?? "HEAD suelto"}): ${r.motivos.join("; ")}`);
  }
  const cerrados = res.resultados.filter((r) => r.hecho).length;
  const cerrables = res.resultados.filter((r) => r.cerrable).length;
  salida.push(`${res.resultados.length} worktrees; ${aplicar ? `${cerrados} cerrados` : `${cerrables} se cerrarían`}; ${res.resultados.length - cerrables} abiertos`);
  return salida.join("\n");
}

const rutaInforme = (raiz) => path.join(raiz, "tmp_codex", "ramas-cierre-informe.jsonl");

/** Añade una línea con fecha al informe (nunca lo sobrescribe): qué rama y qué sha se cerró, qué falló y cuántos quedan abiertos. */
export function anotarInforme(raiz, res, { aplicar, fecha = new Date().toISOString() }) {
  const { resultados } = res;
  const linea = {
    fecha, aplicar, ocupado: res.ocupado === true, integrando: res.integrando === true,
    cerrados: resultados.filter((r) => r.hecho).map(({ slug, rama, tip, etiqueta, tgz }) => ({ slug, rama, tip, etiqueta, tgz })),
    fallos: resultados.filter((r) => r.error).map(({ slug, rama, error }) => ({ slug, rama, error })),
    abiertos: resultados.filter((r) => !r.cerrable).length,
  };
  fs.mkdirSync(path.dirname(rutaInforme(raiz)), { recursive: true });
  fs.appendFileSync(rutaInforme(raiz), `${JSON.stringify(linea)}\n`);
  return linea;
}

/**
 * Gancho `inicio`: arranca el cierre aparte y sin esperarlo, como mucho una vez cada `esperaMin` minutos, y solo si Dirección
 * lo activó con el archivo `tmp_codex/ramas-auto.on` del principal (19/12: sin él, nada). `sesiones` = rutas de la sesión que
 * lo lanza (su worktree no se cierra aunque ningún proceso lo tenga de cwd). La raíz viaja como `--raiz`: el cierre nunca la
 * deduce del cwd que herede.
 */
export function lanzarCierre({ raiz, lanzar = spawn, esperaMin = 10, ahora = Date.now(), sesiones = [] }) {
  if (!fs.existsSync(path.join(raiz, "tmp_codex", "ramas-auto.on"))) return false;
  if (ahora - mtime(rutaInforme(raiz)) < esperaMin * 60_000) return false;
  try {
    const programa = fileURLToPath(new URL("../ramas.mjs", import.meta.url));
    const rutas = [...new Set(sesiones.filter(Boolean))].flatMap((sesion) => ["--sesion", sesion]);
    // Sin manejador, un fallo asíncrono del spawn (EAGAIN, EMFILE) tumbaría el proceso del gancho.
    lanzar(process.execPath, [programa, "cerrar", "--aplicar", "--informe", "--raiz", raiz, ...rutas], { cwd: raiz, detached: true, stdio: "ignore" })
      .on("error", () => {}).unref();
    return true;
  } catch { return false; }
}
