import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { DatabaseError, type PoolClient } from "pg";
import { Temporal } from "temporal-polyfill";
import { z } from "zod";
import { dia } from "../agenda/contrato";
import { zonaCita } from "../agenda/horas";
import { claveDe } from "../documentos/registro";
import type { Asunto } from "../documentos/repositorio";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { cifrar, descifrar } from "../integraciones/cifrado";
import {
  centimos,
  concepto,
  csvMinuta,
  importeCentimos,
  minuta,
  segundos,
  tarifa,
  tarifaCentimos,
} from "./minuta";

export class ConflictoHoras extends Error {}
export class DuracionExcesiva extends Error {}

const uuid = z.uuid().toLowerCase();
const alcance = { accesoEsperado: uuid, compartidoEsperado: z.boolean() };
const alta = { ...alcance, operacionId: uuid, concepto, tarifa };
const seleccion = {
  ...alcance,
  ids: z
    .array(uuid)
    .nonempty()
    .refine((ids) => new Set(ids).size === ids.length),
};
export const accionHoras = z.discriminatedUnion("accion", [
  z.strictObject({ accion: z.literal("iniciar"), ...alta }),
  z.strictObject({ accion: z.literal("manual"), ...alta, fecha: dia, segundos }),
  z.strictObject({ accion: z.literal("detener"), ...alcance, id: uuid, version: uuid }),
  z.strictObject({ accion: z.literal("previsualizar"), ...seleccion }),
  z.strictObject({
    accion: z.literal("exportar"),
    ...seleccion,
    revision: z.hex().length(64),
    confirmada: z.literal(true),
  }),
]);
type Accion = z.infer<typeof accionHoras>;
type Alta = Extract<Accion, { accion: "manual" | "iniciar" }>;

const detalle = z.strictObject({
  concepto,
  fecha: dia,
  tarifaCentimosHora: centimos,
  modalidad: z.enum(["manual", "cronometro"]),
});
type Detalle = z.infer<typeof detalle>;
type Fila = {
  id: string;
  version: string;
  inicio: Date;
  fin: Date | null;
  segundos: string | null;
  detalle_cifrado: Buffer;
};

const campos = `id,version,inicio,fin,detalle_cifrado,
  floor(extract(epoch FROM fin-inicio))::bigint AS segundos`;
const propio = "despacho_id=$1 AND expediente_id=$2 AND autor_id=$3";

async function contexto(c: PoolClient, expediente: string, autor: string) {
  const {
    rows: [fila],
  } = await c.query<{ despacho_id: string; clave: Buffer | null }>(
    `SELECT e.despacho_id,k.clave FROM expedientes e
     LEFT JOIN claves_documentos k ON k.expediente_id=e.id WHERE e.id=$1`,
    [expediente],
  );
  return { c, ids: [fila.despacho_id, expediente, autor.toLowerCase()], clave: fila.clave };
}
type Contexto = Awaited<ReturnType<typeof contexto>>;

function subclave(ctx: Contexto, etiqueta: string) {
  if (!ctx.clave) throw Error();
  return createHmac("sha256", ctx.clave).update(etiqueta).digest();
}

function sobre(ctx: Contexto, id: string, version: string, datos: Detalle) {
  return cifrar(
    JSON.stringify(datos),
    subclave(ctx, "horas/v1"),
    [...ctx.ids, id, version].join(":"),
  );
}
function abrir(ctx: Contexto, fila: Fila) {
  const texto = descifrar(
    fila.detalle_cifrado,
    subclave(ctx, "horas/v1"),
    [...ctx.ids, fila.id, fila.version].join(":"),
  );
  return detalle.parse(JSON.parse(texto));
}

function parte(fila: Fila, datos: Detalle) {
  return {
    id: fila.id,
    version: fila.version,
    ...datos,
    inicio: datos.modalidad === "manual" ? null : fila.inicio.toISOString(),
    fin: datos.modalidad === "manual" ? null : (fila.fin?.toISOString() ?? null),
    segundos: fila.segundos === null ? null : Number(fila.segundos),
  };
}

export function leerHoras(a: Asunto) {
  return conExpediente(a.cuenta, a.expediente, async (c, ficha) => {
    const ctx = await contexto(c, ficha.id, a.cuenta.id);
    const { rows } = await c.query<Fila>(
      `SELECT ${campos} FROM partes_horas WHERE ${propio} ORDER BY inicio DESC,id`,
      ctx.ids,
    );
    return {
      accesoEsperado: ficha.acceso,
      compartidoEsperado: ficha.compartido,
      partes: rows.map((fila) => parte(fila, abrir(ctx, fila))),
    };
  });
}

// El bloqueo de conExpediente serializa los cambios. Un conflicto de unicidad
// puede ser un reintento de la misma alta o un cronómetro distinto ya en marcha.
async function reintento(ctx: Contexto, datos: Alta, precio: number) {
  const {
    rows: [fila],
  } = await ctx.c.query<Fila>(
    `SELECT ${campos} FROM partes_horas WHERE ${propio} AND operacion_id=$4`,
    [...ctx.ids, datos.operacionId],
  );
  if (!fila) throw new ConflictoHoras();
  const anterior = parte(fila, abrir(ctx, fila));
  const coincide =
    datos.accion === "manual"
      ? anterior.modalidad === "manual" &&
        anterior.fecha === datos.fecha &&
        anterior.segundos === datos.segundos
      : anterior.modalidad === "cronometro";
  if (!coincide || anterior.concepto !== datos.concepto || anterior.tarifaCentimosHora !== precio)
    throw new ConflictoHoras();
  return anterior;
}

