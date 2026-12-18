import path from "node:path";
import { setTimeout as pausa } from "node:timers/promises";
import { bashProduceResultado, ordenShell, requiereAdvisor } from "./normas.mjs";

// D32: identifica llamadas al advisor y calcula los fallos desde la última consulta.
function* registros(lineasJsonl, filtro) {
  for (const linea of typeof lineasJsonl === "string" ? lineasJsonl.split("\n") : lineasJsonl) {
    if (filtro && !linea.includes(filtro)) continue;
    try { yield JSON.parse(linea); } catch { /* Una línea dañada no invalida el registro entero. */ }
  }
}

const RESUMEN = "This session is being continued from a previous conversation";

export function ultimaCompactacion(lineasJsonl) {
  let clave = null;
  let numero = 0;
  for (const registro of registros(lineasJsonl, RESUMEN)) {
    const texto = registro?.message?.content;
    if (registro?.type === "user" && typeof texto === "string" && texto.startsWith(RESUMEN)) {
      numero++;
      clave = registro.uuid ?? registro.timestamp ?? numero;
    }
  }
  return clave;
}

function caducaPorTexto(texto, avisosInocuos) {
  if (texto.startsWith(RESUMEN)) return false;
  if (!texto.startsWith("<task-notification>")) return true;
  const id = /<tool-use-id>\s*([^<\s]+)\s*<\/tool-use-id>/.exec(texto)?.[1];
  return !avisosInocuos.has(id);
}

export function estadoAdvisor(lineasJsonl, idOrden) {
  let timestamp = null;
  let ordenVista = false;
  const avisosInocuos = new Set();
  let ultimaConsulta = null;
  let vigente = false;
  const consultasPendientes = new Set();
  const ordenesPendientes = new Set();
  for (const registro of registros(lineasJsonl)) {
    const contenido = registro?.message?.content;
    if (registro?.type === "user") {
      if (typeof contenido === "string" && registro.isMeta !== true && caducaPorTexto(contenido, avisosInocuos)) {
        vigente = false;
      }
      if (Array.isArray(contenido)) {
        for (const bloque of contenido) {
          if (bloque?.type === "tool_result" && ordenesPendientes.delete(bloque.tool_use_id)) vigente = false;
        }
      }
    }
    if (registro?.type !== "assistant" || !Array.isArray(contenido)) continue;
    for (const bloque of contenido) {
      if (bloque?.type === "tool_use" && bloque.id) {
        if (bloque.id === idOrden) ordenVista = true;
        const orden = ordenShell(bloque.name, bloque.input);
        if (orden && bashProduceResultado(orden)) {
          ordenesPendientes.add(bloque.id);
        } else if (bloque.name && (bloque.name !== "Bash" || typeof bloque.input?.command === "string")) {
          // Un aviso puede llegar después del tool_result de la misma tarea.
          avisosInocuos.add(bloque.id);
        }
      }
      if (bloque?.type === "server_tool_use" && bloque.name === "advisor" && bloque.id) {
        consultasPendientes.add(bloque.id);
      }
      if (bloque?.type === "advisor_tool_result" && consultasPendientes.delete(bloque.tool_use_id)
        && bloque.content?.type === "advisor_redacted_result") {
        ultimaConsulta = bloque.tool_use_id;
        timestamp = registro.timestamp ?? null;
        vigente = true;
      }
    }
  }
  return { vigente, ultimaConsulta, timestamp, ordenVista };
}

export async function resolverAdvisor(d, contexto, { leer, esperar = pausa, ahora = Date.now }) {
  const id = d.tool_use_id;
  const leerEstado = () => estadoAdvisor(leer(), id);
  let estado = leerEstado();
  let errorIndice;
  function exige() {
    try {
      return !estado.vigente && requiereAdvisor(d, contexto, estado.timestamp);
    } catch (error) {
      // El gancho todavía debe comprobar el tercer fallo con la última consulta.
      errorIndice = error;
      return false;
    }
  }
  let requiereConsulta = exige();
  const limite = ahora() + 2000;
  for (let i = 0; requiereConsulta && !estado.ordenVista && i < (id ? 20 : 3); i++) {
    const ms = id ? Math.min(100, limite - ahora()) : 300;
    if (ms <= 0) break;
    await esperar(ms);
    const anterior = estado;
    estado = leerEstado();
    // No repetir las consultas a Git si sigue siendo la misma respuesta.
    if (estado.vigente || estado.timestamp !== anterior.timestamp) requiereConsulta = exige();
  }
  return { ultimaConsulta: estado.ultimaConsulta, requiereConsulta, errorIndice };
}

// Un subagente escribe su transcripción en <sesión>/subagents/agent-<id>.jsonl, junto a la de la sesión. Un id con
// caracteres fuera de [A-Za-z0-9_-] no tiene ruta: el gancho la trata como ausente y deniega.
export function rutaTranscripcionSubagente({ transcript_path, agent_id }) {
  if (typeof transcript_path !== "string" || typeof agent_id !== "string" || !/^[A-Za-z0-9_-]+$/.test(agent_id)) return null;
  const sesion = path.join(path.dirname(transcript_path), path.basename(transcript_path, ".jsonl"));
  return path.join(sesion, "subagents", `agent-${agent_id}.jsonl`);
}

export function advisorVigente(lineasJsonl) {
  return estadoAdvisor(lineasJsonl).vigente;
}

export function tercerFallo(lineasJsonl, ultimaConsulta) {
  const fallos = new Map();
  const vistos = new Set();
  for (const registro of registros(lineasJsonl)) {
    if (!registro?.clave || registro.ultimaConsulta !== ultimaConsulta) continue;
    if (registro.id && vistos.has(registro.id)) continue;
    if (registro.id) vistos.add(registro.id);
    const total = (fallos.get(registro.clave) ?? 0) + 1;
    if (total === 3) return registro.clave;
    fallos.set(registro.clave, total);
  }
  return null;
}
