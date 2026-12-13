import { conCuenta } from "../../../../../lib/expedientes/api";
import { escrituraFicha, identificador } from "../../../../../lib/expedientes/contrato";
import { FichaDesfasada, guardarFicha, leerFicha } from "../../../../../lib/expedientes/ficha";
import { cuerpo, fallo, json } from "../../../../../lib/http";

type Ruta = { params: Promise<{ id: string }> };
const invalida = () => fallo("Revise el identificador y los campos de la ficha.");

export function GET(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    if (!id.success) return invalida();
    return json(await leerFicha(cuenta, id.data));
  });
}
export function PUT(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    const entrada = await cuerpo(peticion, escrituraFicha, 262144);
    if (!id.success || !entrada) return invalida();
    try {
      return json(await guardarFicha(cuenta, id.data, entrada));
    } catch (error) {
      if (error instanceof FichaDesfasada)
        return fallo("La ficha ha cambiado. Vuelva a abrirla antes de guardar.", 409);
      throw error;
    }
  });
}
