import { z } from "zod";
import type { Cuenta } from "../cuenta/sesion";
import { conExpediente } from "../expedientes/permisos";
import { atribuir } from "./atribucion";
import { guardadosDe } from "../expedientes/lectura";
import { reunirCitas, escrito, componer, nuevoEscrito, type PeticionBorrador } from "./escrito";

const fila = z.object({ version: z.uuid(), escrito });
export function leerBorrador(cuenta: Cuenta, id: string) {
  return conExpediente(cuenta, id, async (c, ficha) => {
    const { rows } = await c.query(
      "SELECT version, escrito FROM borradores WHERE expediente_id=$1 AND cuenta_id=$2",
      [id, cuenta.id],
    );
    const datos = rows.length ? fila.parse(rows[0]) : { version: null, escrito: nuevoEscrito() };
    const citas = await atribuir(reunirCitas(await guardadosDe(c, id)), "editor");
    return {
      ...datos,
      citas,
      id,
      nombre: ficha.nombre,
      acceso: ficha.acceso,
      compartido: ficha.compartido,
    };
  });
}

export function guardarBorrador(cuenta: Cuenta, id: string, datos: PeticionBorrador) {
  return conExpediente(cuenta, id, async (c) => {
    componer(datos.escrito, reunirCitas(await guardadosDe(c, id)));
    const campos = [id, cuenta.id, JSON.stringify(datos.escrito)];
    const r = datos.version
      ? await c.query(
          "UPDATE borradores SET escrito=$3::jsonb,version=gen_random_uuid(),actualizado=now() WHERE expediente_id=$1 AND cuenta_id=$2 AND version=$4 RETURNING version",
          [...campos, datos.version],
        )
      : await c.query(
          "INSERT INTO borradores(expediente_id,cuenta_id,escrito) VALUES($1,$2,$3::jsonb) ON CONFLICT DO NOTHING RETURNING version",
          campos,
        );
    if (!r.rowCount) return;
    return z.object({ version: z.uuid() }).parse(r.rows[0]);
  });
}

export function borrarBorrador(cuenta: Cuenta, id: string, version: string) {
  return conExpediente(cuenta, id, async (c) => {
    const r = await c.query(
      "DELETE FROM borradores WHERE expediente_id=$1 AND cuenta_id=$2 AND version=$3",
      [id, cuenta.id, version],
    );
    return r.rowCount === 1;
  });
}
export type PaginaBorrador = Awaited<ReturnType<typeof leerBorrador>>;
