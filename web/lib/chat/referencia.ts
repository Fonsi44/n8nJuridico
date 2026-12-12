import type { Evidencia } from "./contrato";
import { enlaceBOE, fecha } from "../fecha";

type Origen = Pick<Evidencia, "refDate"> & {
  norma: Pick<Evidencia["norma"], "id" | "titulo">;
  block: Pick<Evidencia["block"], "titulo">;
  version: Pick<Evidencia["version"], "fechaVigencia" | "idNorma">;
};

export function referenciaDe({ norma, block, version, refDate }: Origen) {
  return [
    norma.titulo,
    block.titulo.replace(/[.]?$/, "."),
    "Redacción del " + fecha(version.fechaVigencia) + " fijada por " + version.idNorma + ".",
    "Fecha de referencia del cotejo, " + fecha(refDate) + ".",
    "Fuente: Agencia Estatal Boletín Oficial del Estado. " + enlaceBOE(norma.id),
  ].join(" ");
}
