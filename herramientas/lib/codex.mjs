// NUEVO-PORQUE: lógica pura de los encargos a Codex (comprobación, prompt, recibo); la CLI está en ../codex.mjs.

export const SECCIONES_OBLIGATORIAS = [
  "## Antecedentes",
  "## Lo que hay que hacer",
  "## Archivos que puedes tocar",
  "## Tests",
  "## Aceptación",
];

// Se antepone a cada encargo. Recoge los fallos de Codex ya vistos en corpushonduras (D42 allí).
export const REGLAS = `# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): \`cd /Users/fonsi/Documents/n8nJuridico && pjm brief\`, \`... && pjm search "<tema>"\`,
    \`... && pjm precheck <archivo>\`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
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

// D24: Codex trabaja siempre con este modelo; el esfuerzo depende de la complejidad del encargo.
export const MODELO_CODEX = "gpt-6.2-sol";
const ESFUERZOS = { baja: "low", media: "medium", alta: "high", "muy alta": "xhigh" };

/** Esfuerzo según la línea «Complejidad: baja|media|alta|muy alta» del encargo; null si falta o no vale. */
export function esfuerzoDe(texto) {
  const declaraciones = texto.match(/^Complejidad:[^\r\n]*/gm) ?? [];
  if (declaraciones.length !== 1) return null;
  const m = /^Complejidad:[ \t]*(muy alta|baja|media|alta)(?:[ \t]+(?:\([^\r\n]+\)|—[ \t]+\S.*))?[ \t]*$/.exec(declaraciones[0]);
  return m ? ESFUERZOS[m[1]] : null;
}

export function comprobarEncargo(texto) {
  const problemas = [];
  if (!esfuerzoDe(texto)) problemas.push("se exige una única línea «Complejidad: baja|media|alta|muy alta» (D24)");
  for (const s of SECCIONES_OBLIGATORIAS) {
    if (!new RegExp(`^${s}\\s*$`, "m").test(texto)) problemas.push(`falta la sección «${s}»`);
  }
  if (!/No pares a preguntar/.test(texto)) problemas.push("falta «No pares a preguntar»");
  const huecos = texto.match(/<<[^>]*>>/g) ?? [];
  if (huecos.length) problemas.push(`quedan ${huecos.length} hueco(s) <<…>> sin rellenar`);
  return problemas;
}

export function componerPrompt(encargo) {
  return REGLAS + encargo;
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

export function lineasDiff(diff) {
  return diff.split("\n").filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l)).length;
}

/** D22: servidores MCP activos (salida de `codex mcp list --json`); un encargo trabaja sin ninguno. */
export function mcpActivos(lista) {
  return lista.filter((s) => s.enabled).map((s) => s.name);
}
