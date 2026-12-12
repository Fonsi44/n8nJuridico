import type { Cuenta } from "../cuenta/sesion";
import type { DatosSubida, Documento } from "./contrato";

export type Asunto = { cuenta: Cuenta; expediente: string };
// El origen lo determina el adaptador de servidor, nunca se toma del formulario de subida local.
export type Procedencia = (
  | { proveedor: "google"; servicio: "drive" | "gmail" }
  | { proveedor: "microsoft"; servicio: "onedrive" | "outlook" }
) & { idExterno: string };
export type Original = { ficha: Documento; bytes: Buffer };
export interface RepositorioDocumentos {
  listar(asunto: Asunto): Promise<Documento[]>;
  ficha(asunto: Asunto, id: string): Promise<Documento>;
  abrir(asunto: Asunto, id: string): Promise<Original>;
  guardar(
    asunto: Asunto,
    datos: DatosSubida,
    bytes: Buffer,
    origen?: Procedencia,
  ): Promise<{ ficha: Documento; nuevo: boolean }>;
}
export class DocumentoInvalido extends Error {
  constructor(
    mensaje: string,
    readonly estado = 415,
  ) {
    super(mensaje);
  }
}
