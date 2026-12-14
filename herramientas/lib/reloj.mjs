// NUEVO-PORQUE: los relojes de Node en macOS siguen contando con el Mac suspendido. La noche del 14/12/2026, dos
// encargos se cortaron por tiempo tras unos 90 minutos de reloj, de los que solo 15 y 40 estuvieron despiertos.
import { execFileSync } from "node:child_process";
import { performance } from "node:perf_hooks";

function sysctlReposo() {
  return execFileSync("sysctl", ["-n", "kern.sleeptime", "kern.waketime"],
    { encoding: "utf8", timeout: 1000, stdio: ["ignore", "pipe", "ignore"] });
}

/**
 * Último reposo del Mac en ms de pared ({ inicio, fin }), según kern.sleeptime y kern.waketime; null si no se puede
 * leer (otro sistema, o sysctl falla). macOS solo guarda el último: los reposos anteriores no se conocen.
 */
export function leerUltimoReposo(ejecutar = sysctlReposo) {
  let salida;
  try { salida = ejecutar(); } catch { return null; }
  const [inicio, fin] = [...String(salida).matchAll(/sec = (\d+), usec = (\d+)/g)]
    .map((m) => Number(m[1]) * 1000 + Number(m[2]) / 1000);
  return inicio !== undefined && fin !== undefined && fin >= inicio ? { inicio, fin } : null;
}

/**
 * Reloj de tiempo despierto: devuelve los ms despiertos desde su creación.
 * - Un hueco entre lecturas de hasta `umbral` ms cuenta entero.
 * - Un hueco mayor se contrasta con el último reposo. Si el reposo acabó dentro del hueco, solo se suma lo despierto
 *   antes (acotado a `umbral`, porque los reposos anteriores al último no se conocen) y después del reposo.
 *   Si no hubo reposo, el bucle estuvo bloqueado despierto y el hueco cuenta entero.
 * Error: exacto con un reposo por hueco; con varios, como mucho `umbral` ms de más por hueco.
 */
export function crearRelojDespierto({ ahora = () => performance.now(), pared = Date.now, reposo = leerUltimoReposo,
  umbral = 3000 } = {}) {
  let ultimo = ahora();
  let ultimaPared = pared();
  let despierto = 0;
  return () => {
    const t = ahora();
    const p = pared();
    const hueco = Math.max(0, t - ultimo);
    despierto += hueco <= umbral ? hueco : abonar(hueco, ultimaPared, p, reposo(), umbral);
    ultimo = t;
    ultimaPared = p;
    return despierto;
  };
}

function abonar(hueco, desde, hasta, reposo, umbral) {
  if (!reposo || reposo.fin <= desde) return hueco;
  const antes = Math.min(umbral, Math.max(0, reposo.inicio - desde));
  const despues = Math.max(0, hasta - reposo.fin);
  return Math.min(hueco, antes + despues);
}

/**
 * Vigila un plazo de `ms` despiertos: revisa como mucho cada `periodo` y, al final, justo cuando falta lo restante,
 * así que vence en el plazo aunque no sea múltiplo del periodo. Rechaza plazos que no sean positivos y finitos.
 */
export function vigilarPlazo(ms, alVencer, { despierto, periodo, programar = setTimeout, cancelar = clearTimeout }) {
  if (!Number.isFinite(ms) || ms <= 0) throw new RangeError(`plazo inválido: ${ms} ms (se requiere positivo y finito)`);
  const fin = despierto() + ms;
  let reloj;
  let vencido = false;
  const revisar = () => {
    const restante = fin - despierto();
    if (restante > 0) reloj = programar(revisar, Math.min(restante, periodo));
    else { vencido = true; alVencer(); }
  };
  revisar();
  return { cancelar: () => cancelar(reloj), vencido: () => vencido };
}
