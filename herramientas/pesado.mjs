#!/usr/bin/env node
// NUEVO-PORQUE: H01-PESADO. Cola FIFO local para trabajos intensivos.
// Uso: node herramientas/pesado.mjs ejecutar [--exclusivo] [--max-min N] [--estancado-min N] [--sin-estancado] -- <orden…>
//      node herramientas/pesado.mjs estado
// N8N_PESADO_DIR permite elegir el directorio de la cola (por defecto, ~/.cache/n8njuridico/pesado).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as pausa } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { textoAyuda } from "./lib/ayuda.mjs";
import { crearRelojDespierto, vigilarPlazo } from "./lib/reloj.mjs";
import {
  decidirEstancado, esMiTurno, hayMargen, hayPlaza, leerMaxActivos, parsearMemoryPressure, parsearTop, parsearVmStat,
  procesosOptimos, siguienteTicket,
} from "./lib/pesado.mjs";

const cola = process.env.N8N_PESADO_DIR ?? path.join(os.homedir(), ".cache", "n8njuridico", "pesado");
const minuto = 60_000;
const sondeo = 2000;
const gracia = 10_000;
const muestra = 5000;
const entornoC = { ...process.env, LC_ALL: "C" };
const ejecutarMedicion = promisify(execFile);

async function consultar(orden, args = [], timeout = 2000, signal) {
  try {
    const { stdout } = await ejecutarMedicion(orden, args, { env: entornoC, timeout, signal, killSignal: "SIGKILL" });
    return stdout;
  } catch {
    return "";
  }
}

async function memoriaMac() {
  const salida = await consultar("memory_pressure");
  return parsearMemoryPressure(salida) ?? parsearVmStat(await consultar("vm_stat"), os.totalmem());
}

function tiemposCpu() {
  return os.cpus().flatMap(({ times }) => [times.idle, Object.values(times).reduce((a, b) => a + b, 0)]);
}

async function cpuPorContadores() {
  const antes = tiemposCpu();
  await pausa(1000);
  const despues = tiemposCpu();
  if (antes.length !== despues.length) return null;
  let libre = 0, total = 0;
  for (let i = 0; i < despues.length; i += 2) {
    libre += despues[i] - antes[i];
    total += despues[i + 1] - antes[i + 1];
  }
  return libre >= 0 && total > 0 && libre <= total ? 100 * libre / total : null;
}

function memoriaLinux() {
  const memoria = fs.readFileSync("/proc/meminfo", "utf8");
  const disponibles = Number(memoria.match(/^MemAvailable:\s+(\d+) kB$/m)?.[1]) * 1024;
  return Number.isFinite(disponibles) ? 100 * disponibles / os.totalmem() : null;
}

async function medirCpu() {
  if (process.platform === "darwin") {
    const libre = parsearTop(await consultar("top", ["-l", "2", "-s", "1", "-n", "0"], 5000));
    if (libre !== null) return libre;
  }
  return cpuPorContadores();
}

async function medir() {
  const mac = process.platform === "darwin";
  const linux = process.platform === "linux";
  const [cpuLibre, memLibre] = await Promise.all([
    medirCpu(),
    mac ? memoriaMac() : linux ? sinArchivo(memoriaLinux, null) : null,
  ]);
  return { cpuLibre, memLibre };
}

function cupoDisponible({ cpuLibre, memLibre }, tickets) {
  const nucleos = os.availableParallelism();
  const totalMB = os.totalmem() / 1024 ** 2;
  const procesosAsignados = tickets.filter((ticket) => ticket.enCurso).reduce((suma, { procesos }) => {
    // Un titular de una versión anterior no publicó su cupo.
    return suma + (Number.isSafeInteger(procesos) && procesos > 0 ? procesos : nucleos);
  }, 0);
  return procesosOptimos({
    nucleos, cpuLibre, memLibreMB: totalMB * (memLibre ?? 0) / 100,
    reservaMB: totalMB * 0.15, procesosAsignados,
  });
}

function sinArchivo(accion, alternativo) {
  try {
    return accion();
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return alternativo;
  }
}

function leer(nombre, alternativo = null) {
  return sinArchivo(() => JSON.parse(fs.readFileSync(path.join(cola, nombre), "utf8")), alternativo);
}

function borrar(nombre) {
  sinArchivo(() => fs.unlinkSync(path.join(cola, nombre)));
}

function publicar(nombre, valor) {
  const temporal = `.${process.pid}-${randomUUID()}.tmp`;
  const fd = fs.openSync(path.join(cola, temporal), "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, JSON.stringify(valor));
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(path.join(cola, temporal), path.join(cola, nombre));
  } finally {
    borrar(temporal);
  }
}

