// NUEVO-PORQUE: reglas puras de los ganchos de git y de Claude; las CLIs son ../verificar.mjs y ../gancho.mjs.

/** Rutas de los archivos que superan `maximo` bytes. */
export function archivosGrandes(archivos, maximo) {
  return archivos.filter((a) => a.bytes > maximo)
    .map((a) => `${a.ruta} (${(a.bytes / 1024 / 1024).toFixed(1)} MiB)`);
}

const ENVOLTORIOS = new Set(["command", "exec", "nohup", "time", "nice", "env"]);
const CON_ARGUMENTO = new Set(["-u", "-C", "-P", "-S", "-n"]); // opciones de env y nice que llevan valor

/**
 * Índice del primer token que es la orden: salta asignaciones (`LANG=C`), `env` con sus opciones y envoltorios
 * como `command` o `nohup` (A16-03). Devuelve un motivo si una asignación es LEFTHOOK=0 o false.
 */
function inicioDeOrden(t) {
  let i = 0;
  while (i < t.length) {
    if (/^LEFTHOOK=(0|false)\b/.test(t[i])) return "LEFTHOOK=0 salta los ganchos (D18)";
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t[i])) { i += 1; continue; }
    if (ENVOLTORIOS.has(t[i])) {
      i += 1;
      while (t[i]?.startsWith("-")) i += CON_ARGUMENTO.has(t[i]) ? 2 : 1;
      continue;
    }
    break;
  }
  return i;
}

/** Motivo para bloquear una orden de shell con git destructivo o sin ganchos (D18); null si es segura. */
export function motivoGitPeligroso(orden) {
  const sinComillas = orden.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, "''");
  for (const tramo of sinComillas.split(/[;&|\n]+/)) {
    // lefthook se salta con LEFTHOOK=0 o false delante de la orden: equivale a --no-verify (D18, D27).
    if (/^(export\s+|env\s+)?LEFTHOOK=(0|false)\b/.test(tramo.trim())) return "LEFTHOOK=0 salta los ganchos (D18)";
    const t = tramo.trim().replace(/^[({\s]+|[)}\s]+$/g, "").split(/\s+/);
    const inicio = inicioDeOrden(t);
    if (typeof inicio === "string") return inicio;
    if (t[inicio]?.split("/").at(-1) !== "git") continue;
    let i = inicio + 1;
    while (t[i]?.startsWith("-")) i += ["-C", "-c"].includes(t[i]) ? 2 : 1;   // opciones globales de git
    const [sub, ...args] = t.slice(i);
    if (args.includes("--no-verify")) return "--no-verify salta los ganchos (D18, D19)";
    if (sub === "reset" && args.includes("--hard")) return "git reset --hard descarta trabajo (D18)";
    if (sub === "push" && args.some((a) => a.startsWith("--force") || /^-[a-z]*f[a-z]*$/.test(a))) return "git push forzado (D18)";
    if (sub === "commit" && args.some((a) => /^-[a-zA-Z]*n[a-zA-Z]*$/.test(a))) return "git commit -n salta los ganchos (D18)";
  }
  return null;
}

// D21: herramientas, ganchos y config de agentes; un cambio en ellos cambia cómo se trabaja.
const ACOPLADOS = /^(herramientas\/|lefthook\.yml$|commitlint\.config\.mjs$|\.claude\/|\.codex\/|\.github\/|\.agents\/)/;

/** true si las rutas tocan algo acoplado (salvo tests) y ninguna documentación (docs/ o CLAUDE.md). */
export function faltaDocumentacion(rutas) {
  const acoplado = rutas.some((r) => ACOPLADOS.test(r) && !r.endsWith(".test.mjs"));
  return acoplado && !rutas.some((r) => r.startsWith("docs/") || r === "CLAUDE.md");
}

const TECHO_PENDIENTES_D33 = 50;

export function motivoCierre({ rutas, lintOk, yaBloqueado, pendientes = 0, tandasSinCubrir = [], integrando = false }) {
  if (yaBloqueado) return null;
  const motivos = [];
  if (faltaDocumentacion(rutas)) motivos.push("hay cambios sin comitear en herramientas, ganchos o config sin su documentación (docs/ o DECISIONES)");
  if (!lintOk) motivos.push("falla node herramientas/saber.mjs lint");
  if (!integrando && pendientes > 0 && (tandasSinCubrir.length || pendientes > TECHO_PENDIENTES_D33)) {
    const causa = tandasSinCubrir.length ? `tandas cerradas sin cubrir: ${tandasSinCubrir.join(", ")}` : `superado el techo de ${TECHO_PENDIENTES_D33}`;
    motivos.push(`D33 (${causa}), pendientes de Claude: ${pendientes}. Ejecuta node herramientas/codex.mjs auditar`);
  }
  if (motivos.length) return {
    decision: "block",
    reason: `Antes de cerrar: ${motivos.join("; ")}. Registra también lo aprendido en projectmem.`,
  };
  return null;
}

