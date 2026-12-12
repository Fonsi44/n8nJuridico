// NUEVO-PORQUE: parseo, admisión y límites de la cola de trabajos pesados.
function porcentaje(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 0 && numero <= 100 ? numero : null;
}

export function parsearTop(texto) {
  const muestras = texto.split("\n").filter((linea) => linea.startsWith("CPU usage:")).slice(1);
  const libres = muestras.map((linea) => porcentaje(linea.match(/(?:^|[:,])\s*(\d+(?:\.\d+)?)% idle\s*$/)?.[1]));
  return libres.length && libres.every((valor) => valor !== null) ? Math.min(...libres) : null;
}

export function parsearMemoryPressure(texto) {
  return porcentaje(texto.match(/^System-wide memory free percentage:[ \t]*(\d+(?:\.\d+)?)%[ \t]*$/m)?.[1]);
}

export function parsearVmStat(texto, memTotalBytes) {
  if (!Number.isFinite(memTotalBytes) || memTotalBytes <= 0) return null;
  const pagina = Number(texto.match(/\(page size of (\d+) bytes\)/)?.[1]);
  const libres = Number(texto.match(/^Pages free:[ \t]*(\d+)\.[ \t]*$/m)?.[1]);
  const especulativas = texto.match(/^Pages speculative:.*$/m)?.[0];
  const extra = especulativas === undefined ? 0 : Number(especulativas.match(/:[ \t]*(\d+)\.[ \t]*$/)?.[1]);
  return pagina > 0 ? porcentaje(100 * (libres + extra) * pagina / memTotalBytes) : null;
}

export function requiereExclusividad([ejecutable, ...args]) {
  const nombre = ejecutable.split("/").at(-1);
  if (nombre === "stryker") return true;
  if (nombre === "pnpm") {
    const opcionesDirectorio = ["-C", "--dir", "-F", "--filter"];
    let inicio = 0;
    while (opcionesDirectorio.includes(args[inicio])) inicio += 2;
    const [subcomando, argumento] = args.slice(inicio);
    const script = subcomando === "run" ? argumento : subcomando;
    return ["mutar", "mutar:herramientas", "test", "test:cobertura", "verificar"].includes(script)
      || (["exec", "dlx"].includes(subcomando) && argumento?.split("/").at(-1) === "stryker");
  }
  if (nombre === "npx") return args[0] === "stryker";
  if (nombre === "node" && args[0]?.split("/").at(-1) === "verificar.mjs") {
    return ["todo", "push", "ci", "mutaciones"].includes(args[1] ?? "todo");
  }
  // En código de shell basta detectar los nombres aunque aparezcan dentro de un argumento.
  if (!["sh", "bash", "zsh"].includes(nombre) || !/^-[a-z]*c[a-z]*$/.test(args[0])) return false;
  const palabras = args[1]?.split(/[\s;&|()<>"']+/) ?? [];
  return palabras.some((palabra, i) => {
    const comando = palabra.split("/").at(-1);
    return ["stryker", "pnpm", "npx"].includes(comando) && requiereExclusividad(palabras.slice(i));
  });
}

export function hayMargen({ cpuLibre, memLibre, exclusivo }, minimo = 15) {
  const minCpu = exclusivo ? minimo : Math.max(30, minimo);
  if (Number.isFinite(cpuLibre) ? cpuLibre < minCpu : !exclusivo) return false;
  return Number.isFinite(memLibre) ? memLibre >= minimo : Boolean(exclusivo);
}

export function procesosOptimos({ nucleos, cpuLibre, memLibreMB, costeMB = 1024, reservaMB }) {
  const porCpu = Math.floor(nucleos * (cpuLibre ?? 0) / 100 * 0.85);
  const porMemoria = Math.floor((memLibreMB - reservaMB) / costeMB);
  return Math.max(1, Math.min(porCpu, porMemoria));
}

export function decidirEstancado({ ahora, inicio, ultimaActividad, estancadoMin, maxMin }) {
  if (ahora - inicio >= maxMin * 60_000) return "tope";
  if (estancadoMin != null && ahora - ultimaActividad >= estancadoMin * 60_000) return "estancado";
  return null;
}

export function siguienteTicket(nombres) {
  return nombres.reduce((ultimo, nombre) => {
    const numero = Number(nombre.match(/^(\d+)-\d+\.json$/)?.[1]);
    return Number.isSafeInteger(numero) ? Math.max(ultimo, numero) : ultimo;
  }, 0) + 1;
}

function bloqueaTurno(miTicket, ticket) {
  if (ticket.numero === null) return true;
  if (ticket.enCurso) return miTicket.exclusivo || ticket.exclusivo;
  return ticket.numero < miTicket.numero || (ticket.numero === miTicket.numero && ticket.pid < miTicket.pid);
}

export function esMiTurno(miTicket, tickets, pidVivo) {
  return !tickets.some((ticket) => ticket.pid !== miTicket.pid && pidVivo(ticket.pid) && bloqueaTurno(miTicket, ticket));
}
