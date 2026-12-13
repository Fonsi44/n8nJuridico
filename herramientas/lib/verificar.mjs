// NUEVO-PORQUE: T30. El contrato de los grupos de CI se comprueba sin lanzar herramientas.
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { parseEnv } from "node:util";
import { homedir } from "node:os";
import fs from "node:fs";
import path from "node:path";

export function entornoSinVariablesWeb(env) {
  const entornoWeb = { ...env };
  for (const clave of Object.keys(entornoWeb)) {
    if (/^(WEB_|AUTH_|N8N_WEB_ENV$)/.test(clave)) delete entornoWeb[clave];
  }
  return entornoWeb;
}

export function prepararEntornoWeb(cwd, temporal = path.dirname(cwd)) {
  const origen = process.env.N8N_WEB_ENV || path.resolve(
    execFileSync("git", ["-C", path.resolve(import.meta.dirname, "../.."), "rev-parse", "--path-format=absolute", "--git-common-dir"], {
      encoding: "utf8",
    }).trim(), "../web/.env.local");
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
  const almacen = fs.mkdtempSync(path.join(temporal, "almacen-"));
  lineas.push(`WEB_ALMACEN_DIR="${almacen}"`);
  const web = path.join(cwd, "web");
  if (!fs.lstatSync(web).isDirectory()) return "web: se esperaba un directorio en la copia";
  fs.writeFileSync(path.join(web, ".env.local"), lineas.join("\n") + "\n", { flag: "wx", mode: 0o600 });
  return null;
}

export const comprobacionesRepo = [
  "herramientas", "saber", "gitleaks", "tamaño", "actionlint", "lychee", "osv",
];

const comprobacionesCi = [...comprobacionesRepo, "typecheck", "lint", "test:cobertura", "duplicados"];

export function seleccionarComprobaciones(grupo) {
  switch (grupo) {
    case "ci": return [...comprobacionesCi];
    case "mutaciones": return ["mutar"];
    case "todo": return [...comprobacionesCi, ...seleccionarComprobaciones("mutaciones")];
    default: throw new Error(`grupo de verificación desconocido: ${grupo}`);
  }
}

export function directorioVerificados() {
  return path.resolve(process.env.N8N_VERIFICADOS_DIR || path.join(homedir(), ".local/state/n8njuridico/verificados"));
}

function huellaArbol(git, oid, incluye) {
  const entradas = git("-c", "core.quotePath=true", "ls-tree", "-r", oid);
  // Git cita la ruta completa cuando contiene caracteres especiales.
  const hash = createHash("sha256");
  for (const entrada of entradas.split("\n")) {
    if (!entrada) continue;
    const ruta = entrada.split("\t")[1]?.replace(/^"/, "");
    if (!ruta) throw new Error("entrada de ls-tree sin ruta");
    if (incluye(ruta)) hash.update(entrada + "\n");
  }
  return hash.digest("hex");
}

export function huellaProducto(git, oid) {
  return huellaArbol(git, oid, (ruta) => !ruta.startsWith("docs/") && !ruta.startsWith("web/"));
}

export function huellaWeb(git, oid) {
  return huellaArbol(git, oid, (ruta) => ruta.startsWith("web/") || ruta.startsWith("db/migrations/")
    || ruta === "herramientas/verificar.mjs" || ruta === "herramientas/lib/verificar.mjs");
}

function oidVerificado(archivo, esperada) {
  try {
    const { oid, fecha, huella } = JSON.parse(fs.readFileSync(archivo, "utf8"));
    if (esperada && huella !== esperada) return;
    if (typeof oid === "string" && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(oid)
      && typeof fecha === "string" && Number.isFinite(Date.parse(fecha))) {
      return oid;
    }
  } catch {
    // Si la marca falta o no se puede leer, se verifica el producto.
  }
}

function guardarVerificacion(archivo, oid, huella) {
  const temporal = `${archivo}.${randomUUID()}.tmp`;
  try {
    fs.mkdirSync(path.dirname(archivo), { recursive: true, mode: 0o700 });
    fs.writeFileSync(temporal, JSON.stringify({ oid, fecha: new Date().toISOString(), huella }) + "\n",
      { flag: "wx", mode: 0o600 });
    fs.renameSync(temporal, archivo);
  } catch (error) {
    console.warn(`verificar: no se pudo guardar la huella del producto (${error.message})`);
    try { fs.rmSync(temporal, { force: true }); } catch { /* La marca final no se publicó. */ }
  }
}

export function verificarProductoPush({
  directorio, huella, oid, argumentos = [], repoCorrecto = true, forzar = false, comprobar, anunciar = console.log,
  web = false,
}) {
  // Solo pnpm verificar sin argumentos ejecuta la puerta completa del push.
  if (argumentos.length) return comprobar(argumentos);

  const archivo = path.join(directorio, web ? `web-${huella}` : huella);
  // El núcleo conserva el formato de sus marcas anteriores.
  const huellaEnMarca = web ? huella : undefined;
  const anterior = forzar ? undefined : oidVerificado(archivo, huellaEnMarca);
  if (anterior) {
    anunciar(`${web ? "web ya verificada" : "producto ya verificado"} en ${anterior}`);
    return null;
  }

  const fallo = comprobar(argumentos);
  if (fallo === null && repoCorrecto) guardarVerificacion(archivo, oid, huellaEnMarca);
  return fallo;
}
