import { gestionar } from "@/lib/integraciones/oauth";
type Ruta = { params: Promise<{ proveedor: string; servicio: string }> };
async function permiso(peticion: Request, { params }: Ruta) {
  const { proveedor, servicio } = await params;
  return gestionar(peticion, proveedor, servicio);
}
export { permiso as POST, permiso as DELETE };
