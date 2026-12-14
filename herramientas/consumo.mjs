#!/usr/bin/env node
// NUEVO-PORQUE: vigilar el consumo de tokens de Codex por tipo de sesión (propietario, 14/12).
// Uso: node herramientas/consumo.mjs [--dia AAAA-MM-DD] [--desde HH:MM]
// Lee ~/.codex/sessions/<día>/*.jsonl y suma entrada, salida y llamadas por clase: principal (coordinador, redactor
// y revisiones), encargo (worktrees) y otros proyectos. El coste por llamada es el contexto que se reenvía.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { agrupar, clasificarSesion, resumirSesion } from "./lib/consumo.mjs";

const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log("Uso: node herramientas/consumo.mjs [--dia AAAA-MM-DD] [--desde HH:MM]");
  process.exit(0);
}
const valor = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const hoy = new Date();
const dia = valor("--dia") ?? `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) { console.error("--dia debe ser AAAA-MM-DD"); process.exit(2); }
const desde = valor("--desde");
if (desde && !/^\d{2}:\d{2}$/.test(desde)) { console.error("--desde debe ser HH:MM"); process.exit(2); }
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(os.homedir(), ".codex", "sessions", ...dia.split("-"));
const corte = desde ? new Date(`${dia}T${desde}:00`).getTime() : 0;
const sesiones = [];
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.endsWith(".jsonl")) : []) {
  const ruta = path.join(dir, f);
  if (fs.statSync(ruta).mtimeMs < corte) continue;
  const s = resumirSesion(fs.readFileSync(ruta, "utf8").split("\n"));
  if (s) sesiones.push({ ...s, clase: clasificarSesion(s, raiz) });
}
const m = (n) => (n / 1e6).toFixed(1) + " M";
console.log(`Consumo de Codex el ${dia}${desde ? " desde las " + desde : ""}: ${sesiones.length} sesiones`);
for (const [clase, x] of Object.entries(agrupar(sesiones)).sort((a, b) => b[1].entrada - a[1].entrada)) {
  console.log(`- ${clase}: ${x.sesiones} sesiones, entrada ${m(x.entrada)}, salida ${m(x.salida)}, ` +
    `${x.llamadas} llamadas, ${Math.round(x.porLlamada / 1000)} k por llamada`);
}