async function crear(ctx: Contexto, datos: Alta) {
  const id = randomUUID();
  const version = randomUUID();
  const precio = tarifaCentimos(datos.tarifa);
  const manual = datos.accion === "manual";
  if (manual) importeCentimos(datos.segundos, precio);
  const {
    rows: [fila],
  } = await ctx.c
    .query<Fila>(
      `INSERT INTO partes_horas(despacho_id,expediente_id,autor_id,id,version,operacion_id,inicio,fin,detalle_cifrado)
     SELECT $1,$2,$3,$4,$5,$6,coalesce(medianoche,clock_timestamp()),medianoche + $8::interval,NULL
     FROM (SELECT $7::date::timestamp AT TIME ZONE $9 AS medianoche) t
     ON CONFLICT DO NOTHING RETURNING ${campos}`,
      [
        ...ctx.ids,
        id,
        version,
        datos.operacionId,
        manual ? datos.fecha : null,
        manual ? datos.segundos + " seconds" : null,
        zonaCita,
      ],
    )
    .catch((error: unknown) => {
      // El intervalo o el instante final pueden exceder el rango de Postgres
      // incluso con segundos seguros y tarifa cero.
      if (error instanceof DatabaseError && (error.code === "22015" || error.code === "22008"))
        throw new DuracionExcesiva();
      throw error;
    });
  if (!fila) return reintento(ctx, datos, precio);
  const fecha = manual
    ? datos.fecha
    : Temporal.Instant.fromEpochMilliseconds(fila.inicio.getTime())
        .toZonedDateTimeISO(zonaCita)
        .toPlainDate()
        .toString();
  const contenido: Detalle = {
    fecha,
    concepto: datos.concepto,
    tarifaCentimosHora: precio,
    modalidad: manual ? "manual" : "cronometro",
  };
  ctx.clave = await claveDe(ctx.c, ctx.ids[1]);
  const cambio = await ctx.c.query(
    `UPDATE partes_horas SET detalle_cifrado=$5 WHERE ${propio} AND id=$4`,
    [...ctx.ids, id, sobre(ctx, id, version, contenido)],
  );
  if (cambio.rowCount !== 1) throw Error("No se guardó el detalle del parte.");
  return parte(fila, contenido);
}

async function detener(ctx: Contexto, datos: Extract<Accion, { accion: "detener" }>) {
  const {
    rows: [fila],
  } = await ctx.c.query<Fila>(`SELECT ${campos} FROM partes_horas WHERE ${propio} AND id=$4`, [
    ...ctx.ids,
    datos.id,
  ]);
  if (!fila) throw new RecursoAusente();
  if (fila.fin || fila.version !== datos.version) throw new ConflictoHoras();
  const contenido = abrir(ctx, fila);
  const version = randomUUID();
  const {
    rows: [cerrada],
  } = await ctx.c.query<Fila>(
    `WITH reloj AS (SELECT clock_timestamp() AS instante)
     UPDATE partes_horas SET fin=instante,version=$5,detalle_cifrado=$6 FROM reloj
     WHERE ${propio} AND id=$4 AND instante-inicio >= interval '1 second'
     RETURNING ${campos}`,
    [...ctx.ids, fila.id, version, sobre(ctx, fila.id, version, contenido)],
  );
  if (!cerrada) throw new ConflictoHoras();
  return parte(cerrada, contenido);
}

async function revisar(
  ctx: Contexto,
  datos: Extract<Accion, { accion: "previsualizar" | "exportar" }>,
) {
  const { rows } = await ctx.c.query<Fila>(
    `SELECT ${campos} FROM partes_horas WHERE ${propio} AND id=ANY($4::uuid[]) AND fin IS NOT NULL ORDER BY id`,
    [...ctx.ids, datos.ids],
  );
  if (rows.length !== datos.ids.length) throw new RecursoAusente();
  const lineas = rows.map((fila) => {
    const { fecha, concepto, tarifaCentimosHora } = abrir(ctx, fila);
    return { id: fila.id, fecha, concepto, tarifaCentimosHora, segundos: Number(fila.segundos) };
  });
  // La ordenación estable conserva el orden por UUID del SELECT en los empates.
  const vista = minuta(lineas.sort((a, b) => a.fecha.localeCompare(b.fecha)));
  const versiones = rows.map((fila) => [fila.id, fila.version]);
  const firma = createHmac("sha256", subclave(ctx, "horas/v1/revision"))
    .update(JSON.stringify([ctx.ids, versiones, vista]))
    .digest();
  if (datos.accion === "previsualizar") return { ...vista, revision: firma.toString("hex") };
  if (!timingSafeEqual(firma, Buffer.from(datos.revision, "hex"))) throw new ConflictoHoras();
  return { csv: csvMinuta(vista) };
}

export function operarHoras(a: Asunto, entrada: unknown) {
  return conExpediente(a.cuenta, a.expediente, async (c, ficha) => {
    const datos = accionHoras.parse(entrada);
    comprobarAlcance(ficha, datos);
    const ctx = await contexto(c, ficha.id, a.cuenta.id);
    switch (datos.accion) {
      case "manual":
      case "iniciar":
        return { parte: await crear(ctx, datos) };
      case "detener":
        return { parte: await detener(ctx, datos) };
      case "previsualizar":
      case "exportar":
        return revisar(ctx, datos);
    }
  });
}
