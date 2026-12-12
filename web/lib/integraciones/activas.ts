// Cada integración nace apagada. Solo la bandera exacta WEB_<NOMBRE>=1 la enciende.
export function integracionActiva(nombre: string, entorno: Record<string, string | undefined> = process.env) {
  return entorno["WEB_" + nombre.toUpperCase()] === "1";
}
