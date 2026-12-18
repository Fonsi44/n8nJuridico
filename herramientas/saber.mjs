#!/usr/bin/env node
// NUEVO-PORQUE: CLI del segundo cerebro: regenera el índice y comprueba las páginas (docs/README.md).
// Uso: node herramientas/saber.mjs indice | lint
import { comprobarTarjetas } from "./lib/tarjetas.mjs";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsearFrontmatter, lintPagina, generarIndice, enlacesDe } from "./lib/saber.mjs";
import { entradasPermitidas, entradasDesconocidas } from "./lib/estructura.mjs";
import { lineasPropias, filasDecisiones, evaluarLimite, problemasRecibo, marcasDeHistorial, problemasSkill } from "./lib/limites.mjs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";

ayudaSiSePide(import.meta.url);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGINAS = path.join(RAIZ, "docs/conocimiento/paginas");
const INDICE = path.join(RAIZ, "docs/conocimiento/indice.md");
const OTROS_CON_ENLACES = ["docs/README.md", "docs/DECISIONES.md", "docs/GLOSARIO.md"];
const RECIBOS = path.join(RAIZ, "docs/encargos/RECIBOS");
const leer = (r) => fs.readFileSync(path.join(RAIZ, r), "utf8");

// Topes de B1: CLAUDE.md ≤ 40 líneas propias; DECISIONES.md ≤ 30 filas (las cerradas van al histórico).
function limites(fallos) {
  const medidas = [["CLAUDE.md", lineasPropias(leer("CLAUDE.md")), 40],
    ["docs/DECISIONES.md", filasDecisiones(leer("docs/DECISIONES.md")), 30]];
  for (const [nombre, valor, maximo] of medidas) {
    const r = evaluarLimite(nombre, valor, maximo);
    if (r.nivel === "error") fallos.push(`${r.mensaje} (LIMITE)`);
    if (r.nivel === "aviso") console.log(`aviso: ${r.mensaje}`);
  }
}

// D25: docs/ y CLAUDE.md dicen solo lo vigente; el porqué de un cambio va en el commit. Los recibos y los dictámenes
// de auditoría quedan fuera: son salida literal de otro agente, no prosa del repo (propietario, 18/12).
const LITERALES = new Set(["docs/encargos/RECIBOS", "docs/evidencia/auditorias-claude"]);
function historial(fallos) {
  const md = (dir) => fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true }).flatMap((e) => {
    const r = path.join(dir, e.name);
    if (e.isDirectory()) return LITERALES.has(r) ? [] : md(r);
    return e.name.endsWith(".md") ? [r] : [];
  });
  for (const r of ["CLAUDE.md", ...md("docs")]) {
    for (const m of marcasDeHistorial(leer(r))) fallos.push(`${r}: HISTORIAL «${m}» (reescribe en su sitio; el porqué va en el commit)`);
  }
}

// D23: skills en .agents/skills (Codex) y .claude/skills como enlace a esa carpeta (Claude): un solo sitio.
function skills(fallos) {
  const dir = path.join(RAIZ, ".agents/skills");
  if (!fs.existsSync(dir)) return;
  const enlace = path.join(RAIZ, ".claude/skills");
  if (!fs.existsSync(enlace) || !fs.lstatSync(enlace).isSymbolicLink() || fs.readlinkSync(enlace) !== "../.agents/skills") {
    fallos.push(".claude/skills: SKILL_ENLACE debe ser un enlace simbólico a ../.agents/skills");
  }
  for (const d of fs.readdirSync(dir).filter((d) => fs.statSync(path.join(dir, d)).isDirectory())) {
    const f = path.join(dir, d, "SKILL.md");
    const texto = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
    for (const x of problemasSkill(d, texto)) fallos.push(`.agents/skills/${d}/SKILL.md: ${x.codigo} ${x.detalle}`);
  }
}

// D26: el primer nivel del repo es una lista cerrada (tabla de docs/README.md).
function estructura(fallos) {
  const listar = (...a) => execFileSync("git", ["-C", RAIZ, "ls-files", "-z", ...a], { encoding: "utf8" }).split("\0").filter(Boolean);
  const rutas = [...listar(), ...listar("--others", "--exclude-standard")].filter((r) => fs.existsSync(path.join(RAIZ, r)));
  for (const e of entradasDesconocidas(rutas, entradasPermitidas(leer("docs/README.md")))) {
    fallos.push(`${e}: ESTRUCTURA no está en «## Estructura del repositorio» de docs/README.md`);
  }
}

function recibos(fallos) {
  if (!fs.existsSync(RECIBOS)) return;
  for (const d of fs.readdirSync(RECIBOS).sort()) {
    const dir = path.join(RECIBOS, d);
    if (!fs.statSync(dir).isDirectory()) continue;
    const rev = path.join(dir, "REVISION.md");
    const revision = fs.existsSync(rev) ? fs.readFileSync(rev, "utf8") : null;
    for (const x of problemasRecibo(fs.readdirSync(dir), revision)) fallos.push(`docs/encargos/RECIBOS/${d}: ${x.codigo} ${x.detalle}`);
  }
}

function leerPaginas() {
  const lista = [];
  for (const [dir, esError] of [[PAGINAS, false], [path.join(PAGINAS, "errores"), true]]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
      const texto = fs.readFileSync(path.join(dir, f), "utf8");
      const fm = parsearFrontmatter(texto);
      lista.push({ slug: f.slice(0, -3), titulo: fm?.datos.titulo ?? "(sin título)", texto, esError,
        ruta: path.relative(RAIZ, path.join(dir, f)) });
    }
  }
  return lista;
}

function indice() {
  fs.writeFileSync(INDICE, generarIndice(leerPaginas()));
  console.log(`índice regenerado: ${path.relative(RAIZ, INDICE)}`);
}

function lint() {
  const paginas = leerPaginas();
  const slugs = new Set(paginas.map((p) => p.slug));
  const existe = (r) => fs.existsSync(path.isAbsolute(r) ? r : path.join(RAIZ, r));
  const fallos = [];
  for (const p of paginas) {
    for (const x of lintPagina({ texto: p.texto, existe, slugs, esError: p.esError })) fallos.push(`${p.ruta}: ${x.codigo} ${x.detalle}`);
  }
  for (const r of OTROS_CON_ENLACES.filter(existe)) {
    for (const s of enlacesDe(fs.readFileSync(path.join(RAIZ, r), "utf8"))) {
      if (!slugs.has(s)) fallos.push(`${r}: ENLACE_ROTO ${s}`);
    }
  }
  limites(fallos);
  recibos(fallos);
  historial(fallos);
  skills(fallos);
  estructura(fallos);
  try {
    fallos.push(...comprobarTarjetas(leer));
  } catch (error) {
    fallos.push(error.message);
  }
  const esperado = generarIndice(paginas);
  if (!fs.existsSync(INDICE) || fs.readFileSync(INDICE, "utf8") !== esperado) {
    fallos.push("docs/conocimiento/indice.md: INDICE_DESACTUALIZADO (node herramientas/saber.mjs indice)");
  }
  for (const f of fallos) console.log(f);
  console.log(fallos.length ? `${fallos.length} problema(s)` : `ok: ${paginas.length} páginas`);
  process.exitCode = fallos.length ? 1 : 0;
}

const orden = process.argv[2];
if (orden === "indice") indice();
else if (orden === "lint") lint();
else { console.error("uso: node herramientas/saber.mjs indice|lint"); process.exitCode = 2; }
