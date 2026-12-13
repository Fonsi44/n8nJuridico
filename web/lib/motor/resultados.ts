import type { Dictamen, VistaMotor, ReferenciaPasaje } from "../../contratos/motor";
import { aprobacionAplicable } from "./revision";

function validarPasajes(v: VistaMotor) {
  const indice = new Map(
    v.revision?.paginas.flatMap((p) => p.pasajes.map((f) => [f.pasaje_id, p] as const)),
  );
  function comprobar(f: ReferenciaPasaje) {
    const p = indice.get(f.pasaje_id);
    if (!p || p.pagina !== f.pagina || p.documento_id !== f.documento_id)
      throw Error("La referencia no coincide con la página.");
  }
  v.hechos.forEach((h) => comprobar(h.fuente));
  v.contradicciones.forEach((c) => {
    comprobar(c.izquierda);
    comprobar(c.derecha);
  });
  v.cuestiones.forEach((q) => {
    if (q.fundamento) comprobar(q.fundamento);
  });
  const ultima = v.dictamenes.toSorted((a, b) => b.version - a.version)[0];
  if (ultima && corresponde(v, ultima)) ultima.premisas.forEach((p) => p.documentos.forEach(comprobar));
}

// No incorporar los resultados a la respuesta HTTP ni a la hidratación
// mientras la aprobación no se corresponda con el conjunto recibido.
export function proyectarResultados(v: VistaMotor): VistaMotor {
  if (aprobacionAplicable(v)) {
    validarPasajes(v);
    return v;
  }
  return { ...v, hechos: [], cuestiones: [], contradicciones: [], dictamenes: [] };
}

export function corresponde(v: VistaMotor, d: Dictamen) {
  const a = v.revision?.aprobacion;
  if (!a || !aprobacionAplicable(v) || !d.entradas.aprobaciones.includes(a.aprobacion_id)) return false;
  if (d.entradas.huella_entrada !== v.progreso.huella_entrada) return false;
  return d.entradas.fechas.every((f) =>
    v.cuestiones.some(
      (c) =>
        c.cuestion_id === f.cuestion_id &&
        c.estado === "confirmada" &&
        c.fecha_juridica === f.fecha_juridica,
    ),
  );
}
