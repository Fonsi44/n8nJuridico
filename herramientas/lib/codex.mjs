// NUEVO-PORQUE: lógica compartida de los encargos a Codex (comprobación, prompt, recibo); la CLI está en ../codex.mjs.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, readdirSync, readlinkSync, realpathSync, statSync } from "node:fs";
import mapa from "../carriles.json" with { type: "json" };
import { join, matchesGlob, sep } from "node:path";
import { setTimeout as pausa } from "node:timers/promises";

export const SECCIONES_OBLIGATORIAS = [
  "## Antecedentes",
  "## Lo que hay que hacer",
  "## Comprobación previa",
  "## Archivos que puedes tocar",
  "## Tests",
  "## Aceptación",
];

// Se antepone a cada encargo. Recoge los fallos de Codex ya vistos en corpushonduras (D42 allí).
const NUCLEO = `8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.`;
const WEB = `8f. No abras ni imprimas \`web/.env.local\`: lo escribe el lanzador con tres variables.
8g. No ejecutes \`db:migrar\`, \`dev\` ni \`start\`: la base \`web\` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: \`pnpm -C web typecheck\`, \`pnpm -C web lint\`, \`node herramientas/pesado.mjs ejecutar -- pnpm -C web test\` y \`build\` por la misma cola.
    Muta solo los archivos web del encargo por la cola con \`pnpm -C web mutar --mutate <rutas>\` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.`;

const reglas = (reglasProducto) => `# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): \`cd /Users/fonsi/Documents/n8nJuridico && pjm brief\`, \`... && pjm search "<tema>"\`,
    \`... && pjm precheck <archivo>\`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
${reglasProducto}
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

`;

export const REGLAS = reglas(NUCLEO);

// D24 (propietario, 14/12): auditorías y revisiones con astra; los encargos, según su complejidad.
export const MODELO_CODEX = "gpt-6.3-astra";
// D24 (14/12): «muy alta» con high como alta; vuelve a xhigh según el criterio escrito en D24.
const ESFUERZOS = { baja: "low", media: "medium", alta: "high", "muy alta": "high" };
const MODELOS = { baja: "gpt-6.2-sol", media: "gpt-6.2-sol", alta: MODELO_CODEX, "muy alta": MODELO_CODEX };

/** Nivel de la única línea «Complejidad: baja|media|alta|muy alta» del encargo; null si falta o no vale. */
function complejidadDe(texto) {
  const declaraciones = texto.match(/^Complejidad:[^\r\n]*/gm) ?? [];
  if (declaraciones.length !== 1) return null;
  const m = /^Complejidad:[ \t]*(muy alta|baja|media|alta)(?:[ \t]+(?:\([^\r\n]+\)|—[ \t]+\S.*))?[ \t]*$/.exec(declaraciones[0]);
  return m ? m[1] : null;
}

/** Esfuerzo según la complejidad del encargo; null si falta o no vale. */
export function esfuerzoDe(texto) {
  const nivel = complejidadDe(texto);
  return nivel ? ESFUERZOS[nivel] : null;
}

/** Modelo del encargo según su complejidad: sol para baja y media, astra para alta y muy alta. */
export function modeloDe(texto) {
  const nivel = complejidadDe(texto);
  return nivel ? MODELOS[nivel] : null;
}

const areasWeb = ["web/lib/", "web/componentes/", "web/app/", "web/app/api/"];
const carriles = Object.entries(mapa.carriles).map(([id, { rutas, web, resto = [] }]) => ({
  id, resto,
  propias: [
    ...rutas,
    ...rutas.filter((ruta) => ruta.startsWith("src/")).map((ruta) => "tests/" + ruta.slice(4)),
    ...areasWeb.flatMap((base) => web.map((area) => base + area + "/")),
  ],
}));

function coincide(ruta, patrones) {
  return patrones.some((patron) => {
    if (patron.endsWith("/")) return ruta.startsWith(patron);
    if (patron.endsWith("/*")) return ruta.slice(0, ruta.lastIndexOf("/") + 1) === patron.slice(0, -1);
    return patron.includes("*") ? matchesGlob(ruta, patron) : ruta === patron;
  });
}

