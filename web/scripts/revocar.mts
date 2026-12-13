import { cerrarWeb } from "../lib/bd/conexion.ts";
import { escucharBajas, procesarRetiradas } from "../lib/integraciones/retirada.ts";
async function lote() {
  const r = await procesarRetiradas();
  console.log(
    "Confirmadas",
    r.confirmadas,
    "· Sin confirmar",
    r.sinConfirmar,
    "· Caducadas",
    r.caducadas,
  );
  if (r.sinConfirmar || r.caducadas) process.exitCode = 1;
}
try {
  if (process.argv.length === 2) await lote();
  else if (process.argv.length === 3 && process.argv[2] === "--escuchar") {
    const fin = new AbortController();
    process.once("SIGINT", () => fin.abort());
    process.once("SIGTERM", () => fin.abort());
    await escucharBajas(fin.signal, lote);
  } else throw Error();
} catch {
  console.error("No se pudo completar la retirada de permisos.");
  process.exitCode = 1;
} finally {
  await cerrarWeb();
}
