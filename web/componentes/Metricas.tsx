import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const medicion = z.strictObject({
  nombre: z.string().min(1),
  valor: z.number().nonnegative(),
  unidad: z.string(),
  fecha: z.iso.date(),
});
async function leerMediciones() {
  const contenido = await readFile(path.join(process.cwd(), "content", "metricas.json"), "utf8");
  return z.array(medicion).min(1).parse(JSON.parse(contenido));
}
export async function Metricas() {
  const cifras = await leerMediciones().catch(() => undefined);
  if (!cifras) return null;
  return (
    <section>
      <h2>Mediciones publicadas</h2>
      <dl>
        {cifras.map((m, i) => (
          <div key={i}>
            <dt>{m.nombre}</dt>
            <dd>
              {m.valor.toLocaleString("es-ES")} {m.unidad} · <time>{m.fecha}</time>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
