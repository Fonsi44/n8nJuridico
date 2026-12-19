import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  anotarInforme, cerrarRamas, esRegenerable, estadoRamas, inspeccionar, integrarRama, lanzarCierre, leerDisposicion, listarWorktrees, raizPrincipal,
  procesosCwd, registrarIntegracion, textoCierre, textoEstado, veredicto,
} from "./ramas.mjs";
import { bloqueoIntegracion } from "./auditoria.mjs";

// Los ganchos de git ejecutan la suite con GIT_DIR y GIT_INDEX_FILE: sin filtrarlos, todo iría contra el repo real.
for (const clave of Object.keys(process.env)) if (clave.startsWith("GIT_")) delete process.env[clave]; // auditoria.mjs usa process.env
const ENTORNO = Object.fromEntries(Object.entries(process.env).filter(([clave]) => !clave.startsWith("GIT_")));
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", env: ENTORNO }).trim();
const HORA = 3600_000;
const antiguo = () => Date.now() + 24 * HORA; // «ahora» lejano: todo lo recién creado cuenta como inactivo
const RAMAS_MJS = fileURLToPath(new URL("../ramas.mjs", import.meta.url));
// El proceso de las pruebas trabaja fuera de cualquier repo: un spawn que herede su cwd (p. ej. un mutante de Stryker que
// quite las opciones de un spawn) nunca puede alcanzar el repo real. Las raíces siempre se inyectan.
process.chdir(fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "ramas-sin-repo-"))));
// El interruptor explícito del barrido automático del gancho (decisión de Dirección, 19/12).
const activar = (raiz) => { fs.mkdirSync(path.join(raiz, "tmp_codex"), { recursive: true }); fs.writeFileSync(path.join(raiz, "tmp_codex", "ramas-auto.on"), ""); };

function repo(t) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "ramas-")));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const raiz = path.join(base, "principal");
  fs.mkdirSync(raiz);
  git(raiz, "init", "-q", "-b", "main");
  for (const [k, v] of [["user.email", "t@t.t"], ["user.name", "t"], ["core.hooksPath", "/dev/null"], ["commit.gpgsign", "false"]]) {
    git(raiz, "config", k, v);
  }
  fs.writeFileSync(path.join(raiz, ".gitignore"),
    "tmp_codex/\nnode_modules/\n.stryker-tmp/\n.env.local\n.projectmem/events.jsonl\n.projectmem/.current_issue\n");
  fs.writeFileSync(path.join(raiz, "base.txt"), "base\n");
  git(raiz, "add", ".");
  git(raiz, "commit", "-q", "-m", "base");
  return { base, raiz };
}
const crear = (r, slug) => {
  const ruta = path.join(r.base, "trabajo", slug);
  git(r.raiz, "worktree", "add", "-q", "-b", `claude/${slug}`, ruta, "main");
  return ruta;
};
const comitear = (ruta, archivo, texto, mensaje = `añade ${archivo}`) => {
  fs.writeFileSync(path.join(ruta, archivo), texto);
  git(ruta, "add", archivo);
  git(ruta, "commit", "-q", "-m", mensaje);
  return git(ruta, "rev-parse", "HEAD");
};
const escribir = (ruta, rel, texto) => {
  fs.mkdirSync(path.dirname(path.join(ruta, rel)), { recursive: true });
  fs.writeFileSync(path.join(ruta, rel), texto);
};
const wt = (r, slug) => listarWorktrees(r.raiz).find((w) => path.basename(w.ruta) === slug);
const mirar = (r, slug, extra = {}) => inspeccionar(r.raiz, wt(r, slug), { ahora: antiguo(), procesos: [], ...extra });
const evento = (id, resto = {}) => JSON.stringify({ id, summary: `resumen ${id}`, timestamp: "2026-12-18T10:00:00Z", type: "note", ...resto });
const archivo = (r) => path.join(r.raiz, "tmp_codex", "archivo-worktrees");
const opciones = (extra = {}) => ({ ahora: antiguo(), procesos: [], cwdActual: "/", ...extra });

test("regenerables: lo que se rehace solo y nada más", () => {
  for (const ruta of ["node_modules/", "web/node_modules/", "coverage/", "reports/", ".stryker-tmp/", "graphify-out/",
    ".next/", "web/.next/", ".cache/", "tsconfig.tsbuildinfo", ".projectmem/summary.md", "next-env.d.ts", "web/next-env.d.ts",
    ".stryker-tmp/sandbox-x/.env.example", "node_modules/p/.env.sample", "coverage/.env.template", "web/.next/.env.dist"]) {
    assert.equal(esRegenerable(ruta), true, ruta);
  }
  for (const ruta of [".env.local", "web/.env.local", "notas.txt", "tmp_codex/", ".projectmem/.current_issue", "mi-node_modules/", "src/next-env.d.tsx",
    "node_modules/.env.local", "web/node_modules/p/.env", ".next/.env.production", "coverage/.envrc"]) {
    assert.equal(esRegenerable(ruta), false, ruta);
  }
});

test("el principal se resuelve desde cualquier worktree por el directorio común de git", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  assert.equal(raizPrincipal(r.raiz), r.raiz);
  assert.equal(raizPrincipal(ruta), r.raiz);
});

test("listarWorktrees omite el principal y da rama, bloqueo y desprendido", (t) => {
  const r = repo(t);
  crear(r, "uno");
  const dos = crear(r, "dos");
  git(r.raiz, "worktree", "lock", dos);
  const suelto = path.join(r.base, "trabajo", "suelto");
  git(r.raiz, "worktree", "add", "-q", "--detach", suelto, "main");
  const lista = listarWorktrees(r.raiz);
  assert.deepEqual(lista.map((w) => path.basename(w.ruta)).sort(), ["dos", "suelto", "uno"]);
  assert.equal(wt(r, "uno").rama, "claude/uno");
  assert.equal(wt(r, "uno").bloqueado, false);
  assert.equal(wt(r, "dos").bloqueado, true);
  assert.equal(wt(r, "suelto").rama, null);
});

test("pendientes por contenido: un cherry-pick con otro hash cuenta como integrado y --merged no lo ve", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const sha = comitear(ruta, "a.txt", "a\n");
  comitear(r.raiz, "otra.txt", "o\n"); // main avanza: el cherry-pick sale con otro hash
  assert.equal(mirar(r, "uno").pendientes.length, 1);
  assert.match(mirar(r, "uno").pendientes[0].asunto, /añade a\.txt/);
  git(r.raiz, "cherry-pick", sha);
  assert.equal(mirar(r, "uno").pendientes.length, 0);
  assert.equal(git(r.raiz, "branch", "--merged", "main", "--list", "claude/uno"), ""); // la causa del problema
});

test("un squash deja los commits «+» pero el árbol de main ya contiene la rama", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\n");
  comitear(ruta, "a.txt", "a\nb\n");
  escribir(r.raiz, "a.txt", "a\nb\n");
  git(r.raiz, "add", "a.txt");
  git(r.raiz, "commit", "-q", "-m", "squash");
  const e = mirar(r, "uno");
  assert.equal(e.pendientes.length, 2);
  assert.equal(e.contenidoEnMain, true);
  const otra = crear(r, "dos");
  comitear(otra, "z.txt", "z\n");
  assert.equal(mirar(r, "dos").contenidoEnMain, false);
  assert.equal(mirar(r, "dos").pendientes.length, 1);
});

test("cambios sin comitear e ignorados que no se regeneran; node_modules no cuenta", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  assert.deepEqual(mirar(r, "uno").sucios, []);
  assert.deepEqual(mirar(r, "uno").ignorados, []);
  escribir(ruta, "nuevo.txt", "x");
  fs.appendFileSync(path.join(ruta, "base.txt"), "cambio\n");
  escribir(ruta, "node_modules/p/i.js", "1");
  escribir(ruta, ".env.local", "SECRETO=1\n");
  const e = mirar(r, "uno");
  assert.equal(e.sucios.length, 2);
  assert.deepEqual(e.ignorados, [".env.local"]);
});

test("un ignorado idéntico al del principal no es propio del worktree", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(r.raiz, ".env.local", "IGUAL=1\n");
  escribir(ruta, ".env.local", "IGUAL=1\n");
  assert.deepEqual(mirar(r, "uno").ignorados, []);
  escribir(ruta, ".env.local", "DISTINTO=1\n");
  assert.deepEqual(mirar(r, "uno").ignorados, [".env.local"]);
});

test("eventos propios: los que no están en main por id; manuales aparte de los auto-capturados", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(r.raiz, ".projectmem/events.jsonl", `${evento("evt_a")}\n`);
  escribir(ruta, ".projectmem/events.jsonl",
    `${evento("evt_a")}\n${evento("evt_b", { type: "decision" })}\n${evento("evt_c", { auto_captured: true, capture_source: "git_post_commit" })}\n\n`);
  const e = mirar(r, "uno");
  assert.deepEqual(e.eventos.nuevos.map((x) => JSON.parse(x).id), ["evt_b", "evt_c"]);
  assert.equal(e.eventos.manuales, 1);
  assert.equal(e.eventos.auto, 1);
  assert.equal(mirar(r, "uno").eventos.total, 3);
});

