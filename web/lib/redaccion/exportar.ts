import type { Cuenta } from "../cuenta/sesion";
import { conExpediente } from "../expedientes/permisos";
import { guardadosDe } from "../expedientes/lectura";
import { componer, reunirCitas, type Escrito } from "./escrito";
import { atribuir } from "./atribucion";
import { crearPdf } from "./pdf";
import { crearWord } from "./word";

export async function exportar(cuenta: Cuenta, id: string, escrito: Escrito, formato: "docx" | "pdf") {
  const citas = await conExpediente(cuenta, id, async (c) => {
    const elegidas = new Set(
      escrito.apartados.flatMap((a) => a.flatMap((t) => (t.cita ? [t.cita] : []))),
    );
    if (!elegidas.size) return [];
    return reunirCitas(await guardadosDe(c, id)).filter((c) => elegidas.has(c.id));
  });
  const documento = componer(escrito, await atribuir(citas, "descarga"));
  return formato === "pdf" ? crearPdf(documento) : crearWord(documento);
}
