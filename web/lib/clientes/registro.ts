import type { PoolClient } from "pg";
import { randomUUID } from "node:crypto";
import type { Asunto } from "../documentos/repositorio";
import { claveDe } from "../documentos/registro";
import { cifrar, descifrar } from "../integraciones/cifrado";
import { conExpediente, registrar, RecursoAusente, SinPermiso } from "../expedientes/permisos";
import { comprobarAlcance } from "../expedientes/escritura";
import {
  datosCliente,
  entradaCliente,
  fichaCliente,
  quitarCliente,
  type DatosCliente,
  type PermisoCliente,
  type EntradaCliente,
  type QuitarCliente,
} from "./contrato";
import { elegir, consumir, claveCliente, indice, type Contacto } from "./seleccion";
import { caducada, FichaInvalida } from "./errores";

type Fila = {
  id: string;
  autor_id: string;
  creado: Date;
  ficha_cifrada: Buffer;
  origenes: { servicio: string; importado: string }[];
};
function leer(expediente: string, fila: Pick<Fila, "id" | "ficha_cifrada">, clave: Buffer) {
  const texto = descifrar(fila.ficha_cifrada, claveCliente(clave, "ficha"), expediente + ":" + fila.id);
  return datosCliente.parse(JSON.parse(texto));
}
async function total(c: PoolClient, id: string) {
  const r = await c.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM clientes WHERE expediente_id=$1",
    [id],
  );
  return r.rows[0].n;
}
export function contarClientes({ cuenta, expediente }: Asunto) {
  return conExpediente(cuenta, expediente, (c) => total(c, expediente));
}
export function listarClientes({ cuenta, expediente }: Asunto) {
  return conExpediente(cuenta, expediente, async (c, ficha) => {
    const { rows } = await c.query<Fila>(
      `SELECT f.id,f.autor_id,f.creado,f.ficha_cifrada,
     (SELECT json_agg(json_build_object('servicio',servicio,'importado',importado) ORDER BY importado,servicio,huella)
        FROM origenes_cliente WHERE cliente_id=f.id AND expediente_id=f.expediente_id) AS origenes
     FROM clientes f WHERE f.expediente_id=$1 ORDER BY f.creado DESC,f.id`,
      [expediente],
    );
    if (!rows.length) return [];
    const {
      rows: [r],
    } = await c.query<{ clave: Buffer }>("SELECT clave FROM claves_documentos WHERE expediente_id=$1", [
      expediente,
    ]);
    return rows.map((f) =>
      fichaCliente.parse({
        id: f.id,
        ...leer(ficha.id, f, r.clave),
        creado: f.creado.toISOString(),
        origenes: f.origenes.map((o) => ({
          servicio: o.servicio,
          importado: new Date(o.importado).toISOString(),
        })),
        retirable: ficha.propio || f.autor_id === cuenta.id,
      }),
    );
  });
}
export function prepararContacto(
  asunto: Asunto,
  permiso: PermisoCliente,
  sesion: string,
  contacto: Contacto,
) {
  return conExpediente(asunto.cuenta, asunto.expediente, async (c, ficha) => {
    comprobarAlcance(ficha, permiso);
    return elegir(
      c,
      {
        asunto: { ...asunto, expediente: ficha.id },
        permiso,
        sesion,
        clave: await claveDe(c, ficha.id),
      },
      contacto,
    );
  });
}

