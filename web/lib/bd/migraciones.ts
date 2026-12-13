import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { transaccion } from "./conexion.ts";

export async function migrar() {
  const ruta = join(process.cwd(), "migraciones");
  const nombres = (await readdir(ruta)).filter((n) => n.endsWith(".sql")).sort();
  if (
    !nombres.length ||
    nombres.some((n, i) => !/^\d{3}_[a-z0-9_]+\.sql$/.test(n) || Number(n.slice(0, 3)) !== i + 1)
  )
    throw Error("Revise la numeración de las migraciones.");
  return transaccion(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(hashtext('cotejo:' || current_schema()))");
    await c.query(
      "CREATE TABLE IF NOT EXISTS migraciones_web (nombre text PRIMARY KEY, huella text NOT NULL, aplicada timestamptz NOT NULL DEFAULT now())",
    );
    const { rows } = await c.query<{ nombre: string; huella: string }>(
      "SELECT nombre,huella FROM migraciones_web ORDER BY nombre",
    );
    if (rows.some((r, i) => r.nombre !== nombres[i]))
      throw Error("No coincide el orden de las migraciones.");
    const nuevas: string[] = [];
    for (const [i, nombre] of nombres.entries()) {
      const sql = await readFile(join(ruta, nombre), "utf8");
      const huella = createHash("sha256").update(sql).digest("hex");
      if (rows[i]) {
        if (rows[i].huella !== huella) throw Error("Se ha alterado una migración aplicada.");
        continue;
      }
      await c.query(sql);
      await c.query("INSERT INTO migraciones_web(nombre,huella) VALUES($1,$2)", [nombre, huella]);
      nuevas.push(nombre);
    }
    return nuevas;
  });
}
