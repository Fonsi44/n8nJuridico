import path from "node:path";

const ESTADOS = new Set([
  "Killed", "Survived", "NoCoverage", "CompileError", "RuntimeError", "Timeout", "Ignored", "Pending",
]);

function directoriosComunes(archivo, prueba) {
  const origen = path.posix.dirname(archivo).split("/").reverse();
  const destino = path.posix.dirname(prueba).split("/").reverse();
  const diferencia = origen.findIndex((parte, indice) => parte !== destino[indice]);
  return diferencia === -1 ? origen.length : diferencia;
}

function pruebaCercana(archivo, pruebas) {
  return [...pruebas].sort((a, b) =>
    directoriosComunes(archivo, b) - directoriosComunes(archivo, a) || a.localeCompare(b))[0] ?? null;
}

function originalEn(fuente, inicios, { start, end }) {
  const desde = inicios[start.line - 1] + start.column - 1;
  const hasta = inicios[end.line - 1] + end.column - 1;
  if (!Number.isInteger(desde) || !Number.isInteger(hasta) || desde < 0 || hasta < desde || hasta > fuente.length) {
    throw new Error("Informe Stryker inválido: rango de mutación fuera del código fuente");
  }
  return fuente.slice(desde, hasta);
}

function agruparArchivo(archivo, datos, pruebas, cobertura) {
  if (typeof datos?.source !== "string" || !Array.isArray(datos.mutants)) {
    throw new Error(`Informe Stryker inválido: faltan source o mutants en ${archivo}`);
  }
  if (datos.mutants.some((mutante) => !ESTADOS.has(mutante?.status))) {
    throw new Error(`Informe Stryker inválido: estado de mutante desconocido en ${archivo}`);
  }
  const pendientes = datos.mutants.filter(({ status }) =>
    status === "Survived" || status === "NoCoverage");
  if (!pendientes.length) return null;

  const nombre = path.posix.basename(archivo, path.posix.extname(archivo));
  const homonimas = pruebas.filter((prueba) =>
    path.posix.basename(prueba, path.posix.extname(prueba)) === `${nombre}.test`);
  const alternativa = pruebaCercana(archivo, homonimas);
  const inicios = [0, ...Array.from(datos.source.matchAll(/\r\n|[\n\r\u2028\u2029]/g),
    (salto) => salto.index + salto[0].length)];
  const mutantes = pendientes.map((mutante) => ({
    linea: mutante.location.start.line,
    mutador: mutante.mutatorName,
    original: originalEn(datos.source, inicios, mutante.location),
    mutado: mutante.replacement,
    estado: mutante.status,
    test: pruebaCercana(archivo, (mutante.coveredBy ?? [])
      .map((id) => cobertura.get(id)).filter(Boolean)) ?? alternativa,
  }));
  return {
    archivo,
    supervivientes: pendientes.filter(({ status }) => status === "Survived").length,
    mutantes,
  };
}

export function resumirMutantes(informe, pruebas = []) {
  if (!informe?.files || typeof informe.files !== "object" || Array.isArray(informe.files)) {
    throw new Error("Informe Stryker inválido: falta el objeto files");
  }
  const cobertura = new Map(Object.entries(informe.testFiles ?? {}).flatMap(([archivo, datos]) =>
    datos.tests.map(({ id }) => [id, archivo])));
  return Object.entries(informe.files)
    .map(([archivo, datos]) => agruparArchivo(archivo, datos, pruebas, cobertura))
    .filter(Boolean)
    .sort((a, b) => b.supervivientes - a.supervivientes || a.archivo.localeCompare(b.archivo));
}

export function redactarEncargo(grupos) {
  if (!grupos.length) return "";

  // Conserva código JSON reversible sin crear huecos para comprobarEncargo.
  const codigo = (valor) => JSON.stringify(valor)?.replaceAll("<<", "\\u003c<") ??
    "(reemplazo ausente del informe)";
  const detalle = grupos.map(({ archivo, supervivientes, mutantes }) => [
    `### ${archivo} (${supervivientes} supervivientes)`,
    ...mutantes.map((m) =>
      `- Línea ${m.linea} · ${m.mutador} · ${m.estado}\n` +
      `  - Test cercano: ${m.test ?? "sin test localizado"}\n\n` +
      `        ${codigo(m.original)} → ${codigo(m.mutado)}`),
  ].join("\n\n")).join("\n\n");

  return `# MUTANTES · Reforzar las pruebas de mutación

Complejidad: media (pruebas focales)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Informe JSON de Stryker. Consulta docs/conocimiento/paginas/calidad.md.

## Lo que hay que hacer

Reproduce cada mutación y añade una prueba que falle por el motivo esperado. Documenta los mutantes equivalentes con evidencia.

${detalle}

## Archivos que puedes tocar

Pendiente de cerrar por el coordinador según los tests identificados.

## Tests

Pendiente de fijar por el coordinador. Repite la medición de Stryker sobre los archivos del encargo.

## Aceptación

- Cada mutante tiene una prueba que lo mata o una explicación reproducible de su equivalencia.
- Registra el rojo, el verde y la medición final en tmp_codex/RESULTADO.md.

No hagas commit. No pares a preguntar durante la ejecución del encargo.
`;
}
