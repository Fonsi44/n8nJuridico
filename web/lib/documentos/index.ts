import { local } from "./local";
import type { RepositorioDocumentos } from "./repositorio";

export function repositorioDocumentos(): RepositorioDocumentos {
  if (process.env.WEB_MOTOR === "1") throw Error("La migración al motor aún no está disponible.");
  return local;
}
