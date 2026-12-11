// NUEVO-PORQUE: reglas puras de los ganchos de git (B3, B4); la CLI está en ../verificar.mjs.

const TIPOS = "feat|fix|docs|chore|test|refactor|perf|build|ci|style|revert";
const ASUNTO = new RegExp(`^(T\\d{2}-[A-Z0-9-]+|(${TIPOS})(\\([a-z0-9-]+\\))?): \\S`);

/** null si el asunto cumple «<TARJETA|tipo>: resumen»; si no, el motivo. Ignora los comentarios de git. */
export function problemaMensaje(mensaje) {
  const asunto = mensaje.split("\n").find((l) => !l.startsWith("#")) ?? "";
  if (ASUNTO.test(asunto)) return null;
  return `el asunto «${asunto}» no sigue «<TARJETA|tipo>: resumen» (tarjeta T01-ESQUELETO; tipos ${TIPOS.replaceAll("|", ", ")}; ámbito opcional en minúsculas)`;
}

/** Rutas de los archivos que superan `maximo` bytes. */
export function archivosGrandes(archivos, maximo) {
  return archivos.filter((a) => a.bytes > maximo)
    .map((a) => `${a.ruta} (${(a.bytes / 1024 / 1024).toFixed(1)} MiB)`);
}

/** Motivo para bloquear una orden de shell con git destructivo o sin ganchos (D18); null si es segura. */
export function motivoGitPeligroso(orden) {
  const sinComillas = orden.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, "''");
  for (const tramo of sinComillas.split(/[;&|\n]+/)) {
    const t = tramo.trim().split(/\s+/);
    if (t[0] !== "git") continue;
    let i = 1;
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
const ACOPLADOS = /^(herramientas\/|\.githooks\/|\.claude\/|\.codex\/|\.github\/|\.agents\/)/;

/** true si las rutas tocan algo acoplado (salvo tests) y ninguna documentación (docs/ o CLAUDE.md). */
export function faltaDocumentacion(rutas) {
  const acoplado = rutas.some((r) => ACOPLADOS.test(r) && !r.endsWith(".test.mjs"));
  return acoplado && !rutas.some((r) => r.startsWith("docs/") || r === "CLAUDE.md");
}

/** Motivo para no dejar cerrar la sesión; null si puede cerrar. Bloquea una vez para no entrar en bucle. */
export function motivoCierre({ rutas, lintOk, yaBloqueado }) {
  if (yaBloqueado) return null;
  const motivos = [];
  if (faltaDocumentacion(rutas)) motivos.push("hay cambios sin comitear en herramientas, ganchos o config sin su documentación (docs/ o DECISIONES)");
  if (!lintOk) motivos.push("falla node herramientas/saber.mjs lint");
  return motivos.length ? `Antes de cerrar: ${motivos.join("; ")}. Registra también lo aprendido en projectmem.` : null;
}

/** true si la ruta editada es una página del conocimiento de este repo. */
export function regeneraIndice(ruta, raiz) {
  return ruta.startsWith(`${raiz}/docs/conocimiento/paginas/`) && ruta.endsWith(".md");
}

/** D21/D22: respuesta de SessionStart. El brief va al contexto; al usuario solo se le enseñan los avisos. */
export function respuestaInicio({ avisos, brief }) {
  const memoria = brief?.trim() || "pjm brief no respondió: ejecútalo a mano antes de trabajar.";
  const contexto = [...avisos, memoria].join("\n\n");
  return {
    ...(avisos.length ? { systemMessage: avisos.join("\n") } : {}),
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: contexto },
  };
}