function destinos(ruta) {
  if (coincide(ruta, mapa.compartidos)) return ["compartido"];
  if (coincide(ruta, mapa.planos)) return ["plano"];
  // El resto de tests y los archivos sueltos solo se asignan tras resolver las excepciones.
  const propios = carriles.filter(({ propias }) => coincide(ruta, propias));
  const duenos = propios.length ? propios : carriles.filter(({ resto }) => coincide(ruta, resto));
  return duenos.map(({ id }) => id);
}

export function comprobarCarriles(rutas) {
  const fallos = [];
  for (const ruta of rutas) {
    const ids = destinos(ruta);
    if (ids.length !== 1) fallos.push(`${ruta}: ${ids.length ? "varios carriles " + ids.join(", ") : "sin dueño"}`);
  }
  return fallos;
}

// Una lista cerrada, con o sin comillas invertidas. Nunca ignorar una ruta sin comillas
// al mezclar ambos formatos ni tomar ejemplos de las demás secciones.
export function archivosDe(texto) {
  const partes = texto.split(/^## Archivos que puedes tocar[ \t]*\r?$/m);
  return partes.slice(1).flatMap((parte) => {
    const lista = parte.split(/^##[ \t]/m, 1)[0];
    const tokens = lista.match(/`[^`\r\n]+`|[^\s,;]+/g) ?? [];
    return tokens.filter((token) => !/^(?:[-*+]|y|\.)$/.test(token))
      .map((token) => token.startsWith("`") && token.endsWith("`") ? token.slice(1, -1) : token.replace(/\.$/, ""));
  });
}

export function esWeb(texto) {
  return archivosDe(texto).some((ruta) => ruta.startsWith("web/"));
}

export function esAuditoria(tarjeta) {
  return /^A\d{2,}-AUDITORIA/.test(tarjeta);
}

function migracionNueva(raiz, ruta, id) {
  const partes = /^(db\/migrations|web\/migraciones)\/(\d{3})_([a-e0])_[a-z0-9]+(?:_[a-z0-9]+)*\.sql$/.exec(ruta);
  if (!partes || partes[3] !== id.toLowerCase()) return false;
  const [, dir, numero] = partes;
  const carpeta = join(raiz, dir);
  if (!statSync(carpeta, { throwIfNoEntry: false })?.isDirectory()) return false;
  const anteriores = readdirSync(carpeta).filter((n) => n.endsWith(".sql")).sort();
  return Number(numero) === anteriores.length + 1 &&
    anteriores.every((n, i) => /^\d{3}_[a-z0-9_]+\.sql$/.test(n) && Number(n.slice(0, 3)) === i + 1);
}

function comprobarPropiedad(texto, ocupados, raiz) {
  const declaraciones = texto.match(/^Carril:[^\r\n]*/gm) ?? [];
  const id = declaraciones[0]?.slice("Carril:".length).trim();
  if (declaraciones.length !== 1 || !Object.hasOwn(mapa.carriles, id)) {
    return ["se exige una única línea «Carril: 0|A|B|C|D|E»"];
  }
  const archivos = archivosDe(texto);
  const fallos = [];
  if (!archivos.length) fallos.push("falta la lista de archivos permitidos");
  for (const ruta of archivos) {
    const ambigua = /[\\*?`{}\0]/.test(ruta) || ruta.split("/").some((parte) => !parte || parte === "." || parte === "..");
    const entrada = ambigua ? undefined : statSync(join(raiz, ruta), { throwIfNoEntry: false });
    if (ruta.endsWith("/") || entrada?.isDirectory()) {
      fallos.push(`${ruta}: es un directorio: lista archivos`);
      continue;
    }
    if (ruta === "tmp_codex/RESULTADO.md") continue;
    if (ambigua) {
      fallos.push(`${ruta}: indica un archivo concreto relativo al worktree`);
      continue;
    }
    if (!entrada && migracionNueva(raiz, ruta, id)) continue;
    const ids = destinos(ruta);
    if (ids[0] === "plano") {
      if (ocupados.has(ruta)) fallos.push(`${ruta}: ya lo lista ${ocupados.get(ruta)}`);
    } else if (ids.length !== 1 || ids[0] !== id) {
      fallos.push(`${ruta}: fuera del carril ${id} (${ids.join(", ") || "sin dueño"})`);
    }
  }
  return fallos;
}

export function comprobarEncargo(texto, {
  tarjeta = /^# (\S+)/.exec(texto)?.[1], ocupados = new Map(), raiz = join(import.meta.dirname, "../.."),
} = {}) {
  const problemas = [];
  if (!esfuerzoDe(texto)) problemas.push("se exige una única línea «Complejidad: baja|media|alta|muy alta» (D24)");
  for (const s of SECCIONES_OBLIGATORIAS) {
    if (!new RegExp(`^${s}\\s*$`, "m").test(texto)) problemas.push(`falta la sección «${s}»`);
  }
  if (/^## Comprobación previa[ \t]*\r?$/m.test(texto) &&
      !/^## Comprobación previa[ \t]*\r?\n(?:[ \t]*\r?\n)*[ \t]*[^\s#]/m.test(texto)) {
    problemas.push("la sección «## Comprobación previa» está vacía");
  }
  if (!/No pares a preguntar/.test(texto)) problemas.push("falta «No pares a preguntar»");
  const huecos = texto.match(/<<[^>]*>>/g) ?? [];
  if (huecos.length) problemas.push(`quedan ${huecos.length} hueco(s) <<…>> sin rellenar`);
  if (!problemas.length && !esAuditoria(tarjeta)) problemas.push(...comprobarPropiedad(texto, ocupados, raiz));
  return problemas;
}

export function componerPrompt(encargo) {
  return (esWeb(encargo) ? reglas(WEB) : REGLAS) + encargo;
}

export function nombreRecibo(fecha, tarjeta) {
  if (!/^[A-Z0-9][A-Z0-9-]{1,39}$/.test(tarjeta)) {
    throw new Error(`tarjeta no válida: «${tarjeta}» (mayúsculas, dígitos y guiones, 2-40)`);
  }
  const p = (n) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}${p(fecha.getMonth() + 1)}${p(fecha.getDate())}_${tarjeta}`;
}

export function elegirVersion(nombres) {
  const versiones = nombres.filter((n) => /^\d+\.\d+\.\d+$/.test(n));
  if (!versiones.length) return null;
  const clave = (v) => v.split(".").map(Number);
  return versiones.sort((a, b) => {
    const [x, y] = [clave(a), clave(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  }).at(-1);
}

/**
 * Por qué no se puede retirar el worktree de un encargo devuelto, o null si se puede sin perder nada: su recibo es
 * el último de ese worktree y guarda en codex.diff exactamente lo que hay (propietario, 15/12: 18 GB de devueltos).
 */
export function motivoParaNoCerrarDevuelto({ revision, diffRecibo, diffWorktree, fueraDelIndice, ramaEnMain, esUltimoRecibo, lanzando }) {
  if (!/^integrar la rama: NO[ \t]*$/m.test(revision ?? "")) return "el encargo no está devuelto (falta «integrar la rama: NO»)";
  if (!esUltimoRecibo) return "hay un recibo posterior que usa el mismo worktree";
  if (lanzando) return "tiene un lanzar en curso";
  if (!ramaEnMain) return "la rama tiene commits que no están en main";
  if (fueraDelIndice > 0) return `${fueraDelIndice} cambios fuera del índice, que el recibo no guarda`;
  if (diffRecibo === null) return "el recibo no tiene codex.diff";
  const worktree = Buffer.from(diffWorktree), recibo = Buffer.from(diffRecibo);
  if (/^Binary files /m.test(worktree.toString("latin1"))) return "el diff tiene archivos binarios, que codex.diff no conserva";
  if (!worktree.equals(recibo)) return "el diff del worktree es distinto del codex.diff del recibo (se comparan bytes)";
  return null;
}

export function lineasDiff(diff) {
  return diff.split("\n").filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l)).length;
}

/** D22: servidores MCP activos (salida de `codex mcp list --json`); un encargo trabaja sin ninguno. */
/**
 * D22 con context-mode obligatorio (propietario, 14/12): el encargo carga solo context-mode, lanzado por
 * herramientas/ctx-aislado.mjs (sin red exterior ni escritura fuera del worktree). Devuelve el problema o null.
 */
export function problemaMcp(lista) {
  const activos = lista.filter((s) => s.enabled);
  const otros = activos.filter((s) => s.name !== "context-mode").map((s) => s.name);
  if (otros.length) return `D22: el encargo solo puede cargar context-mode y hay más activos (${otros.join(", ")})`;
  const ctx = activos.find((s) => s.name === "context-mode");
  if (!ctx) return "D22: context-mode es obligatorio y no está activo en el worktree";
  const args = ctx.transport?.args ?? [];
  if (!args.some((a) => String(a).endsWith("herramientas/ctx-aislado.mjs"))) {
    return "D22: context-mode debe arrancar con herramientas/ctx-aislado.mjs, no sin aislar";
  }
  return null;
}

function procesosLinux() {
  const procesos = [];
  for (const entrada of readdirSync("/proc").filter((nombre) => /^\d+$/.test(nombre))) {
    try {
      const stat = readFileSync(`/proc/${entrada}/stat`, "utf8");
      const [estado, padre] = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
      if (estado === "Z" || estado === "X") continue;
      const proceso = { pid: Number(entrada), padre: Number(padre) };
      procesos.push(proceso);
      try { proceso.cwd = readlinkSync(`/proc/${entrada}/cwd`); } catch { /* murió o pertenece a otro usuario */ }
    } catch { /* el proceso desapareció o no se puede leer */ }
  }
  return procesos;
}

function procesosConCwd() {
  if (process.platform === "linux") return procesosLinux();
  const procesos = [];
  const salida = execFileSync("lsof", ["-w", "-a", "-u", String(process.getuid()), "-d", "cwd", "-FpcRn"], {
    encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 5000,
  });
  for (const linea of salida.split("\n")) {
    const valor = linea.slice(1);
    if (linea.startsWith("p")) procesos.push({ pid: Number(valor) });
    if (linea.startsWith("R")) procesos.at(-1).padre = Number(valor);
    if (linea.startsWith("n")) procesos.at(-1).cwd = valor;
  }
  return procesos;
}

function listarProcesos(buscarCwd) {
  if (!buscarCwd) {
    try {
      const salida = execFileSync("ps", ["-axo", "pid=,ppid="], {
        encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 5000,
      });
      return salida.trim().split("\n").map((linea) => {
        const [pid, padre] = linea.trim().split(/\s+/).map(Number);
        return { pid, padre };
      });
    } catch { /* En el sandbox de macOS ps puede estar denegado. */ }
  }
  return procesosConCwd();
}

export function localizarProcesos(raices, cwd) {
  const procesos = listarProcesos(Boolean(cwd));
  const coordinador = new Set([process.pid]);
  const padres = new Map(procesos.map(({ pid, padre }) => [pid, padre]));
  for (let padre = process.ppid; padre > 1 && !coordinador.has(padre); padre = padres.get(padre)) {
    coordinador.add(padre);
  }
  const ruta = cwd && realpathSync(cwd);
  const pids = new Set([...raices, ...procesos.filter((p) => ruta && (p.cwd === ruta || p.cwd?.startsWith(ruta.endsWith(sep) ? ruta : ruta + sep))).map((p) => p.pid)]
    .filter((pid) => Number.isSafeInteger(pid) && pid > 1 && !coordinador.has(pid)));
  for (const pid of pids) {
    for (const hijo of procesos) {
      if (hijo.padre === pid && !coordinador.has(hijo.pid)) pids.add(hijo.pid);
    }
  }
  return [...pids].reverse();
}

function enviar(pid, senal) {
  try { process.kill(pid, senal); return true; }
  catch (error) {
    if (error.code !== "ESRCH") throw error;
    return false;
  }
}

export async function terminarProcesos(pids) {
  for (const pid of pids) enviar(pid, "SIGTERM");
  for (let intento = 0; intento < 10 && pids.some((pid) => enviar(pid, 0)); intento++) await pausa(50);
  for (const pid of pids) enviar(pid, "SIGKILL");
  for (let intento = 0; intento < 10 && pids.some((pid) => enviar(pid, 0)); intento++) await pausa(50);
  // Un zombi ya no puede ejecutar código, aunque el sistema todavía conserve el PID.
  const pidsPresentes = pids.filter((pid) => enviar(pid, 0));
  if (!pidsPresentes.length) return;
  const vivos = new Set(procesosConCwd().map(({ pid }) => pid));
  const pendientes = pidsPresentes.filter((pid) => vivos.has(pid));
  if (pendientes.length) throw new Error(`siguen vivos tras SIGKILL: ${pendientes.join(", ")}`);
}

export function motivoReutilizacion({ tarjeta, rama, recibos, sucio, worktree }) {
  const ultimo = recibos.filter((r) => r.rama === rama)
    .sort((a, b) => Date.parse(b.creado_utc) - Date.parse(a.creado_utc))[0];
  if (!ultimo) return `la rama ${rama} no tiene recibo; revísala a mano`;
  const id = (nombre) => nombre.match(/^[A-Z]\d+/)?.[0];
  if (!id(tarjeta) || id(tarjeta) !== id(ultimo.tarjeta)) {
    return `la rama ${rama} es de ${ultimo.tarjeta}`;
  }
  for (const linea of sucio.split("\n")) {
    if (!linea) continue;
    const rutas = linea.slice(3).split(" -> ");
    if (rutas.some((ruta) => !/^"?tmp_codex\//.test(ruta))) {
      return `el worktree ${worktree ?? ultimo.worktree ?? rama} tiene cambios sin comitear`;
    }
  }
  return null;
}

/** Carpeta de un worktree nuevo: todas juntas en <repo>-trabajo/<slug>, junto al repo (propietario, 14/12/2026). */
export function rutaWorktree(raiz, slug) {
  const base = raiz.replace(/\/+$/, "");
  return `${base.slice(0, base.lastIndexOf("/"))}/${base.slice(base.lastIndexOf("/") + 1)}-trabajo/${slug}`;
}

/** Carpeta del worktree de una rama según `git worktree list --porcelain`, o null si no tiene. */
export function worktreeDeRama(porcelana, rama) {
  for (const bloque of porcelana.split(/\n\s*\n/)) {
    const ruta = /^worktree (.+)$/m.exec(bloque)?.[1];
    if (ruta && new RegExp(`^branch refs/heads/${rama.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "m").test(bloque)) return ruta;
  }
  return null;
}

