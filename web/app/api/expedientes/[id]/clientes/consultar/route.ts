import { conClientes, errorConsulta, type RutaCliente } from "@/lib/clientes/api";
import { consultaCliente } from "@/lib/clientes/contrato";
import { buscarContacto, fuentesVisibles } from "@/lib/clientes/contactos";
import { prepararContacto } from "@/lib/clientes/registro";
import { sesionActual } from "@/lib/cuenta/sesion";
import { comprobarAlcance } from "@/lib/expedientes/escritura";
import { conExpediente } from "@/lib/expedientes/permisos";
import { cuerpo, fallo, json } from "@/lib/http";

export function POST(req: Request, ruta: RutaCliente) {
  const opciones = fuentesVisibles();
  if (!opciones.length) return fallo("No disponible.", 404);
  return conClientes(req, ruta, async (asunto) => {
    const datos = await cuerpo(req, consultaCliente, 2048);
    if (!datos)
      return fallo("Introduzca el correo completo y confirme que tiene permiso para consultarlo.");
    const { servicio, correo, ...permiso } = datos;
    if (!opciones.includes(servicio)) return fallo("No disponible.", 404);
    const sesion = await sesionActual();
    if (!sesion) return fallo("Vuelva a iniciar sesión.", 401);
    await conExpediente(asunto.cuenta, asunto.expediente, async (_, ficha) =>
      comprobarAlcance(ficha, permiso),
    );
    const contacto = await buscarContacto({ asunto, permiso }, servicio, correo).catch(errorConsulta);
    return json(await prepararContacto(asunto, permiso, sesion, contacto));
  });
}
