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
import { argumentosClaude, directorioFueraDe, elegirCommits, instruccionPeticion, instruccionRevisor, instruccionTanda,
  leerRespuesta, leerVeredicto, nombreLibre } from "./lib/auditar-claude.mjs";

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
  const destino = path.join(RAIZ, "tmp_codex/mesa/respuestas", path.basename(args[0]));
  if (fs.existsSync(destino)) { console.error(`ya existe ${path.relative(RAIZ, destino)}`); process.exit(2); }
  const aislado = dirAislado();
  // La petición va por la entrada estándar, como dato; nunca dentro de la orden.
  const r = spawnSync("claude", argumentosClaude({ instruccion: instruccionPeticion({ repo: RAIZ }), raiz: RAIZ }),
    { cwd: aislado, input: fs.readFileSync(args[0], "utf8"), encoding: "utf8", timeout: 30 * 60_000, maxBuffer: 16 * 1024 * 1024 });
  fs.rmSync(aislado, { recursive: true, force: true });
  const respuesta = leerRespuesta((r.stdout ?? "").trim());
  if (r.status !== 0 || !respuesta.valido) {
    console.error(`FALLO (salida ${r.status ?? r.signal}, respuesta ${respuesta.valido ? "válida" : "inválida"})\n${(r.stderr ?? "").slice(-2000)}`);
    process.exit(1);
  }
  fs.writeFileSync(destino, `${r.stdout.trim()}\n`, { flag: "wx" });
  console.log(`${respuesta.primera}  ${path.relative(RAIZ, destino)}`);
} else {
  console.error("uso: node herramientas/auditar-claude.mjs push | tanda --desde <commit> | peticion <archivo>");
  process.exit(2);
}
process.exit(bloquea ? 1 : 0);
