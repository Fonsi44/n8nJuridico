// NUEVO-PORQUE: consumo de tokens de Codex por tipo de sesión (propietario, 14/12: «reducir al máximo el consumo»).
import path from "node:path";

const LLAMADAS = new Set(["function_call", "custom_tool_call", "local_shell_call"]);

/** Resumen de una sesión de Codex a partir de las líneas de su rollout; null si no consumió nada. */
export function resumirSesion(lineas) {
  let cwd = "", modelo = "", esfuerzo = "", total = null, llamadas = 0;
  for (const l of lineas) {
    let j;
    try { j = JSON.parse(l); } catch { continue; }
    const p = j.payload ?? {};
    if (j.type === "session_meta") cwd = p.cwd ?? cwd;
    if (j.type === "turn_context") { modelo = p.model ?? modelo; esfuerzo = p.effort ?? esfuerzo; }
    if (p.type === "token_count" && p.info?.total_token_usage) total = p.info.total_token_usage;
    if (j.type === "response_item" && LLAMADAS.has(p.type)) llamadas++;
  }
  if (!total) return null;
  return { cwd, modelo, esfuerzo, entrada: total.input_tokens ?? 0, cacheada: total.cached_input_tokens ?? 0,
    salida: total.output_tokens ?? 0, llamadas };
}

/** Clase de la sesión según su directorio: el repo principal, un worktree de encargo u otro proyecto. */
export function clasificarSesion({ cwd }, raiz) {
  const r = path.resolve(cwd || "/");
  if (r === path.resolve(raiz)) return "principal";
  const base = path.basename(raiz);
  if (r.startsWith(path.dirname(raiz) + path.sep + base + "-")) return "encargo";
  return "otro proyecto";
}

/** Totales por clase con el contexto medio reenviado por llamada a herramienta. */
export function agrupar(sesiones) {
  const g = {};
  for (const s of sesiones) {
    const x = (g[s.clase] ??= { sesiones: 0, entrada: 0, salida: 0, llamadas: 0, porLlamada: 0 });
    x.sesiones++; x.entrada += s.entrada; x.salida += s.salida; x.llamadas += s.llamadas;
  }
  for (const x of Object.values(g)) x.porLlamada = x.llamadas ? Math.round(x.entrada / x.llamadas) : 0;
  return g;
}
