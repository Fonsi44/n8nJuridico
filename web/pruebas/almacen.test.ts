import { randomBytes, randomUUID } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { test, expect } from "vitest";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { escribir, huellaDe, recuperar } from "../lib/documentos/almacen";
import { imagenDePrueba } from "./archivos";

test("la copia privada es inmutable, está cifrada y se recupera íntegra con su clave", async () => {
  const limpiar = await prepararEsquema(aleatorio());
  try {
    const bytes = await imagenDePrueba(),
      clave = randomBytes(32);
    const u = { expediente: randomUUID(), id: randomUUID(), huella: huellaDe(bytes) };
    await escribir(u, clave, bytes);
    const ruta = join(process.env.WEB_ALMACEN_DIR!, u.expediente, u.id, u.huella);
    expect((await stat(ruta)).mode & 0o777).toBe(0o600);
    expect((await readFile(ruta)).includes(bytes)).toBe(false);
    await expect(escribir(u, clave, bytes)).rejects.toThrow();
    await expect(recuperar(u, randomBytes(32), bytes.length)).rejects.toThrow();
    await expect(recuperar(u, clave, bytes.length + 1)).rejects.toThrow();
    expect(await recuperar(u, clave, bytes.length)).toEqual(bytes);
  } finally {
    await limpiar();
  }
});
