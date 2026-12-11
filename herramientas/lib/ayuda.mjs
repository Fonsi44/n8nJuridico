// NUEVO-PORQUE: D23. El `--help` de cada herramienta es su comentario inicial: el uso vive en un solo sitio.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/** Comentario inicial de un .mjs, sin el shebang, sin «// » y sin la marca NUEVO-PORQUE. */
export function textoAyuda(fuente) {
  const lineas = [];
  for (const l of fuente.split("\n")) {
    if (l.startsWith("#!")) continue;
    if (!l.startsWith("//")) break;
    lineas.push(l.replace(/^\/\/ ?/, "").replace(/^NUEVO-PORQUE: /, ""));
  }
  return lineas.join("\n");
}

/** Si la orden lleva --help o -h, imprime la ayuda del archivo que llama y sale a 0. */
export function ayudaSiSePide(url) {
  if (!process.argv.slice(2).some((a) => a === "--help" || a === "-h")) return;
  console.log(textoAyuda(fs.readFileSync(fileURLToPath(url), "utf8")));
  process.exit(0);
}
