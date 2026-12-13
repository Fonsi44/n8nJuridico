// NUEVO-PORQUE: reglas puras de los ganchos de git y de Claude; las CLIs son ../verificar.mjs y ../gancho.mjs.

/** Rutas de los archivos que superan `maximo` bytes. */
export function archivosGrandes(archivos, maximo) {
  return archivos.filter((a) => a.bytes > maximo)
    .map((a) => `${a.ruta} (${(a.bytes / 1024 / 1024).toFixed(1)} MiB)`);
}

/** Motivo para bloquear una orden de shell con git destructivo o sin ganchos (D18); null si es segura. */
export function motivoGitPeligroso(orden) {
  const sinComillas = orden.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, "''");
  for (const tramo of sinComillas.split(/[;&|\n]+/)) {
    // lefthook se salta con LEFTHOOK=0 o false delante de la orden: equivale a --no-verify (D18, D27).
    if (/^(export\s+|env\s+)?LEFTHOOK=(0|false)\b/.test(tramo.trim())) return "LEFTHOOK=0 salta los ganchos (D18)";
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
const ACOPLADOS = /^(herramientas\/|lefthook\.yml$|commitlint\.config\.mjs$|\.claude\/|\.codex\/|\.github\/|\.agents\/)/;

/** true si las rutas tocan algo acoplado (salvo tests) y ninguna documentación (docs/ o CLAUDE.md). */
export function faltaDocumentacion(rutas) {
  const acoplado = rutas.some((r) => ACOPLADOS.test(r) && !r.endsWith(".test.mjs"));
  return acoplado && !rutas.some((r) => r.startsWith("docs/") || r === "CLAUDE.md");
}

export function auditoriaAbierta(recibos) {
  return recibos
    .filter(({ nombre, meta, revision }) => meta && !revision && /_A\d{2,}-AUDITORIA$/.test(nombre))
    .map(({ nombre }) => nombre)
    .sort().at(-1) ?? null;
}

/** Respuesta de Stop: bloqueo, aviso informativo o null. */
export function motivoCierre({ rutas, lintOk, yaBloqueado, pendientes = 0, encargosEnCurso = 0, auditoriaAbierta = null }) {
  if (yaBloqueado) return null;
  const motivos = [];
  if (faltaDocumentacion(rutas)) motivos.push("hay cambios sin comitear en herramientas, ganchos o config sin su documentación (docs/ o DECISIONES)");
  if (!lintOk) motivos.push("falla node herramientas/saber.mjs lint");
  if (pendientes > 0 && encargosEnCurso === 0 && !auditoriaAbierta) motivos.push(`hay ${pendientes} commits de Claude sin auditar por Codex (D33): node herramientas/codex.mjs auditar`);
  if (motivos.length) return {
    decision: "block",
    reason: `Antes de cerrar: ${motivos.join("; ")}. Registra también lo aprendido en projectmem.`,
  };
  if (pendientes > 0 && auditoriaAbierta) return {
    systemMessage: `Hay ${pendientes} commits de Claude sin auditar por Codex (D33); la auditoría ${auditoriaAbierta} tiene dictamen sin REVISION.md: revísala o reábrela antes de lanzar otra.`,
  };
  if (pendientes > 0 && encargosEnCurso > 0) return {
    systemMessage: `Hay ${pendientes} commits de Claude sin auditar por Codex (D33) y ${encargosEnCurso} encargos en curso.`,
  };
  return null;
}

/** true si la ruta editada es una página del conocimiento de este repo. */
export function regeneraIndice(ruta, raiz) {
  return ruta.startsWith(`${raiz}/docs/conocimiento/paginas/`) && ruta.endsWith(".md");
}

/** D21/D22: respuesta de SessionStart. El brief va al contexto; al usuario solo se le enseñan los avisos. */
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
    ...(planActivo.trim() ? ["Planes activos (.projectmem/plan.md):", planActivo.trim()] : []),
  ].join("\n");
}
