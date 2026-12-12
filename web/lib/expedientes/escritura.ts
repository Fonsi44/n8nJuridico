import type { PoolClient } from "pg";
import { transaccion } from "../bd/conexion";
import type { Cuenta } from "../cuenta/sesion";
import { carpeta, type Carpeta, type Cambio, type NuevaCarpeta } from "./contrato";
import { conExpediente, registrar, SinPermiso, RecursoAusente } from "./permisos";

export class CambioDeAcceso extends Error {
  constructor(readonly actual: Carpeta) {
    super(
      "Ha cambiado el acceso al expediente. No se ha guardado. Revise quién puede leerlo antes de volver a guardar.",
    );
  }
}

async function guardar(c: PoolClient, id: string, autor: string, turno: string) {
  const propio = await c.query(
    `
    SELECT t.id FROM turnos t JOIN conversaciones h ON h.id=t.conversacion_id
    WHERE t.id=$1 AND h.cuenta_id=$2`,
    [turno, autor],
  );
  if (!propio.rowCount) throw new RecursoAusente();
  const alta = await c.query(
    "INSERT INTO guardados(expediente_id,autor_id,turno_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
    [id, autor, turno],
  );
  if (alta.rowCount) await registrar(c, id, autor, "Guardó una consulta con sus fuentes.");
}

export function crearExpediente(cuenta: Cuenta, datos: NuevaCarpeta) {
  return transaccion(async (c) => {
    const { rows } = await c.query<{ id: string; nombre: string }>(
      `SELECT d.id,d.nombre FROM despachos d JOIN miembros m ON d.id=m.despacho_id
    WHERE m.cuenta_id=$1 AND m.rol='titular' FOR SHARE OF m`,
      [cuenta.id],
    );
    if (rows.length !== 1) throw new SinPermiso();
    const alta = await c.query(
      "INSERT INTO expedientes (despacho_id,creador_id,nombre) VALUES ($1,$2,$3) RETURNING id,nombre,compartido",
      [rows[0].id, cuenta.id, datos.nombre],
    );
    const ficha = carpeta.parse({ ...alta.rows[0], despacho: rows[0].nombre, propio: true });
    await registrar(c, ficha.id, cuenta.id, "Creó el expediente privado.");
    if (datos.turno) await guardar(c, ficha.id, cuenta.id, datos.turno);
    return ficha;
  });
}

async function compartir(c: PoolClient, ficha: Carpeta, autor: string, compartido: boolean) {
  if (!ficha.propio) throw new SinPermiso();
  if (ficha.compartido === compartido) return ficha;
  await c.query("UPDATE expedientes SET compartido=$2 WHERE id=$1", [ficha.id, compartido]);
  await registrar(
    c,
    ficha.id,
    autor,
    compartido ? "Compartió el expediente con el despacho." : "Volvió a dejar el expediente privado.",
  );
  return { ...ficha, compartido };
}

async function completar(c: PoolClient, id: string, autor: string, tarea: string, hecha: boolean) {
  const { rows } = await c.query<{ titulo: string; hecha: boolean }>(
    "SELECT titulo, hecha FROM tareas WHERE expediente_id=$1 AND id=$2 FOR UPDATE",
    [id, tarea],
  );
  if (!rows.length) throw new RecursoAusente();
  if (rows[0].hecha === hecha) return;
  await c.query("UPDATE tareas SET hecha=$3 WHERE expediente_id=$1 AND id=$2", [id, tarea, hecha]);
  const detalle = hecha ? "Completó la tarea" : "Reabrió la tarea";
  await registrar(c, id, autor, detalle + " «" + rows[0].titulo + "».");
}

export function modificarExpediente(cuenta: Cuenta, id: string, datos: Cambio) {
  return conExpediente(cuenta, id, async (c, ficha) => {
    // Los permisos ya se comprobaron y la fila sigue bloqueada hasta acabar la escritura.
    if ("compartidoEsperado" in datos && datos.compartidoEsperado !== ficha.compartido) {
      throw new CambioDeAcceso(ficha);
    }
    const autor = cuenta.id;
    switch (datos.accion) {
      case "compartir":
        return compartir(c, ficha, autor, datos.compartido);
      case "guardar":
        await guardar(c, id, autor, datos.turno);
        break;
      case "anotar":
        await c.query("INSERT INTO notas(expediente_id,autor_id,texto) VALUES ($1,$2,$3)", [
          id,
          autor,
          datos.texto,
        ]);
        await registrar(c, id, autor, "Añadió una nota.");
        break;
      case "tarea":
        await c.query("INSERT INTO tareas(expediente_id,autor_id,titulo,fecha) VALUES ($1,$2,$3,$4)", [
          id,
          autor,
          datos.titulo,
          datos.fecha,
        ]);
        await registrar(c, id, autor, "Añadió la tarea «" + datos.titulo + "».");
        break;
      case "resolver":
        await completar(c, id, autor, datos.id, datos.hecha);
        break;
    }
    return ficha;
  });
}
