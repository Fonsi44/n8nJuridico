import { importarDocumento, type RutaImportacion } from "@/lib/integraciones/importar-documento";
export function POST(peticion: Request, ruta: RutaImportacion) {
  return importarDocumento(peticion, ruta, "onedrive");
}