test("un evento con el mismo resumen que uno de main no es propio aunque cambie el id (cherry-pick)", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(r.raiz, ".projectmem/events.jsonl", `${evento("evt_a", { summary: "New feature: feat: x", git_commit: "aaa" })}\n`);
  escribir(ruta, ".projectmem/events.jsonl",
    `${evento("evt_z", { summary: "New feature: feat: x", git_commit: "bbb", auto_captured: true })}\n${evento("evt_y", { auto_captured: true })}\n`);
  const e = mirar(r, "uno");
  assert.deepEqual(e.eventos.nuevos.map((x) => JSON.parse(x).id), ["evt_y"]);
  assert.equal(e.eventos.total, 2);
});

test("sin events.jsonl no hay eventos y una línea rota se conserva como propia", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  assert.deepEqual(mirar(r, "uno").eventos, { nuevos: [], manuales: 0, auto: 0, total: 0 });
  escribir(ruta, ".projectmem/events.jsonl", "esto no es json\n");
  const e = mirar(r, "uno");
  assert.deepEqual(e.eventos.nuevos, ["esto no es json"]);
  assert.equal(e.eventos.manuales, 1);
});

test("tmp_codex: archivos y bytes sin contar el lock; el lock se detecta", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  assert.deepEqual({ ...mirar(r, "uno").tmp, ultima: 0 }, { archivos: 0, bytes: 0, ultima: 0 });
  assert.equal(mirar(r, "uno").lock, false);
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  escribir(ruta, "tmp_codex/sub/otro.txt", "12345");
  escribir(ruta, "tmp_codex/.lanzar.lock", "1");
  const e = mirar(r, "uno");
  assert.equal(e.tmp.archivos, 2);
  assert.equal(e.tmp.bytes, 9);
  assert.equal(e.lock, true);
});

test("veredicto: solo es cerrable lo limpio, integrado, sin lock ni uso ni actividad", (t) => {
  const r = repo(t);
  crear(r, "uno");
  const base = mirar(r, "uno");
  assert.deepEqual(veredicto(base, { inactividadMin: 120 }), { cerrable: true, motivos: [] });
  const bloquea = (cambio, patron) => {
    const v = veredicto({ ...base, ...cambio }, { inactividadMin: 120 });
    assert.equal(v.cerrable, false);
    assert.match(v.motivos.join("\n"), patron);
  };
  bloquea({ pendientes: [{ hash: "abc", asunto: "x" }], contenidoEnMain: false }, /1 commits sin integrar por contenido/);
  bloquea({ contenidoEnMain: false }, /árbol de la rama no está en main \(¿integrada y revertida, o retocada después\?\)/);
  bloquea({ sucios: ["?? a"] }, /cambios sin comitear \(1\)/);
  bloquea({ ignorados: [".env.local"] }, /ignorados no regenerables: \.env\.local/);
  bloquea({ lock: true }, /\.lanzar\.lock/);
  bloquea({ bloqueado: true }, /git worktree lock/);
  bloquea({ rama: null }, /sin rama/);
  assert.deepEqual(veredicto({ ...base, rama: null, contenidoEnMain: false }, { inactividadMin: 120 }).motivos, ["HEAD desprendido (sin rama)"]);
  bloquea({ enUso: true }, /proceso/);
  bloquea({ enUso: null }, /no se pudo comprobar los procesos/);
  bloquea({ actividadMin: 5 }, /actividad hace 5 min/);
  bloquea({ actual: true }, /desde el que se ejecuta/);
  assert.equal(veredicto({ ...base, actividadMin: 120 }, { inactividadMin: 120 }).cerrable, true);
  assert.equal(veredicto({ ...base, actividadMin: 119 }, { inactividadMin: 120 }).cerrable, false);
  const arbol = { ...base, pendientes: [{ hash: "a", asunto: "x" }], contenidoEnMain: true };
  assert.deepEqual(veredicto(arbol, { inactividadMin: 120 }), { cerrable: true, motivos: [] }); // merge-tree manda
  // Una rama descartada por Dirección se cierra con commits pendientes, pero no con cambios, lock ni uso.
  const descartada = { ...base, pendientes: [{ hash: "a", asunto: "x" }], contenidoEnMain: false, disposicion: { estado: "descartada", motivo: "superada" } };
  assert.deepEqual(veredicto(descartada, { inactividadMin: 120 }), { cerrable: true, motivos: [] });
  assert.equal(veredicto({ ...descartada, sucios: ["?? a"] }, { inactividadMin: 120 }).cerrable, false);
  assert.equal(veredicto({ ...descartada, enUso: true }, { inactividadMin: 120 }).cerrable, false);
});

test("actividad reciente: la raíz, el git del worktree y tmp_codex cuentan; sin tocar, no", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  assert.ok(mirar(r, "uno", { ahora: Date.now() }).actividadMin < 1);
  assert.ok(mirar(r, "uno").actividadMin >= 23 * 60);
  const vieja = new Date(Date.now() - 48 * HORA);
  for (const f of [ruta, path.join(r.raiz, ".git", "worktrees", "uno", "HEAD"), path.join(r.raiz, ".git", "worktrees", "uno", "index"),
    path.join(r.raiz, ".git", "worktrees", "uno", "logs", "HEAD")]) fs.utimesSync(f, vieja, vieja);
  const e = mirar(r, "uno", { ahora: Date.now() });
  assert.ok(e.actividadMin >= 47 * 60, `actividad ${e.actividadMin}`);
  escribir(ruta, "tmp_codex/n.md", "x");
  assert.ok(mirar(r, "uno", { ahora: Date.now() }).actividadMin < 1);
});

test("en uso: un proceso con cwd dentro del worktree; sin lista no se sabe", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  assert.equal(mirar(r, "uno").enUso, false);
  assert.equal(mirar(r, "uno", { procesos: [path.join(ruta, "web")] }).enUso, true);
  assert.equal(mirar(r, "uno", { procesos: [ruta] }).enUso, true);
  assert.equal(mirar(r, "uno", { procesos: [`${ruta}-otro`, r.raiz] }).enUso, false);
  assert.equal(mirar(r, "uno", { procesos: null }).enUso, null);
});

test("estadoRamas marca el worktree desde el que se ejecuta y ensayar no cambia nada", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const [e] = estadoRamas(r.raiz, opciones({ cwdActual: path.join(ruta, "herramientas") }));
  assert.equal(e.actual, true);
  assert.equal(e.cerrable, false);
  assert.equal(estadoRamas(r.raiz, opciones())[0].cerrable, true);
});

test("cerrar sin --aplicar solo dice qué haría: no toca el disco", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  escribir(ruta, ".projectmem/events.jsonl", `${evento("evt_b")}\n`);
  const res = cerrarRamas(r.raiz, opciones());
  assert.equal(res.resultados.length, 1);
  assert.equal(res.resultados[0].hecho, false);
  assert.equal(fs.existsSync(ruta), true);
  assert.equal(git(r.raiz, "branch", "--list", "claude/uno").length > 0, true);
  assert.equal(fs.existsSync(archivo(r)), false);
  const texto = textoCierre(res, { aplicar: false });
  assert.match(texto, /ENSAYO/);
  assert.match(texto, /uno/);
  assert.match(texto, /archivaría tmp_codex \(1 archivos/);
  assert.match(texto, /archivaría 1 eventos propios/);
  assert.match(texto, /crearía la etiqueta archivo\/claude\/uno/);
  assert.match(texto, /retiraría el worktree y borraría claude\/uno/);
});

test("cerrar --aplicar archiva eventos y tmp_codex, retira el worktree y borra la rama", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  escribir(ruta, "node_modules/p/i.js", "1");
  escribir(ruta, ".projectmem/events.jsonl", `${evento("evt_a")}\n${evento("evt_b")}\n`);
  escribir(r.raiz, ".projectmem/events.jsonl", `${evento("evt_a")}\n`);
  const antesPrincipal = fs.readFileSync(path.join(r.raiz, ".projectmem/events.jsonl"), "utf8");
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(res.resultados[0].hecho, true);
  assert.equal(fs.existsSync(ruta), false);
  assert.equal(git(r.raiz, "branch", "--list", "claude/uno"), "");
  assert.equal(fs.readFileSync(path.join(archivo(r), "uno", "events-propios.jsonl"), "utf8"), `${evento("evt_b")}\n`);
  assert.equal(fs.readFileSync(path.join(r.raiz, ".projectmem/events.jsonl"), "utf8"), antesPrincipal); // nunca a mano en main
  const lista = execFileSync("tar", ["-tzf", path.join(archivo(r), "uno.tgz")], { encoding: "utf8" });
  assert.match(lista, /tmp_codex\/borrador\.md/);
  assert.match(textoCierre(res, { aplicar: true }), /cerrado: uno/);
});

test("idempotente: una segunda ejecución no cambia nada y un uno.tgz previo no se sobrescribe", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  fs.mkdirSync(archivo(r), { recursive: true });
  fs.writeFileSync(path.join(archivo(r), "uno.tgz"), "anterior");
  cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(fs.readFileSync(path.join(archivo(r), "uno.tgz"), "utf8"), "anterior");
  assert.equal(fs.existsSync(path.join(archivo(r), "uno.2.tgz")), true);
  const antes = fs.readdirSync(archivo(r)).sort();
  const otra = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.deepEqual(otra.resultados, []);
  assert.deepEqual(fs.readdirSync(archivo(r)).sort(), antes);
});

