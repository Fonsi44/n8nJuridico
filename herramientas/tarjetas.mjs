#!/usr/bin/env node
// NUEVO-PORQUE: coteja la tabla única de tarjetas con sus planes.
// Uso desde la raíz: node herramientas/tarjetas.mjs comprobar | tabla | siguientes
//   comprobar   Valida herramientas/tarjetas.json, los planes y la tabla publicada.
//   tabla       Regenera el bloque de tarjetas de docs/PLANES.md.
//   siguientes  Lista los ids pendientes con todas sus dependencias hechas.
import { readFileSync, writeFileSync } from "node:fs";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import { cotejarPlanes, siguientes, tablaMarkdown, validarTarjetas } from "./lib/tarjetas.mjs";

ayudaSiSePide(import.meta.url);

const leer = ruta => readFileSync(ruta, "utf8");
const archivo = "docs/PLANES.md";

function json(ruta) {
  try {
    return JSON.parse(leer(ruta));
  } catch (error) {
    throw new Error(`${ruta}: ${error.message}`);
  }
}

function actualizar(documento, tabla) {
  const inicio = [...documento.matchAll(/^<!-- tarjetas:inicio -->\r?\n/gm)];
  const fin = [...documento.matchAll(/^<!-- tarjetas:fin -->\r?$/gm)];
  if (inicio.length !== 1 || fin.length !== 1 || inicio[0].index >= fin[0].index) {
    throw new Error(`${archivo}: se necesita un único par ordenado de marcadores de tarjetas`);
  }
  const salto = inicio[0][0].endsWith("\r\n") ? "\r\n" : "\n";
  return documento.slice(0, inicio[0].index + inicio[0][0].length)
    + tabla.replaceAll("\n", salto) + salto + documento.slice(fin[0].index);
}

function ejecutar(orden) {
  const datos = json("herramientas/tarjetas.json");
  const errores = validarTarjetas(datos, json("herramientas/carriles.json"));
  if (errores.length) return errores;
  if (orden === "siguientes") {
    for (const t of siguientes(datos)) console.log(t.id);
    return [];
  }
  const documento = leer(archivo);
  const generado = actualizar(documento, tablaMarkdown(datos));
  if (orden === "tabla") {
    if (documento !== generado) writeFileSync(archivo, generado);
    return [];
  }
  const textos = Object.create(null);
  for (const ruta of Object.values(datos.planes)) {
    if (ruta !== null) textos[ruta] = leer(ruta);
  }
  if (documento !== generado) errores.push(`${archivo}: tabla desactualizada (node herramientas/tarjetas.mjs tabla)`);
  return errores.concat(cotejarPlanes(datos, textos));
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
