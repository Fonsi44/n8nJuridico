import type { Cuenta } from "../cuenta/sesion";
import type { DatosSubida, Documento } from "./contrato";

export type Asunto = { cuenta: Cuenta; expediente: string };
export type Original = { ficha: Documento; bytes: Buffer };
export interface RepositorioDocumentos {
  listar(asunto: Asunto): Promise<Documento[]>;
  ficha(asunto: Asunto, id: string): Promise<Documento>;
  abrir(asunto: Asunto, id: string): Promise<Original>;
  guardar(
    asunto: Asunto,
    datos: DatosSubida,
    bytes: Buffer,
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