test("no cierra lo sucio, lo pendiente, lo bloqueado, el lock ni el worktree actual", (t) => {
  const r = repo(t);
  const sucio = crear(r, "sucio"); escribir(sucio, "x.txt", "x");
  const pend = crear(r, "pend"); comitear(pend, "p.txt", "p\n");
  const cand = crear(r, "cand"); git(r.raiz, "worktree", "lock", cand);
  const lock = crear(r, "lock"); escribir(lock, "tmp_codex/.lanzar.lock", "1");
  const actual = crear(r, "actual");
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true, cwdActual: actual }));
  assert.equal(res.resultados.some((x) => x.hecho), false);
  for (const slug of ["sucio", "pend", "cand", "lock", "actual"]) {
    assert.equal(fs.existsSync(path.join(r.base, "trabajo", slug)), true, slug);
    assert.equal(git(r.raiz, "branch", "--list", `claude/${slug}`).length > 0, true, slug);
  }
  assert.equal(fs.existsSync(archivo(r)), false);
});

test("un corte a mitad no pierde nada: tar falla, todo sigue y la repetición termina sin duplicar eventos", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  escribir(ruta, ".projectmem/events.jsonl", `${evento("evt_b")}\n`);
  const fallo = cerrarRamas(r.raiz, opciones({ aplicar: true, tar: () => { throw new Error("disco lleno"); } }));
  assert.equal(fallo.resultados[0].hecho, false);
  assert.match(fallo.resultados[0].error, /disco lleno/);
  assert.equal(fs.existsSync(ruta), true);
  assert.equal(git(r.raiz, "branch", "--list", "claude/uno").length > 0, true);
  assert.equal(fs.readdirSync(path.join(archivo(r), "uno")).some((n) => n.endsWith(".tmp")), false);
  assert.equal(fs.existsSync(path.join(archivo(r), "uno.tgz")), false);
  assert.match(textoCierre(fallo, { aplicar: true }), /FALLO uno: disco lleno/);
  cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(fs.existsSync(ruta), false);
  assert.equal(fs.readFileSync(path.join(archivo(r), "uno", "events-propios.jsonl"), "utf8"), `${evento("evt_b")}\n`);
});

test("un tgz ilegible no se da por bueno: no se borra nada", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true, tar: (args) => { if (args[0] === "-czf") fs.writeFileSync(args[1], "no es un tar"); else execFileSync("tar", args); } }));
  assert.equal(res.resultados[0].hecho, false);
  assert.equal(fs.existsSync(ruta), true);
  assert.equal(fs.existsSync(path.join(archivo(r), "uno.tgz")), false);
});

test("los eventos ya archivados no se duplican al volver a archivar", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  fs.mkdirSync(path.join(archivo(r), "uno"), { recursive: true });
  fs.writeFileSync(path.join(archivo(r), "uno", "events-propios.jsonl"), `${evento("evt_a")}\n`);
  escribir(ruta, ".projectmem/events.jsonl", `${evento("evt_a")}\n${evento("evt_b")}\n`);
  cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(fs.readFileSync(path.join(archivo(r), "uno", "events-propios.jsonl"), "utf8"), `${evento("evt_a")}\n${evento("evt_b")}\n`);
});

test("con una integración en curso no se cierra nada", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  fs.writeFileSync(bloqueoIntegracion(r.raiz), String(process.pid));
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(res.integrando, true);
  assert.deepEqual(res.resultados, []);
  assert.equal(fs.existsSync(ruta), true);
  assert.match(textoCierre(res, { aplicar: true }), /integración en curso/);
});

test("el cerrojo propio impide dos cierres a la vez y se recupera si su PID murió", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const cerrojo = path.join(r.raiz, ".git", "n8n-cerrando-ramas");
  fs.writeFileSync(cerrojo, String(process.pid));
  const ocupado = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(ocupado.ocupado, true);
  assert.equal(fs.existsSync(ruta), true);
  assert.match(textoCierre(ocupado, { aplicar: true }), /otro cierre en curso/);
  const muerto = spawnSync(process.execPath, ["-e", "process.stdout.write(String(process.pid))"], { encoding: "utf8" }).stdout;
  fs.writeFileSync(cerrojo, muerto);
  assert.equal(cerrarRamas(r.raiz, opciones({ aplicar: true })).ocupado, undefined);
  assert.equal(fs.existsSync(ruta), false);
  assert.equal(fs.existsSync(cerrojo), false);
});

test("un squash o un git apply cuyo árbol ya está en main se cierra aunque cherry vea «+»", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\n");
  comitear(ruta, "a.txt", "a\nb\n");
  escribir(r.raiz, "a.txt", "a\nb\n");
  git(r.raiz, "add", "a.txt"); git(r.raiz, "commit", "-q", "-m", "squash");
  assert.match(textoEstado(estadoRamas(r.raiz, opciones())), /integrada por árbol \(2 commits «\+» por cherry\)/);
  assert.equal(cerrarRamas(r.raiz, opciones({ aplicar: true })).resultados[0].hecho, true);
  assert.equal(fs.existsSync(ruta), false);
});

test("una rama cuyo cambio choca con main no es cerrable: merge-tree con conflicto", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "base.txt", "rama\n");
  escribir(r.raiz, "base.txt", "main\n");
  git(r.raiz, "add", "base.txt"); git(r.raiz, "commit", "-q", "-m", "otro");
  const e = mirar(r, "uno");
  assert.equal(e.contenidoEnMain, false);
  assert.equal(veredicto(e, { inactividadMin: 0 }).cerrable, false);
});

test("disposición de Dirección: la rama descartada se etiqueta, se archiva y solo entonces se borra", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const sha = comitear(ruta, "a.txt", "a\n");
  escribir(ruta, "tmp_codex/borrador.md", "hola");
  const sin = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(sin.resultados.length, 1);
  assert.equal(sin.resultados[0].hecho, false); // sin disposición no se toca
  const disposicion = { "claude/uno": { estado: "descartada", motivo: "superada" } };
  const ensayo = cerrarRamas(r.raiz, opciones({ disposicion }));
  assert.match(textoCierre(ensayo, { aplicar: false }), /etiqueta archivo\/claude\/uno/);
  assert.equal(git(r.raiz, "tag", "--list", "archivo/*"), "");
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true, disposicion }));
  assert.equal(res.resultados[0].hecho, true);
  assert.equal(git(r.raiz, "rev-parse", "archivo/claude/uno^{commit}"), sha);
  assert.equal(git(r.raiz, "branch", "--list", "claude/uno"), "");
  assert.equal(fs.existsSync(path.join(archivo(r), "uno.tgz")), true);
  assert.equal(fs.existsSync(ruta), false);
});

test("la etiqueta de archivo no pisa otra distinta: toma sufijo", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\n");
  git(r.raiz, "tag", "archivo/claude/uno", "main");
  const sha = git(ruta, "rev-parse", "HEAD");
  cerrarRamas(r.raiz, opciones({ aplicar: true, disposicion: { "claude/uno": "descartada" } }));
  assert.equal(git(r.raiz, "rev-parse", "archivo/claude/uno-2^{commit}"), sha);
});

test("una rama de la disposición sin worktree también se etiqueta y se borra", (t) => {
  const r = repo(t);
  git(r.raiz, "branch", "claude/huerfana", "main");
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true, disposicion: { "claude/huerfana": "aparcada", "claude/no-existe": "descartada" } }));
  assert.equal(git(r.raiz, "branch", "--list", "claude/huerfana"), "");
  assert.equal(git(r.raiz, "tag", "--list", "archivo/claude/huerfana"), "archivo/claude/huerfana");
  assert.deepEqual(res.resultados.map((x) => [x.rama, x.hecho]), [["claude/huerfana", true]]);
});

test("las ramas claude/ y codex/ sin worktree y ya integradas también se borran; las pendientes y las ajenas no", (t) => {
  const r = repo(t);
  git(r.raiz, "branch", "claude/vieja", "main");
  git(r.raiz, "branch", "codex/vieja", "main");
  git(r.raiz, "branch", "otra/ajena", "main");
  const tmp = crear(r, "pend");
  comitear(tmp, "p.txt", "p\n");
  git(r.raiz, "worktree", "remove", tmp);
  const ensayo = cerrarRamas(r.raiz, opciones());
  assert.deepEqual(ensayo.resultados.map((x) => x.rama).sort(), ["claude/vieja", "codex/vieja"]);
  assert.match(textoCierre(ensayo, { aplicar: false }), /borraría claude\/vieja/);
  assert.equal(git(r.raiz, "branch", "--list", "claude/vieja").length > 0, true);
  cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(git(r.raiz, "branch", "--list", "claude/vieja", "codex/vieja"), "");
  assert.equal(git(r.raiz, "branch", "--list", "claude/pend", "otra/ajena").split("\n").length, 2);
  assert.equal(git(r.raiz, "tag", "--list", "archivo/*").split("\n").sort().join(","), "archivo/claude/vieja,archivo/codex/vieja");
  assert.deepEqual(cerrarRamas(r.raiz, opciones({ aplicar: true })).resultados, []);
});

