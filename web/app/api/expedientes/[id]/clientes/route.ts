import { conClientes, type RutaCliente } from "@/lib/clientes/api";
import { sesionActual } from "@/lib/cuenta/sesion";
import { entradaCliente, quitarCliente } from "@/lib/clientes/contrato";
import { altaCliente, listarClientes, retirarCliente } from "@/lib/clientes/registro";
import { cuerpo, fallo, json } from "@/lib/http";

export function GET(req: Request, ruta: RutaCliente) {
  return conClientes(req, ruta, async (asunto) => json(await listarClientes(asunto)));
}
export function POST(req: Request, ruta: RutaCliente) {
  return conClientes(req, ruta, async (asunto) => {
    const datos = await cuerpo(req, entradaCliente);
    if (!datos) return fallo("Revise los datos del cliente y confirme el permiso.");
    const alta = await altaCliente(asunto, datos, await sesionActual());
    return json({ id: alta.id }, alta.nuevo ? 201 : 200);
  });
}
export function DELETE(req: Request, ruta: RutaCliente) {
  return conClientes(req, ruta, async (asunto) => {
    const datos = await cuerpo(req, quitarCliente, 1024);
    if (!datos) return fallo("Revise la ficha que desea retirar.");
    await retirarCliente(asunto, datos);
    return json({ retirada: true });
  });
}
