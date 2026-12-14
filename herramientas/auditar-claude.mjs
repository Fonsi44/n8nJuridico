#!/usr/bin/env node
// NUEVO-PORQUE: propietario (14/12/2026): el coordinador Codex pide las auditorías a Claude con el plan del propietario.
// Uso: node herramientas/auditar-claude.mjs push [--commit <sha>]   un revisor Sonnet por integración de código sin
//      subir (o solo la indicada)
//      node herramientas/auditar-claude.mjs tanda --desde <commit>   auditoría Opus del rango <commit>..HEAD (una al día)
// Informe en docs/evidencia/auditorias-claude/. Sale con 1 si hay un P1, si falta el veredicto o si Claude falla:
// entonces no se hace push y se abre una reparación. Claude corre fuera del repo (sin sus ganchos) y solo puede leer.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { directorioFueraDe, elegirCommits, instruccionRevisor, instruccionTanda, leerVeredicto, nombreLibre } from "./lib/auditar-claude.mjs";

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

function preguntar(modelo, instruccion, minutos) {
  const candidatos = [os.tmpdir(), path.join(os.homedir(), ".cache", "n8njuridico")]
    .map((dir) => { fs.mkdirSync(dir, { recursive: true }); return fs.realpathSync(dir); });
  const aislado = fs.mkdtempSync(path.join(directorioFueraDe(fs.realpathSync(RAIZ), candidatos), "auditar-claude-"));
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
} else {
  console.error("uso: node herramientas/auditar-claude.mjs push | tanda --desde <commit>");
  process.exit(2);
}
process.exit(bloquea ? 1 : 0);
