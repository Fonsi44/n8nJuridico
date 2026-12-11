import { globSync, readFileSync } from "node:fs";
import { redactarEncargo, resumirMutantes } from "./lib/mutantes.mjs";

const ayuda = `Uso: node herramientas/mutantes.mjs [informe]

Lee reports/mutation/mutation.json por defecto y escribe el borrador en stdout.
Para pnpm mutar:herramientas, pasa tmp_codex/salidas/mutacion-herramientas.json.
Redirige stdout a ENCARGO.md si hay pendientes y completa los archivos y tests
permitidos antes de trasladarlo al recibo de codex.mjs preparar.
Sin pendientes imprime «nada que matar» y sale a 0. Un informe inválido sale a 1.
`;
const args = process.argv.slice(2);
if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
  process.stdout.write(ayuda);
} else if (args.length > 1 || args[0]?.startsWith("-")) {
  process.stderr.write(ayuda);
  process.exitCode = 2;
} else {
  const informe = args[0] ?? "reports/mutation/mutation.json";
  try {
    const datos = JSON.parse(readFileSync(informe, "utf8"));
    const pruebas = globSync(["tests/**/*.test.{ts,tsx}", "herramientas/lib/*.test.mjs"]);
    const encargo = redactarEncargo(resumirMutantes(datos, pruebas));
    process.stdout.write(encargo || "nada que matar\n");
  } catch (error) {
    console.error(`No se pudo procesar ${informe}: ${error.message}`);
    process.exitCode = 1;
  }
}
