import type { Page } from "@playwright/test";
import { build } from "esbuild";
import { puertosPrueba } from "../../lib/puertos";

async function compilar() {
  const resultado = await build({
    entryPoints: ["recorridos/taller/montar.tsx"],
    bundle: true,
    jsx: "automatic",
    write: false,
    loader: { ".woff2": "dataurl", ".woff": "dataurl" },
    outfile: "motor.js",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
  });
  return {
    js: resultado.outputFiles.find((f) => f.path.endsWith(".js"))!.text,
    css: resultado.outputFiles.find((f) => f.path.endsWith(".css"))!.text,
  };
}
let componentes: ReturnType<typeof compilar> | undefined;
export async function montar(
  page: Page,
  escena: "progreso" | "revision" | "aprobar" | "cambio" | "terminado" = "revision",
) {
  componentes ??= compilar();
  const { css, js } = await componentes;
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto(puertosPrueba(process.env.WEB_CARRIL).estado);
  await page.setContent(
    '<!doctype html><html lang="es" data-escena="' +
      escena +
      '"><head><meta charset="utf-8"><title>Prueba de expediente</title></head><body><div id="raiz"></div><pre id="peticion" hidden></pre></body></html>',
  );
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: js });
  if (errores.length) throw Error(errores.join(" · "));
  await page.getByRole("navigation", { name: "Secciones del expediente" }).waitFor();
}
export async function orden(page: Page) {
  return JSON.parse((await page.locator("#peticion").textContent()) || "null")?.orden;
}
