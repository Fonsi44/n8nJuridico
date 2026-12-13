import { columnasHorario } from "../agenda/horas";
import type { PoolClient } from "pg";
import { z } from "zod";
import type { Cuenta } from "../cuenta/sesion";
import { final, type Final, type TurnoVisible } from "../chat/contrato";
import { conExpediente } from "./permisos";
import { nota, tarea, evento, participante, type Expediente, type Guardado } from "./contrato";

const entrada = z.object({
  id: z.uuid(),
  pregunta: z.string(),
  resultado: final,
  autor: z.string(),
});

function visible(f: Final): TurnoVisible["resultado"] {
  const { kind, notices } = f;
  if (kind === "abstention") {
    const { reason, message, tried, candidates } = f;
    return { kind, notices, reason, message, tried, candidates };
  }
  const { audit, evidence, text } = f;
  return { kind, notices, audit, evidence, text };
}
export async function guardadosDe(c: PoolClient, id: string): Promise<Guardado[]> {
  const { rows } = await c.query(
    `
   SELECT t.id,t.pregunta,t.respuesta AS resultado,a.correo AS autor
   FROM guardados g JOIN turnos t ON t.id=g.turno_id JOIN cuentas a ON a.id=g.autor_id
   WHERE g.expediente_id=$1 ORDER BY g.creado,t.orden`,
    [id],
  );
  return entrada
    .array()
    .parse(rows)
    .map(({ resultado, ...datos }) => ({
      ...datos,
      resultado: visible(resultado),
    }));
}
export function leerExpediente(cuenta: Cuenta, id: string): Promise<Expediente> {
  return conExpediente(cuenta, id, async (c, ficha) => {
    const notas = await c.query(
      `SELECT n.id,n.texto,n.creada,a.correo AS autor FROM notas n
      JOIN cuentas a ON a.id=n.autor_id WHERE n.expediente_id=$1 ORDER BY creada DESC`,
      [id],
    );
    const tareas = await c.query(
      `SELECT t.id,t.titulo,t.clase,t.version,${columnasHorario},to_char(t.fecha,'YYYY-MM-DD') AS fecha,t.hecha,a.correo AS autor
      FROM tareas t JOIN cuentas a ON a.id=t.autor_id WHERE t.expediente_id=$1 ORDER BY t.hecha,t.fecha,t.hora_inicio NULLS FIRST,t.hora_fin,t.id`,
      [id],
    );
    const actividad = await actividadDe(c, id);
    const guardados = await guardadosDe(c, id);
    const participantes = ficha.propio
      ? await c.query(
          `
     SELECT m.cuenta_id AS id,u.correo,a.cuenta_id IS NOT NULL AS asignado
     FROM expedientes e JOIN miembros m ON m.despacho_id=e.despacho_id
     JOIN cuentas u ON u.id=m.cuenta_id
     LEFT JOIN asignaciones a ON a.despacho_id=m.despacho_id AND a.expediente_id=e.id AND a.cuenta_id=m.cuenta_id
     WHERE e.id=$1 AND m.rol='miembro' ORDER BY u.correo`,
          [id],
        )
      : undefined;
    return {
      ...ficha,
      participantes: participante.array().parse(participantes?.rows ?? []),
      notas: nota.array().parse(notas.rows),
      tareas: tarea.array().parse(tareas.rows),
      actividad,
      guardados,
    };
  });
}

export async function actividadDe(c: PoolClient, id: string) {
  const actividad = await c.query(
    `SELECT x.id::text,x.detalle,x.fecha,a.correo AS autor FROM actividad x
      JOIN cuentas a ON a.id=x.actor_id WHERE x.expediente_id=$1 ORDER BY x.id DESC`,
    [id],
  );
  return evento.array().parse(actividad.rows);
}