function senal(pid, tipo) {
  try {
    process.kill(pid, tipo);
    return true;
  } catch (error) {
    if (error.code === "ESRCH") return false;
    if (tipo === 0 && error.code === "EPERM") return true;
    throw error;
  }
}

function ticketsVivos() {
  const tickets = [];
  for (const nombre of sinArchivo(() => fs.readdirSync(cola), [])) {
    if (!/^ticket-\d+-[\da-f-]+\.json$/.test(nombre)) continue;
    const ticket = leer(nombre);
    if (!ticket) continue;
    if (senal(ticket.pid, 0)) tickets.push(ticket);
    else borrar(nombre);
  }
  return tickets.sort((a, b) => (a.numero ?? Infinity) - (b.numero ?? Infinity) || a.pid - b.pid);
}

function tomarTicket(nombre, opciones) {
  fs.mkdirSync(cola, { recursive: true, mode: 0o700 });
  const ticket = { pid: process.pid, numero: null, exclusivo: opciones.exclusivo, enCurso: false, orden: opciones.orden,
    maxActivos: opciones.maxActivos };
  // Algoritmo de la panadería: se anuncia la elección antes de leer los números.
  // Los procesos que eligen a la vez pueden empatar. Su PID decide el orden.
  publicar(nombre, ticket);
  const nombres = ticketsVivos().map(({ numero, pid }) => `${numero}-${pid}.json`);
  ticket.numero = siguienteTicket(nombres);
  publicar(nombre, ticket);
  return ticket;
}

async function esperar(ms, interrupcion) {
  await pausa(ms, undefined, { signal: interrupcion }).catch((error) => {
    if (error.name !== "AbortError") throw error;
  });
}

const anterioresAvisados = new Set();
function avisarClientesAnteriores(tickets) {
  for (const { pid, maxActivos } of tickets) {
    if (Number.isInteger(maxActivos) || anterioresAvisados.has(pid)) continue;
    anterioresAvisados.add(pid);
    console.error(`pesado: el pid ${pid} usa una versión anterior que no respeta el máximo de activos (#0070)`);
  }
}

async function admitir(nombre, ticket, interrupcion) {
  while (!interrupcion.aborted) {
    if (esMiTurno(ticket, ticketsVivos(), () => true)) {
      const medidas = await medir();
      if (interrupcion.aborted) break;
      const tickets = ticketsVivos();
      // Varios compartidos a la vez agotaban la CPU y los tests vencían sus plazos de 5 y 10 s (14/12/2026).
      avisarClientesAnteriores(tickets);
      if (hayMargen(medidas) && esMiTurno(ticket, tickets, () => true) && hayPlaza(ticket, tickets, ticket.maxActivos)) {
        const procesos = cupoDisponible(medidas, tickets);
        if (procesos > 0) {
          publicar(nombre, { ...ticket, enCurso: true, procesos });
          return procesos;
        }
      }
    }
    await esperar(sondeo, interrupcion);
  }
  return null;
}

function segundosCpu(tiempo) {
  const partes = tiempo.split("-");
  const dias = partes.length === 2 ? Number(partes[0]) : 0;
  return dias * 86400 + partes.at(-1).split(":").reduce((segundos, parte) => segundos * 60 + Number(parte), 0);
}

async function cpuGrupo(grupo, signal) {
  if (!grupo) return new Map();
  const salida = await consultar("ps", ["-ax", "-o", "pgid=,time=,pid=,stat="], 2000, signal);
  if (!salida) return null;
  const tiempos = new Map();
  for (const linea of salida.trim().split("\n")) {
    const [pgid, tiempo, pid, estado] = linea.trim().split(/\s+/);
    if (Number(pgid) === grupo && !estado.startsWith("Z")) tiempos.set(pid, segundosCpu(tiempo));
  }
  return tiempos;
}

function cpuAvanzo(anterior, actual) {
  return actual !== null && [...actual].some(([pid, cpu]) => cpu > (anterior.get(pid) ?? 0));
}

function lanzar(orden, opciones) {
  const hijo = spawn(orden[0], orden.slice(1), opciones);
  const salida = new AbortController();
  const estado = { codigo: null, cerrado: false, bytes: 0, salida: salida.signal };
  hijo.once("error", (error) => {
    console.error(`pesado: ${error.message}`);
    estado.codigo = error.code === "ENOENT" ? 127 : 126;
  });
  hijo.once("exit", (codigo, tipo) => {
    estado.codigo = codigo ?? (128 + os.constants.signals[tipo]);
  });
  hijo.once("close", () => {
    estado.cerrado = true;
    salida.abort();
  });
  return { hijo, estado };
}

