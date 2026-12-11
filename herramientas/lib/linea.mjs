// NUEVO-PORQUE: reglas puras de la línea de estado (como la de corpushonduras); la CLI es ../linea.mjs.
// Los datos de contexto y caché vienen en `context_window` del JSON que Claude Code pasa a la línea.

const COLOR = { verde: "\x1b[32m", amarillo: "\x1b[33m", rojo: "\x1b[31m", fin: "\x1b[0m" };
const k = (n) => `${Math.round(n / 1000)}k`;
const pinta = (texto, pct, [bueno, regular], alto = true) => {
  const nivel = alto ? (pct >= bueno ? "verde" : pct >= regular ? "amarillo" : "rojo")
    : (pct < bueno ? "verde" : pct < regular ? "amarillo" : "rojo");
  return `${COLOR[nivel]}${texto}${COLOR.fin}`;
};

/** «modelo · rama · N sin push · contexto … · caché …». Sin datos de uso, solo modelo y rama. */
export function lineaEstado({ modelo, rama, adelante, ventana }) {
  const partes = [modelo, rama].filter(Boolean);
  if (adelante > 0) partes.push(`${adelante} sin push`);
  const total = ventana?.total_input_tokens ?? 0;
  if (total > 0) {
    const pct = Math.round(ventana.used_percentage ?? 0);
    partes.push(pinta(`contexto ${k(total)} (${pct} % hasta compactar)`, pct, [60, 80], false));
    if (pct >= 80) partes.push("compactación cerca");
  }
  const u = ventana?.current_usage;
  if (u) {
    const [leida, escrita, nueva] = [u.cache_read_input_tokens ?? 0, u.cache_creation_input_tokens ?? 0, u.input_tokens ?? 0];
    const suma = leida + escrita + nueva;
    if (suma > 0) {
      const pct = Math.round((leida * 100) / suma);
      partes.push(pinta(`caché ${pct} % leída (${k(leida)} leída, ${k(escrita)} escrita, ${k(nueva)} nueva)`, pct, [80, 50]));
    }
  }
  return partes.join(" · ");
}

/** Rama y commits por delante del remoto, de `git status --porcelain=v2 --branch`. */
export function ramaDeGit(estado) {
  return {
    rama: /^# branch\.head (.+)$/m.exec(estado)?.[1] ?? null,
    adelante: Number(/^# branch\.ab \+(\d+)/m.exec(estado)?.[1] ?? 0),
  };
}