/** true si la ruta editada es una página del conocimiento de este repo. */
export function regeneraIndice(ruta, raiz) {
  return ruta.startsWith(`${raiz}/docs/conocimiento/paginas/`) && ruta.endsWith(".md");
}

/** D21/D22: respuesta de SessionStart. El brief va al contexto; al usuario solo se le enseñan los avisos. */
/**
 * Planes activos resumidos para el arranque de Claude (propietario, 14/12: las mismas mejoras para ambos): título,
 * líneas de prioridad y tareas pendientes. El plan entero sigue en .projectmem/plan.md.
 */
export function planResumido(plan) {
  const planes = [];
  for (const linea of String(plan ?? "").split("\n")) {
    if (linea.startsWith("### ")) planes.push({ titulo: linea.slice(4).trim(), prioridad: [], pendientes: 0 });
    else if (!planes.length) continue;
    else if (/^\s*- \[ \]/.test(linea)) planes.at(-1).pendientes++;
    else if (/prioridad/i.test(linea) && linea.startsWith("**")) planes.at(-1).prioridad.push(linea.trim());
  }
  return planes.map((p) => [`- ${p.titulo}: ${p.pendientes} ${p.pendientes === 1 ? "pendiente" : "pendientes"}`,
    ...p.prioridad.map((l) => "  " + l)].join("\n")).join("\n");
}

const SECCIONES_CODEX = ["Active warnings", "Open issues", "Recent decisions"];

/**
 * Brief de projectmem para Codex (propietario, 14/12: «que reciban solo aquello que les sea útil»): avisos activos,
 * incidencias abiertas y decisiones recientes. Fuera memorias antiguas, consejos de librerías y puntuación.
 */
export function briefCodex(brief) {
  const salida = [];
  let dentro = false;
  for (const linea of String(brief ?? "").split("\n")) {
    if (/^\S/.test(linea)) {
      dentro = SECCIONES_CODEX.some((s) => linea.includes(s));
      if (dentro) salida.push(linea.replace(/^\W+\s*/, "").trim());
      continue;
    }
    if (dentro && linea.trim() && !/^\s*none —/.test(linea)) salida.push(linea);
  }
  return salida.filter((l, i, a) => !(SECCIONES_CODEX.includes(l) && (i === a.length - 1 || SECCIONES_CODEX.includes(a[i + 1]))))
    .join("\n");
}

export function respuestaInicio({ avisos, brief, estado = "" }) {
  const memoria = brief?.trim() || "pjm brief no respondió: ejecútalo a mano antes de trabajar.";
  const contexto = [...avisos, memoria, estado].filter(Boolean).join("\n\n");
  return {
    ...(avisos.length ? { systemMessage: avisos.join("\n") } : {}),
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: contexto },
  };
}

/** Ramas de encargos con worktree y sin recibo de fin ni revisión. */
export function ramasEnCurso({ worktrees, recibos }) {
  const porRama = new Map(recibos.filter((r) => r.rama).map((r) => [r.rama, r]));
  return [...worktrees.matchAll(/^branch refs\/heads\/(codex\/\S+)$/gm)]
    .map((m) => m[1])
    .filter((rama) => {
      const recibo = porRama.get(rama);
      return !recibo?.meta && !recibo?.revision;
    });
}

/** Estado del trabajo calculado del repo (no de la memoria de la sesión): se inyecta al empezar y tras compactar. */
export function estadoTrabajo({ worktrees, recibos, commits, planActivo }) {
  const ramas = ramasEnCurso({ worktrees, recibos });
  const porAuditar = recibos.filter((r) => r.meta && !r.revision).map((r) => r.nombre);
  return [
    "## Estado del trabajo (calculado del repo)",
    `En curso: ${ramas.length ? ramas.join(", ") : "ninguno"}`,
    `Por auditar (terminados sin REVISION.md): ${porAuditar.length ? porAuditar.join(", ") : "ninguno"}`,
    ...(commits.trim() ? ["Últimos commits:", ...commits.trim().split("\n").map((c) => `  ${c}`)] : []),
    ...(planActivo.trim() ? ["Planes activos (resumen; el plan entero en .projectmem/plan.md):", planResumido(planActivo)] : []),
  ].join("\n");
}
