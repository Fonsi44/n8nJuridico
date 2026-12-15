// NUEVO-PORQUE: la puerta focal de la web comparte patrones, informe y corte con el núcleo.
import { matchesGlob } from "node:path";

export function rutasPuntuables(tarjetas, finales, mutate, prefijo = "") {
  return tarjetas.flatMap(({ tarjeta, rutas }) => rutas.filter((ruta) => {
    if (!finales.has(ruta) || !ruta.startsWith(prefijo)) return false;
    const relativa = ruta.slice(prefijo.length);
    return mutate.some((patron) => !patron.startsWith("!") && matchesGlob(relativa, patron))
      && !mutate.some((patron) => patron.startsWith("!") && matchesGlob(relativa, patron.slice(1)));
  }).map((ruta) => ({ tarjeta, ruta })));
}

export function extraerPuntuaciones(informe) {
  const archivos = informe?.files;
  if (!archivos || typeof archivos !== "object" || Array.isArray(archivos)) throw new Error("informe Stryker sin objeto files");
  const estados = ["Killed", "Timeout", "Survived", "NoCoverage", "Ignored", "CompileError", "RuntimeError"];
  const puntuaciones = Object.create(null);
  for (const [ruta, datos] of Object.entries(archivos)) {
    const mutantes = datos?.mutants;
    if (!Array.isArray(mutantes) || mutantes.some((m) => !estados.includes(m?.status))) continue;
    const detectados = mutantes.filter(({ status }) => status === "Killed" || status === "Timeout").length;
    const noDetectados = mutantes.filter(({ status }) => status === "Survived" || status === "NoCoverage").length;
    const total = detectados + noDetectados;
    puntuaciones[ruta] = total ? (100 * detectados) / total : null;
  }
  return puntuaciones;
}

export const puntuacionValida = (valor) => valor === null || (typeof valor === "number" && valor >= 0 && valor <= 100);

export function comprobarPuntuaciones(rutas, puntuaciones, { exigirPuntuables = false } = {}) {
  const fallos = [];
  for (const { tarjeta, ruta } of rutas) {
    const nombre = `${tarjeta} ${ruta}`;
    const puntuacion = puntuaciones[ruta];
    if (!puntuacionValida(puntuacion)) {
      fallos.push(`${nombre}: sin datos válidos en el informe Stryker`);
      continue;
    }
    console.log(`${nombre}: ${puntuacion === null ? "sin mutantes puntuables" : `${puntuacion.toFixed(2)} %`}`);
    if (exigirPuntuables && puntuacion === null) fallos.push(`${nombre}: sin mutantes puntuables`);
    if (puntuacion !== null && puntuacion < 85) fallos.push(`${nombre}: por debajo del 85 %`);
  }
  if (fallos.length) throw new Error(fallos.join("\n"));
}

// --mutate separa por comas e interpreta globs. [id] en Next es un directorio literal.
function patronLiteral(ruta) {
  if (ruta.includes(",")) throw new Error(`Stryker no admite comas en --mutate: ${ruta}`);
  return ruta.replace(/[\[\]*?{}()]/g, (c) => `[${c}]`);
}

export function puntuarWeb(rutas, huella, { leer, guardar, mutar }) {
  if (!rutas.length) return;
  const guardadas = leer(huella);
  const puntuaciones = Object.assign(Object.create(null), guardadas);
  const faltan = [...new Set(rutas.map(({ ruta }) => ruta))]
    .filter((ruta) => puntuaciones[ruta] === null || !puntuacionValida(puntuaciones[ruta]));
  if (faltan.length) {
    const relativas = faltan.map((ruta) => ruta.slice("web/".length));
    const informe = mutar(relativas.map(patronLiteral));
    const nuevas = extraerPuntuaciones(informe);
    for (const ruta of relativas) {
      if (Object.hasOwn(nuevas, ruta)) puntuaciones["web/" + ruta] = nuevas[ruta];
      else delete puntuaciones["web/" + ruta];
    }
    guardar(huella, puntuaciones);
  }
  comprobarPuntuaciones(rutas, puntuaciones, { exigirPuntuables: true });
}

export function verificarPuertas(cambios, nucleo, web) {
  const rutas = cambios.flatMap((cambio) => cambio.rutas);
  const esWeb = (ruta) => ruta.startsWith("web/");
  // La verificación push es común, incluso cuando se permite omitir el informe del núcleo.
  nucleo({ soloWeb: rutas.every(esWeb) });
  if (rutas.some(esWeb)) web();
}
