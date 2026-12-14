// NUEVO-PORQUE: context-mode obligatorio en Codex (propietario, 14/12). Lógica pura del lanzador aislado.
import { createHash } from "node:crypto";
import path from "node:path";

/** Carpeta de datos de context-mode propia de un directorio de trabajo, para no mezclar sesiones ni encargos. */
export function directorioDatos(raiz, trabajo) {
  return path.join(raiz, createHash("sha256").update(path.resolve(trabajo)).digest("hex").slice(0, 16));
}

/** Argumentos de sandbox-exec para arrancar el servidor de context-mode dentro del perfil. */
export function argumentosAislado({ perfil, trabajo, datos, node, servidor }) {
  for (const [nombre, valor] of Object.entries({ perfil, trabajo, datos, node, servidor })) {
    if (!path.isAbsolute(valor)) throw new Error(`ctx-aislado: ${nombre} debe ser una ruta absoluta (${valor})`);
  }
  return ["-f", perfil, "-D", `TRABAJO=${trabajo}`, "-D", `DATOS=${datos}`, node, servidor, "--agent", "codex"];
}

/** server.mjs del context-mode instalado globalmente junto al node indicado (instalación de fnm o npm). */
export function servidorPorDefecto(node) {
  return path.join(path.dirname(path.dirname(node)), "lib", "node_modules", "context-mode", "server.mjs");
}