async function guardar(
  c: PoolClient,
  { cuenta, expediente }: Asunto,
  dato: DatosCliente,
  clave: Buffer,
) {
  const huella = indice(clave, "correo", dato.correo);
  const r = await c.query<Pick<Fila, "id" | "ficha_cifrada">>(
    "SELECT id,ficha_cifrada FROM clientes WHERE expediente_id=$1 AND huella=$2",
    [expediente, huella],
  );
  const anterior = r.rows[0];
  if (anterior) {
    const f = leer(expediente, anterior, clave);
    if (f.nombre !== dato.nombre || f.correo !== dato.correo)
      return new FichaInvalida(
        "Ese correo ya tiene una ficha distinta. Revise los clientes del expediente.",
      );
    return { id: anterior.id, nuevo: false };
  }
  if ((await total(c, expediente)) >= 50)
    return new FichaInvalida("El expediente admite hasta 50 clientes.", 413);
  const id = randomUUID();
  const sobre = cifrar(JSON.stringify(dato), claveCliente(clave, "ficha"), expediente + ":" + id);
  await c.query(
    `INSERT INTO clientes(id,despacho_id,expediente_id,autor_id,huella,ficha_cifrada)
  SELECT $1,despacho_id,id,$3,$4,$5 FROM expedientes WHERE id=$2`,
    [id, expediente, cuenta.id, huella, sobre],
  );
  await registrar(c, expediente, cuenta.id, "Incorporó una ficha de cliente.");
  return { id, nuevo: true };
}
async function procedencia(c: PoolClient, a: Asunto, id: string, clave: Buffer, dato?: Contacto) {
  const servicio = dato?.servicio ?? "manual";
  const externo = dato?.idExterno ?? id;
  const huella = indice(clave, "origen", servicio, externo);
  const sobre = cifrar(
    externo,
    claveCliente(clave, "origen"),
    [a.expediente, id, servicio, huella].join(":"),
  );
  await c.query(
    `INSERT INTO origenes_cliente(despacho_id,expediente_id,cliente_id,servicio,huella,origen_cifrado)
 SELECT despacho_id,expediente_id,id,$3,$4,$5 FROM clientes WHERE expediente_id=$1 AND id=$2 ON CONFLICT DO NOTHING`,
    [a.expediente, id, servicio, huella, sobre],
  );
}
export async function altaCliente(asunto: Asunto, datos: EntradaCliente, sesion: string | null) {
  const p = entradaCliente.parse(datos);
  const resultado = await conExpediente(asunto.cuenta, asunto.expediente, async (c, ficha) => {
    comprobarAlcance(ficha, p);
    const referencia = { ...asunto, expediente: ficha.id };
    const clave = await claveDe(c, ficha.id);
    let fuente: Contacto | undefined;
    let dato: DatosCliente;
    if (p.modo === "manual") dato = { nombre: p.nombre, correo: p.correo };
    else {
      if (!sesion) throw caducada();
      fuente = await consumir(c, { asunto: referencia, permiso: p, sesion, clave }, p.seleccion);
      dato = { nombre: fuente.nombre, correo: fuente.correo };
    }
    const alta = await guardar(c, referencia, dato, clave);
    if (!(alta instanceof FichaInvalida)) await procedencia(c, referencia, alta.id, clave, fuente);
    return alta;
  });
  // El conflicto y el límite de fichas se detectan antes del alta. Se comunican
  // después del COMMIT para conservar el consumo de la selección bajo el mismo bloqueo.
  if (resultado instanceof FichaInvalida) throw resultado;
  return resultado;
}
export function retirarCliente({ cuenta, expediente }: Asunto, datos: QuitarCliente) {
  const p = quitarCliente.parse(datos);
  return conExpediente(cuenta, expediente, async (c, ficha) => {
    comprobarAlcance(ficha, p);
    const r = await c.query<{ autor_id: string }>(
      "SELECT autor_id FROM clientes WHERE expediente_id=$1 AND id=$2 FOR UPDATE",
      [expediente, p.cliente],
    );
    if (!r.rowCount) throw new RecursoAusente();
    if (!ficha.propio && r.rows[0].autor_id !== cuenta.id) throw new SinPermiso();
    await c.query("DELETE FROM clientes WHERE expediente_id=$1 AND id=$2", [expediente, p.cliente]);
    await registrar(c, expediente, cuenta.id, "Retiró una ficha de cliente.");
  });
}
