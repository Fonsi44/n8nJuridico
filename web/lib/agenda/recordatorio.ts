import type { PoolClient } from "pg";
import type { Carpeta } from "../expedientes/contrato";
import { z } from "zod";
import type { Cuenta } from "../cuenta/sesion";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { comprobarAlcance } from "../expedientes/escritura";
import { dia, tituloBreve, TareaDesfasada, claseAgenda, type SolicitudRecordatorio } from "./contrato";
export { TareaDesfasada } from "./contrato";

export function siguiente(fecha: string) {
  const inicio = dia.parse(fecha);
  if (inicio === "9999-12-31") throw new RangeError("El fin del recordatorio excede el calendario.");
  return new Date(Date.parse(inicio + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);
}
// RFC 5545 §3.1. La continuación ocupa un octeto. Nunca se corta un carácter.
function plegar(linea: string) {
  const partes = [];
  let actual = "";
  for (const caracter of linea) {
    if (Buffer.byteLength(actual + caracter) > 75) {
      partes.push(actual);
      actual = " ";
    }
    actual += caracter;
  }
  return [...partes, actual].join("\r\n");
}
const campos = z.object({
  uid: z.uuid(),
  secuencia: z.int().nonnegative(),
  fecha: dia,
  titulo: tituloBreve,
});
const calendario = (d: string) => d.replaceAll("-", "");
export function recordatorio(datos: z.infer<typeof campos>) {
  const { uid, secuencia, fecha, titulo } = campos.parse(datos);
  const sello = new Date().toISOString().replaceAll(/[-:]/g, "").slice(0, 15) + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cotejo//Agenda//ES",
    "BEGIN:VEVENT",
    "UID:" + uid + "@cotejo.invalid",
    "SEQUENCE:" + secuencia,
    "DTSTAMP:" + sello,
    "DTSTART;VALUE=DATE:" + calendario(fecha),
    "DTEND;VALUE=DATE:" + calendario(siguiente(fecha)),
    "SUMMARY:" + titulo.replace(/[\\,;]/g, "\\$&"),
    "CLASS:PRIVATE",
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(plegar)
    .join("\r\n");
}
const fila = z.object({
  uid: z.uuid(),
  secuencia: z.int().nonnegative(),
  fecha: dia,
  hecha: z.boolean(),
  clase: claseAgenda,
  version: z.uuid(),
});
export function fechaVigente(cuenta: Cuenta, expediente: string, p: SolicitudRecordatorio) {
  return conExpediente(cuenta, expediente, (c, ficha) => fechaEnExpediente(c, ficha, p));
}
export async function fechaEnExpediente(c: PoolClient, ficha: Carpeta, p: SolicitudRecordatorio) {
  comprobarAlcance(ficha, p);
  const r = await c.query(
    "SELECT uid_calendario AS uid,secuencia,to_char(fecha,'YYYY-MM-DD') AS fecha,hecha,clase,version FROM tareas WHERE expediente_id=$1 AND id=$2 FOR SHARE",
    [ficha.id, p.id],
  );
  if (!r.rowCount) throw new RecursoAusente();
  const actual = fila.parse(r.rows[0]);
  if (actual.version !== p.version) throw new TareaDesfasada();
  return { ...actual, titulo: p.titulo };
}
