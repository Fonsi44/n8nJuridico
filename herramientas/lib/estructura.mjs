// NUEVO-PORQUE: D26. El repo no se organiza solo: la lista cerrada de primer nivel vive en una tabla de
// docs/README.md («## Estructura del repositorio») y el lint rechaza lo que no esté en ella.

/** Entradas de la tabla de «## Estructura del repositorio»: primera celda entre comillas invertidas. */
export function entradasPermitidas(readme) {
  const seccion = /^## Estructura del repositorio\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(readme)?.[1] ?? "";
  return new Set([...seccion.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]));
}

/** Primer nivel de unas rutas: «dir/» para carpetas, el nombre para archivos; ordenado y sin repetir. */
export function primerNivel(rutas) {
  return [...new Set(rutas.map((r) => (r.includes("/") ? `${r.split("/")[0]}/` : r)))].sort();
}

/** Entradas de primer nivel que no están en la lista permitida. */
export function entradasDesconocidas(rutas, permitidas) {
  return primerNivel(rutas).filter((e) => !permitidas.has(e));
}
