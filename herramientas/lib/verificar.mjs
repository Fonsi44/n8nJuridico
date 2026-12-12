// NUEVO-PORQUE: T30. El contrato de los grupos de CI se comprueba sin lanzar herramientas.
import { createHash, randomUUID } from "node:crypto";
import { homedir } from "node:os";
import fs from "node:fs";
import path from "node:path";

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

export function huellaProducto(git, oid) {
  const entradas = git("-c", "core.quotePath=true", "ls-tree", "-r", oid);
  // Git cita la ruta completa cuando contiene caracteres especiales.
  const producto = entradas.split("\n").filter((entrada) => !/\t"?docs\//.test(entrada)).join("\n");
  return createHash("sha256").update(producto).digest("hex");
}

function oidVerificado(archivo) {
  try {
    const { oid, fecha } = JSON.parse(fs.readFileSync(archivo, "utf8"));
    if (typeof oid === "string" && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(oid)
      && typeof fecha === "string" && Number.isFinite(Date.parse(fecha))) {
      return oid;
    }
  } catch {
    // Si la marca falta o no se puede leer, se verifica el producto.
  }
}

function guardarVerificacion(archivo, oid) {
  const temporal = `${archivo}.${randomUUID()}.tmp`;
  try {
    fs.mkdirSync(path.dirname(archivo), { recursive: true, mode: 0o700 });
    fs.writeFileSync(temporal, JSON.stringify({ oid, fecha: new Date().toISOString() }) + "\n",
      { flag: "wx", mode: 0o600 });
    fs.renameSync(temporal, archivo);
  } catch (error) {
    console.warn(`verificar: no se pudo guardar la huella del producto (${error.message})`);
    try { fs.rmSync(temporal, { force: true }); } catch { /* La marca final no se publicó. */ }
  }
}

export function verificarProductoPush({
  directorio, huella, oid, argumentos = [], repoCorrecto = true, forzar = false, comprobar, anunciar = console.log,
}) {
  // Solo pnpm verificar sin argumentos ejecuta la puerta completa del push.
  if (argumentos.length) return comprobar(argumentos);

  const archivo = path.join(directorio, huella);
  const anterior = forzar ? undefined : oidVerificado(archivo);
  if (anterior) {
    anunciar(`producto ya verificado en ${anterior}`);
    return null;
  }

  const fallo = comprobar(argumentos);
  if (fallo === null && repoCorrecto) guardarVerificacion(archivo, oid);
  return fallo;
}
