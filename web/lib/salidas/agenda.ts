import type { PoolClient } from "pg";
import type { Cuenta } from "../cuenta/sesion";
import type { Carpeta } from "../expedientes/contrato";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { fechaEnExpediente } from "../agenda/recordatorio";
import { disponible, servicios, type Servicio } from "../integraciones/servicios";
import { integracionActiva } from "../integraciones/activas";
import {
  destinoAgenda,
  destinoCalendario,
  destinoLista,
  type OpcionAgenda,
  type PeticionAgenda,
} from "./contrato";
import { proyectarLista } from "./listas";
import { proyectarCalendario } from "./calendario";
import { vincular } from "./enlace";
import { SinConexion } from "./errores";

export function servicioAgenda(nombre: string) {
  if (!destinoAgenda.safeParse(nombre).success) return;
  return servicios.find((s) => s.servicio === nombre);
}
export function prepararAgenda(cuenta: Cuenta, expediente: string, p: PeticionAgenda) {
  return conExpediente(cuenta, expediente, (c, ficha) => cargarAgenda(c, ficha, cuenta, p));
}
export async function cargarAgenda(c: PoolClient, ficha: Carpeta, cuenta: Cuenta, p: PeticionAgenda) {
  const s = servicioAgenda(p.servicio);
  if (!s) throw new SinConexion();
  const actual = await fechaEnExpediente(c, ficha, p);
  const lista = destinoLista.safeParse(p.servicio).data;
  if (actual.clase === "cita" || (lista && actual.clase !== "tarea")) throw new RecursoAusente();
  const r = { cuenta: cuenta.id, expediente: ficha.id, origen: p.id, version: actual.version };
  const v = await vincular(c, r, s);
  const { titulo, fecha, hecha } = actual;
  if (lista)
    return {
      ...v,
      servicio: lista,
      contenido: proyectarLista({ servicio: lista, fecha, titulo, hecha }),
    };
  const servicio = destinoCalendario.parse(p.servicio);
  return {
    ...v,
    servicio,
    contenido: proyectarCalendario({ uid: v.referencia, fecha, titulo, servicio }, v.modo),
  };
}
async function opcion(c: PoolClient, cuenta: Cuenta, id: string, s: Servicio): Promise<OpcionAgenda> {
  const { rows } = await c.query<{ pendientes: string[] }>(
    `SELECT ARRAY(
   SELECT t.id FROM enlaces_salida l JOIN tareas t ON l.expediente_id=t.expediente_id AND l.origen=t.id
    WHERE l.cuenta_id=p.cuenta_id AND l.sujeto=p.sujeto AND l.proveedor=p.proveedor AND l.servicio=p.servicio
    AND l.expediente_id=$1 AND (l.revision_pendiente IS NOT NULL OR (l.recibo IS NOT NULL AND l.version_enviada<>t.version))
   ) AS pendientes FROM conexiones p WHERE cuenta_id=$2 AND proveedor=$3 AND servicio=$4
    AND sujeto IS NOT NULL AND $5=ANY(alcances) AND (vence>now() OR renovacion_cifrada IS NOT NULL)`,
    [id, cuenta.id, s.proveedor, s.servicio, s.alcance],
  );
  return {
    servicio: destinoAgenda.parse(s.servicio),
    nombre: s.servicio === "calendario" ? "Outlook" : s.nombre,
    activa: disponible(s),
    conectada: !!rows.length,
    pendientes: rows[0]?.pendientes ?? [],
  };
}
export async function opcionesAgendaDe(cuenta: Cuenta, id: string) {
  const activos = servicios.filter(
    (s) => destinoAgenda.safeParse(s.servicio).success && integracionActiva(s.bandera),
  );
  if (!activos.length) return [];
  return conExpediente(cuenta, id, async (c) => {
    const opciones: OpcionAgenda[] = [];
    for (const s of activos) opciones.push(await opcion(c, cuenta, id, s));
    return opciones;
  });
}