test("un worktree cuyo directorio desapareció se limpia y su rama integrada se borra", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  fs.rmSync(ruta, { recursive: true });
  const [e] = estadoRamas(r.raiz, opciones());
  assert.equal(e.existe, false);
  assert.equal(e.cerrable, true);
  assert.equal(cerrarRamas(r.raiz, opciones({ aplicar: true })).resultados[0].hecho, true);
  assert.equal(git(r.raiz, "worktree", "list", "--porcelain").includes("trabajo/uno"), false);
  assert.equal(git(r.raiz, "branch", "--list", "claude/uno"), "");
});

test("textoEstado: tamaños en KB y MB, HEAD suelto y disposición de Dirección", (t) => {
  const r = repo(t);
  const a = crear(r, "grande");
  escribir(a, "tmp_codex/a.bin", "x".repeat(2048));
  escribir(a, "tmp_codex/b.bin", "x".repeat(1.5 * 1048576 - 2048));
  const suelto = path.join(r.base, "trabajo", "suelto");
  git(r.raiz, "worktree", "add", "-q", "--detach", suelto, "main");
  const texto = textoEstado(estadoRamas(r.raiz, opciones({ disposicion: { "claude/grande": { estado: "aparcada", motivo: "lo dijo Dirección" } } })));
  assert.match(texto, /tmp_codex: 2 archivos, 1\.5 MB/);
  assert.match(texto, /suelto \(HEAD suelto\): abierto/);
  assert.match(texto, /disposición de Dirección: aparcada \(lo dijo Dirección\)/);
  escribir(a, "tmp_codex/b.bin", "x".repeat(1000));
  assert.match(textoEstado(estadoRamas(r.raiz, opciones())), /tmp_codex: 2 archivos, 3\.0 KB/);
});

test("eventos: se comparan por summary y type con los de main, no solo por el resumen", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(r.raiz, ".projectmem/events.jsonl", `${evento("evt_a", { summary: "misma", type: "note" })}\n`);
  escribir(ruta, ".projectmem/events.jsonl",
    `${evento("evt_b", { summary: "misma", type: "decision" })}\n${evento("evt_c", { summary: "misma", type: "note" })}\n${evento("evt_d", { summary: "otra", type: "note" })}\n`);
  assert.deepEqual(mirar(r, "uno").eventos.nuevos.map((x) => JSON.parse(x).id), ["evt_b", "evt_d"]);
});

test("registro de integración: lo que Dirección o integrar marcaron manda sobre cherry y merge-tree", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\nb\n");
  escribir(r.raiz, "a.txt", "a\nb\nc\n"); // main integró una versión retocada: ni cherry ni merge-tree la reconocen
  git(r.raiz, "add", "a.txt"); git(r.raiz, "commit", "-q", "-m", "versión retocada");
  const antes = mirar(r, "uno");
  assert.equal(antes.pendientes.length, 1);
  assert.equal(antes.contenidoEnMain, false);
  assert.equal(antes.registrada, false);
  assert.equal(veredicto(antes, { inactividadMin: 0 }).cerrable, false);
  const registro = registrarIntegracion(r.raiz, "claude/uno");
  assert.equal(registro.rama, "claude/uno");
  assert.equal(registro.punta, git(ruta, "rev-parse", "HEAD"));
  assert.equal(registro.main, git(r.raiz, "rev-parse", "HEAD"));
  const lineasRegistro = fs.readFileSync(path.join(r.raiz, "tmp_codex", "ramas-integradas.jsonl"), "utf8").trim().split("\n");
  assert.deepEqual(JSON.parse(lineasRegistro.at(-1)), registro);
  const despues = mirar(r, "uno");
  assert.equal(despues.registrada, true);
  assert.equal(veredicto(despues, { inactividadMin: 0 }).cerrable, true);
  assert.match(textoEstado(estadoRamas(r.raiz, opciones())), /integrada por registro \(main [0-9a-f]{7}\)/);
  comitear(ruta, "nuevo.txt", "n\n"); // la rama avanzó después de integrarse: el registro ya no la cubre
  assert.equal(mirar(r, "uno").registrada, false);
  assert.equal(cerrarRamas(r.raiz, opciones({ aplicar: true })).resultados[0].hecho, false);
});

test("registrarIntegracion se niega con una rama que no existe", (t) => {
  const r = repo(t);
  assert.throws(() => registrarIntegracion(r.raiz, "claude/no-existe"), /no existe/);
});

test("integrar deja escrito qué rama entró en qué commit de main", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const punta = comitear(ruta, "a.txt", "a\n");
  escribir(ruta, "sin-comitear.txt", "x"); // el worktree sigue abierto, el registro es lo que queda
  const res = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, true);
  const registro = JSON.parse(fs.readFileSync(path.join(r.raiz, "tmp_codex", "ramas-integradas.jsonl"), "utf8").trim());
  assert.equal(registro.rama, "claude/uno");
  assert.equal(registro.punta, punta);
  assert.equal(registro.main, git(r.raiz, "rev-parse", "HEAD"));
  assert.equal(res.registro.main, registro.main);
});

test("textoCierre: el texto exacto de cada caso, en ensayo y aplicado", () => {
  const res = { resultados: [
    { slug: "a", rama: "claude/a", cerrable: true, hecho: true, tip: "aaa111", etiqueta: "archivo/claude/a", tgz: "/x/a.tgz", motivos: [], acciones: [] },
    { slug: "b", rama: "claude/b", cerrable: true, hecho: false, error: "se rompió", motivos: [], acciones: [] },
    { slug: "c", rama: "claude/c", cerrable: true, hecho: false, motivos: [], acciones: ["hace uno", "hace dos"] },
    { slug: "d", rama: null, cerrable: false, hecho: false, motivos: ["m1", "m2"], acciones: [] },
    { slug: "e", rama: "claude/e", cerrable: true, hecho: true, tip: "eee555", motivos: [], acciones: [] },
  ] };
  assert.equal(textoCierre(res, { aplicar: true }), [
    "CIERRE",
    "cerrado: a (claude/a) punta aaa111, etiqueta archivo/claude/a, tmp_codex en /x/a.tgz",
    "FALLO b: se rompió",
    "cerraría c (claude/c):", "  - hace uno", "  - hace dos",
    "abierto d (HEAD suelto): m1; m2",
    "cerrado: e (claude/e) punta eee555",
    "5 worktrees; 2 cerrados; 1 abiertos",
  ].join("\n"));
  assert.match(textoCierre(res, { aplicar: false }), /^ENSAYO \(sin --aplicar no se toca nada\)\n/);
  assert.match(textoCierre(res, { aplicar: false }), /\n5 worktrees; 4 se cerrarían; 1 abiertos$/);
});

test("textoEstado: el texto exacto con árbol, disposición, tmp_codex y eventos", () => {
  const base = { slug: "x", rama: "claude/x", cerrable: true, motivos: [], pendientes: [], contenidoEnMain: false, registrada: false,
    disposicion: null, tmp: { archivos: 0, bytes: 0 }, eventos: { nuevos: [], manuales: 0, auto: 0 } };
  const lleno = { ...base, slug: "y", cerrable: false, motivos: ["algo"], pendientes: [{}, {}], contenidoEnMain: true,
    disposicion: { estado: "descartada", motivo: "" }, tmp: { archivos: 1, bytes: 1024 }, eventos: { nuevos: ["a", "b"], manuales: 1, auto: 1 } };
  assert.equal(textoEstado([base, lleno]), [
    "x (claude/x): cerrable",
    "y (claude/x): abierto", "  - algo", "  integrada por árbol (2 commits «+» por cherry)",
    "  disposición de Dirección: descartada", "  tmp_codex: 1 archivos, 1.0 KB", "  eventos propios: 2 (1 manuales, 1 auto)",
    "2 worktrees: 1 cerrables, 1 abiertos",
  ].join("\n"));
  const grande = { ...base, tmp: { archivos: 1, bytes: 1048576 } };
  assert.match(textoEstado([grande]), /tmp_codex: 1 archivos, 1\.0 MB/);
  assert.match(textoEstado([{ ...base, tmp: { archivos: 1, bytes: 1023 } }]), /1023 B/);
});

test("las acciones del ensayo son exactamente las que se harían, en orden", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\n");
  escribir(ruta, "tmp_codex/n.md", "123");
  escribir(ruta, ".projectmem/events.jsonl", `${evento("evt_a")}\n${evento("evt_b")}\n`);
  const [x] = cerrarRamas(r.raiz, opciones({ disposicion: { "claude/uno": "descartada" } })).resultados;
  assert.deepEqual(x.acciones, ["crearía la etiqueta archivo/claude/uno", "archivaría tmp_codex (1 archivos, 3 B)",
    "archivaría 2 eventos propios", "retiraría el worktree y borraría claude/uno"]);
  const [sin] = cerrarRamas(r.raiz, opciones()).resultados;
  assert.deepEqual(sin.acciones, []);
});

