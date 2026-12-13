import type { PoolClient } from "pg";
import { z } from "zod";
import type { Cuenta } from "../cuenta/sesion";
import type { Carpeta } from "../expedientes/contrato";
import { transaccion } from "../bd/conexion";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente } from "../expedientes/permisos";
import { guardadosDe } from "../expedientes/lectura";
import { claveDe } from "../documentos/registro";
import { huellaDe } from "../documentos/almacen";
import { cifrar, descifrar } from "../integraciones/cifrado";
import { estadoConexiones } from "../integraciones/boveda";
import { disponible, servicioDe, servicios } from "../integraciones/servicios";
import { integracionActiva } from "../integraciones/activas";
import { atribuir } from "../redaccion/atribucion";
import { componer, reunirCitas, escrito, type DocumentoEscrito } from "../redaccion/escrito";
import { huellaVista } from "../redaccion/impresion";
import { crearWord } from "../redaccion/word";
import { CopiaExistente, SinConexion, RequiereRevision } from "./errores";
import { vincular } from "./enlace";
import { destinoEscrito, nombreEnDestino, type OpcionEscrito, type PeticionEscrito } from "./contrato";

export const editorDe = (s: PeticionEscrito["servicio"]) =>
  servicioDe(s === "docs" ? "google" : "microsoft", s);
export async function editoresDe(cuenta: Cuenta): Promise<OpcionEscrito[]> {
  const visibles = servicios.filter((s) => s.uso === "escrito" && integracionActiva(s.bandera));
  if (!visibles.length) return [];
  const permisos = await transaccion((c) => estadoConexiones(c, cuenta.id));
  return visibles.map((s) => ({
    nombre: s.nombre,
    servicio: destinoEscrito.parse(s.servicio),
    activa: disponible(s),
    conectada: permisos.some(
      (p) =>
        p.servicio === s.servicio &&
        p.proveedor === s.proveedor &&
        p.vinculada &&
        (p.vigente || p.renovable),
    ),
  }));
}
const fila = z.object({
  escrito,
  docx_cifrado: z.instanceof(Buffer).nullable(),
  huella_vista: z.string().nullable(),
});
type Fila = z.infer<typeof fila>;
type Borrador = { cuenta: string; expediente: string; version: string; huella: string };
const mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
async function congelar(c: PoolClient, b: Borrador, actual: Fila, d: DocumentoEscrito) {
  const clave = await claveDe(c, b.expediente);
  const contexto = ["escrito", b.expediente, b.cuenta, b.version, b.huella, "docx-v1"].join(":");
  if (actual.docx_cifrado && actual.huella_vista === b.huella)
    return Buffer.from(descifrar(actual.docx_cifrado, clave, contexto), "base64");
  const bytes = await crearWord(d);
  const sobre = cifrar(bytes.toString("base64"), clave, contexto);
  const r = await c.query(
    "UPDATE borradores SET docx_cifrado=$4,huella_vista=$5 WHERE expediente_id=$1 AND cuenta_id=$2 AND version=$3",
    [b.expediente, b.cuenta, b.version, sobre, b.huella],
  );
  if (!r.rowCount) throw new RequiereRevision();
  return bytes;
}
async function prepararArchivo(c: PoolClient, b: Borrador) {
  const { rows } = await c.query(
    "SELECT escrito,docx_cifrado,huella_vista FROM borradores WHERE expediente_id=$1 AND cuenta_id=$2 AND version=$3 FOR UPDATE",
    [b.expediente, b.cuenta, b.version],
  );
  if (!rows.length) throw new RequiereRevision();
  const actual = fila.parse(rows[0]);
  const citasElegidas = new Set(
    actual.escrito.apartados
      .flat()
      .map((t) => t.cita)
      .filter(Boolean),
  );
  const citas = citasElegidas.size
    ? reunirCitas(await guardadosDe(c, b.expediente)).filter((x) => citasElegidas.has(x.id))
    : [];
  const d = componer(actual.escrito, await atribuir(citas, "descarga"));
  if ((await huellaVista(d)) !== b.huella) throw new RequiereRevision();
  const bytes = await congelar(c, b, actual, d);
  return { mime, tamano: bytes.length, sha256: huellaDe(bytes), base64: bytes.toString("base64") };
}

export async function cargarEscrito(c: PoolClient, ficha: Carpeta, cuenta: Cuenta, p: PeticionEscrito) {
  comprobarAlcance(ficha, p);
  const s = editorDe(p.servicio);
  if (!s) throw new SinConexion();
  const b = { cuenta: cuenta.id, expediente: ficha.id, version: p.version, huella: p.huella_vista };
  // El único borrador privado de esta cuenta en el expediente comparte una
  // referencia de conciliación. Una versión nueva crea otra copia, nunca
  // reemplaza el archivo que el usuario pudo haber editado fuera.
  const v = await vincular(c, { ...b, origen: ficha.id }, s);
  if (v.anterior) {
    const previo = await c.query(
      "SELECT 1 FROM enlaces_salida WHERE referencia=$1 AND version_enviada=$2",
      [v.referencia, p.version],
    );
    if (previo.rowCount) throw new CopiaExistente();
  }
  const archivo = await prepararArchivo(c, b);
  const contenido = {
    tipo: "escrito" as const,
    destino:
      p.servicio === "docs" ? ("application/vnd.google-apps.document" as const) : ("approot" as const),
    nombre: nombreEnDestino(p.servicio, p.nombre),
    conflicto: "rechazar" as const,
    acceso: "privado" as const,
    archivo,
  };
  return { ...v, modo: "crear" as const, servicio: p.servicio, contenido };
}
export function prepararEscrito(cuenta: Cuenta, id: string, orden: PeticionEscrito) {
  return conExpediente(cuenta, id, (c, ficha) => cargarEscrito(c, ficha, cuenta, orden));
}
