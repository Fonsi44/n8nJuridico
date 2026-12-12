import { actualizaciones } from "../boe/copia";
import { fecha } from "../fecha";
import { ErrorDeImpresion } from "./impresion";
import type { CitaGuardada } from "./escrito";

// La fecha de la copia es distinta de la vigencia de la redacción y del día consultado.
export async function atribuir(citas: CitaGuardada[], destino: "editor" | "descarga") {
  const sellos = await actualizaciones(citas.map((c) => c.norma));
  return citas.map((c) => {
    const sello = sellos.get(c.norma);
    if (!sello && destino === "descarga")
      throw new ErrorDeImpresion(
        "Falta la fecha de la copia de una norma. Revise las fuentes antes de exportar.",
      );
    const rotulo = sello
      ? "Copia actualizada el " + fecha(sello) + "."
      : "Fecha de la copia no disponible.";
    return { ...c, referencia: c.referencia + " · " + rotulo };
  });
}