function reenviar(origen, destino, estado) {
  origen.on("data", (datos) => { estado.bytes += datos.length; });
  origen.pipe(destino, { end: false });
}

function grupoVacio(grupo, procesos) {
  return procesos?.size === 0 || !senal(-grupo, 0);
}

async function esperarFinGrupo(grupo, plazo) {
  const fin = performance.now() + plazo;
  while (performance.now() < fin) {
    const procesos = await cpuGrupo(grupo);
    if (grupoVacio(grupo, procesos)) return true;
    await pausa(Math.min(250, Math.max(0, fin - performance.now())));
  }
  return false;
}

async function terminarGrupo(grupo) {
  if (!grupo || !senal(-grupo, "SIGTERM")) return;
  if (await esperarFinGrupo(grupo, gracia)) return;
  if (senal(-grupo, "SIGKILL")) await esperarFinGrupo(grupo, 2000);
}

function msHastaLimite(opciones, inicio, ultimaActividad, ahora) {
  const tope = inicio + opciones.maxMin * minuto - ahora;
  const inactividad = opciones.estancadoMin === null ? Infinity : ultimaActividad + opciones.estancadoMin * minuto - ahora;
  return Math.max(0, Math.min(muestra, tope, inactividad));
}

// El tope y la inactividad cuentan solo tiempo despierto (lib/reloj.mjs): se lee al menos cada `muestra` ms.
function activarTope(ms, despierto) {
  const control = new AbortController();
  const plazo = vigilarPlazo(ms, () => control.abort(124), { despierto, periodo: muestra });
  return { signal: control.signal, cancelar: plazo.cancelar };
}

async function vigilar(grupo, estado, opciones, interrupcion, inicio, despierto) {
  let ultimaActividad = inicio, anterior = new Map(), bytes = 0;
  while (!interrupcion.aborted) {
    const actual = await medirGrupo(grupo, estado, interrupcion);
    if (interrupcion.aborted) break;
    const ahora = despierto();
    if (estado.cerrado && grupoVacio(grupo, actual)) return { codigo: estado.codigo, forzado: false };
    if (actividadObservada(anterior, actual, estado.bytes - bytes)) ultimaActividad = ahora;
    anterior = actual ?? anterior;
    bytes = estado.bytes;
    const motivo = decidirEstancado({ ...opciones, ahora, inicio, ultimaActividad });
    if (motivo) {
      anunciarLimite(motivo, grupo);
      return { codigo: 124, forzado: true };
    }
    const despertar = estado.salida.aborted ? interrupcion : AbortSignal.any([interrupcion, estado.salida]);
    await esperar(msHastaLimite(opciones, inicio, ultimaActividad, ahora), despertar);
  }
  return interrumpido(interrupcion.reason, grupo);
}

function medirGrupo(grupo, estado, interrupcion) {
  if (estado.cerrado && grupoVacio(grupo, null)) return new Map();
  return cpuGrupo(grupo, interrupcion);
}

function interrumpido(codigo, grupo) {
  if (codigo === 124) anunciarLimite("tope", grupo);
  return { codigo, forzado: true };
}

function anunciarLimite(motivo, grupo) {
  console.error(`pesado: ${motivo}; finalizando grupo ${grupo}`);
}

function actividadObservada(anterior, actual, bytesNuevos) {
  // Sin contadores del grupo no se puede afirmar que esté inactivo.
  return actual === null || bytesNuevos > 0 || cpuAvanzo(anterior, actual);
}

function manejarSenales() {
  const control = new AbortController();
  for (const [tipo, codigo] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) {
    process.on(tipo, () => control.abort(codigo));
  }
  for (const salida of [process.stdout, process.stderr]) {
    salida.on("error", (error) => control.abort(error.code === "EPIPE" ? 141 : 1));
  }
  return control.signal;
}

