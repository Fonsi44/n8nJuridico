// NUEVO-PORQUE: lógica pura del segundo cerebro (frontmatter, lint, índice); la CLI está en ../saber.mjs.

const MAX_LINEAS = 60;
const MAX_BYTES = 6 * 1024;
const CAMPOS = ["titulo", "fuentes", "actualizado"];
const CAMPOS_ERROR = ["titulo", "patron", "causa", "arreglo", "actualizado"];

/** Frontmatter mínimo: `clave: valor` y listas `[a, b]`. Devuelve null si no hay cabecera. */
export function parsearFrontmatter(texto) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(texto);
  if (!m) return null;
  const datos = {};
  for (const linea of m[1].split("\n")) {
    const i = linea.indexOf(":");
    if (i <= 0) continue;
    const clave = linea.slice(0, i).trim();
    const valor = linea.slice(i + 1).trim();
    datos[clave] = /^\[.*\]$/.test(valor)
      ? valor.slice(1, -1).split(",").map((v) => v.trim()).filter(Boolean)
      : valor;
  }
  return { datos, cuerpo: texto.slice(m[0].length) };
}

export function enlacesDe(texto) {
  const sinCodigo = texto.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  return [...sinCodigo.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].trim());
}

/** Problemas de una página: [{codigo, detalle}], vacío si está bien. */
export function lintPagina({ texto, existe, slugs, esError }) {
  const fm = parsearFrontmatter(texto);
  if (!fm) return [{ codigo: "FRONTMATTER", detalle: "sin cabecera ---" }];
  const problemas = [];
  for (const campo of esError ? CAMPOS_ERROR : CAMPOS) {
    if (!fm.datos[campo] || fm.datos[campo].length === 0) {
      problemas.push({ codigo: "FRONTMATTER", detalle: `falta ${campo}` });
    }
  }
  const fuentes = Array.isArray(fm.datos.fuentes) ? fm.datos.fuentes : [];
  for (const fuente of fuentes) {
    // Solo se exigen las rutas del repo: una URL o una ruta absoluta (otro proyecto local) no se ve en la CI.
    if (!/^(https?:\/\/|\/)/.test(fuente) && !existe(fuente)) {
      problemas.push({ codigo: "FUENTE_NO_EXISTE", detalle: fuente });
    }
  }
  for (const slug of enlacesDe(fm.cuerpo)) {
    if (!slugs.has(slug)) problemas.push({ codigo: "ENLACE_ROTO", detalle: slug });
  }
  if (texto.split("\n").length > MAX_LINEAS || Buffer.byteLength(texto) > MAX_BYTES) {
    problemas.push({ codigo: "TAMAÑO", detalle: `máximo ${MAX_LINEAS} líneas y ${MAX_BYTES} bytes` });
  }
  return problemas;
}

export function generarIndice(paginas) {
  const linea = (p) => `- [[${p.slug}]] — ${p.titulo}`;
  const ordenar = (a, b) => a.slug.localeCompare(b.slug);
  const temas = paginas.filter((p) => !p.esError).sort(ordenar).map(linea);
  const errores = paginas.filter((p) => p.esError).sort(ordenar).map(linea);
  return [
    "# Índice del conocimiento",
    "",
    "Generado por `node herramientas/saber.mjs indice`. No editar a mano.",
    "",
    ...temas,
    "",
    "## Errores conocidos",
    "",
    ...(errores.length ? errores : ["(ninguno)"]),
    "",
  ].join("\n");
}
