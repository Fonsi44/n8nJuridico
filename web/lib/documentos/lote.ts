import type { PoolClient } from "pg";
import { transaccion } from "../bd/conexion";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente } from "../expedientes/permisos";
import { escribir, retirar, type PendienteLocal } from "./almacen";
import type { Asunto } from "./repositorio";
import { claveDe } from "./registro";
import type { DatosSubida } from "./contrato";

type Reserva<T> = { resultado: T; lote: PendienteLocal[] };
type Ubicacion = PendienteLocal["ubicacion"];

// Ante un fallo de COMMIT puede haberse perdido solo la respuesta. Esperamos a
// que termine la operación y comprobamos en otra transacción qué se confirmó.
// Si la base no está disponible, conservamos el cifrado para su conciliación.
async function descartarNoConfirmados(expediente: string, creados: Ubicacion[]) {
  await transaccion(async (c) => {
    await c.query("SELECT id FROM expedientes WHERE id=$1 FOR UPDATE", [expediente]);
    const r = await c.query<{ id: string }>(
      `SELECT id FROM documentos WHERE expediente_id=$1 AND id=ANY($2::uuid[])
       UNION ALL SELECT id FROM correos WHERE expediente_id=$1 AND id=ANY($2::uuid[])`,
      [expediente, creados.map((u) => u.id)],
    );
    const confirmados = new Set(r.rows.map((x) => x.id));
    for (const u of creados) if (!confirmados.has(u.id)) await retirar(u);
  });
}
export async function conLote<T>(
  { cuenta, expediente }: Asunto,
  permiso: DatosSubida,
  reservar: (c: PoolClient) => Promise<Reserva<T>>,
) {
  const creados: Ubicacion[] = [];
  try {
    return await conExpediente(cuenta, expediente, async (c, actual) => {
      comprobarAlcance(actual, permiso);
      const { resultado, lote } = await reservar(c);
      if (!lote.length) return resultado;
      const clave = await claveDe(c, expediente);
      for (const { ubicacion, bytes } of lote) {
        if (ubicacion.expediente !== expediente) throw Error("Expediente incorrecto.");
        await escribir(ubicacion, clave, bytes);
        creados.push(ubicacion);
      }
      return resultado;
    });
  } catch (error) {
    if (creados.length) await descartarNoConfirmados(expediente, creados);
    throw error;
  }
}
