// NUEVO-PORQUE: D28, toda norma con su hook. Cada regla de CLAUDE.md que se puede comprobar está aquí, en código
// puro; herramientas/gancho.mjs la aplica antes de cada herramienta. Inventario: docs/conocimiento/paginas/ganchos.md.
import { motivoGitPeligroso } from "./ganchos.mjs";

const deniega = (motivo) => ({ decision: "deny", motivo });

/** Quita el cuerpo de los heredocs: su texto no son órdenes. */
export function sinHeredocs(orden) {
  return orden.replace(/(<<-?\s*['"]?(\w+)['"]?[^\n]*)\n[\s\S]*?\n\2[ \t]*(?:\n|$)/g, "$1\n").replace(/\n$/, "");
}

const SIN_COMILLAS = (s) => s.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, "''");
// La salida está acotada si va por una tubería o se redirige la salida estándar a un archivo.
const acotada = (cmd) => /\|/.test(cmd) || /(^|\s)1?>>?\s*[^&\s]/.test(cmd);
const EJECUTORES = /^(pnpm\s+(verificar|test|test:cobertura|mutar|exec\s+(stryker|vitest))|node\s+--test|npx\s+(vitest|stryker)|vitest|stryker)\b/;
// H01: Bash exige una entrada explícita a la cola para Vitest, Stryker y pnpm test.
const DIRECTO_PESADO = /^(?:(?:npx\s+|pnpm\s+exec\s+)?(?:stryker|vitest)\b|pnpm\s+(?:(?:-C|--dir)(?:=|\s+)\S+\s+)?(?:run\s+)?test(?=\s|$|>))/;
const COLA = "Lo pesado va por la cola del 15 %: usa node herramientas/pesado.mjs ejecutar -- pnpm test, pnpm test:cobertura, pnpm mutar o pnpm verificar.";
const CONTEXT_MODE = "context-mode obligatorio: la salida puede ser grande; usa ctx_execute (o ctx_batch) e imprime solo la conclusión, o acótala";

function reglaSalidaGrande(cmd, t) {
  if (acotada(cmd)) return null;
  if (t[0] === "cat") return `${CONTEXT_MODE} (Read con offset/limit, o \`| head\`).`;
  if (t[0] === "curl" && !t.some((x) => /^-[a-zA-Z]*[oO]$|^--output/.test(x))) return `${CONTEXT_MODE} (curl -o <scratchpad>/archivo).`;
  if (t[0] === "find" && !t.includes("-maxdepth")) return `${CONTEXT_MODE} (find con -maxdepth, o rg --files).`;
  if (t[0] === "git" && t.includes("log") && !t.some((x) => /^-n$|^-\d+$|^--max-count/.test(x))) return `${CONTEXT_MODE} (git log -n N).`;
  if (t[0] === "git" && t.includes("diff") && !t.some((x) => ["--stat", "--name-only", "--name-status", "--shortstat", "--", "--quiet", "--exit-code", "--check"].includes(x))) {
    return `${CONTEXT_MODE} (git diff --stat, o git diff -- <rutas>).`;
  }
  if (EJECUTORES.test(cmd)) return `${CONTEXT_MODE} (redirige a un archivo o filtra con | tail / | grep).`;
  return null;
}

/** Decisión para una orden de Bash: null si se permite. */
export function evaluarBash({ command = "", run_in_background = false }) {
  const orden = sinHeredocs(command);
  const git = motivoGitPeligroso(orden);
  if (git) return deniega(`Bloqueado: ${git}.`);
  if (/herramientas\/codex\.mjs\s+lanzar\b/.test(orden) && run_in_background !== true) {
    return deniega("Los encargos a Codex se lanzan en segundo plano (run_in_background: true); llega una notificación al terminar.");
  }
  // Las asignaciones de entorno delante (VAR=x orden, env VAR=x orden) no cambian qué orden es (issue 0003).
  const sinEntorno = (c) => c.replace(/^(env\s+)?([A-Za-z_][A-Za-z0-9_]*=\S*\s+)+/, "");
  for (const cmd of SIN_COMILLAS(orden).split(/;|&&|\|\||\n/).map((c) => sinEntorno(c.trim())).filter(Boolean)) {
    const t = cmd.split(/\s+/);
    if (t[0] === "grep" && t.some((x) => /^-[a-zA-Z]*[rR][a-zA-Z]*$/.test(x))) return deniega("Usa rg en lugar de grep -r (más rápido y respeta .gitignore).");
    if (cmd.split(/(?<!>)\|/).some((parte) => DIRECTO_PESADO.test(sinEntorno(parte.trim())))) return deniega(COLA);
    const motivo = reglaSalidaGrande(cmd, t);
    if (motivo) return deniega(motivo);
  }
  return null;
}

const SECRETO = /sk-ant-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16}/;
const WEB = /^(WebSearch|WebFetch|mcp__firecrawl_local__.*)$/;

function evaluarAgente(i) {
  if (i.subagent_type === "fork") return null;
  if (i.model !== "sonnet") return deniega("D29: los subagentes usan Sonnet 5.5 (model: 'sonnet').");
  if (!/skill/i.test(i.prompt ?? "")) return deniega("D23: el briefing nombra las skills que debe usar el subagente (o «Skills: ninguna aplica»).");
  return null;
}

function evaluarEscritura(i) {
  const contenido = [i.content, i.new_string, ...(i.edits ?? []).map((e) => e.new_string)].filter(Boolean).join("\n");
  const archivo = (i.file_path ?? "").split("/").pop();
  return archivo !== ".env.local" && SECRETO.test(contenido) ? deniega("Secretos solo en .env.local (nunca en el repo ni en docs).") : null;
}

/** Decisión para una herramienta que no es Bash: null, deny o recordar (aviso que no bloquea). */
export function evaluarHerramienta({ tool_name: nombre, tool_input: i = {} }) {
  if (nombre === "Agent") return evaluarAgente(i);
  if (/^(Write|Edit|MultiEdit)$/.test(nombre)) return evaluarEscritura(i);
  if (WEB.test(nombre)) return { decision: "recordar", motivo: "Antes de la web: ¿ya buscaste con `rg -i \"<tema>\" docs/` y `pjm search \"<tema>\"`?" };
  return null;
}
