// NUEVO-PORQUE: pjm precheck no muestra las notas recientes al trabajar en su ubicación.
import path from "node:path";
import { sinHeredocs } from "./normas.mjs";

export function leccionesPara(lineasJsonl, rutas, { vistas = new Set(), maximo = 5 } = {}) {
  const cerradas = new Set();
  const candidatas = [];
  const lineas = typeof lineasJsonl === "string" ? lineasJsonl.split("\n") : lineasJsonl;
  for (const linea of lineas) {
    let evento;
    try { evento = JSON.parse(linea); } catch { continue; }
    if (evento?.type === "fix" && evento.issue_id) cerradas.add(evento.issue_id);
    if (evento?.type !== "note" && evento?.type !== "issue") continue;
    const { id, summary, location } = evento;
    if (!id || typeof id !== "string" || vistas.has(id) || typeof summary !== "string") continue;
    if (typeof location === "string" && rutas.includes(location.replace(/:\d+$/, ""))) {
      candidatas.push(evento);
    }
  }
  return candidatas
    .filter((e) => e.type === "note" || !cerradas.has(e.issue_id))
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, Math.max(0, maximo))
    .map(({ id, type, summary }) => ({ id, tipo: type, texto: [...summary].slice(0, 240).join("") }));
}

export function rutasDeAccion({ tool_name, tool_input: datos = {}, cwd = process.cwd() }, raiz = cwd) {
  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool_name)) {
    const archivo = tool_name === "NotebookEdit" ? datos.notebook_path : datos.file_path;
    if (!archivo) return [];
    const ruta = path.relative(raiz, path.resolve(cwd, archivo));
    return ruta && ruta !== ".." && !ruta.startsWith("../") ? [ruta] : [];
  }
  let orden;
  if (tool_name === "Bash") orden = datos.command;
  else if (/(?:^|__)ctx_execute$/.test(tool_name) && datos.language === "shell") orden = datos.code;
  if (typeof orden !== "string") return [];

  const rutas = new Set();
  const comandos = sinHeredocs(orden).replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, "''");
  for (const paso of comandos.split(/[;&|\n]/)) {
    const [programa, argumento, accion] = paso.trim().split(/\s+/);
    if (programa === "git" && argumento === "commit") rutas.add("commitlint.config.mjs");
    if (programa === "node" && argumento?.replace(/^\.\//, "") === "herramientas/codex.mjs" && accion) {
      rutas.add("herramientas/codex.mjs");
      rutas.add("herramientas/lib/codex.mjs");
      if (accion === "auditar" || accion === "auditado") rutas.add("herramientas/lib/auditoria.mjs");
    }
  }
  return [...rutas];
}
