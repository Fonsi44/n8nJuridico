// NUEVO-PORQUE: los relojes de Node en macOS siguen contando con el Mac suspendido. La noche del 14/12/2026, dos
// encargos se cortaron por tiempo tras unos 90 minutos de reloj, de los que solo 15 y 40 estuvieron despiertos.
import { performance } from "node:perf_hooks";

/**
 * Reloj de tiempo despierto: devuelve los ms acumulados desde su creación. Entre dos lecturas suma como mucho `tope`
 * ms, porque un salto mayor solo puede ser una suspensión. Hay que leerlo con un intervalo menor que `tope`.
 */
export function crearRelojDespierto(ahora = () => performance.now(), tope = 15_000) {
  let ultimo = ahora();
  let despierto = 0;
  return () => {
    const t = ahora();
    despierto += Math.min(Math.max(0, t - ultimo), tope);
    ultimo = t;
    return despierto;
  };
}