test("cerrar deja la etiqueta de archivo en toda rama que borra, sin carpeta de eventos si no hay y con la punta anotada", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const punta = git(ruta, "rev-parse", "HEAD");
  const otra = crear(r, "dos");
  comitear(otra, "z.txt", "z\n"); // pendiente: se queda
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  const uno = res.resultados.find((x) => x.slug === "uno");
  assert.equal(uno.tip, punta);
  assert.equal(uno.etiqueta, "archivo/claude/uno");
  assert.equal(git(r.raiz, "rev-parse", "archivo/claude/uno^{commit}"), punta);
  assert.equal(git(r.raiz, "tag", "--list"), "archivo/claude/uno");
  assert.equal(fs.existsSync(archivo(r)), false);
  const dos = res.resultados.find((x) => x.slug === "dos");
  assert.equal(dos.hecho, false);
  assert.deepEqual(dos.motivos, ["1 commits sin integrar por contenido"]);
  assert.equal(dos.error, undefined);
});

test("la etiqueta ya puesta en la misma punta se reutiliza; con otra distinta toma sufijo", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const sha = comitear(ruta, "a.txt", "a\n");
  git(r.raiz, "tag", "archivo/claude/uno", sha);
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true, disposicion: { "claude/uno": "descartada" } }));
  assert.equal(res.resultados[0].etiqueta, "archivo/claude/uno");
  assert.equal(res.resultados.length, 1);
  assert.equal(git(r.raiz, "tag", "--list"), "archivo/claude/uno");
});

test("integrar con otras ramas cerrables solo cierra la pedida", (t) => {
  const r = repo(t);
  const uno = crear(r, "uno");
  comitear(uno, "a.txt", "a\n");
  const dos = crear(r, "dos"); // ya integrada y limpia: la barrería cerrar, pero no integrar
  const res = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, true);
  assert.equal(fs.existsSync(dos), true);
  assert.equal(git(r.raiz, "branch", "--list", "claude/dos").length > 0, true);
  assert.equal(res.cierre.rama, "claude/uno");
});

test("integrar: cada negativa dice ok false y no deja el cerrojo puesto", (t) => {
  const r = repo(t);
  crear(r, "uno");
  const cerrojo = path.join(r.raiz, ".git", "n8n-cerrando-ramas");
  assert.equal(integrarRama(r.raiz, "claude/no-existe", opciones()).ok, false);
  fs.writeFileSync(bloqueoIntegracion(r.raiz), String(process.pid));
  assert.equal(integrarRama(r.raiz, "claude/uno", opciones()).ok, false);
  fs.rmSync(bloqueoIntegracion(r.raiz));
  fs.appendFileSync(path.join(r.raiz, "base.txt"), "sucio\n");
  assert.equal(integrarRama(r.raiz, "claude/uno", opciones()).ok, false);
  git(r.raiz, "checkout", "-q", "--", "base.txt");
  fs.writeFileSync(cerrojo, String(process.pid));
  const ocupado = integrarRama(r.raiz, "claude/uno", opciones());
  assert.deepEqual([ocupado.ok, ocupado.error], [false, "otro cierre en curso"]);
  fs.rmSync(cerrojo);
  git(r.raiz, "checkout", "-q", "-b", "otra");
  assert.equal(integrarRama(r.raiz, "claude/uno", opciones()).ok, false);
});

test("integrar un conflicto devuelve ok false", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "base.txt", "rama\n");
  escribir(r.raiz, "base.txt", "main\n");
  git(r.raiz, "add", "base.txt"); git(r.raiz, "commit", "-q", "-m", "otro");
  const res = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, false);
  assert.equal(res.integrados, undefined);
});

test("estadoRamas sin lista de procesos la pide al sistema (lsof) y sigue pudiendo cerrar", (t) => {
  const r = repo(t);
  crear(r, "uno");
  const [e] = estadoRamas(r.raiz, { ahora: antiguo(), cwdActual: "/" });
  assert.equal(e.enUso, false);
  assert.equal(e.cerrable, true);
  const [c] = cerrarRamas(r.raiz, { ahora: antiguo(), cwdActual: "/" }).resultados;
  assert.equal(c.cerrable, true);
});

test("lanzarCierre: el límite de espera es exactamente esperaMin minutos", (t) => {
  const r = repo(t);
  activar(r.raiz);
  const informe = path.join(r.raiz, "tmp_codex", "ramas-cierre-informe.jsonl");
  fs.mkdirSync(path.dirname(informe), { recursive: true });
  fs.writeFileSync(informe, "x");
  const marca = 1_800_000_000;
  fs.utimesSync(informe, marca, marca);
  let n = 0;
  const lanzar = () => { n += 1; return { on() { return this; }, unref() {} }; };
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 10, ahora: marca * 1000 + 10 * 60_000 - 1 }), false);
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 10, ahora: marca * 1000 + 10 * 60_000 }), true);
  assert.equal(n, 1);
});

test("eventos archivados: un id ya guardado no se repite aunque la línea cambie", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  fs.mkdirSync(path.join(archivo(r), "uno"), { recursive: true });
  fs.writeFileSync(path.join(archivo(r), "uno", "events-propios.jsonl"), `${evento("evt_a", { summary: "vieja" })}\n`);
  escribir(ruta, ".projectmem/events.jsonl", `${evento("evt_a", { summary: "nueva" })}\n${evento("evt_b")}\n`);
  cerrarRamas(r.raiz, opciones({ aplicar: true }));
  const ids = fs.readFileSync(path.join(archivo(r), "uno", "events-propios.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l).id);
  assert.deepEqual(ids, ["evt_a", "evt_b"]);
});

test("un bloqueo con motivo también cuenta como bloqueado", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  git(r.raiz, "worktree", "lock", "--reason", "en pruebas", ruta);
  assert.equal(wt(r, "uno").bloqueado, true);
});

test("tmp_codex: la última modificación es la más reciente de todo lo que contiene", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/viejo.txt", "1");
  escribir(ruta, "tmp_codex/sub/nuevo.txt", "2");
  const vieja = new Date(Date.now() - 48 * HORA);
  const reciente = new Date(Date.now() - 5 * HORA);
  fs.utimesSync(path.join(ruta, "tmp_codex", "viejo.txt"), vieja, vieja);
  fs.utimesSync(path.join(ruta, "tmp_codex", "sub", "nuevo.txt"), reciente, reciente);
  fs.utimesSync(path.join(ruta, "tmp_codex", "sub"), vieja, vieja);
  fs.utimesSync(path.join(ruta, "tmp_codex"), vieja, vieja);
  assert.ok(Math.abs(mirar(r, "uno").tmp.ultima - reciente.getTime()) < 1500);
  fs.utimesSync(path.join(ruta, "tmp_codex", "sub", "nuevo.txt"), vieja, vieja);
  const nuevaSub = new Date(Date.now() - 2 * HORA);
  fs.utimesSync(path.join(ruta, "tmp_codex", "sub"), nuevaSub, nuevaSub);
  assert.ok(Math.abs(mirar(r, "uno").tmp.ultima - nuevaSub.getTime()) < 1500);
});

test("registro: una línea rota o de otra rama no cubre la rama; el commit «-» con «+» en el asunto no cuenta", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const sha = comitear(ruta, "a.txt", "a\n", "añade a + b c");
  git(r.raiz, "config", "user.useConfigOnly", "false");
  comitear(r.raiz, "otra.txt", "o\n");
  git(r.raiz, "cherry-pick", sha);
  assert.equal(mirar(r, "uno").pendientes.length, 0); // la línea «- … + …» no es pendiente
  const dos = crear(r, "dos");
  const punta = comitear(dos, "z.txt", "z\n");
  fs.mkdirSync(path.join(r.raiz, "tmp_codex"), { recursive: true });
  const registro = path.join(r.raiz, "tmp_codex", "ramas-integradas.jsonl");
  fs.writeFileSync(registro, `no es json\n${JSON.stringify({ rama: "claude/otra", punta })}\n${JSON.stringify({ rama: "claude/dos", punta: "0".repeat(40) })}\n`);
  assert.equal(mirar(r, "dos").registrada, false);
  fs.appendFileSync(registro, `${JSON.stringify({ rama: "claude/dos", punta })}\n`);
  assert.equal(mirar(r, "dos").registrada, true);
});

test("procesosCwd ve el directorio de trabajo de este mismo proceso", () => {
  const lista = procesosCwd();
  assert.ok(Array.isArray(lista));
  assert.ok(lista.includes(fs.realpathSync(process.cwd())), "falta el cwd propio");
  assert.ok(lista.every((p) => p.startsWith("/")));
});

test("tmp_codex: un enlace simbólico no se sigue ni se cuenta", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/real.txt", "1234");
  fs.symlinkSync(r.raiz, path.join(ruta, "tmp_codex", "enlace"));
  const e = mirar(r, "uno");
  assert.equal(e.tmp.archivos, 1);
  assert.equal(e.tmp.bytes, 4);
});

test("leerDisposicion: sin motivo queda vacío y un valor nulo se rechaza", (t) => {
  const r = repo(t);
  const f = path.join(r.base, "d.json");
  fs.writeFileSync(f, JSON.stringify({ "claude/a": { estado: "descartada" } }));
  assert.deepEqual(leerDisposicion(f), { "claude/a": { estado: "descartada", motivo: "" } });
  fs.writeFileSync(f, JSON.stringify({ "claude/a": null }));
  assert.throws(() => leerDisposicion(f), /claude\/a/);
  fs.writeFileSync(f, "null");
  assert.throws(() => leerDisposicion(f), /tabla/);
});

