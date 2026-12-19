#!/usr/bin/env node
// NUEVO-PORQUE: propietario (14/12/2026): el coordinador Codex pide las auditorías a Claude con el plan del propietario.
// Uso: node herramientas/auditar-claude.mjs push [--commit <sha>]   un revisor Sonnet por integración de código sin
//      subir (o solo la indicada)
//      node herramientas/auditar-claude.mjs tanda --desde <commit>   auditoría Opus del rango <commit>..HEAD (una al día)
//      node herramientas/auditar-claude.mjs peticion <archivo>   responde una petición del coordinador (Opus con
//      advisor Fable, sin plugins ni MCP) en tmp_codex/mesa/respuestas/<mismo nombre>; sale con 1 si no es válida
//      node herramientas/auditar-claude.mjs diaria [--max-commits <n>] [--max-bytes <n>] [--arreglos <sha,…>]
//      D33 «Opus por la CLI»: audita un tramo de los
//      commits de Claude pendientes desde AUDITADO_HASTA y deja el dictamen en tmp_codex/salidas/auditoria-d33/; no
//      escribe en el repo. Sale con 1 si el dictamen no vale o tiene un P1
//      node herramientas/auditar-claude.mjs tramo [--max-commits <n>] [--max-bytes <n>]   SIN la CLI de claude: deja en
//      tmp_codex/salidas/auditoria-d33/ el índice y un anexo por commit del tramo pendiente, para nj-auditoria (propietario, 19/12)
//      node herramientas/auditar-claude.mjs avanzar --dictamen-md <ruta.md> --explicacion-leida   igual, con el dictamen
//      de texto de nj-auditoria: debe cubrir exactamente los primeros pendientes; el tramo sale de ahí
//      node herramientas/auditar-claude.mjs avanzar --dictamen <ruta.json> --explicacion-leida   comprueba el dictamen,
//      muestra los avisos de su explicación y, solo con --explicacion-leida, registra en pjm cada
//      P2 y P3 y avanza AUDITADO_HASTA hasta el final del tramo; sin ningún P1, o no avanza
// Informe en docs/evidencia/auditorias-claude/. Sale con 1 si hay un P1, si falta el veredicto o si Claude falla:
// entonces no se hace push y se abre una reparación. Claude corre fuera del repo (sin sus ganchos) y solo puede leer.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { argumentosClaude, directorioFueraDe, elegirCommits, instruccionPeticion, instruccionRevisor,
  instruccionTanda, leerRespuesta, leerSalidaJson, leerVeredicto, nombreLibre, recortarAnexo, referenciasCitadas,
  cuerpoDictamen, documentoDictamen, elegirTramo, incidenciasPjm, instruccionDiaria, leerDictamen, opcionesTramo,
  opusAcreditado, verificarDictamen, decidirCopia, avisosExplicacion, esNoLeido, pathspecLectura, componerAnexo,
  MAX_ANEXO_DIARIA, documentoTramo, verificarDictamenAgente, nombreDictamenAgente, metaDictamenAgente } from "./lib/auditar-claude.mjs";
import { commitsDelRango, escribirMarca, esAncestro, integracionActiva, leerMarcaAuditoria,
  pendientesDeAuditar } from "./lib/auditoria.mjs";

ayudaSiSePide(import.meta.url);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DESTINO = path.join(RAIZ, "docs/evidencia/auditorias-claude");
const git = (...args) => execFileSync("git", ["-C", RAIZ, ...args], { encoding: "utf8" }).trim();
const hoy = () => new Date().toISOString().slice(0, 10).replaceAll("-", "");

function reciboDe(tarjeta) {
  if (!tarjeta) return null;
  const base = path.join(RAIZ, "docs/encargos/RECIBOS");
  const dir = fs.readdirSync(base).filter((d) => d.endsWith(`_${tarjeta}`)).sort().at(-1);
  return dir ? `docs/encargos/RECIBOS/${dir}` : null;
}

function dirAislado() {
  const candidatos = [os.tmpdir(), path.join(os.homedir(), ".cache", "n8njuridico")]
    .map((dir) => { fs.mkdirSync(dir, { recursive: true }); return fs.realpathSync(dir); });
  return fs.mkdtempSync(path.join(directorioFueraDe(fs.realpathSync(RAIZ), candidatos), "auditar-claude-"));
}

