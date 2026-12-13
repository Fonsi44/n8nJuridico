import { readFile } from "node:fs/promises";
import { join } from "node:path";

// La misma instalación de PDF.js sirve el lector y el trabajador del navegador, sin CDN.
export async function GET() {
  const archivo = join(process.cwd(), "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
  const cuerpo = await readFile(archivo);
  return new Response(new Uint8Array(cuerpo), {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; script-src 'self'; connect-src 'self'",
    },
  });
}
