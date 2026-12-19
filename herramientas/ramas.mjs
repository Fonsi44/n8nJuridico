#!/usr/bin/env node
// NUEVO-PORQUE: 19/12. Ramas y worktrees abiertos para siempre: desde que se integra por cherry-pick, `git branch --merged`
// no ve integrada ninguna rama y nadie llamaba a `retirar()`. Esta herramienta mira el contenido y cierra sin perder nada.
// Uso: node herramientas/ramas.mjs estado [--json] [--inactividad-min N]
//        Cada worktree: commits sin integrar (registro y merge-tree; git cherry solo informa), cambios sin comitear, ignorados que
//        no se regeneran, eventos de projectmem propios, tmp_codex/, .lanzar.lock y si alguien lo usa (proceso con su
//        cwd dentro o actividad en los últimos N minutos; por defecto 120). Si no se puede saber, no se cierra.
//      node herramientas/ramas.mjs cerrar [--aplicar] [--informe] [--disposicion <archivo>] [--inactividad-min N]
//        Sin --aplicar solo dice qué haría. Cierra los worktrees ya integrados, limpios y sin uso: archiva sus eventos
//        propios y su tmp_codex en tmp_codex/archivo-worktrees/ del checkout principal, retira el worktree (sin --force)
//        y borra la rama con update-ref sobre el sha evaluado, tras dejar la etiqueta archivo/<rama> en su punta. La
//        disposición de Dirección (por defecto tmp_codex/ramas-disposicion.json: {"claude/x": "descartada"|"aparcada"})
//        permite cerrar ramas cuyo árbol nunca estará en main.
//        --raiz <ruta> fija el repo (el gancho la pasa siempre); sin ella se usa el cwd.
//        --informe añade una línea con fecha a tmp_codex/ramas-cierre-informe.jsonl (rama y sha de lo cerrado; lo usa el
//        gancho inicio). --sesion <ruta> (repetible) protege el worktree de la sesión que lo lanza.
//      node herramientas/ramas.mjs integrar <rama> [--inactividad-min N]
//        Desde el checkout principal en main y limpio: cherry-pick de lo pendiente y cierre de la rama en la misma orden.
//        Con conflicto aborta y deja main intacta. No empuja ni verifica. Anota en tmp_codex/ramas-integradas.jsonl qué
//        rama (y qué punta) entró en qué commit de main: `cerrar` lo lee antes que merge-tree, que falla si main
//        retocó después lo integrado. Se niega con merges propios sin integrar y no registra si el árbol sigue fuera de main.
//      node herramientas/ramas.mjs marcar <rama>
//        Para lo que Dirección integró a mano: anota que la rama, en su punta actual, ya está en main.
import path from "node:path";
import { ayudaSiSePide } from "./lib/ayuda.mjs";
import {
  anotarInforme, cerrarRamas, estadoRamas, integrarRama, leerDisposicion, MINUTOS_INACTIVIDAD, raizPrincipal, registrarIntegracion, textoCierre,
  textoEstado,
} from "./lib/ramas.mjs";

ayudaSiSePide(import.meta.url);

const [orden, ...args] = process.argv.slice(2);
const valores = (nombre) => args.flatMap((a, i) => (a === nombre && args[i + 1] !== undefined ? [args[i + 1]] : []));
const valor = (nombre) => { const i = args.indexOf(nombre); return i === -1 ? null : args[i + 1]; };
const inactividadMin = valor("--inactividad-min") === null ? MINUTOS_INACTIVIDAD : Number(valor("--inactividad-min"));
if (!Number.isFinite(inactividadMin) || inactividadMin < 0) { console.error("--inactividad-min debe ser un número ≥ 0"); process.exit(2); }

function main() {
  if (!["estado", "cerrar", "integrar", "marcar"].includes(orden)) {
    console.error("uso: node herramientas/ramas.mjs estado|cerrar|integrar <rama>|marcar <rama> (--help)");
    return 2;
  }
  const raiz = raizPrincipal(valor("--raiz") ?? process.cwd()); // --raiz: la raíz inyectada, nunca la deducida del cwd heredado
  // El cwd de este proceso y las rutas de la sesión que lo lanzó (--sesion): su worktree no se cierra.
  const cwdActual = [process.cwd(), ...valores("--sesion")];
  const archivoDisposicion = valor("--disposicion") ?? path.join(raiz, "tmp_codex", "ramas-disposicion.json");
  let disposicion = {};
  try { disposicion = leerDisposicion(archivoDisposicion); } catch (error) { console.error(`disposición ilegible, se ignora: ${error.message}`); }
  if (orden === "estado") {
    const lista = estadoRamas(raiz, { inactividadMin, disposicion, cwdActual });
    console.log(args.includes("--json")
      ? JSON.stringify(lista.map((e) => ({ ...e, eventos: { ...e.eventos, nuevos: e.eventos.nuevos.length } })), null, 2)
      : textoEstado(lista));
    return 0;
  }
  if (orden === "marcar") {
    if (!args[0]) { console.error("uso: node herramientas/ramas.mjs marcar <rama>"); return 2; }
    try { console.log(JSON.stringify(registrarIntegracion(raiz, args[0]))); return 0; } catch (error) { console.error(error.message); return 1; }
  }
  if (orden === "integrar") {
    const rama = args.find((a) => !a.startsWith("--") && a !== valor("--inactividad-min"));
    if (!rama) { console.error("uso: node herramientas/ramas.mjs integrar <rama>"); return 2; }
    const res = integrarRama(raiz, rama, { inactividadMin: valor("--inactividad-min") === null ? 0 : inactividadMin, cwdActual });
    if (!res.ok) { console.error(`NO integrada: ${res.error}`); return 1; }
    console.log(`integrados ${res.integrados.length} commits de ${rama} en main`);
    console.log(res.cierre ? textoCierre({ resultados: [res.cierre] }, { aplicar: true }) : "sin worktree que cerrar");
    if (res.cierre && !res.cierre.hecho) console.log(`abierta: ${(res.cierre.motivos ?? [res.cierre.error]).join("; ")}`);
    return 0;
  }
  const aplicar = args.includes("--aplicar");
  const res = cerrarRamas(raiz, { aplicar, inactividadMin, disposicion, cwdActual });
  const texto = textoCierre(res, { aplicar });
  console.log(texto);
  if (args.includes("--informe")) anotarInforme(raiz, res, { aplicar });
  return res.resultados.some((r) => r.error) ? 1 : 0;
}

process.exitCode = main();
