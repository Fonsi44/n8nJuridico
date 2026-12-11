import { bashProduceResultado } from "./normas.mjs";

// D32: identifica llamadas al advisor y calcula los fallos desde la última consulta.
function* registros(lineasJsonl) {
  for (const linea of typeof lineasJsonl === "string" ? lineasJsonl.split("\n") : lineasJsonl) {
    try { yield JSON.parse(linea); } catch { /* Una línea dañada no invalida el registro entero. */ }
  }
}

export function estadoAdvisor(lineasJsonl) {
  let ultimaConsulta = null;
  let vigente = false;
  const consultasPendientes = new Set();
  const ordenesPendientes = new Set();
  for (const registro of registros(lineasJsonl)) {
    const contenido = registro?.message?.content;
    if (registro?.type === "user") {
      if (typeof contenido === "string" && !(registro.isMeta === true && contenido.startsWith("Stop hook feedback:"))) {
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
      if (bloque?.type === "tool_use" && bloque.name === "Bash" && bloque.id
        && typeof bloque.input?.command === "string" && bashProduceResultado(bloque.input.command)) {
        ordenesPendientes.add(bloque.id);
      }
      if (bloque?.type === "server_tool_use" && bloque.name === "advisor" && bloque.id) {
        consultasPendientes.add(bloque.id);
      }
      if (bloque?.type === "advisor_tool_result" && consultasPendientes.delete(bloque.tool_use_id)
        && bloque.content?.type === "advisor_redacted_result") {
        ultimaConsulta = bloque.tool_use_id;
        vigente = true;
      }
    }
  }
  return { vigente, ultimaConsulta };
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
