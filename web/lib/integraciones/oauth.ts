import { avisarConexion } from "./avisos";
import { intentarRetirada } from "./retirada";
import type { Solicitud } from "./solicitud";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { regresoPropio } from "../cuenta/perfil";
import { sesionActual } from "../cuenta/sesion";
import { conCuenta } from "../expedientes/api";
import { fallo, json } from "../http";
import type { Proveedor } from "./boveda";
import { claveDeTokens } from "./cifrado";
import { accesoVigente, credenciales, intercambiar } from "./credenciales";
import { abrirConexion, firmarConexion } from "./google";
import {
  RetiradaPendiente,
  crearSolicitud,
  consumirSolicitud,
  guardarAutorizada,
  retirarPermiso,
} from "./solicitud";
import { origenPermitido } from "../cuenta/retorno";
import { configurarPermiso, disponible, servicioDe, type Servicio } from "./servicios";

const cookie = (proveedor: Proveedor) => "__Host-cotejo-conexion-" + proveedor;
const atributos = { path: "/", httpOnly: true, secure: true, sameSite: "lax" } as const;
const noDisponible = () => fallo("No disponible.", 404);

async function comenzar(peticion: Request, cuenta: string, s: Servicio) {
  const origen = origenPermitido(peticion, s.proveedor);
  if (!origen)
    return fallo("Abra Cotejo en localhost:3100 e inicie sesión allí para conectar este servicio.", 409);
  const sesion = await sesionActual();
  const claves = credenciales(s.proveedor);
  const firma = process.env.AUTH_SECRET;
  if (!claves || !firma || !sesion) return fallo("Falta configurar la conexión.", 503);
  claveDeTokens();
  const estado = await crearSolicitud(cuenta, sesion, s, origen).catch((e: unknown) =>
    e instanceof RetiradaPendiente ? e : null,
  );
  if (estado instanceof RetiradaPendiente) return fallo(estado.message, 409);
  if (!estado)
    return fallo(
      "Primero entre en Cotejo con esa cuenta del proveedor para verificar que le pertenece.",
      409,
    );
  const verificador = randomBytes(48).toString("base64url");
  const valor = firmarConexion({ cuenta, estado, verificador }, firma);
  (await cookies()).set(cookie(s.proveedor), valor, { ...atributos, maxAge: 600 });
  return json({ url: configurarPermiso(s, origen, claves.clientId, estado, verificador) });
}
export function gestionar(peticion: Request, proveedor: string, servicio: string) {
  const s = servicioDe(proveedor, servicio);
  if (!s || (peticion.method !== "DELETE" && !disponible(s))) return Promise.resolve(noDisponible());
  return conCuenta(peticion, async (cuenta) => {
    if (peticion.method === "POST") return comenzar(peticion, cuenta.id, s);
    if (peticion.method !== "DELETE") return noDisponible();
    // Aunque se haya desactivado el servicio se puede retirar el permiso anterior.
    const { id, manual } = await retirarPermiso(cuenta.id, s);
    const revocada = id ? await intentarRetirada(id) : null;
    return json({ conectada: false, revocada, manual });
  });
}

async function pendienteDe(proveedor: Proveedor, parametros: URLSearchParams) {
  const almacen = await cookies();
  const pendiente = abrirConexion(
    almacen.get(cookie(proveedor))?.value ?? "",
    process.env.AUTH_SECRET ?? "",
  );
  if (!pendiente || pendiente.estado !== parametros.get("state")) return null;
  almacen.set(cookie(proveedor), "", { ...atributos, maxAge: 0 });
  return pendiente;
}
async function finalizar(peticion: Request, proveedor: Proveedor, origen: string) {
  const parametros = new URL(peticion.url).searchParams;
  const pendiente = await pendienteDe(proveedor, parametros);
  if (!pendiente) return;
  const solicitud = await consumirSolicitud(pendiente.cuenta, pendiente.estado, proveedor, origen);
  if (!solicitud || !disponible(solicitud.servicio)) return;
  const resultado = await completar(solicitud, parametros, pendiente.verificador).catch(
    () => "fallida" as const,
  );
  return avisarConexion(solicitud.cuenta, solicitud.sesion, solicitud.servicio, resultado);
}
async function completar(solicitud: Solicitud, parametros: URLSearchParams, verificador: string) {
  if (parametros.has("error")) return "cancelada";
  const codigo = parametros.get("code");
  if (!codigo) return "fallida";
  const r = await intercambiar(solicitud.servicio, codigo, verificador, solicitud.origen);
  if (!r) return "fallida";
  return (await guardarAutorizada(solicitud, r.sujeto, r.token, claveDeTokens()))
    ? "conectada"
    : "identidad";
}

export async function volver(peticion: Request, proveedor: Proveedor) {
  const origen = origenPermitido(peticion, proveedor);
  if (!origen) return noDisponible();
  const resultado = await finalizar(peticion, proveedor, origen).catch(() => null);
  const pagina = regresoPropio(
    new Response(null, {
      status: 302,
      headers: { Location: resultado ? "/integraciones?aviso=" + resultado : "/integraciones" },
    }),
    origen,
  );
  pagina.headers.set("Referrer-Policy", "no-referrer");
  return pagina;
}

export function paraSelector(peticion: Request, proveedor: Proveedor, servicio: string) {
  const s = servicioDe(proveedor, servicio);
  if (!s || s.uso !== "documento" || !disponible(s)) return Promise.resolve(noDisponible());
  return conCuenta(peticion, async (cuenta) => {
    const vigente = await accesoVigente(cuenta.id, proveedor, servicio).catch(() => null);
    if (!vigente) return fallo("Vuelva a conectar el servicio.", 409);
    const datos = {
      accessToken: vigente.acceso,
      expiraEn: Math.floor((vigente.vence.getTime() - Date.now()) / 1000),
    };
    if (proveedor !== "google") return json(datos);
    return json({
      ...datos,
      clavePicker: process.env.WEB_GOOGLE_PICKER_KEY ?? null,
      appId: (process.env.AUTH_GOOGLE_ID ?? "").split("-")[0] || null,
    });
  });
}
