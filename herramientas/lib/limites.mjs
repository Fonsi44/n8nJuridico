// NUEVO-PORQUE: los topes de tamaño y las reglas de los recibos se comprueban, no se recuerdan (docs/README.md).

const PUENTE = /<!-- >>> projectmem bridge >>> -->[\s\S]*?<!-- <<< projectmem bridge <<< -->\n?/;

/** Líneas de CLAUDE.md sin el bloque que regenera `pjm init`. */
export function lineasPropias(texto) {
  const propio = texto.replace(PUENTE, "").replace(/\n+$/, "");
  return propio ? propio.split("\n").length : 0;
}

/** Filas de decisión (`| D7 |` o `| ~~D7~~ |`) de una tabla de DECISIONES.md. */
export function filasDecisiones(texto) {
  return texto.split("\n").filter((l) => /^\|\s*(~~)?D\d+/.test(l)).length;
}

/** ok por debajo del 80 % del máximo, aviso desde el 80 %, error por encima del máximo. */
export function evaluarLimite(nombre, valor, maximo) {
  const mensaje = `${nombre}: ${valor}/${maximo}`;
  if (valor > maximo) return { nivel: "error", mensaje: `${mensaje} supera el tope` };
  if (valor >= 0.8 * maximo) return { nivel: "aviso", mensaje: `${mensaje} pasa del 80 % del tope` };
  return { nivel: "ok", mensaje };
}

// Lo que escriben `herramientas/codex.mjs` y la auditoría; nada más vive en un recibo.
const ARCHIVOS_RECIBO = new Set(["ENCARGO.md", "INICIO.json", "PROMPT.md", "codex_salida.log",
  "RESULTADO.md", "codex.diff", "META.json", "REVISION.md"]);

/** Problemas de un recibo: archivos ajenos al ciclo y REVISION.md sin destino de lo aprendido. */
export function problemasRecibo(archivos, revision) {
  const problemas = archivos.filter((a) => !ARCHIVOS_RECIBO.has(a))
    .map((a) => ({ codigo: "RECIBO_ARCHIVO", detalle: `${a} no pertenece a un recibo (scripts y notas van a su sitio)` }));
  if (revision !== null && !/^Aprendido:.*(\[\[[^\]]+\]\]|\bD\d+\b|nada nuevo)/m.test(revision)) {
    problemas.push({ codigo: "RECIBO_APRENDIDO", detalle: "REVISION.md necesita «Aprendido: [[página]] | Dnn | nada nuevo»" });
  }
  return problemas;
}

/** D25: marcas de historial (tachados, «sustituye a/por») fuera del código en línea; los docs dicen solo lo vigente. */
export function marcasDeHistorial(texto) {
  const sinCodigo = texto.replace(/`[^`\n]*`/g, "");
  return [...sinCodigo.matchAll(/~~[^~\n]+~~|\bsustitu(?:ye|ida|ido)\s+(?:a|por)\b/gi)].map((m) => m[0]);
}

const MAX_LINEAS_SKILL = 60;   // carga progresiva (D23): el detalle va en docs/, la skill solo guía

/** Problemas de un SKILL.md (formato que exigen Claude Code y Codex). */
export function problemasSkill(carpeta, texto) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(texto);
  if (!m) return [{ codigo: "SKILL_FRONTMATTER", detalle: "sin cabecera ---" }];
  const campo = (k) => new RegExp(`^${k}:\\s*(.+)$`, "m").exec(m[1])?.[1].trim();
  const problemas = [];
  const nombre = campo("name");
  if (nombre !== carpeta || nombre.length > 64) problemas.push({ codigo: "SKILL_NOMBRE", detalle: `name «${nombre ?? ""}» debe ser «${carpeta}» (≤ 64)` });
  if (!campo("description")) problemas.push({ codigo: "SKILL_DESCRIPCION", detalle: "falta description" });
  if (texto.split("\n").length > MAX_LINEAS_SKILL) problemas.push({ codigo: "SKILL_TAMAÑO", detalle: `máximo ${MAX_LINEAS_SKILL} líneas` });
  return problemas;
}