test("integrar: el mensaje de conflicto nombra la rama y un resumen de git", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "base.txt", "rama\n");
  escribir(r.raiz, "base.txt", "main\n");
  git(r.raiz, "add", "base.txt"); git(r.raiz, "commit", "-q", "-m", "otro");
  const { error } = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.match(error, /^conflicto al aplicar claude\/uno en main \(abortado, main intacta\): \S/);
  assert.equal(fs.existsSync(path.join(r.raiz, ".git", "n8n-cerrando-ramas")), false); // suelta el cerrojo
});

test("leerDisposicion acepta cadenas y objetos, y rechaza lo que no es una tabla de ramas", (t) => {
  const r = repo(t);
  const f = path.join(r.base, "d.json");
  fs.writeFileSync(f, JSON.stringify({ "claude/a": "descartada", "claude/b": { estado: "aparcada", motivo: "x" } }));
  assert.deepEqual(leerDisposicion(f), { "claude/a": { estado: "descartada", motivo: "" }, "claude/b": { estado: "aparcada", motivo: "x" } });
  assert.deepEqual(leerDisposicion(path.join(r.base, "no-hay.json")), {});
  fs.writeFileSync(f, JSON.stringify({ "claude/a": "integrada" }));
  assert.throws(() => leerDisposicion(f), /descartada o aparcada/);
  fs.writeFileSync(f, "[]");
  assert.throws(() => leerDisposicion(f), /tabla/);
});

test("integrar aplica los commits pendientes en main y cierra la rama en la misma orden", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\n");
  comitear(ruta, "b.txt", "b\n");
  escribir(ruta, "tmp_codex/n.md", "x");
  const res = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, true, res.error);
  assert.equal(res.integrados.length, 2);
  assert.equal(fs.readFileSync(path.join(r.raiz, "b.txt"), "utf8"), "b\n");
  assert.equal(git(r.raiz, "log", "-n", "2", "--format=%s"), "añade b.txt\nañade a.txt");
  assert.equal(res.cierre.hecho, true);
  assert.equal(fs.existsSync(ruta), false);
  assert.equal(git(r.raiz, "branch", "--list", "claude/uno"), "");
  assert.equal(fs.existsSync(path.join(archivo(r), "uno.tgz")), true);
});

test("integrar con conflicto aborta el cherry-pick y no cierra nada", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "base.txt", "rama\n");
  escribir(r.raiz, "base.txt", "main\n");
  git(r.raiz, "add", "base.txt"); git(r.raiz, "commit", "-q", "-m", "otro");
  const antes = git(r.raiz, "rev-parse", "HEAD");
  const res = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, false);
  assert.match(res.error, /conflicto/);
  assert.equal(git(r.raiz, "rev-parse", "HEAD"), antes);
  assert.equal(git(r.raiz, "status", "--porcelain", "--untracked-files=no"), "");
  assert.equal(fs.existsSync(ruta), true);
});

test("integrar se niega si main no está limpio, no está en main, falta la rama o hay integración en curso", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  comitear(ruta, "a.txt", "a\n");
  assert.match(integrarRama(r.raiz, "claude/no-existe", opciones()).error, /no existe/);
  fs.appendFileSync(path.join(r.raiz, "base.txt"), "sucio\n");
  assert.match(integrarRama(r.raiz, "claude/uno", opciones()).error, /cambios sin comitear/);
  git(r.raiz, "checkout", "-q", "--", "base.txt");
  fs.writeFileSync(bloqueoIntegracion(r.raiz), String(process.pid));
  assert.match(integrarRama(r.raiz, "claude/uno", opciones()).error, /integración en curso/);
  fs.rmSync(bloqueoIntegracion(r.raiz));
  git(r.raiz, "checkout", "-q", "-b", "otra");
  assert.match(integrarRama(r.raiz, "claude/uno", opciones()).error, /main/);
  assert.equal(fs.existsSync(path.join(r.raiz, "a.txt")), false);
});

test("integrar una rama ya contenida en main solo la cierra; con el worktree sucio integra y la deja abierta", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const sha = comitear(ruta, "a.txt", "a\n");
  git(r.raiz, "cherry-pick", sha);
  const ya = integrarRama(r.raiz, "claude/uno", opciones({ inactividadMin: 0 }));
  assert.equal(ya.ok, true);
  assert.deepEqual(ya.integrados, []);
  assert.equal(fs.existsSync(ruta), false);
  const dos = crear(r, "dos");
  comitear(dos, "z.txt", "z\n");
  escribir(dos, "sin-comitear.txt", "x");
  const res = integrarRama(r.raiz, "claude/dos", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, true);
  assert.equal(res.cierre.hecho, false);
  assert.match(res.cierre.motivos.join(""), /cambios sin comitear/);
  assert.equal(fs.existsSync(dos), true);
});

test("textoEstado enseña por worktree lo que lo retiene y un resumen", (t) => {
  const r = repo(t);
  const a = crear(r, "libre");
  const b = crear(r, "ocupado"); comitear(b, "p.txt", "p\n"); escribir(b, "y.txt", "y"); escribir(b, "tmp_codex/n.md", "123");
  escribir(a, ".projectmem/events.jsonl", `${evento("evt_x")}\n`);
  const texto = textoEstado(estadoRamas(r.raiz, opciones()));
  assert.match(texto, /libre .*cerrable/);
  assert.match(texto, /ocupado .*abierto/);
  assert.match(texto, /1 commit.*sin integrar/);
  assert.match(texto, /tmp_codex: 1 archivos, 3 B/);
  assert.match(texto, /eventos propios: 1 \(1 manuales, 0 auto\)/);
  assert.match(texto, /2 worktrees: 1 cerrables, 1 abiertos/);
});

test("lanzarCierre arranca ramas.mjs aparte y como mucho una vez cada N minutos", (t) => {
  const r = repo(t);
  activar(r.raiz);
  const llamadas = [];
  const lanzar = (orden, args, opts) => { llamadas.push({ orden, args, opts }); return { on() { return this; }, unref() {} }; };
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 10 }), true);
  assert.equal(llamadas[0].orden, process.execPath);
  assert.deepEqual(llamadas[0].args.slice(1), ["cerrar", "--aplicar", "--informe", "--raiz", r.raiz]);
  assert.match(llamadas[0].args[0], /herramientas\/ramas\.mjs$/);
  assert.equal(llamadas[0].opts.detached, true);
  assert.equal(llamadas[0].opts.cwd, r.raiz);
  assert.equal(llamadas[0].opts.stdio, "ignore");
  const informe = path.join(r.raiz, "tmp_codex", "ramas-cierre-informe.jsonl");
  fs.mkdirSync(path.dirname(informe), { recursive: true });
  fs.writeFileSync(informe, "x");
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 10 }), false);
  assert.equal(llamadas.length, 1);
  const vieja = new Date(Date.now() - 11 * 60_000);
  fs.utimesSync(informe, vieja, vieja);
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 10 }), true);
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar: () => { throw new Error("sin spawn"); }, esperaMin: 0 }), false);
});

// Rama con un merge que aporta contenido propio (EVIL.txt): `git cherry` no ve los merges y main tiene A y B por cherry-pick.
function ramaConMerge(t, { conCherry = true } = {}) {
  const r = repo(t);
  git(r.raiz, "checkout", "-q", "-b", "lado");
  fs.writeFileSync(path.join(r.raiz, "b.txt"), "b\n");
  git(r.raiz, "add", "b.txt"); git(r.raiz, "commit", "-q", "-m", "lado b");
  const shaB = git(r.raiz, "rev-parse", "HEAD");
  git(r.raiz, "checkout", "-q", "main");
  const ruta = crear(r, "m");
  const shaA = comitear(ruta, "a.txt", "a\n");
  git(ruta, "merge", "--no-ff", "--no-commit", "lado");
  fs.writeFileSync(path.join(ruta, "EVIL.txt"), "propio\n");
  git(ruta, "add", "EVIL.txt");
  git(ruta, "commit", "-q", "-m", "merge con trabajo propio");
  if (conCherry) {
    comitear(r.raiz, "otra.txt", "o\n"); // main avanza: sin ello el cherry-pick repetiría el mismo hash
    git(r.raiz, "cherry-pick", shaA, shaB);
  }
  return { r, ruta };
}

// Rama cuyo patch entró en main por cherry-pick y main lo revirtió después (cherry da «-»; el árbol ya no lo tiene).
function ramaRevertida(t, { nueva = false } = {}) {
  const r = repo(t);
  const ruta = crear(r, "rv");
  const sha = comitear(ruta, "p.txt", "p\n");
  comitear(r.raiz, "otra.txt", "o\n"); // main avanza: sin ello el cherry-pick repetiría el mismo hash
  git(r.raiz, "cherry-pick", sha);
  git(r.raiz, "revert", "--no-edit", "HEAD");
  if (nueva) comitear(ruta, "q.txt", "q\n");
  return { r, ruta };
}

test("P1-1: una rama con un merge que aporta contenido propio no se da por integrada aunque cherry solo vea «-»", (t) => {
  const { r, ruta } = ramaConMerge(t);
  assert.equal(git(r.raiz, "cherry", "main", "claude/m").split("\n").filter((l) => l.startsWith("+")).length, 0);
  const e = mirar(r, "m");
  assert.equal(e.pendientes.length, 0);
  assert.equal(e.contenidoEnMain, false);
  const v = veredicto(e, { inactividadMin: 0 });
  assert.equal(v.cerrable, false);
  assert.match(v.motivos.join("\n"), /árbol de la rama no está en main/);
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  assert.equal(res.resultados.find((x) => x.rama === "claude/m").hecho, false);
  assert.equal(fs.existsSync(path.join(ruta, "EVIL.txt")), true);
  assert.equal(git(r.raiz, "branch", "--list", "claude/m").length > 0, true);
  assert.equal(git(r.raiz, "tag", "--list"), "");
});