async function ejecutar(opciones) {
  const interrupcion = manejarSenales();
  const nombre = `ticket-${process.pid}-${randomUUID()}.json`;
  let grupo, resultado, tope;
  try {
    const ticket = tomarTicket(nombre, opciones);
    const procesos = await admitir(nombre, ticket, interrupcion);
    if (procesos === null) return interrupcion.reason;
    const env = {
      ...process.env, N8N_PESADO_TITULAR: ticket.exclusivo ? "exclusivo" : "1",
      N8N_PESADO_PROCESOS: String(procesos),
    };
    const { hijo, estado } = lanzar(opciones.orden, { detached: true, env, stdio: ["inherit", "pipe", "pipe"] });
    grupo = hijo.pid;
    // Entre lecturas pasan hasta `muestra` ms más lo que tarde ps: el umbral de reposo deja margen (lib/reloj.mjs).
    const despierto = crearRelojDespierto({ umbral: 3 * muestra });
    const inicio = despierto();
    tope = activarTope(opciones.maxMin * minuto, despierto);
    publicar(nombre, { ...ticket, enCurso: true, procesos, grupo });
    reenviar(hijo.stdout, process.stdout, estado);
    reenviar(hijo.stderr, process.stderr, estado);
    resultado = await vigilar(grupo, estado, opciones, AbortSignal.any([interrupcion, tope.signal]), inicio, despierto);
  } finally {
    tope?.cancelar();
    try {
      if (resultado?.forzado !== false) await terminarGrupo(grupo);
    } finally {
      borrar(nombre);
    }
  }
  if (resultado.forzado) process.exit(resultado.codigo);
  return resultado.codigo;
}

async function directo(orden) {
  // Conserva el grupo del titular para que su supervisor pueda finalizar a toda la cadena.
  const { hijo, estado } = lanzar(orden, { stdio: "inherit" });
  await new Promise((resolver) => hijo.once("close", resolver));
  return estado.codigo;
}

async function estado() {
  const medidas = await medir();
  const tickets = ticketsVivos();
  const procesos = cupoDisponible(medidas, tickets);
  const pct = (valor) => valor === null ? "sin medición" : `${valor.toFixed(2)} %`;
  console.log(`CPU libre: ${pct(medidas.cpuLibre)} | memoria libre: ${pct(medidas.memLibre)} | procesos disponibles: ${procesos}`);
  for (const [enCurso, etiqueta] of [[true, "En curso"], [false, "En cola"]]) {
    const lista = tickets.filter((ticket) => ticket.enCurso === enCurso);
    console.log(`${etiqueta} (${lista.length}):`);
    for (const ticket of lista) {
      const tipo = ticket.exclusivo ? "exclusivo" : "compartido";
      console.log(`  ${ticket.numero ?? "…"} · pid ${ticket.pid} · ${tipo} · ${JSON.stringify(ticket.orden)}`);
    }
  }
}

function leerMinutos(valor) {
  const minutos = Number(valor);
  if (!Number.isFinite(minutos) || minutos <= 0 || !Number.isFinite(minutos * minuto)) {
    throw new Error("se requieren minutos positivos y finitos");
  }
  return minutos;
}

function leerOpciones(args, orden) {
  if (!orden[0]) throw new Error("falta la orden tras --");
  const opciones = { exclusivo: false, estancadoMin: 20, maxMin: 90, orden,
    maxActivos: leerMaxActivos(process.env.N8N_PESADO_MAX_ACTIVOS) };
  let sinEstancado = false;
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--exclusivo": opciones.exclusivo = true; break;
      case "--sin-estancado": sinEstancado = true; break;
      case "--estancado-min": opciones.estancadoMin = leerMinutos(args[++i]); break;
      case "--max-min": opciones.maxMin = leerMinutos(args[++i]); break;
      default: throw new Error(`opción desconocida: ${args[i]}`);
    }
  }
  if (sinEstancado) opciones.estancadoMin = null;
  return opciones;
}

async function principal(args) {
  const separador = args.indexOf("--");
  const [accion, ...flags] = separador === -1 ? args : args.slice(0, separador);
  if ([accion, ...flags].some((arg) => arg === "--help" || arg === "-h")) {
    console.log(textoAyuda(fs.readFileSync(fileURLToPath(import.meta.url), "utf8")));
    return 0;
  }
  if (accion === "estado" && args.length === 1) {
    await estado();
    return 0;
  }
  if (accion !== "ejecutar" || separador === -1) throw new Error("uso: pesado.mjs ejecutar […] -- <orden…> | estado");
  const opciones = leerOpciones(flags, args.slice(separador + 1));
  const titular = process.env.N8N_PESADO_TITULAR;
  if (!titular) return ejecutar(opciones);
  if (opciones.exclusivo && titular !== "exclusivo") {
    throw new Error("la orden necesita un turno exclusivo; relanza el trabajo exterior con --exclusivo");
  }
  return directo(opciones.orden);
}

try {
  process.exitCode = await principal(process.argv.slice(2));
} catch (error) {
  console.error(`pesado: ${error.message}`);
  process.exitCode = 1;
}
