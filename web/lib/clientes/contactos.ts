import { z } from "zod";
import { accesoVigente } from "../integraciones/credenciales";
import { revalidarLectura, type Lectura } from "../integraciones/entrada";
import { jsonAcotado, permitirProveedor } from "../integraciones/red";
import { servicioDe, disponible } from "../integraciones/servicios";
import { correoCliente, datosCliente, servicioContacto, type ServicioContacto } from "./contrato";
import { fuenteContacto } from "./seleccion";
import { FichaInvalida } from "./errores";

const proveedor = (s: ServicioContacto) =>
  s === "people" ? ("google" as const) : ("microsoft" as const);
export function fuentesVisibles() {
  return servicioContacto.options.filter((k) => {
    const s = servicioDe(proveedor(k), k);
    return s && disponible(s);
  });
}
function people(direccion: string) {
  const url = new URL("https://people.googleapis.com/v1/people:searchContacts");
  url.searchParams.set("query", direccion);
  url.searchParams.set("pageSize", "2");
  url.searchParams.set("readMask", "names,emailAddresses");
  url.searchParams.set("sources", "READ_SOURCE_TYPE_CONTACT");
  return url.toString();
}
export function urlContactos(s: ServicioContacto, valor: string) {
  const correo = correoCliente.parse(valor);
  if (s === "people") return people(correo);
  const url = new URL("https://graph.microsoft.com/v1.0/me/contacts");
  url.searchParams.set("$filter", "emailAddresses/any(a:a/address eq '" + correo + "')");
  url.searchParams.set("$select", "id,displayName,emailAddresses");
  url.searchParams.set("$top", "2");
  return url.toString();
}
const nombre = datosCliente.shape.nombre;
const google = z.object({
  results: z
    .array(
      z.object({
        person: z.object({
          resourceName: z.string().regex(/^people\/[\w-]{1,200}$/),
          names: z.array(z.object({ displayName: nombre })).length(1),
          emailAddresses: z.array(z.object({ value: z.string() })).max(100),
        }),
      }),
    )
    .length(1),
});
const outlook = z.object({
  "@odata.nextLink": z.never().optional(),
  value: z
    .array(
      z.object({
        id: fuenteContacto.shape.idExterno,
        displayName: nombre,
        emailAddresses: z.array(z.object({ address: z.string() })).max(100),
      }),
    )
    .length(1),
});
function unico(s: ServicioContacto, crudo: unknown) {
  if (s === "people") {
    const { person: p } = google.parse(crudo).results[0];
    return {
      idExterno: p.resourceName,
      nombre: p.names[0].displayName,
      direcciones: p.emailAddresses.map((x) => x.value),
    };
  }
  const p = outlook.parse(crudo).value[0];
  return { idExterno: p.id, nombre: p.displayName, direcciones: p.emailAddresses.map((x) => x.address) };
}
function cotejar(s: ServicioContacto, crudo: unknown, correo: string, versionPermiso: string) {
  try {
    const { nombre, idExterno, direcciones } = unico(s, crudo);
    if (!direcciones.some((v) => correoCliente.safeParse(v).data === correo)) throw Error();
    return fuenteContacto.parse({ servicio: s, versionPermiso, nombre, correo, idExterno });
  } catch {
    throw new FichaInvalida(
      "No se encontró una única ficha con ese correo. Revíselo o use el alta manual.",
    );
  }
}
async function pedir(url: string, acceso: string) {
  permitirProveedor();
  const r = await fetch(url, {
    method: "GET",
    headers: { Authorization: "Bearer " + acceso },
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (r.status !== 200) {
    await r.body?.cancel();
    throw new FichaInvalida(
      "No se pudo consultar la libreta. Revise Conexiones o use el alta manual.",
      502,
    );
  }
  return r;
}
export async function buscarContacto(lectura: Lectura, s: ServicioContacto, valor: string) {
  const correo = correoCliente.parse(valor);
  const t = await accesoVigente(lectura.asunto.cuenta.id, proveedor(s), s).catch(() => null);
  if (!t)
    throw new FichaInvalida("Falta el permiso de lectura. Revise Conexiones o use el alta manual.");
  const verificar = () => revalidarLectura(lectura, s, t.version);
  if (s === "people") {
    // People requiere calentar la caché con una consulta vacía. Se descarta el cuerpo.
    await verificar();
    const previa = await pedir(people(""), t.acceso);
    await previa.body?.cancel();
  }
  await verificar();
  const respuesta = await pedir(urlContactos(s, correo), t.acceso);
  return cotejar(s, await jsonAcotado(respuesta, 65536), correo, t.version);
}
