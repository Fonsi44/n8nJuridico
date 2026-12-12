import { cerrarWeb } from "../lib/bd/conexion.ts";
import { migrar } from "../lib/bd/migraciones.ts";

try {
  const nuevas = await migrar();
  console.log(
    nuevas.length ? "Migraciones aplicadas · " + nuevas.join(", ") : "Sin migraciones pendientes.",
  );
} catch {
  console.error(
    "No se pudo migrar. Compruebe la conexión y el rol de la base web, el orden y las huellas de las migraciones.",
  );
  process.exitCode = 1;
} finally {
  await cerrarWeb();
}
