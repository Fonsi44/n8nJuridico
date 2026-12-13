#!/usr/bin/env node
// NUEVO-PORQUE: coteja la tabla única de tarjetas con sus planes.
// Uso desde la raíz: node herramientas/tarjetas.mjs comprobar | tabla | siguientes
//   comprobar   Valida herramientas/tarjetas.json, los planes y la tabla publicada.
//   tabla       Regenera el bloque de tarjetas de docs/PLANES.md.
//   siguientes  Lista los ids pendientes con todas sus dependencias hechas.
import { readFileSync, writeFileSync } from "node:fs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { actualizarTabla, archivoPlanes, cargarTarjetas, comprobarTarjetas, siguientes, tablaMarkdown } from "./lib/tarjetas.mjs";

ayudaSiSePide(import.meta.url);

const leer = ruta => readFileSync(ruta, "utf8");

function ejecutar(orden) {
  if (orden === "comprobar") return comprobarTarjetas(leer);
  const { datos, errores } = cargarTarjetas(leer);
  if (errores.length) return errores;
  if (orden === "siguientes") {
    for (const t of siguientes(datos)) console.log(t.id);
    return [];
  }
  const documento = leer(archivoPlanes);
  const generado = actualizarTabla(documento, tablaMarkdown(datos));
  if (documento !== generado) writeFileSync(archivoPlanes, generado);
  return [];
}

const [orden, ...resto] = process.argv.slice(2);
if (!["comprobar", "tabla", "siguientes"].includes(orden) || resto.length) {
  console.error("Uso: node herramientas/tarjetas.mjs comprobar | tabla | siguientes");
  process.exitCode = 2;
} else {
  try {
    for (const error of ejecutar(orden)) {
      console.error(error);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
