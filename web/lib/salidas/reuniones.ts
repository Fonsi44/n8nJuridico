import type { PoolClient } from "pg";
import { createHmac } from "node:crypto";
import type { Cuenta } from "../cuenta/sesion";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { comprobarAlcance } from "../expedientes/escritura";
import { claveDe } from "../documentos/registro";
import { cifrar, descifrar } from "../integraciones/cifrado";
import { servicioDe } from "../integraciones/servicios";
import type { Recurso } from "./enlace";
import { SinConfirmacion } from "./errores";
import {
  destinoReunion,
  consultaReunion,
  vinculoReunion,
  type ConsultaReunion,
  type VinculoReunion,
} from "./vinculo";

type Sello = Recurso & { referencia: string; recibo: string; servicio: string };
const identidad = (s: Sello) =>
  [s.cuenta, s.expediente, s.origen, s.version, s.referencia, s.recibo, s.servicio]
    .join(":")
    .toLowerCase();
const derivar = (clave: Buffer) => createHmac("sha256", clave).update("cita/enlace/v1").digest();

export async function registrarReunion(
  c: PoolClient,
  s: Sello & { permiso: string | null },
  v?: VinculoReunion,
) {
  if (!destinoReunion.safeParse(s.servicio).success) {
    if (v) throw new SinConfirmacion();
    return;
  }
  const link = vinculoReunion.safeParse(v).data;
  if (!link || link.servicio !== s.servicio) throw new SinConfirmacion();
  const clave = derivar(await claveDe(c, s.expediente));
  const sobre = cifrar(link.enlace, clave, identidad(s));
  // Una conciliación tardía conserva el recibo, pero no puede restaurar un
  // enlace de una versión anterior ni de una identidad ya desconectada.
  await c.query(
    `UPDATE enlaces_salida l SET reunion_cifrada=$2 FROM tareas t,conexiones p
    WHERE l.referencia=$1 AND t.id=l.origen AND t.expediente_id=l.expediente_id AND t.clase='cita'
      AND NOT t.hecha AND t.version=l.version_enviada AND p.cuenta_id=l.cuenta_id
      AND p.proveedor=l.proveedor AND p.servicio=l.servicio AND p.sujeto=l.sujeto AND p.version=$3`,
    [s.referencia, sobre, s.permiso],
  );
}
type Fila = { referencia: string; recibo: string; clave: Buffer; reunion_cifrada: Buffer };
function abrir(s: Sello, f: Fila) {
  try {
    const enlace = descifrar(f.reunion_cifrada, derivar(f.clave), identidad(s));
    return vinculoReunion.parse({ servicio: s.servicio, enlace });
  } catch {
    throw new RecursoAusente();
  }
}
export function leerReunion(cuenta: Cuenta, expediente: string, datos: ConsultaReunion) {
  const p = consultaReunion.parse(datos);
  const s = servicioDe(p.servicio === "meet" ? "google" : "microsoft", p.servicio);
  return conExpediente(cuenta, expediente, async (c, ficha) => {
    comprobarAlcance(ficha, p);
    if (!s) throw new RecursoAusente();
    const { rows } = await c.query<Fila>(
      `SELECT l.referencia,l.recibo,k.clave,l.reunion_cifrada
       FROM enlaces_salida l JOIN tareas t ON l.expediente_id=t.expediente_id AND l.origen=t.id
       JOIN conexiones p ON p.cuenta_id=l.cuenta_id AND p.proveedor=l.proveedor AND p.servicio=l.servicio AND p.sujeto=l.sujeto
       JOIN claves_documentos k ON k.expediente_id=l.expediente_id
       WHERE t.expediente_id=$1 AND l.cuenta_id=$2 AND l.proveedor=$3 AND l.servicio=$4
         AND t.id=$5 AND t.clase='cita' AND NOT t.hecha AND t.version=$6 AND l.version_enviada=t.version
         AND l.reunion_cifrada IS NOT NULL AND l.revision_pendiente IS NULL
         AND $7=ANY(p.alcances) AND (p.vence>clock_timestamp() OR p.renovacion_cifrada IS NOT NULL)
       FOR SHARE OF p,l`,
      [ficha.id, cuenta.id, s.proveedor, p.servicio, p.id, p.version, s.alcance],
    );
    const f = rows[0];
    if (!f) throw new RecursoAusente();
    return abrir(
      {
        cuenta: cuenta.id,
        expediente: ficha.id,
        origen: p.id,
        version: p.version,
        referencia: f.referencia,
        recibo: f.recibo,
        servicio: p.servicio,
      },
      f,
    );
  });
}