function preguntar(modelo, instruccion, minutos) {
  const aislado = dirAislado();
  const permitidas = ["Read", "Grep", "Glob", "Agent",
    ...["show", "log", "diff"].map((o) => `Bash(git -C ${RAIZ} ${o}:*)`), "Bash(rg:*)"];
  const r = spawnSync("claude", ["-p", instruccion, "--model", modelo, "--add-dir", RAIZ,
    "--allowedTools", ...permitidas, "--disallowedTools", "Edit", "Write", "NotebookEdit"],
  { cwd: aislado, encoding: "utf8", timeout: minutos * 60_000, maxBuffer: 16 * 1024 * 1024 });
  fs.rmSync(aislado, { recursive: true, force: true });
  if (r.status !== 0) return { texto: `Claude falló (salida ${r.status ?? r.signal}).\n${(r.stderr ?? "").slice(-2000)}`, fallo: true };
  return { texto: r.stdout, fallo: false };
}

function guardar(nombre, cabecera, texto) {
  fs.mkdirSync(DESTINO, { recursive: true });
  // «wx» falla si otra sesión creó el mismo nombre entre la comprobación y la escritura: entonces se busca el siguiente.
  for (;;) {
    const ruta = path.join(DESTINO, nombreLibre(nombre, (n) => fs.existsSync(path.join(DESTINO, n))));
    try {
      fs.writeFileSync(ruta, `${cabecera}\n\n${texto.trim()}\n`, { flag: "wx" });
      return path.relative(RAIZ, ruta);
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}

function informar(ruta, veredicto, fallo) {
  const estado = fallo ? "FALLO" : !veredicto.valido ? "SIN VEREDICTO" : `P1=${veredicto.p1} P2=${veredicto.p2} P3=${veredicto.p3}`;
  console.log(`${estado}  ${ruta}`);
  return fallo || !veredicto.valido || veredicto.p1 > 0;
}

const REGISTRO = path.join(RAIZ, "tmp_codex/salidas/peticiones-claude");
const MAX_ANEXO = 400 * 1024;

function salir(codigo, mensaje) { console.error(mensaje); process.exit(codigo); }

/** Copia al directorio aislado cada commit o rama citados que git resuelve: Claude lee la versión citada sin Bash. */
function anexar(texto, aislado) {
  const { commits, ramas } = referenciasCitadas(texto);
  const resolver = (ref) => { try { return git("rev-parse", "--verify", "--quiet", ref); } catch { return null; } };
  const piezas = [
    ...commits.map((c) => ({ nombre: c, sha: resolver(`${c}^{commit}`), mostrar: (sha) => ["show", "--stat", "--patch", sha],
      antes: (sha) => `## Archivos que difieren entre ${sha} y la copia que lees\n${git("diff", "--stat", sha) || "(ninguno)"}\n`
        + `Sin seguimiento: ${git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean).join(", ") || "(ninguno)"}\n\n` })),
    ...ramas.map((r) => ({ nombre: r.replace("/", "-"), sha: resolver(`refs/heads/${r}`),
      mostrar: () => ["log", "--stat", "--patch", "--format=commit %H%n%s%n", `main..${r}`] })),
  ];
  // Los hex sin commit (fechas, huellas cortas) no se nombran; las ramas citadas que no existen, sí.
  const ausentes = piezas.filter((p) => !p.sha && !commits.includes(p.nombre)).map((p) => p.nombre.replace("-", "/"));
  fs.mkdirSync(path.join(aislado, "anexos"));
  const resueltas = piezas.filter((p) => p.sha);
  const sobrantes = resueltas.slice(10).map((p) => p.nombre);
  const anexos = resueltas.slice(0, 10).map((p) => {
    // La lista de archivos va delante: el recorte a MAX_ANEXO nunca se la come.
    const texto = (p.antes?.(p.sha) ?? "")
      + execFileSync("git", ["-C", RAIZ, ...p.mostrar(p.sha)], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const cuerpo = recortarAnexo(texto, MAX_ANEXO);
    const ruta = `anexos/${p.nombre}.patch`;
    fs.writeFileSync(path.join(aislado, ruta), cuerpo);
    return ruta;
  });
  return { anexos, ausentes, sobrantes };
}

function peticion(archivo) {
  const nombre = path.basename(archivo);
  const destino = path.join(RAIZ, "tmp_codex/mesa/respuestas", nombre);
  if (fs.existsSync(destino)) salir(2, `ya existe ${path.relative(RAIZ, destino)}`);
  // respuestas/ es también el buzón del redactor: un nombre suyo nunca recibe un dictamen de Claude.
  if (fs.existsSync(path.join(RAIZ, "tmp_codex/mesa/peticiones", nombre))) salir(2, `${nombre} es una petición del redactor`);
  fs.mkdirSync(REGISTRO, { recursive: true });
  fs.mkdirSync(path.dirname(destino), { recursive: true }); // A18-6: antes de llamar a Claude
  const texto = fs.readFileSync(archivo, "utf8");
  const aislado = dirAislado();
  let r;
  try {
    const { anexos, ausentes, sobrantes } = anexar(texto, aislado);
    // La petición va por la entrada estándar, como dato; nunca dentro de la orden.
    r = spawnSync("claude", argumentosClaude({ instruccion: instruccionPeticion({ repo: RAIZ, anexos, ausentes, sobrantes }), raiz: RAIZ }),
      { cwd: aislado, input: texto, encoding: "utf8", timeout: 30 * 60_000, maxBuffer: 16 * 1024 * 1024 });
  } finally {
    fs.rmSync(aislado, { recursive: true, force: true });
  }
  const salida = leerSalidaJson(r.stdout ?? "");
  const respuesta = leerRespuesta(salida.texto);
  const motivo = r.status !== 0 ? `claude salió con ${r.status ?? r.signal}` : salida.error
    ?? (!salida.advisor ? "sin uso del advisor en modelUsage" : respuesta.motivo);
  if (motivo !== null) {
    // La salida inválida no se tira: queda para revisarla.
    const copia = path.join(REGISTRO, nombreLibre(nombre.replace(/\.md$/, "") + ".invalida.json", (n) => fs.existsSync(path.join(REGISTRO, n))));
    fs.writeFileSync(copia, JSON.stringify({ motivo, stdout: r.stdout ?? "", stderr: (r.stderr ?? "").slice(-4000) }, null, 2), { flag: "wx" });
    salir(1, `FALLO (${motivo})  ${path.relative(RAIZ, copia)}`);
  }
  fs.writeFileSync(destino, `${salida.texto}\n`, { flag: "wx" });
  console.log(`${respuesta.primera}  ${path.relative(RAIZ, destino)}  (modelos: ${salida.modelos.join(", ")})`);
}

const SALIDA_DIARIA = path.join(RAIZ, "tmp_codex/salidas/auditoria-d33");
const huella = (texto) => createHash("sha256").update(texto).digest("hex");

/** Anexo y tramo de los pendientes: lo comparten `diaria` y `tramo`. Los datos generados van solo por numstat. */
function calcularTramo(args, pendientes) {
  const mostrar = (...a) => execFileSync("git", ["-C", RAIZ, "show", ...a], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const archivos = new Map(pendientes.map((c) => [c.hash, c.archivos]));
  const archivosDe = (hash) => archivos.get(hash) ?? mostrar("--name-only", "--format=", hash).split("\n").filter(Boolean);
  const parches = new Map();
  // Los datos generados no se leen: del commit va su numstat y el parche del resto.
  const anexoDe = (hash) => {
    if (!parches.has(hash)) {
      const noLeidos = archivosDe(hash).filter(esNoLeido);
      parches.set(hash, componerAnexo({
        parche: mostrar("--stat", "--patch", "--format=commit %H%n%s%n%n%b", hash, ...pathspecLectura()),
        numstatNoLeidos: noLeidos.length ? mostrar("--numstat", "--format=", hash, "--", ...noLeidos) : "",
      }));
    }
    return parches.get(hash);
  };
  let opciones;
  let tramo;
  try {
    opciones = opcionesTramo(args);
    tramo = elegirTramo(pendientes, (hash) => Buffer.byteLength(anexoDe(hash)), opciones);
  } catch (error) { salir(1, `FALLO (${error.message})`); }
  return { mostrar, archivosDe, anexoDe, opciones, tramo };
}

/** D33 diaria: audita el primer tramo pendiente con Opus aislado y deja el dictamen fuera del repo versionado. */
function diaria(args) {
  if (integracionActiva(RAIZ)) salir(2, "integrar en curso: la auditoría diaria espera a que termine");
  const head = git("rev-parse", "HEAD");
  const marca = leerMarcaAuditoria(RAIZ, head);
  const { pendientes } = pendientesDeAuditar(commitsDelRango(RAIZ, marca, head));
  if (!pendientes.length) { console.log("nada que auditar"); return false; }
  const { mostrar, archivosDe, anexoDe, opciones, tramo } = calcularTramo(args, pendientes);
  // Los arreglos de un P1 van aparte: descendientes del final del tramo, solo para juzgar si el P1 sigue.
  const arreglos = (opciones.arreglos ?? []).map((corto) => {
    let sha;
    try { sha = git("rev-parse", "--verify", `${corto}^{commit}`); } catch { salir(2, `--arreglos: ${corto} no es un commit`); }
    if (sha === tramo.hasta || !esAncestro(RAIZ, tramo.hasta, sha) || !esAncestro(RAIZ, sha, head)) {
      salir(2, `--arreglos: ${corto} debe ser posterior al tramo (${tramo.hasta.slice(0, 7)}) y anterior a HEAD`);
    }
    if (Buffer.byteLength(anexoDe(sha)) > MAX_ANEXO_DIARIA) salir(1, `FALLO (el arreglo ${corto} no cabe en un anexo)`);
    return sha;
  });
  const aislado = dirAislado();
  let r;
  try {
    fs.mkdirSync(path.join(aislado, "anexos"));
    fs.mkdirSync(path.join(aislado, "arreglos"));
    const escribirAnexo = (carpeta) => (hash) => {
      const ruta = `${carpeta}/${hash.slice(0, 7)}.patch`;
      fs.writeFileSync(path.join(aislado, ruta), anexoDe(hash));
      return ruta;
    };
    const anexos = tramo.commits.map(escribirAnexo("anexos"));
    const deArreglos = arreglos.map(escribirAnexo("arreglos"));
    const instruccion = instruccionDiaria({ repo: RAIZ, desde: marca, hasta: tramo.hasta, anexos, arreglos: deArreglos });
    r = spawnSync("claude", argumentosClaude({ instruccion, raiz: RAIZ }),
      { cwd: aislado, encoding: "utf8", timeout: 60 * 60_000, maxBuffer: 16 * 1024 * 1024 });
  } finally {
    fs.rmSync(aislado, { recursive: true, force: true });
  }
  const salida = leerSalidaJson(r.stdout ?? "");
  let modelUsage = {};
  try { modelUsage = JSON.parse(r.stdout ?? "").modelUsage ?? {}; } catch { modelUsage = {}; }
  const dictamen = leerDictamen(salida.texto, tramo.commits);
  const motivo = r.status !== 0 ? `claude salió con ${r.status ?? r.signal}` : salida.error
    ?? (!opusAcreditado(modelUsage) ? "Opus no consta en modelUsage" : dictamen.motivo);
  fs.mkdirSync(SALIDA_DIARIA, { recursive: true });
  const nombre = nombreLibre(`${hoy()}-diaria-${marca.slice(0, 7)}-${tramo.hasta.slice(0, 7)}-opus.md`,
    (n) => fs.existsSync(path.join(SALIDA_DIARIA, n)) || fs.existsSync(path.join(SALIDA_DIARIA, n.replace(/\.md$/, ".json"))));
  const rutaMd = path.join(SALIDA_DIARIA, nombre);
  const cabecera = `# Auditoría diaria D33 (Opus) de ${marca.slice(0, 7)}..${tramo.hasta.slice(0, 7)}`;
  fs.writeFileSync(rutaMd, documentoDictamen(cabecera, salida.texto), { flag: "wx" });
  const noLeidos = Object.fromEntries(tramo.commits.map((hash) => [hash, archivosDe(hash).filter(esNoLeido)])
    .filter(([, rutas]) => rutas.length));
  const meta = { version: 1, desde: marca, hasta: tramo.hasta, head, commits: tramo.commits, arreglos, noLeidos,
    modelUsage, sha256Texto: huella(salida.texto), motivo, registradas: [] };
  const rutaJson = rutaMd.replace(/\.md$/, ".json");
  fs.writeFileSync(rutaJson, `${JSON.stringify(meta, null, 2)}\n`, { flag: "wx" });
  if (motivo !== null) {
    fs.writeFileSync(rutaJson.replace(/\.json$/, ".claude.json"), r.stdout ?? "", { flag: "wx" });
    salir(1, `FALLO (${motivo})  ${path.relative(RAIZ, rutaJson)}`);
  }
  const { p1, p2, p3 } = dictamen.veredicto;
  console.log(`P1=${p1} P2=${p2} P3=${p3}  ${path.relative(RAIZ, rutaJson)}`);
  return p1 > 0;
}

/** D33 por nj-auditoria: deja el índice y un anexo por commit del tramo pendiente; no llama a la CLI de claude. */
function tramoParaAgente(args) {
  if (integracionActiva(RAIZ)) salir(2, "integrar en curso: espera a que termine");
  const head = git("rev-parse", "HEAD");
  const marca = leerMarcaAuditoria(RAIZ, head);
  const { pendientes } = pendientesDeAuditar(commitsDelRango(RAIZ, marca, head));
  if (!pendientes.length) { console.log("nada que auditar"); return; }
  const { anexoDe, tramo } = calcularTramo(args, pendientes);
  const carpeta = path.join(SALIDA_DIARIA, `${hoy()}-tramo-${marca.slice(0, 7)}-${tramo.hasta.slice(0, 7)}`);
  fs.mkdirSync(path.join(carpeta, "anexos"), { recursive: true });
  const anexos = tramo.commits.map((hash) => {
    const ruta = path.join("anexos", `${hash.slice(0, 7)}.patch`);
    fs.writeFileSync(path.join(carpeta, ruta), anexoDe(hash));
    return path.join(carpeta, ruta);
  });
  const indice = path.join(carpeta, "INDICE.md");
  fs.writeFileSync(indice, documentoTramo({ repo: RAIZ, desde: marca, hasta: tramo.hasta, commits: tramo.commits, anexos }));
  console.log(`Tramo ${marca.slice(0, 7)}..${tramo.hasta.slice(0, 7)}: ${tramo.commits.length} de ${pendientes.length} pendientes  ${path.relative(RAIZ, indice)}`);
  for (const hash of tramo.commits) console.log(hash);
}

/** Avanza la marca con un dictamen de `diaria` (--dictamen) o de nj-auditoria (--dictamen-md): antes, cada P2 y P3 a projectmem. */
function avanzar(args) {
  const iJson = args.indexOf("--dictamen");
  const iMd = args.indexOf("--dictamen-md");
  const i = iMd >= 0 ? iMd : iJson;
  if ((iMd >= 0 && iJson >= 0) || i < 0 || !args[i + 1]) {
    salir(2, "uso: avanzar (--dictamen <ruta.json> | --dictamen-md <ruta.md>) --explicacion-leida");
  }
  const deAgente = iMd >= 0;
  if (integracionActiva(RAIZ)) salir(2, "integrar en curso: espera a que termine antes de avanzar la marca");
  // Un solo avanzar a la vez: dos con el mismo dictamen registrarían dos veces en pjm (P2-2 de la revisora).
  fs.mkdirSync(SALIDA_DIARIA, { recursive: true });
  const cerrojo = path.join(SALIDA_DIARIA, "avanzar.lock");
  try { fs.writeFileSync(cerrojo, `${process.pid}\n`, { flag: "wx" }); } catch (error) {
    if (error.code !== "EEXIST") throw error;
    salir(1, `otro avanzar en curso (${path.relative(RAIZ, cerrojo)}); si no hay ninguno, bórralo y repite`);
  }
  process.on("exit", () => fs.rmSync(cerrojo, { force: true }));
  const head = git("rev-parse", "HEAD");
  const marca = leerMarcaAuditoria(RAIZ, head);
  let rutaJson; let rutaMd; let texto; let meta; let v; let hasta; let cabecera = null;
  if (deAgente) {
    // El dictamen del agente es solo texto: el tramo sale de los COMMIT que revisó, que deben ser los primeros pendientes.
    rutaMd = path.resolve(args[i + 1]);
    texto = fs.readFileSync(rutaMd, "utf8").trim();
    const { pendientes } = pendientesDeAuditar(commitsDelRango(RAIZ, marca, head));
    v = verificarDictamenAgente(texto, { pendientes });
    if (!v.valido) salir(1, `FALLO (${v.motivo})  la marca no avanza`);
    hasta = v.hasta;
    const nombre = nombreDictamenAgente({ fecha: hoy(), desde: marca, hasta, sha256Texto: huella(texto) });
    cabecera = `# Auditoría diaria D33 (nj-auditoria) de ${marca.slice(0, 7)}..${hasta.slice(0, 7)}`;
    rutaJson = path.join(SALIDA_DIARIA, nombre.replace(/\.md$/, ".json"));
    // Un reintento (otro día, misma huella) recupera lo ya registrado; con otra huella o marca, el nombre es otro.
    meta = fs.existsSync(rutaJson) ? JSON.parse(fs.readFileSync(rutaJson, "utf8"))
      : metaDictamenAgente({ desde: marca, head, commits: v.commits, sha256Texto: huella(texto) });
  } else {
    rutaJson = path.resolve(args[i + 1]);
    meta = JSON.parse(fs.readFileSync(rutaJson, "utf8"));
    rutaMd = rutaJson.replace(/\.json$/, ".md");
    texto = cuerpoDictamen(fs.readFileSync(rutaMd, "utf8"));
    hasta = /^[0-9a-f]{40}$/.test(meta.hasta ?? "") ? meta.hasta : null;
  }
  if (meta.enCurso) {
    salir(1, `una incidencia quedó a medias (clave ${meta.enCurso}): búscala en pjm («[d33 ${meta.enCurso}]»), pásala a registradas `
      + `en ${path.relative(RAIZ, rutaJson)} si está, quita enCurso y repite`);
  }
  if (!deAgente) {
    const hastaEnHead = hasta !== null && esAncestro(RAIZ, marca, hasta) && esAncestro(RAIZ, hasta, head);
    const pendientes = hastaEnHead ? pendientesDeAuditar(commitsDelRango(RAIZ, marca, hasta)).pendientes.map((c) => c.hash) : [];
    v = verificarDictamen(meta, texto, { marca, pendientes, hastaEnHead, sha256Texto: huella(texto) });
    if (!v.valido) salir(1, `FALLO (${v.motivo})  la marca no avanza`);
  }
  // La explicación no se analiza: alguien debe leerla antes de mover la marca (P2-1 de la revisora, 18/12).
  console.log(`Dictamen: ${path.relative(RAIZ, rutaMd)}`);
  for (const aviso of avisosExplicacion(texto)) console.log(`Aviso: la explicación nombra un nivel: ${aviso}`);
  if (!args.includes("--explicacion-leida")) salir(2, "lee la explicación y repite con --explicacion-leida; la marca no avanza");
  // La evidencia queda versionada antes de citarla en pjm y de avanzar la marca.
  fs.mkdirSync(DESTINO, { recursive: true });
  const copiar = (contenido, nombre) => {
    const destino = path.join(DESTINO, nombre);
    const existente = fs.existsSync(destino) ? fs.readFileSync(destino, "utf8") : null;
    if (decidirCopia(contenido, existente) === "escribir") fs.writeFileSync(destino, contenido, { flag: "wx" });
    return path.relative(RAIZ, destino);
  };
  const versionado = deAgente ? copiar(documentoDictamen(cabecera, texto), path.basename(rutaJson).replace(/\.json$/, ".md"))
    : copiar(fs.readFileSync(rutaMd, "utf8"), path.basename(rutaMd));
  if (deAgente) fs.writeFileSync(rutaJson, `${JSON.stringify(meta, null, 2)}\n`);
  const clave = (h) => huella([h.nivel, h.commit, h.ubicacion, h.resumen].join("\n")).slice(0, 16);
  for (const incidencia of incidenciasPjm(v.hallazgos, { ruta: versionado, registradas: meta.registradas, clave })) {
    // La clave se anota antes de llamar a pjm: si el proceso muere entre medias, el reintento no la repite a ciegas.
    meta.enCurso = incidencia.clave;
    fs.writeFileSync(rutaJson, `${JSON.stringify(meta, null, 2)}\n`);
    const r = spawnSync("pjm", incidencia.args, { cwd: RAIZ, encoding: "utf8" });
    if (r.status !== 0) {
      meta.enCurso = null;
      fs.writeFileSync(rutaJson, `${JSON.stringify(meta, null, 2)}\n`);
      salir(1, `pjm log falló (${r.status ?? r.signal}); la marca no avanza. Repite avanzar: no duplica las ya registradas`);
    }
    meta.registradas.push(incidencia.clave);
    meta.enCurso = null;
    fs.writeFileSync(rutaJson, `${JSON.stringify(meta, null, 2)}\n`);
  }
  // Los metadatos, ya con todas las incidencias, se versionan antes que la marca: nunca va por delante de la evidencia.
  fs.writeFileSync(path.join(DESTINO, path.basename(rutaJson)), fs.readFileSync(rutaJson, "utf8"));
  escribirMarca(RAIZ, head, marca, hasta);
  console.log(`AUDITADO_HASTA: ${hasta}  ${versionado}`);
}

const [orden, ...args] = process.argv.slice(2);
let bloquea = false;
if (orden === "push") {
  const i = args.indexOf("--commit");
  const explicito = i >= 0 && Boolean(args[i + 1]);
  const rango = explicito ? ["-1", args[i + 1]] : ["origin/main..HEAD"];
  const log = git("log", "--format=%H%x1f%s%x1f%b%x1e", ...rango);
  let commits;
  try { commits = elegirCommits(log, explicito); } catch (error) { console.error(error.message); process.exit(2); }
  if (!commits.length) console.log("Ninguna integración de código sin subir.");
  for (const c of commits) {
    const recibo = reciboDe(c.tarjeta);
    const { texto, fallo } = preguntar("sonnet", instruccionRevisor({ repo: RAIZ, sha: c.sha, tarjeta: c.tarjeta, recibo }), 20);
    const ruta = guardar(`${hoy()}-${c.sha.slice(0, 7)}-sonnet.md`, `# Auditoría Sonnet de ${c.sha.slice(0, 7)}\n\n${c.asunto}`, texto);
    bloquea = informar(ruta, leerVeredicto(texto), fallo) || bloquea;
  }
} else if (orden === "tanda") {
  const i = args.indexOf("--desde");
  if (i < 0 || !args[i + 1]) { console.error("uso: tanda --desde <commit>"); process.exit(2); }
  const desde = git("rev-parse", args[i + 1]);
  const hasta = git("rev-parse", "HEAD");
  const { texto, fallo } = preguntar("opus", instruccionTanda({ repo: RAIZ, desde, hasta }), 60);
  const ruta = guardar(`${hoy()}-tanda-${desde.slice(0, 7)}-${hasta.slice(0, 7)}-opus.md`,
    `# Auditoría Opus de la tanda ${desde.slice(0, 7)}..${hasta.slice(0, 7)}`, texto);
  bloquea = informar(ruta, leerVeredicto(texto), fallo);
} else if (orden === "diaria") {
  bloquea = diaria(args);
} else if (orden === "tramo") {
  tramoParaAgente(args);
} else if (orden === "avanzar") {
  avanzar(args);
} else if (orden === "peticion") {
  if (!args[0]) { console.error("uso: peticion <archivo>"); process.exit(2); }
  peticion(args[0]);
} else {
  console.error("uso: node herramientas/auditar-claude.mjs push | tanda --desde <commit> | diaria [--max-commits <n>] [--max-bytes <n>] [--arreglos <sha,…>] | tramo [--max-commits <n>] [--max-bytes <n>] | avanzar (--dictamen <ruta.json> | --dictamen-md <ruta.md>) --explicacion-leida | peticion <archivo>");
  process.exit(2);
}
process.exit(bloquea ? 1 : 0);
