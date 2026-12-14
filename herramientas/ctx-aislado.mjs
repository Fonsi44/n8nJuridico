#!/usr/bin/env node
// NUEVO-PORQUE: context-mode obligatorio en Codex (propietario, 14/12) sin salir del aislamiento de los encargos.
// Uso (lo invoca Codex como servidor MCP, ver .codex/config.toml): node herramientas/ctx-aislado.mjs
// Arranca el servidor de context-mode con sandbox-exec y herramientas/ctx-aislado.sb: sin red exterior y
// escribiendo solo en el directorio de trabajo, en su carpeta de datos propia y en los temporales.
// CTX_AISLADO_RAIZ cambia la raíz de datos (por defecto ~/.cache/n8njuridico/ctx); CTX_AISLADO_SERVIDOR, el server.mjs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { argumentosAislado, directorioDatos, servidorPorDefecto } from "./lib/ctx-aislado.mjs";

if (process.argv.includes("--help")) {
  console.log("Uso: node herramientas/ctx-aislado.mjs   (servidor MCP de context-mode aislado para Codex)");
  process.exit(0);
}
const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = process.env.CTX_AISLADO_RAIZ ?? path.join(os.homedir(), ".cache", "n8njuridico", "ctx");
const trabajo = fs.realpathSync(process.cwd());
const datos = directorioDatos(raiz, trabajo);
fs.mkdirSync(datos, { recursive: true });
const servidor = process.env.CTX_AISLADO_SERVIDOR ?? servidorPorDefecto(process.execPath);
if (!fs.existsSync(servidor)) {
  console.error(`ctx-aislado: no encuentro context-mode en ${servidor}`);
  process.exit(2);
}
const args = argumentosAislado({ perfil: path.join(aqui, "ctx-aislado.sb"), trabajo, datos, node: process.execPath, servidor });
const hijo = spawn("/usr/bin/sandbox-exec", args, {
  stdio: "inherit",
  env: { ...process.env, CONTEXT_MODE_DATA_DIR: datos, CONTEXT_MODE_PLATFORM: "codex" },
});
for (const senal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(senal, () => hijo.kill(senal));
hijo.on("exit", (codigo, senal) => process.exit(senal ? 1 : (codigo ?? 1)));