/** Auditorías con REVISION.md y worktree aún abierto: `auditado` las cierra (se acumulaban, 14/12/2026). */
/**
 * Worktrees de auditoría que se pueden retirar, identificados por su recibo y no por la tarjeta (A16-01). Solo si el
 * recibo tiene REVISION.md e INICIO.json (A16-04), el worktree existe, su rama está integrada, sigue en esa rama y no
 * hay un lanzar en curso.
 */
export function auditoriasPorCerrar(recibos) {
  return recibos
    .filter((r) => r.revision && r.inicio && r.existe && r.integrada && r.ramaActual === r.inicio.rama && !r.lanzando)
    .map((r) => ({ dir: r.dir, worktree: r.inicio.worktree, rama: r.inicio.rama }));
}

/** Segundos de `--timeout` (1800 si no se pasa). Sin valor, vacío o no positivo y finito, falla (#0072). */
export function leerTimeout(args, porDefecto = 1800) {
  const i = args.indexOf("--timeout");
  if (i < 0) return porDefecto;
  const crudo = args[i + 1];
  const segundos = crudo === undefined || crudo.trim() === "" ? NaN : Number(crudo);
  if (!Number.isFinite(segundos) || segundos <= 0) {
    throw new RangeError(`--timeout requiere segundos positivos y finitos (recibido: ${crudo ?? "nada"})`);
  }
  return segundos;
}

const CONFIG_CODEX = [".codex/config.toml", ".codex/hooks.json"];

/**
 * Copia al worktree la configuración de Codex de main si difiere y la marca skip-worktree, para que la sesión del
 * encargo cargue context-mode aislado (D22) sin que cuente como cambio del encargo. `git(cwd, ...args)` → stdout.
 */
export function sincronizarConfigCodex(git, worktree, raiz) {
  for (const f of CONFIG_CODEX) {
    const origen = join(raiz, f), destino = join(worktree, f);
    if (!existsSync(origen) || (existsSync(destino) && readFileSync(origen).equals(readFileSync(destino)))) continue;
    git(worktree, "update-index", "--skip-worktree", f);
    copyFileSync(origen, destino);
  }
}

/** Antes de rebasar: quita skip-worktree y devuelve la configuración a la versión comiteada (el rebase trae la de main). */
export function restaurarConfigCodex(git, worktree) {
  for (const f of CONFIG_CODEX) {
    if (!git(worktree, "ls-files", "-v", "--", f).startsWith("S")) continue;
    git(worktree, "update-index", "--no-skip-worktree", f);
    git(worktree, "checkout", "--", f);
  }
}