test("P1-1: integrar se niega con merges propios sin integrar, no toca main, no registra y no cierra", (t) => {
  for (const conCherry of [true, false]) {
    const { r, ruta } = ramaConMerge(t, { conCherry });
    const antes = git(r.raiz, "rev-parse", "HEAD");
    const res = integrarRama(r.raiz, "claude/m", opciones({ inactividadMin: 0 }));
    assert.equal(res.ok, false);
    assert.match(res.error, /merges propios/);
    assert.equal(git(r.raiz, "rev-parse", "HEAD"), antes);
    assert.equal(fs.existsSync(path.join(r.raiz, "tmp_codex", "ramas-integradas.jsonl")), false);
    assert.equal(fs.existsSync(ruta), true);
    assert.equal(fs.existsSync(path.join(ruta, "EVIL.txt")), true);
  }
});

test("P2-3: lo integrado y luego revertido en main no cuenta como integrado, salvo disposición de Dirección", (t) => {
  const { r } = ramaRevertida(t);
  const e = mirar(r, "rv");
  assert.equal(e.pendientes.length, 0); // cherry da «-»: el patch está en la historia de main
  assert.equal(e.contenidoEnMain, false); // pero el árbol de main ya no lo tiene
  const v = veredicto(e, { inactividadMin: 0 });
  assert.equal(v.cerrable, false);
  assert.match(v.motivos.join(""), /árbol de la rama no está en main \(¿integrada y revertida/);
  const [d] = estadoRamas(r.raiz, opciones({ disposicion: { "claude/rv": { estado: "descartada", motivo: "se revirtió por su terna" } } }));
  assert.equal(d.cerrable, true);
});

test("P2-3: integrar aplica lo nuevo pero no registra ni cierra si el árbol sigue sin estar en main", (t) => {
  const { r, ruta } = ramaRevertida(t, { nueva: true });
  const res = integrarRama(r.raiz, "claude/rv", opciones({ inactividadMin: 0 }));
  assert.equal(res.ok, false);
  assert.equal(res.integrados.length, 1);
  assert.match(res.error, /sigue sin estar en main/);
  assert.equal(fs.readFileSync(path.join(r.raiz, "q.txt"), "utf8"), "q\n");
  assert.equal(fs.existsSync(path.join(r.raiz, "tmp_codex", "ramas-integradas.jsonl")), false);
  assert.equal(fs.existsSync(ruta), true);
});

test("P2-1: una rama sin worktree cuya punta avanza durante el cierre no se borra", (t) => {
  const r = repo(t);
  git(r.raiz, "branch", "claude/h", "main");
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/n.md", "x"); // obliga a llamar a tar antes de llegar a la rama sin worktree
  let nuevo = null;
  const tar = (args) => {
    execFileSync("tar", args, { stdio: "ignore" });
    if (args[0] !== "-czf") return;
    nuevo = git(r.raiz, "commit-tree", "-p", "claude/h", "-m", "avanza", git(r.raiz, "rev-parse", "claude/h^{tree}"));
    git(r.raiz, "update-ref", "refs/heads/claude/h", nuevo);
  };
  const h = cerrarRamas(r.raiz, opciones({ aplicar: true, tar })).resultados.find((x) => x.rama === "claude/h");
  assert.equal(h.hecho, false);
  assert.match(h.error, /claude\/h/);
  assert.equal(git(r.raiz, "rev-parse", "claude/h"), nuevo);
});

test("P2-1: una rama que gana un worktree durante el cierre no se borra (update-ref no lo impediría)", (t) => {
  const r = repo(t);
  git(r.raiz, "branch", "claude/h", "main");
  const ruta = crear(r, "uno");
  escribir(ruta, "tmp_codex/n.md", "x");
  const nuevoWt = path.join(r.base, "trabajo", "nuevo");
  const tar = (args) => {
    execFileSync("tar", args, { stdio: "ignore" });
    if (args[0] === "-czf") git(r.raiz, "worktree", "add", "-q", nuevoWt, "claude/h");
  };
  const h = cerrarRamas(r.raiz, opciones({ aplicar: true, tar })).resultados.find((x) => x.rama === "claude/h");
  assert.equal(h.hecho, false);
  assert.match(h.error, /tiene un worktree/);
  assert.equal(fs.existsSync(nuevoWt), true);
  assert.equal(git(r.raiz, "branch", "--list", "claude/h").length > 0, true);
});

test("P2-2: el informe se añade como jsonl con fecha, sin sobrescribir, con la rama y el sha de lo cerrado", (t) => {
  const r = repo(t);
  escribir(crear(r, "uno"), "tmp_codex/n.md", "x");
  git(r.raiz, "branch", "claude/h", "main");
  const tipH = git(r.raiz, "rev-parse", "claude/h");
  const res = cerrarRamas(r.raiz, opciones({ aplicar: true }));
  anotarInforme(r.raiz, res, { aplicar: true, fecha: "2026-12-19T03:00:00.000Z" });
  anotarInforme(r.raiz, { resultados: [{ slug: "x", rama: "claude/x", cerrable: true, hecho: false, error: "se rompió" }, { slug: "y", rama: "claude/y", cerrable: false, hecho: false }], ocupado: true }, { aplicar: true });
  const lineas = fs.readFileSync(path.join(r.raiz, "tmp_codex", "ramas-cierre-informe.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  anotarInforme(r.raiz, { integrando: true, resultados: [] }, { aplicar: false });
  assert.deepEqual(fs.readFileSync(path.join(r.raiz, "tmp_codex", "ramas-cierre-informe.jsonl"), "utf8").trim().split("\n").slice(2).map((l) => { const x = JSON.parse(l); return [x.integrando, x.ocupado, x.aplicar]; }), [[true, false, false]]);
  assert.equal(lineas.length, 2);
  assert.equal(lineas[0].fecha, "2026-12-19T03:00:00.000Z");
  assert.equal(lineas[0].aplicar, true);
  assert.equal(lineas[0].ocupado, false);
  assert.deepEqual(lineas[0].cerrados.map((c) => c.rama).sort(), ["claude/h", "claude/uno"]);
  const h = lineas[0].cerrados.find((c) => c.rama === "claude/h");
  assert.equal(h.tip, tipH);
  assert.equal(h.etiqueta, "archivo/claude/h");
  assert.equal(lineas[0].abiertos, 0);
  assert.equal(lineas[0].integrando, false);
  assert.match(lineas[0].cerrados.find((c) => c.rama === "claude/uno").tgz, /uno\.tgz$/);
  assert.equal(lineas[0].cerrados.find((c) => c.rama === "claude/uno").slug, "uno");
  assert.match(lineas[1].fecha, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  assert.equal(lineas[1].ocupado, true);
  assert.deepEqual(lineas[1].fallos, [{ slug: "x", rama: "claude/x", error: "se rompió" }]);
  assert.equal(lineas[1].abiertos, 1);
});

test("P3-1: lanzarCierre pasa las sesiones al cierre y engancha el evento error del hijo", (t) => {
  const r = repo(t);
  activar(r.raiz);
  const llamadas = [];
  const eventos = [];
  const lanzar = (orden, args) => {
    llamadas.push(args);
    return { on(evento, fn) { eventos.push([evento, typeof fn]); return this; }, unref() {} };
  };
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, sesiones: ["/a/b", undefined, "/a/b", "", "/c"] }), true);
  assert.deepEqual(llamadas[0].slice(1), ["cerrar", "--aplicar", "--informe", "--raiz", r.raiz, "--sesion", "/a/b", "--sesion", "/c"]);
  assert.deepEqual(eventos, [["error", "function"]]);
});

test("P3-1: un fallo asíncrono del spawn no tumba el proceso del gancho", (t) => {
  const r = repo(t);
  activar(r.raiz);
  const guion = `import { spawn } from "node:child_process";
    import { lanzarCierre } from ${JSON.stringify(new URL("./ramas.mjs", import.meta.url).href)};
    const lanzado = lanzarCierre({ raiz: process.argv[1], esperaMin: 0, lanzar: (orden, args, opciones) => spawn("/no/existe/binario-xyz", args, opciones) });
    console.log(lanzado); setTimeout(() => process.exit(0), 800);`;
  const hijo = spawnSync(process.execPath, ["--input-type=module", "-e", guion, r.raiz], { encoding: "utf8", env: ENTORNO });
  assert.equal(hijo.status, 0, hijo.stderr);
  assert.equal(hijo.stdout.trim(), "true");
});

test("P3-3: assume-unchanged y skip-worktree ocultan cambios a status pero cuentan como sucios", (t) => {
  const r = repo(t);
  for (const [slug, orden, letra] of [["ocultoa", "--assume-unchanged", "h"], ["ocultob", "--skip-worktree", "S"]]) {
    const ruta = crear(r, slug);
    git(ruta, "update-index", orden, "base.txt");
    fs.appendFileSync(path.join(ruta, "base.txt"), "cambio oculto\n");
    assert.equal(git(ruta, "status", "--porcelain"), ""); // status no lo ve
    const e = mirar(r, slug);
    assert.equal(e.sucios.length, 1);
    assert.equal(e.sucios[0], `${letra} (oculto a git status) base.txt`);
    assert.equal(veredicto(e, { inactividadMin: 0 }).cerrable, false);
  }
});

test("P3-3: un .env* dentro de un directorio regenerable sigue siendo del worktree", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  escribir(ruta, "node_modules/p/.env.local", "SECRETO=1\n");
  escribir(ruta, "node_modules/p/index.js", "1"); // regenerable: no cuenta
  assert.deepEqual(mirar(r, "uno").ignorados, ["node_modules/p/.env.local"]);
  escribir(r.raiz, "node_modules/p/.env.local", "SECRETO=1\n"); // idéntico al del principal: no es propio
  assert.deepEqual(mirar(r, "uno").ignorados, []);
  // Las plantillas copiadas a un sandbox y lo que ya archiva tmp_codex no son secretos del worktree.
  escribir(ruta, ".stryker-tmp/sandbox-x/.env.example", "A=\n");
  escribir(ruta, "node_modules/q/.env.template", "A=\n");
  escribir(ruta, "tmp_codex/salidas/s/.env", "A=1\n");
  assert.deepEqual(mirar(r, "uno").ignorados, []);
  escribir(ruta, ".stryker-tmp/sandbox-x/web/.env.production", "A=1\n");
  assert.deepEqual(mirar(r, "uno").ignorados, [".stryker-tmp/sandbox-x/web/.env.production"]);
});

