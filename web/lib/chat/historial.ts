import { gastoPorMensaje } from "../../config/nucleo";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { PoolClient } from "pg";
import { transaccion } from "../bd/conexion";
import { turno, type Final } from "./contrato";

export function cuotaDiaria(valor = process.env.WEB_CUOTA_DIARIA) {
  if (valor === undefined || valor === "") return 20;
  const limite = z.string().regex(/^\d+$/).transform(Number).pipe(z.int().nonnegative().max(2147483647));
  return limite.safeParse(valor).data ?? 0;
}

const dia = "(now() AT TIME ZONE 'Europe/Madrid')::date";
const reciente = z.object({ id: z.uuid(), titulo: z.string() });

export async function historial(cuenta: string) {
  return transaccion(async (c) => {
    const { rows } = await c.query(
      "SELECT id,titulo FROM conversaciones WHERE cuenta_id=$1 ORDER BY actualizada DESC,id",
      [cuenta],
    );
    const uso = await c.query<{ consultas: number }>(
      "SELECT consultas FROM consumo WHERE cuenta_id=$1 AND dia=" + dia,
      [cuenta],
    );
    return {
      consultas: reciente.array().parse(rows),
      disponibles: Math.max(0, cuotaDiaria() - (uso.rows[0]?.consultas ?? 0)),
    };
  });
}

export async function leerConversacion(cuenta: string, id: string) {
  const { rows } = await transaccion((c) =>
    c.query(
      `SELECT t.id,t.conversacion_id AS conversacion,t.pregunta,t.respuesta AS resultado
   FROM turnos t JOIN conversaciones c ON t.conversacion_id=c.id
   WHERE c.cuenta_id=$1 AND c.id=$2 ORDER BY t.orden`,
      [cuenta, z.uuid().parse(id)],
    ),
  );
  return turno.array().parse(rows.map((fila) => ({ ...fila, gasto: gastoPorMensaje(fila.gasto) })));
}

type Conversacion = { id: string; remota: string };
async function resolver(cliente: PoolClient, cuenta: string, id?: string) {
  if (!id) return { id: randomUUID(), remota: undefined };
  // La web usa su id local. Se admite también el UUID de final si identifica un único hilo propio.
  const { rows } = await cliente.query<Conversacion>(
    "SELECT id,remota FROM conversaciones WHERE cuenta_id=$1 AND (id=$2 OR remota=$2) ORDER BY (id=$2) DESC LIMIT 2",
    [cuenta, id],
  );
  if (rows.length === 1 || rows[0]?.id === id) return rows[0];
}

export type Reserva = {
  id: string;
  cuenta: string;
  turno: string;
  remota?: string;
  disponibles: number;
};
export function reservar(cuenta: string, id?: string) {
  return transaccion(async (c) => {
    const propia = await resolver(c, cuenta, id);
    if (!propia) return "ajena" as const;
    const limite = cuotaDiaria();
    if (!limite) return "cuota" as const;
    const uso = await c.query<{ consultas: number }>(
      `
     INSERT INTO consumo(cuenta_id,dia,consultas) VALUES($1,${dia},1)
     ON CONFLICT(cuenta_id,dia) DO UPDATE SET consultas=consumo.consultas+1
     WHERE consumo.consultas<$2 RETURNING consultas`,
      [cuenta, limite],
    );
    if (!uso.rowCount) return "cuota" as const;
    return {
      ...propia,
      cuenta,
      turno: randomUUID(),
      disponibles: limite - uso.rows[0].consultas,
    } satisfies Reserva;
  });
}

export async function guardarTurno(reserva: Reserva, pregunta: string, resultado: Final) {
  const { id, cuenta, remota } = reserva;
  await transaccion(async (c) => {
    if (remota) {
      const edicion = await c.query(
        "UPDATE conversaciones SET actualizada=clock_timestamp() WHERE id=$1 AND cuenta_id=$2 AND remota=$3",
        [id, cuenta, remota],
      );
      if (edicion.rowCount !== 1) throw Error("La conversación no se pudo recuperar.");
    } else {
      await c.query(
        "INSERT INTO conversaciones(id,cuenta_id,remota,titulo) VALUES ($1,$2,$3,left($4,120))",
        [id, cuenta, resultado.conversationId, pregunta],
      );
    }
    await c.query("INSERT INTO turnos(id,conversacion_id,pregunta,respuesta) VALUES ($1,$2,$3,$4)", [
      reserva.turno,
      id,
      pregunta,
      JSON.stringify(resultado),
    ]);
  });
}
