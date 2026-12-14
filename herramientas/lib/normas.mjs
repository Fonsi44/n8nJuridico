// NUEVO-PORQUE: D28, toda norma con su hook. Cada regla de CLAUDE.md que se puede comprobar está aquí, en código
// puro; herramientas/gancho.mjs la aplica antes de cada herramienta. Inventario: docs/conocimiento/paginas/ganchos.md.
import path from "node:path";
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

/**
 * D18 (Codex): subconjunto para las sesiones de Codex (`.codex/hooks.json`). Solo las normas que no dependen de Claude:
 * git destructivo o sin ganchos (D18) y la desactivación de D32. Sin context-mode, cola ni `run_in_background`,
 * que Codex no tiene. null si se permite.
 */
const LITERAL = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;

/**
 * Orden de shell que lleva una herramienta de Codex, o null si no ejecuta nada (D18 con context-mode obligatorio,
 * propietario, 14/12). ctx_execute en otro lenguaje se revisa por sus literales de texto, donde iría la orden.
 */
export function ordenDeHerramienta(tool_name, tool_input = {}) {
  if (tool_name === "Bash") return String(tool_input.command ?? "");
  if (/(?:^|__)ctx_execute$/.test(tool_name)) {
    const code = String(tool_input.code ?? "");
    if (["shell", "bash", "sh", "zsh"].includes(String(tool_input.language ?? "shell"))) return code;
    return [code, ...[...code.matchAll(LITERAL)].map((m) => m[2])].join("\n");
  }
  // context-mode 2.2.20: `commands` es una lista de textos; se aceptan también objetos {command} de versiones previas.
  if (/(?:^|__)ctx_batch$/.test(tool_name)) {
    return (tool_input.commands ?? []).map((c) => (typeof c === "string" ? c : String(c?.command ?? ""))).join("\n");
  }
  return null;
}

/** Mismo criterio para los nombres de Codex (`mcp__context_mode__…`) y de Claude (`mcp__plugin_context-mode_…`). */
export const ordenDeHerramientaCodex = ordenDeHerramienta;

export function evaluarBashCodex({ command = "" }, contexto) {
  const git = motivoGitPeligroso(sinHeredocs(command));
  if (git) return deniega(`Bloqueado: ${git}.`);
  if (protegeDesactivacion({ tool_name: "Bash", tool_input: { command } }, contexto)) {
    return deniega("D32: el interruptor de emergencia del advisor solo lo gestiona el propietario a mano.");
  }
  return null;
}

const SECRETO = /sk-ant-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16}/;
const ESCRITURA = /^(Write|Edit|MultiEdit)$/;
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
  if (ESCRITURA.test(nombre)) return evaluarEscritura(i);
  if (WEB.test(nombre)) return { decision: "recordar", motivo: "Antes de la web: ¿ya buscaste con `rg -i \"<tema>\" docs/` y `pjm search \"<tema>\"`?" };
  return null;
}

const RUTAS_ADVISOR = new Set(["docs/DECISIONES.md", "eval/PRERREGISTRO.md"]);