test("P3-4: el worktree de la sesión se protege por cualquiera de las rutas de sesión que se den", (t) => {
  const r = repo(t);
  const a = crear(r, "a");
  const b = crear(r, "b");
  crear(r, "c");
  const lista = estadoRamas(r.raiz, opciones({ cwdActual: ["/otro", path.join(a, "src"), b] }));
  assert.deepEqual(lista.filter((e) => e.actual).map((e) => e.slug).sort(), ["a", "b"]);
});

test("P3-2: con un cerrojo huérfano, varios procesos a la vez no actúan dos a la vez", async (t) => {
  const guion = `import { cerrarRamas } from ${JSON.stringify(new URL("./ramas.mjs", import.meta.url).href)};
    const res = cerrarRamas(process.argv[1], { aplicar: true, ahora: Date.now() + 86400000, procesos: [], cwdActual: "/" });
    console.log(JSON.stringify({ hechos: res.resultados.filter((x) => x.hecho).length, errores: res.resultados.filter((x) => x.error).length }));`;
  for (let ronda = 0; ronda < 6; ronda += 1) {
    const r = repo(t);
    const ruta = crear(r, "uno");
    escribir(ruta, "tmp_codex/n.md", "x");
    const muerto = spawnSync(process.execPath, ["-e", "process.stdout.write(String(process.pid))"], { encoding: "utf8" }).stdout;
    fs.writeFileSync(path.join(r.raiz, ".git", "n8n-cerrando-ramas"), muerto);
    const salidas = await Promise.all(Array.from({ length: 12 }, () => new Promise((resolve) => {
      const hijo = spawn(process.execPath, ["--input-type=module", "-e", guion, r.raiz], { env: ENTORNO });
      let salida = "";
      hijo.stdout.on("data", (d) => { salida += d; });
      hijo.on("close", (codigo) => resolve({ codigo, salida }));
    })));
    const datos = salidas.map((s) => (s.salida.trim() ? JSON.parse(s.salida) : { hechos: 0, errores: 0 }));
    assert.deepEqual(salidas.map((s) => s.codigo), Array(12).fill(0), `ronda ${ronda}`);
    assert.ok(datos.reduce((n, d) => n + d.hechos, 0) <= 1, `ronda ${ronda}: dos procesos actuaron a la vez`);
    assert.equal(datos.reduce((n, d) => n + d.errores, 0), 0, `ronda ${ronda}: un proceso falló a medias`);
  }
});

test("interruptor: sin tmp_codex/ramas-auto.on en el principal el gancho no lanza nada; con él, sí", (t) => {
  const r = repo(t);
  const llamadas = [];
  const lanzar = (orden, args) => { llamadas.push(args); return { on() { return this; }, unref() {} }; };
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 0 }), false);
  assert.equal(llamadas.length, 0);
  assert.equal(fs.existsSync(path.join(r.raiz, "tmp_codex")), false); // ni siquiera crea nada
  activar(r.raiz);
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 0 }), true);
  assert.equal(llamadas.length, 1);
  fs.rmSync(path.join(r.raiz, "tmp_codex", "ramas-auto.on"));
  assert.equal(lanzarCierre({ raiz: r.raiz, lanzar, esperaMin: 0 }), false); // quitarlo lo apaga
  assert.equal(llamadas.length, 1);
});

test("las pruebas corren fuera de cualquier repo: un spawn con el cwd heredado no puede alcanzar el real", () => {
  assert.notEqual(spawnSync("git", ["rev-parse", "--git-dir"], { cwd: process.cwd(), env: ENTORNO }).status, 0);
  const hijo = spawnSync(process.execPath, ["-e", "process.stdout.write(process.cwd())"], { encoding: "utf8" });
  assert.notEqual(spawnSync("git", ["rev-parse", "--git-dir"], { cwd: hijo.stdout, env: ENTORNO }).status, 0);
});

test("CLI: --raiz inyecta la raíz y no depende del cwd; sin ella y sin repo en el cwd no hace nada", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const correr = (...args) => spawnSync(process.execPath, [RAMAS_MJS, ...args], { encoding: "utf8", env: ENTORNO }); // cwd de las pruebas: sin repo
  const con = correr("cerrar", "--raiz", r.raiz, "--inactividad-min", "0");
  assert.equal(con.status, 0, con.stderr);
  assert.match(con.stdout, /cerraría uno \(claude\/uno\)/);
  const sin = correr("cerrar", "--aplicar", "--informe", "--inactividad-min", "0");
  assert.notEqual(sin.status, 0);
  assert.equal(fs.existsSync(ruta), true);
  assert.equal(fs.existsSync(path.join(r.raiz, "tmp_codex", "ramas-cierre-informe.jsonl")), false);
  assert.notEqual(correr("cerrar", "--aplicar", "--raiz", "/no/existe/ramas-xyz").status, 0);
});

test("CLI: --sesion protege el worktree de la sesión y --informe añade una línea por ejecución", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const correr = (...args) => spawnSync(process.execPath, [RAMAS_MJS, ...args], { cwd: r.raiz, encoding: "utf8", env: ENTORNO });
  const estado = correr("estado", "--sesion", path.join(ruta, "web"), "--inactividad-min", "0");
  assert.equal(estado.status, 0, estado.stderr);
  assert.match(estado.stdout, /es el worktree desde el que se ejecuta/);
  const cerrar = correr("cerrar", "--aplicar", "--informe", "--inactividad-min", "0");
  assert.equal(cerrar.status, 0, cerrar.stderr);
  const informe = path.join(r.raiz, "tmp_codex", "ramas-cierre-informe.jsonl");
  assert.equal(fs.readFileSync(informe, "utf8").trim().split("\n").length, 1);
  assert.equal(correr("cerrar", "--aplicar", "--informe", "--inactividad-min", "0").status, 0);
  const lineas = fs.readFileSync(informe, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(lineas.length, 2);
  assert.equal(lineas[0].cerrados[0].rama, "claude/uno");
  assert.match(lineas[0].cerrados[0].tip, /^[0-9a-f]{40}$/);
  assert.deepEqual(lineas[1].cerrados, []);
});

test("CLI: --help, estado y cerrar en ensayo sobre un repo desechable", (t) => {
  const r = repo(t);
  const ruta = crear(r, "uno");
  const correr = (...args) => spawnSync(process.execPath, [RAMAS_MJS, ...args], { cwd: ruta, encoding: "utf8", env: ENTORNO });
  const ayuda = correr("--help");
  assert.equal(ayuda.status, 0);
  assert.match(ayuda.stdout, /ramas\.mjs estado/);
  const estado = correr("estado", "--inactividad-min", "0");
  assert.equal(estado.status, 0, estado.stderr);
  assert.match(estado.stdout, /uno/);
  assert.match(estado.stdout, /desde el que se ejecuta/); // se ejecuta dentro de «uno»
  const cerrar = correr("cerrar", "--inactividad-min", "0");
  assert.equal(cerrar.status, 0, cerrar.stderr);
  assert.match(cerrar.stdout, /ENSAYO/);
  assert.equal(fs.existsSync(ruta), true);
  const mal = correr("tonteria");
  assert.equal(mal.status, 2);
  const marcar = correr("marcar", "claude/uno");
  assert.equal(marcar.status, 0, marcar.stderr);
  assert.equal(JSON.parse(marcar.stdout).rama, "claude/uno");
  assert.equal(correr("marcar").status, 2);
  assert.equal(correr("marcar", "claude/no-existe").status, 1);
  assert.equal(correr("integrar").status, 2);
  assert.equal(correr("cerrar", "--inactividad-min", "x").status, 2);
});
