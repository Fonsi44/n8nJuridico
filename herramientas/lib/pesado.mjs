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

const margenMinimo = 15;

export function hayMargen({ cpuLibre, memLibre }) {
  return cpuLibre >= margenMinimo && memLibre >= margenMinimo;
}

export function procesosOptimos({ nucleos, cpuLibre, memLibreMB, costeMB = 1024, reservaMB, procesosAsignados = 0 }) {
  const porCupo = Math.floor(nucleos * (100 - margenMinimo) / 100) - procesosAsignados;
  const porCpu = Math.floor(nucleos * ((cpuLibre ?? 0) - margenMinimo) / 100);
  const porMemoria = Math.floor((memLibreMB - reservaMB) / costeMB);
  return Math.max(0, Math.min(porCupo, porCpu, porMemoria));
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

/** true si los trabajos compartidos en curso de otros (vivos) no llenan las `maximo` plazas. */
/** Máximo de compartidos a la vez (N8N_PESADO_MAX_ACTIVOS): 2 si falta; si no, un entero positivo (#0073). */
export function leerMaxActivos(valor) {
  if (valor === undefined || valor === "") return 2;
  const maximo = Number(valor);
  if (!Number.isInteger(maximo) || maximo <= 0) {
    throw new RangeError(`N8N_PESADO_MAX_ACTIVOS debe ser un entero positivo (recibido: ${valor})`);
  }
  return maximo;
}

/**
 * ¿Queda plaza para un compartido más? La política es común: rige el máximo menor declarado en los tickets vivos
 * (#0070). Un ticket de un cliente anterior, sin `maxActivos`, ocupa plaza pero no declara máximo; ese cliente no
 * comprueba plazas al entrar, así que el límite solo se garantiza entre clientes de esta versión o posteriores.
 */
export function hayPlaza(miTicket, tickets, maximo) {
  const declarados = tickets.map((ticket) => ticket.maxActivos).filter(Number.isInteger);
  const comun = Math.min(maximo, ...declarados);
  return tickets.filter((ticket) => ticket.pid !== miTicket.pid && ticket.enCurso).length < comun;
}

export function esMiTurno(miTicket, tickets, pidVivo) {
  return !tickets.some((ticket) => ticket.pid !== miTicket.pid && pidVivo(ticket.pid) && bloqueaTurno(miTicket, ticket));
}
