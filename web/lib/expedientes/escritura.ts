import { TareaDesfasada } from "../agenda/contrato";
import { horasDe } from "../agenda/horas";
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
      "INSERT INTO expedientes (despacho_id,creador_id,nombre) VALUES ($1,$2,$3) RETURNING id,nombre,compartido,acceso",
      [rows[0].id, cuenta.id, datos.nombre],
    );
    const ficha = carpeta.parse({ ...alta.rows[0], despacho: rows[0].nombre, propio: true });
    await registrar(c, ficha.id, cuenta.id, "Creó el expediente privado.");
    if (datos.turno) await guardar(c, ficha.id, cuenta.id, datos.turno);
    return ficha;
  });
}

export function comprobarAlcance(
  ficha: Carpeta,
  datos: Cambio | { compartidoEsperado: boolean; accesoEsperado?: string },
) {
  if ("compartidoEsperado" in datos && datos.compartidoEsperado !== ficha.compartido)
    throw new CambioDeAcceso(ficha);
  if (
    "accesoEsperado" in datos &&
    datos.accesoEsperado !== undefined &&
    datos.accesoEsperado !== ficha.acceso
  )
    throw new CambioDeAcceso(ficha);
}

async function asignar(c: PoolClient, ficha: Carpeta, miembros?: string[]) {
  const asignados = await c.query(
    `
  INSERT INTO asignaciones (despacho_id,expediente_id,cuenta_id)
  SELECT m.despacho_id,e.id,m.cuenta_id FROM expedientes e
  JOIN miembros m ON e.despacho_id=m.despacho_id
  WHERE e.id=$1 AND m.rol='miembro' AND ($2::uuid[] IS NULL OR m.cuenta_id=ANY($2))`,
    [ficha.id, miembros ?? null],
  );
  if (miembros && miembros.length !== asignados.rowCount) throw new CambioDeAcceso(ficha);
  return asignados.rowCount ?? 0;
}
async function compartir(
  c: PoolClient,
  ficha: Carpeta,
  autor: string,
  datos: Extract<Cambio, { accion: "compartir" }>,
) {
  if (!ficha.propio) throw new SinPermiso();
  const { compartido, miembros } = datos;
  if (ficha.compartido === compartido) {
    if (!compartido || !miembros) return ficha;
    if (!datos.accesoEsperado) throw new CambioDeAcceso(ficha);
  }
  await c.query("DELETE FROM asignaciones WHERE expediente_id=$1", [ficha.id]);
  const n = compartido ? await asignar(c, ficha, miembros) : 0;
  const { rows } = await c.query<{ acceso: string }>(
    "UPDATE expedientes SET compartido=$2,acceso=gen_random_uuid() WHERE id=$1 RETURNING acceso",
    [ficha.id, compartido],
  );
  const accion = ficha.compartido
    ? "Actualizó los permisos del expediente."
    : "Compartió el expediente con el despacho.";
  await registrar(
    c,
    ficha.id,
    autor,
    compartido ? accion + " Miembros asignados · " + n + "." : "Volvió a dejar el expediente privado.",
  );
  return { ...ficha, compartido, acceso: rows[0].acceso };
}

function articulo(clase: string) {
  return clase === "plazo" ? "el plazo" : clase === "cita" ? "la cita" : "la tarea";
}
async function anotarEnAgenda(
  c: PoolClient,
  id: string,
  autor: string,
  datos: Extract<Cambio, { accion: "tarea" }>,
) {
  const clase = datos.clase ?? "tarea";
  const horas = horasDe(clase, datos);
  await c.query(
    "INSERT INTO tareas(expediente_id,autor_id,titulo,fecha,clase,hora_inicio,hora_fin) VALUES ($1,$2,$3,$4,$5,$6,$7)",
    [id, autor, datos.titulo, datos.fecha, clase, ...horas],
  );
  await registrar(c, id, autor, "Añadió " + (clase === "plazo" ? "un plazo" : "una " + clase) + ".");
}
async function cambiarTarea(
  c: PoolClient,
  id: string,
  autor: string,
  datos: Extract<Cambio, { accion: "editar_tarea" | "resolver" }>,
) {
  const tarea = datos.id;
  const { rows } = await c.query<{ clase: string; hecha: boolean; version: string }>(
    "SELECT clase,hecha,version FROM tareas WHERE expediente_id=$1 AND id=$2 FOR UPDATE",
    [id, tarea],
  );
  if (!rows.length) throw new RecursoAusente();
  const etiqueta = articulo(rows[0].clase);
  // Dos confirmaciones simultáneas del mismo estado solo producen una escritura.
  if (datos.accion === "resolver" && rows[0].hecha === datos.hecha) return;
  if (datos.version !== rows[0].version) throw new TareaDesfasada();
  if (datos.accion === "editar_tarea") {
    const r = await c.query(
      "UPDATE tareas SET titulo=$3,fecha=$4,hora_inicio=$5,hora_fin=$6 WHERE expediente_id=$1 AND id=$2 AND (titulo,fecha,hora_inicio,hora_fin) IS DISTINCT FROM ($3::text,$4::date,$5::time,$6::time)",
      [id, tarea, datos.titulo, datos.fecha, ...horasDe(rows[0].clase, datos)],
    );
    if (r.rowCount) await registrar(c, id, autor, "Modificó " + etiqueta + ".");
    return;
  }
  const { hecha } = datos;
  await c.query("UPDATE tareas SET hecha=$3 WHERE expediente_id=$1 AND id=$2", [id, tarea, hecha]);
  await registrar(c, id, autor, (hecha ? "Completó " : "Reabrió ") + etiqueta + ".");
}

export function modificarExpediente(cuenta: Cuenta, id: string, datos: Cambio) {
  return conExpediente(cuenta, id, async (c, ficha) => {
    // Los permisos ya se comprobaron y la fila sigue bloqueada hasta acabar la escritura.
    comprobarAlcance(ficha, datos);
    const autor = cuenta.id;
    switch (datos.accion) {
      case "compartir":
        return compartir(c, ficha, autor, datos);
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
        await anotarEnAgenda(c, id, autor, datos);
        break;
      case "editar_tarea":
      case "resolver":
        await cambiarTarea(c, id, autor, datos);
        break;
    }
    return ficha;
  });
}
