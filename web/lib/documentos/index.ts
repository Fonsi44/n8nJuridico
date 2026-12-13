import { motorDisponible } from "../../config/motor";
import { local } from "./local";
import type { RepositorioDocumentos } from "./repositorio";

export function repositorioDocumentos(): RepositorioDocumentos {
  return motorDisponible()?.documentos ?? local;
}
