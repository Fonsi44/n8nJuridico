#!/usr/bin/env node
// NUEVO-PORQUE: propietario (14/12/2026): el coordinador Codex pide las auditorías a Claude con el plan del propietario.
// Uso: node herramientas/auditar-claude.mjs push [--commit <sha>]   un revisor Sonnet por integración de código sin
//      subir (o solo la indicada)
//      node herramientas/auditar-claude.mjs tanda --desde <commit>   auditoría Opus del rango <commit>..HEAD (una al día)
//      node herramientas/auditar-claude.mjs peticion <archivo>   responde una petición del coordinador (Opus con
//      advisor Fable, sin plugins ni MCP) en tmp_codex/mesa/respuestas/<mismo nombre>; sale con 1 si no es válida
// Informe en docs/evidencia/auditorias-claude/. Sale con 1 si hay un P1, si falta el veredicto o si Claude falla:
// entonces no se hace push y se abre una reparación. Claude corre fuera del repo (sin sus ganchos) y solo puede leer.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { argumentosClaude, directorioFueraDe, elegirCommits, gastoDelDia, instruccionPeticion, instruccionRevisor,
  instruccionTanda, leerRespuesta, leerSalidaJson, leerVeredicto, nombreLibre, referenciasCitadas, TOPE_DIARIO_USD,
  TOPE_LLAMADA_USD } from "./lib/auditar-claude.mjs";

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

/** Una sola petición a la vez: un cerrojo con el PID; si su dueño ya no vive, se sustituye. */
function tomarCerrojo() {
  const cerrojo = path.join(REGISTRO, ".en-curso");
  for (;;) {
    try { fs.writeFileSync(cerrojo, String(process.pid), { flag: "wx" }); return () => fs.rmSync(cerrojo, { force: true }); } catch (error) {
      if (error.code !== "EEXIST") throw error;
      const pid = Number(fs.readFileSync(cerrojo, "utf8"));
      let vive = false;
      if (Number.isInteger(pid) && pid > 0) {
        try { process.kill(pid, 0); vive = true; } catch (e) { if (e.code !== "ESRCH") throw e; }
      }
      if (vive) salir(2, `otra petición en curso (PID ${pid}); espera a que termine`);
      fs.rmSync(cerrojo, { force: true });
    }
  }
}

/** Copia al directorio aislado cada commit o rama citados que git resuelve: Claude lee la versión citada sin Bash. */
function anexar(texto, aislado) {
  const { commits, ramas } = referenciasCitadas(texto);
  const resolver = (ref) => { try { return git("rev-parse", "--verify", "--quiet", ref); } catch { return null; } };
  const piezas = [
    ...commits.map((c) => ({ nombre: c, sha: resolver(`${c}^{commit}`), mostrar: (sha) => ["show", "--stat", "--patch", sha] })),
    ...ramas.map((r) => ({ nombre: r.replace("/", "-"), sha: resolver(`refs/heads/${r}`),
      mostrar: () => ["log", "--stat", "--patch", "--format=commit %H%n%s%n", `main..${r}`] })),
  ].filter((p) => p.sha).slice(0, 10);
  fs.mkdirSync(path.join(aislado, "anexos"));
  return piezas.map((p) => {
    const texto = execFileSync("git", ["-C", RAIZ, ...p.mostrar(p.sha)], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const cuerpo = texto.length > MAX_ANEXO ? `${texto.slice(0, MAX_ANEXO)}\n[recortado a ${MAX_ANEXO} bytes de ${texto.length}]\n` : texto;
    const ruta = `anexos/${p.nombre}.patch`;
    fs.writeFileSync(path.join(aislado, ruta), cuerpo);
    return ruta;
  });
}

function peticion(archivo) {
  const nombre = path.basename(archivo);
  const destino = path.join(RAIZ, "tmp_codex/mesa/respuestas", nombre);
  if (fs.existsSync(destino)) salir(2, `ya existe ${path.relative(RAIZ, destino)}`);
  // respuestas/ es también el buzón del redactor: un nombre suyo nunca recibe un dictamen de Claude.
  if (fs.existsSync(path.join(RAIZ, "tmp_codex/mesa/peticiones", nombre))) salir(2, `${nombre} es una petición del redactor`);
  fs.mkdirSync(REGISTRO, { recursive: true });
  fs.mkdirSync(path.dirname(destino), { recursive: true }); // A18-6: antes de pagar la llamada
  const gasto = path.join(REGISTRO, "gasto.jsonl");
  const dia = hoy();
  const texto = fs.readFileSync(archivo, "utf8");
  const soltar = tomarCerrojo(); // antes del tope: dos peticiones a la vez no pasan las dos con el mismo saldo
  const gastado = fs.existsSync(gasto) ? gastoDelDia(fs.readFileSync(gasto, "utf8"), dia) : 0;
  if (gastado + TOPE_LLAMADA_USD > TOPE_DIARIO_USD) {
    soltar();
    salir(2, `tope diario: ${gastado.toFixed(2)} USD gastados hoy + ${TOPE_LLAMADA_USD} de esta llamada > ${TOPE_DIARIO_USD}`);
  }
  const aislado = dirAislado();
  let r;
  try {
    const anexos = anexar(texto, aislado);
    // La petición va por la entrada estándar, como dato; nunca dentro de la orden.
    r = spawnSync("claude", argumentosClaude({ instruccion: instruccionPeticion({ repo: RAIZ, anexos }), raiz: RAIZ }),
      { cwd: aislado, input: texto, encoding: "utf8", timeout: 30 * 60_000, maxBuffer: 16 * 1024 * 1024 });
  } finally {
    fs.rmSync(aislado, { recursive: true, force: true });
    soltar();
  }
  const salida = leerSalidaJson(r.stdout ?? "");
  const respuesta = leerRespuesta(salida.texto);
  const motivo = r.status !== 0 ? `claude salió con ${r.status ?? r.signal}` : salida.error
    ?? (!salida.advisor ? "sin uso del advisor en modelUsage" : respuesta.motivo);
  fs.appendFileSync(gasto, `${JSON.stringify({ fecha: new Date().toISOString(), dia, peticion: nombre, coste: salida.coste,
    modelos: salida.modelos, advisor: salida.advisor, valido: motivo === null, motivo })}\n`);
  const coste = salida.coste === null ? "coste desconocido" : `${salida.coste.toFixed(2)} USD`;
  if (motivo !== null) {
    // Lo pagado no se tira: la salida inválida queda para revisarla.
    const copia = path.join(REGISTRO, nombreLibre(nombre.replace(/\.md$/, "") + ".invalida.json", (n) => fs.existsSync(path.join(REGISTRO, n))));
    fs.writeFileSync(copia, JSON.stringify({ motivo, stdout: r.stdout ?? "", stderr: (r.stderr ?? "").slice(-4000) }, null, 2), { flag: "wx" });
    salir(1, `FALLO (${motivo}; ${coste})  ${path.relative(RAIZ, copia)}`);
  }
  fs.writeFileSync(destino, `${salida.texto}\n`, { flag: "wx" });
  console.log(`${respuesta.primera}  ${path.relative(RAIZ, destino)}  ${coste}, advisor sí`);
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
} else if (orden === "peticion") {
  if (!args[0]) { console.error("uso: peticion <archivo>"); process.exit(2); }
  peticion(args[0]);
} else {
  console.error("uso: node herramientas/auditar-claude.mjs push | tanda --desde <commit> | peticion <archivo>");
  process.exit(2);
}
process.exit(bloquea ? 1 : 0);
