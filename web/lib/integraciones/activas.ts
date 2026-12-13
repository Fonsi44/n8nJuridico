// Cada integración nace apagada. Solo la bandera exacta WEB_<NOMBRE>=1 la enciende.
export function integracionActiva(nombre: string, entorno: Record<string, string | undefined> = process.env) {
  const clave = nombre.toUpperCase();
  return clave !== "GMAIL" && entorno["WEB_" + clave] === "1";
}