/** Lee las órdenes simples sin confundir un argumento entre comillas con otra orden. */
function tramosBash(command) {
  return sinHeredocs(command).match(/(?:'[^']*'|"(?:[^"\\]|\\.)*"|\\.|[^'"\\;\n&|])+/g) ?? [];
}

function argumentosBash(tramo) {
  const palabras = tramo.match(/(?:'[^']*'|"(?:[^"\\]|\\.)*"|\\.|[^'"\\\s<>])+/g) ?? [];
  const orden = palabras.map((palabra) => palabra.replace(/^(['"])(.*)\1$/s, "$2"));
  if (orden[0] === "env") orden.shift();
  while (/^[A-Za-z_][A-Za-z0-9_]*=/.test(orden[0])) orden.shift();
  return orden;
}

function ordenesBash(command = "") {
  return tramosBash(command).map(argumentosBash);
}

const TAREAS_CON_RESULTADO = new Set(["verificar", "eval", "test", "mutar"]);

function esOrdenConResultado([ejecutable, subcomando, argumento]) {
  const nombre = ejecutable?.split("/").at(-1);
  if (nombre === "pnpm") return TAREAS_CON_RESULTADO.has(subcomando === "run" ? argumento : subcomando);
  return nombre === "node" && subcomando?.replace(/^\.\//, "") === "herramientas/verificar.mjs";
}

export function bashProduceResultado(command) {
  return ordenesBash(command).some((orden) => {
    const [ejecutable, script, accion, separador] = orden;
    if (ejecutable?.split("/").at(-1) === "node" && script?.replace(/^\.\//, "") === "herramientas/pesado.mjs"
      && accion === "ejecutar" && separador === "--") {
      return esOrdenConResultado(orden.slice(4));
    }
    return esOrdenConResultado(orden);
  });
}

function sinRedirecciones(command) {
  // Respeta comillas y escapes. Un descriptor numérico debe empezar una palabra.
  const redireccion = /('[^']*'|"(?:[^"\\]|\\.)*"|\\.)|(?:(?<![^\s;&|<>])\d+|&)?(?:<<<|<<-?|>>|<>|>\||[<>])(?:&[\d-]+|[ \t]*(?:'[^']*'|"(?:[^"\\]|\\.)*"|\\.|[^'"\\\s;&|<>])+)/g;
  return command.replace(redireccion, (_coincidencia, citado) => citado ?? " ");
}

const SELECTORES_TEST = new Set(["--test-name-pattern", "--test-skip-pattern", "--testNamePattern", "--grep", "-t", "-g"]);

function argumentosDeClave(argumentos) {
  const posicionales = [];
  for (let i = 0; i < argumentos.length; i++) {
    const argumento = argumentos[i];
    if (argumento === "--") return posicionales.concat(argumentos.slice(i + 1));
    if (/^--?[^-]/.test(argumento)) {
      const selector = /^([^=]+)(?:=(.*))?$/s.exec(argumento);
      if (SELECTORES_TEST.has(selector[1])) {
        posicionales.push(selector[1]);
        const valor = selector[2] ?? argumentos[++i];
        if (valor !== undefined) posicionales.push(valor.replace(/^(['"])(.*)\1$/s, "$2"));
        continue;
      }
      // Solo consume valores separados de opciones de aridad conocida.
      if (argumento === "--max-count" || (argumento === "-n" && /^\d+$/.test(argumentos[i + 1]))) i++;
      continue;
    }
    posicionales.push(argumento);
  }
  return posicionales;
}

export function claveOrden(command = "", error) {
  const ordenes = ordenesBash(sinRedirecciones(sinHeredocs(command)));
  if (path.basename(ordenes.at(-1)?.[0] ?? "") === "grep"
    && /^Exit code 1(?:\s|$)/.test(error ?? "")) return null;
  const [ejecutable, ...argumentos] = ordenes.find(([nombre]) => nombre && nombre !== "cd") ?? [];
  if (!ejecutable) return null;
  return [path.basename(ejecutable), ...argumentosDeClave(argumentos)].map((palabra) => {
    if (SECRETO.test(palabra)) return "[secreto]";
    return /^[\w./:-]+$/.test(palabra) ? palabra : JSON.stringify(palabra);
  }).join(" ");
}

function resolverRuta(cwd, ruta, home) {
  return path.resolve(cwd, ruta.replace(/^(?:~|\$HOME|\$\{HOME\})(?=\/|$)/, home));
}

function rutaEscritura(tool_name, tool_input) {
  if (tool_name === "NotebookEdit") return tool_input.notebook_path;
  if (ESCRITURA.test(tool_name)) return tool_input.file_path;
}

function* pasosBash(command, { cwd, home }) {
  for (const tramo of tramosBash(command)) {
    const [ejecutable, ...args] = argumentosBash(tramo);
    if (!ejecutable) continue;
    if (ejecutable === "cd" && args[0]) {
      cwd = resolverRuta(cwd, args[0], home);
      continue;
    }
    yield { nombre: path.basename(ejecutable), args, tramo, cwd };
  }
}

function rutasConRedireccion(tramo) {
  // Conserva los destinos entre comillas y descarta operadores dentro de argumentos.
  const tokens = tramo.match(/'[^']*'|"(?:[^"\\]|\\.)*"|>>?|[^'"\s<>]+/g) ?? [];
  return tokens.flatMap((token, i) => {
    const destino = tokens[i + 1];
    return /^>>?$/.test(token) && destino && !/^[>&]/.test(destino) ? argumentosBash(destino) : [];
  });
}

function archivosSed(args) {
  const archivos = [];
  let tieneGuion = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--") {
      return archivos.concat(args.slice(i + (tieneGuion ? 1 : 2)));
    }
    if (/^(?:-[ef]|--(?:expression|file)(?:=|$))/.test(arg)) {
      tieneGuion = true;
      if (["-e", "-f", "--expression", "--file"].includes(arg)) i++;
    } else if (arg === "-i" && args[i + 1] === "") {
      i++;
    } else if (!arg.startsWith("-")) {
      if (tieneGuion) archivos.push(arg);
      tieneGuion = true;
    }
  }
  return archivos;
}

function escribeBash(command, contexto, protegida, emergencia = false) {
  for (const { nombre, args, tramo, cwd } of pasosBash(command, contexto)) {
    const rutas = rutasConRedireccion(tramo);
    if (nombre === "tee" || nombre === "sed") {
      const [, ...operandos] = argumentosBash(sinRedirecciones(tramo));
      if (nombre === "tee") rutas.push(...operandos);
      if (nombre === "sed" && operandos.some((a) => /^(?:-i|--in-place(?:=|$))/.test(a))) {
        rutas.push(...archivosSed(operandos));
      }
    }
    if (emergencia && /^(?:mkdir|rmdir|touch|rm|mv|cp|install|ln|chmod|chown|truncate|unlink|rsync|dd)$/.test(nombre)) {
      rutas.push(...args.map((a) => a.replace(/^of=/, "")));
    }
    if (rutas.some((ruta) => ruta !== "" && protegida(resolverRuta(cwd, ruta, contexto.home), nombre))) return true;
    if (/^python(?:[23](?:\.\d+)?)?$/.test(nombre)) {
      const delimitador = /<<-?[ \t]*['"]?(\w+)/.exec(tramo)?.[1];
      const cuerpo = delimitador && new RegExp(`<<-?[ \\t]*['"]?${delimitador}\\b[^\\n]*\\n([\\s\\S]*?)^[ \\t]*${delimitador}[ \\t]*$`, "m").exec(command)?.[1];
      const inline = args.indexOf("-c");
      const fuente = cuerpo ?? (inline === -1 ? "" : args[inline + 1] ?? "");
      // Solo el argumento de ruta de la llamada cuyo modo permite escribir.
      const aperturas = /#.*|\bopen\s*\(\s*(?:file\s*=\s*)?(['"])([^'"\n]+)\1\s*,\s*(?:mode\s*=\s*)?(['"])([wax][bt+]*|r(?:[bt]\+|\+[bt]?))\3|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g;
      if ([...fuente.matchAll(aperturas)].some(([, , ruta]) =>
        ruta && protegida(resolverRuta(cwd, ruta, contexto.home), nombre))) return true;
      if (emergencia && /\b(?:unlink|rmdir|mkdir|makedirs|rename|replace|write_text|write_bytes|touch|rmtree)\s*\(/.test(fuente)
        && [...fuente.matchAll(/['"]([^'"\n]+)['"]/g)].some(([, ruta]) =>
        protegida(resolverRuta(cwd, ruta, contexto.home), nombre))) return true;
    }
  }
  return false;
}

// D32 ampliado (propietario, 14/12: «amplía»): también herramientas y configuración de Codex, que son controles.
const PREFIJOS_ADVISOR = ["docs/evidencia/", "herramientas/", ".codex/"];

function esRutaProtegida(ruta) {
  return RUTAS_ADVISOR.has(ruta) || PREFIJOS_ADVISOR.some((p) => ruta.startsWith(p));
}

function afectaCommit(command, contexto) {
  const adds = [];
  for (const { nombre, args, cwd } of pasosBash(command, contexto)) {
    if (nombre !== "git") continue;
    const [accion, ...opciones] = args;
    if (accion === "add") {
      const separador = opciones.indexOf("--");
      const flags = separador === -1 ? opciones.filter((a) => a.startsWith("-")) : opciones.slice(0, separador);
      const rutas = separador === -1 ? opciones.filter((a) => !a.startsWith("-")) : opciones.slice(separador + 1);
      const soloRastreados = flags.some((a) => /^(?:--update|-[A-Za-z]*u[A-Za-z]*)$/.test(a));
      const todo = soloRastreados || flags.some((a) => /^(?:--all|-[A-Za-z]*A[A-Za-z]*)$/.test(a));
      if (!flags.some((a) => /^(?:--dry-run|-[A-Za-z]*n[A-Za-z]*)$/.test(a)) && (rutas.length || todo)) {
        adds.push({ cwd, rutas, soloRastreados });
      }
    }
    if (accion !== "commit") continue;
    if (contexto.rutasEnIndice(cwd).some(esRutaProtegida)) return true;
    const auto = opciones.slice(0, opciones.includes("--") ? opciones.indexOf("--") : opciones.length)
      .some((a) => /^(?:--all|-[a-zA-Z]*a[a-zA-Z]*)$/.test(a));
    const cambios = auto ? [...adds, { cwd, rutas: [], soloRastreados: true }] : adds;
    if (cambios.some((add) => contexto.rutasCambiadas(add, cwd).some(esRutaProtegida))) return true;
  }
  return false;
}

export function protegeDesactivacion({ tool_name, tool_input = {} }, contexto) {
  const carpeta = path.join(contexto.home, ".config/n8njuridico");
  const protegida = (ruta, nombre) => ruta === carpeta || ruta.startsWith(carpeta + path.sep)
    || (/^(?:rm|rmdir|mv)$/.test(nombre) && carpeta.startsWith(ruta + path.sep));
  const ruta = rutaEscritura(tool_name, tool_input);
  if (ruta) return protegida(resolverRuta(contexto.cwd, ruta, contexto.home));
  return tool_name === "Bash" && typeof tool_input.command === "string"
    && escribeBash(tool_input.command, contexto, protegida, true);
}

const CTX_EXECUTE = /(?:^|__)ctx_execute$/;

export function ordenShell(nombre, input) {
  if (nombre === "Bash" && typeof input?.command === "string") return input.command;
  if (CTX_EXECUTE.test(nombre) && input?.language === "shell" && typeof input.code === "string") return input.code;
  if (/(?:^|__)ctx_batch$/.test(nombre) && Array.isArray(input?.commands)) return ordenDeHerramienta(nombre, input);
  return null;
}

function requierePorCodigo(code, contexto) {
  if (/\bcodex\.mjs\s+lanzar\b|\bpnpm\s+(?:run\s+)?eval\b/.test(code)) return true;
  // Separamos literales antes de buscar llamadas: un ejemplo dentro del texto no es código.
  const literales = [];
  const codigo = code.replace(/#.*|\/\/.*|(['"`])(?:\\[\s\S]|(?!\1)[^\\])*\1/g, (texto, comilla) => {
    if (!comilla) return "";
    literales.push(texto.slice(1, -1));
    return "@" + (literales.length - 1);
  });
  const protegidas = new Set();
  function destinoProtegido(expr) {
    // Nombre simple, Path(...), o prefijo de raíz más un literal.
    const destino = expr.trim().replace(/^Path\s*\((.*)\)$/s, "$1").trim();
    if (protegidas.has(destino)) return true;
    const literal = /^(?:(\w+)\s*[+/]\s*)?@(\d+)$/.exec(destino);
    if (!literal) return false;
    const ruta = literales[literal[2]];
    if (literal[1]) return esRutaProtegida(path.normalize(ruta.replace(/^\/+/, "")));
    return esRutaProtegida(contexto.rutaRelativa(resolverRuta(contexto.cwd, ruta, contexto.home)));
  }
  const escribe = (modo) => /^[wax]|^r[bt]?\+/.test(literales[modo]);
  // Unimos argumentos repartidos en varias líneas. Evaluar antes de asignar permite p=open(p,'w').
  for (const paso of codigo.replace(/([(,])\s+/g, "$1").split(/[;\n]/)) {
    for (const [, ruta, modo] of paso.matchAll(/\bopen\s*\((?:file\s*=\s*)?([^,]+),(?:mode\s*=\s*)?@(\d+)/g)) {
      if (escribe(modo) && destinoProtegido(ruta)) return true;
    }
    for (const [, ruta, modo] of paso.matchAll(/\b(Path\s*\([^()]*\)|\w+)\.(?:write_(?:text|bytes)\s*\(|open\s*\((?:mode\s*=\s*)?@(\d+))/g)) {
      if ((!modo || escribe(modo)) && destinoProtegido(ruta)) return true;
    }
    for (const [, ruta] of paso.matchAll(/\b(?:writeFile(?:Sync)?|appendFile(?:Sync)?|createWriteStream)\s*\(([^,)]+)/g)) {
      if (destinoProtegido(ruta)) return true;
    }
    const asignacion = /^\s*(?:(?:let|const|var)\s+)?(\w+)\s*=(?!=)(.*)$/.exec(paso);
    if (asignacion) {
      const [, variable, valor] = asignacion;
      if (destinoProtegido(valor)) protegidas.add(variable);
      else protegidas.delete(variable);
    }
  }
  return false;
}

export function requiereAdvisor({ tool_name, tool_input = {} }, contexto, timestamp) {
  const ruta = rutaEscritura(tool_name, tool_input);
  if (ruta) return esRutaProtegida(contexto.rutaRelativa(resolverRuta(contexto.cwd, ruta, contexto.home)));
  const command = ordenShell(tool_name, tool_input);
  if (command === null) return CTX_EXECUTE.test(tool_name) && typeof tool_input.code === "string"
    && requierePorCodigo(tool_input.code, contexto);

  for (const { nombre, args, cwd } of pasosBash(command, contexto)) {
    const [subcomando, argumento, tarjeta] = args;
    if (nombre === "pnpm" && (subcomando === "eval" || (subcomando === "run" && argumento === "eval"))) return true;
    if (nombre === "node" && subcomando?.replace(/^\.\//, "") === "herramientas/codex.mjs" && argumento === "lanzar") {
      const consulta = Date.parse(timestamp);
      if (!Number.isFinite(consulta) || !tarjeta) return true;
      const commit = contexto.commitEncargoLimpio(cwd, tarjeta);
      if (!(consulta > Date.parse(commit))) return true;
    }
  }
  return escribeBash(command, contexto, (destino) => esRutaProtegida(contexto.rutaRelativa(destino)))
    || afectaCommit(command, contexto);
}
