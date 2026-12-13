export class FichaInvalida extends Error {
  constructor(
    mensaje: string,
    readonly estado = 409,
  ) {
    super(mensaje);
  }
}
export const caducada = () =>
  new FichaInvalida("La selección ha caducado o ha cambiado el permiso. Vuelva a buscar el contacto.");
