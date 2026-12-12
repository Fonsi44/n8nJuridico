import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { mkdir, open, realpath, unlink, rmdir } from "node:fs/promises";
import { constants } from "node:fs";
import { isAbsolute, join, resolve, sep, dirname } from "node:path";
import { z } from "zod";
import { esquema } from "../bd/conexion";

const ubicacion = z.strictObject({
  expediente: z.uuid(),
  id: z.uuid(),
  huella: z.string().regex(/^[a-f0-9]{64}$/),
});
type Ubicacion = z.infer<typeof ubicacion>;
export const huellaDe = (datos: Buffer) => createHash("sha256").update(datos).digest("hex");

async function raiz() {
  const nombre = esquema();
  const ruta = process.env.WEB_ALMACEN_DIR;
  if (!ruta || !isAbsolute(ruta)) throw Error("Falta el almacén local.");
  const real = await realpath(ruta);
  const proyecto = await realpath(process.cwd());
  if (nombre !== "public") {
    if (real !== join(proyecto, ".cache", "almacenes", nombre))
      throw Error("Almacén de prueba incorrecto.");
  } else {
    const repo = resolve(proyecto, "..");
    if (real === repo || real.startsWith(repo + sep))
      throw Error("El almacén debe estar fuera del repositorio.");
  }
  return real;
}
async function fichero(origen: Ubicacion, nuevo = false) {
  const u = ubicacion.parse(origen);
  const raizAlmacen = await raiz();
  const carpeta = join(raizAlmacen, u.expediente);
  if (nuevo) await mkdir(carpeta, { mode: 0o700, recursive: true });
  if ((await realpath(carpeta)) !== carpeta) throw Error("Directorio inesperado.");
  const dir = join(carpeta, u.id);
  if (nuevo) await mkdir(dir, { mode: 0o700 });
  if ((await realpath(dir)) !== dir) throw Error("Directorio inesperado.");
  return join(dir, u.huella);
}
function vinculo(u: Ubicacion) {
  return Buffer.from([u.expediente, u.id, u.huella].join("/"));
}
export async function escribir(u: Ubicacion, clave: Buffer, bytes: Buffer) {
  const iv = randomBytes(12);
  const aes = createCipheriv("aes-256-gcm", clave, iv);
  aes.setAAD(vinculo(u));
  const datos = Buffer.concat([iv, aes.update(bytes), aes.final(), aes.getAuthTag()]);
  const ruta = await fichero(u, true);
  const fd = await open(ruta, "wx", 0o600);
  try {
    await fd.writeFile(datos);
    await fd.sync();
  } catch (e) {
    await unlink(ruta).catch(() => {});
    await rmdir(dirname(ruta)).catch(() => {});
    throw e;
  } finally {
    await fd.close();
  }
}
export async function recuperar(u: Ubicacion, clave: Buffer, tamano: number) {
  const fd = await open(await fichero(u), constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const estado = await fd.stat();
    if (!estado.isFile() || estado.size !== tamano + 28) throw Error("Tamaño incorrecto.");
    const datos = await fd.readFile();
    const aes = createDecipheriv("aes-256-gcm", clave, datos.subarray(0, 12));
    aes.setAAD(vinculo(u));
    aes.setAuthTag(datos.subarray(-16));
    const bytes = Buffer.concat([aes.update(datos.subarray(12, -16)), aes.final()]);
    if (huellaDe(bytes) !== u.huella) throw Error("Huella incorrecta.");
    return bytes;
  } finally {
    await fd.close();
  }
}

export type PendienteLocal = { ubicacion: Ubicacion; bytes: Buffer };
// Uso exclusivo del lote que ha creado esta ubicación y ha comprobado el rollback.
export async function retirar(u: Ubicacion) {
  const ruta = await fichero(u);
  await unlink(ruta);
  await rmdir(dirname(ruta));
}
