import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const raiz = fileURLToPath(new URL("../../", import.meta.url));
const usuario = (content) => ({ type: "user", message: { role: "user", content } });
const mensajeAdvisor = (bloque) => ({ type: "assistant", message: { role: "assistant", content: [bloque] } });
const invocacion = (id = "srvtoolu_prueba") =>
  mensajeAdvisor({ type: "server_tool_use", name: "advisor", id, input: {} });
const respuestaAdvisor = (tool_use_id = "srvtoolu_prueba", content = {
  type: "advisor_redacted_result", encrypted_content: "contenido-sintético",
}) => mensajeAdvisor({ type: "advisor_tool_result", tool_use_id, content });
const consulta = [invocacion(), respuestaAdvisor()];
const turno = usuario("Interpreta el resultado");
const notificacion = usuario("<task-notification>\n<task-id>prueba</task-id>\n<status>completed</status>\n</task-notification>");
const feedbackStop = {
  ...usuario("Stop hook feedback:\nFalta documentar el cambio."),
  isMeta: true, rowSource: "hook", hookKinds: ["ProjectHookText"],
};
const adjuntoStop = {
  type: "attachment",
  attachment: { type: "hook_blocking_error", hookName: "Stop", hookEvent: "Stop", hookKinds: ["ProjectHookText"] },
};
const resumenStop = { type: "system", subtype: "stop_hook_summary" };
const orden = (command, id = "toolu_prueba", name = "Bash") => ({
  type: "assistant",
  message: { content: [{ type: "tool_use", id, name, input: { command } }] },
});
const salidaOrden = (id = "toolu_prueba", is_error = false) => ({
  type: "user",
  message: { content: [{ type: "tool_result", tool_use_id: id, content: "salida de prueba", is_error }] },
});
const jsonl = (...filas) => filas.map((fila) => typeof fila === "string" ? fila : JSON.stringify(fila)).join("\n");
const bash = (command) => ({ tool_name: "Bash", tool_input: { command, run_in_background: true } });
const entornoGit = { ...process.env };
for (const variable of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR"]) {
  delete entornoGit[variable];
}

function sesion(t) {
  const salida = path.join(raiz, "tmp_codex/salidas");
  mkdirSync(salida, { recursive: true });
  const dir = mkdtempSync(path.join(salida, "advisor-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const transcript_path = path.join(dir, "transcripcion.jsonl");
  return {
    dir,
    transcripcion: (...filas) => writeFileSync(transcript_path, jsonl(...filas)),
    gancho(accion, entrada, datos = {}, env = entornoGit) {
      const r = spawnSync(process.execPath, ["herramientas/gancho.mjs", accion], {
        cwd: raiz,
        env: { ...env, HOME: dir },
        input: JSON.stringify({ cwd: raiz, transcript_path, session_id: "sesion-prueba", ...entrada, ...datos }),
        encoding: "utf8",
      });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : undefined;
    },
  };
}

test("una invocación del advisor sin respuesta no acredita la consulta", async () => {
  const { estadoAdvisor } = await import("./advisor.mjs");
  assert.deepEqual(estadoAdvisor(jsonl(turno, invocacion())), { vigente: false, timestamp: null, ordenVista: false, ultimaConsulta: null });
});

test("el resultado de error del advisor no acredita la consulta ni reinicia el contador", async () => {
  const { estadoAdvisor } = await import("./advisor.mjs");
  const error = respuestaAdvisor("srvtoolu_fallo", {
    type: "advisor_tool_result_error", error_code: "unavailable",
  });
  assert.deepEqual(estadoAdvisor(jsonl(turno, invocacion("srvtoolu_fallo"), error)),
    { vigente: false, timestamp: null, ordenVista: false, ultimaConsulta: null });
  assert.deepEqual(estadoAdvisor(jsonl(turno, invocacion(), respuestaAdvisor("srvtoolu_ajeno"))),
    { vigente: false, timestamp: null, ordenVista: false, ultimaConsulta: null });
  assert.deepEqual(estadoAdvisor(jsonl(turno, ...consulta, turno, invocacion("srvtoolu_fallo"), error)),
    { vigente: false, timestamp: null, ordenVista: false, ultimaConsulta: "srvtoolu_prueba" });
  assert.deepEqual(estadoAdvisor(jsonl(turno, ...consulta)), { vigente: true, timestamp: null, ordenVista: false, ultimaConsulta: "srvtoolu_prueba" });
});

test("la consulta caduca tras texto o notificación y se renueva tras el resultado", async () => {
  const { advisorVigente: vigente } = await import("./advisor.mjs");
  assert.equal(vigente(jsonl(turno)), false);
  assert.equal(vigente(jsonl(...consulta, turno)), false);
  assert.equal(vigente(jsonl(turno, ...consulta, notificacion)), false);
  assert.equal(vigente(jsonl(turno, notificacion, ...consulta, "{rota")), true);
});

test("el feedback interno de Stop conserva la vigencia del advisor", async () => {
  const { advisorVigente: vigente } = await import("./advisor.mjs");
  assert.equal(vigente(jsonl(turno, ...consulta, resumenStop, feedbackStop, adjuntoStop)), true);
  assert.equal(vigente(jsonl(turno, resumenStop, feedbackStop, adjuntoStop)), false);
  assert.equal(vigente(jsonl(turno, ...consulta, usuario("Stop hook feedback: lo escribí yo"))), false);
});

const ordenesConResultado = [
  "pnpm verificar --flag",
  "pnpm eval --caso 3",
  "cd . && pnpm test",
  "pnpm mutar",
  "node ./herramientas/verificar.mjs",
  "node herramientas/pesado.mjs ejecutar -- pnpm test",
];
for (const command of ordenesConResultado) {
  test(`solo el resultado Bash correspondiente a ${command} hace caducar la consulta`, async () => {
    const { advisorVigente: vigente } = await import("./advisor.mjs");
    assert.equal(vigente(jsonl(turno, orden(command), ...consulta, salidaOrden("toolu_otra"))), true);
    assert.equal(vigente(jsonl(turno, orden(command), ...consulta, salidaOrden())), false);
    assert.equal(vigente(jsonl(turno, ...consulta, orden(command), salidaOrden(undefined, true))), false);
    assert.equal(vigente(jsonl(turno, orden(command), salidaOrden(), ...consulta)), true);
  });
}

test("un resultado de otra herramienta o de un Bash ordinario conserva la consulta", async () => {
  const { advisorVigente: vigente } = await import("./advisor.mjs");
  assert.equal(vigente(jsonl(orden("pnpm eval", "toolu_read", "Read"), orden('echo "pnpm eval"'), ...consulta,
    salidaOrden("toolu_read"), salidaOrden())), true);
});

test("D32 protege eval y lanzamiento, y reconoce advisor después del último mensaje", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (const command of ["pnpm eval --caso 3", "cd . && node herramientas/codex.mjs lanzar T01"]) {
    assert.match(s.gancho("bash", bash(command))?.permissionDecisionReason ?? "", /D32: consulta antes al advisor/);
  }
  s.transcripcion(...consulta, turno);
  assert.equal(s.gancho("bash", bash("pnpm eval"))?.permissionDecision, "deny");
  s.transcripcion(turno, ...consulta, notificacion);
  assert.equal(s.gancho("bash", bash("pnpm eval"))?.permissionDecision, "deny");
  s.transcripcion(turno, ...consulta, orden("pnpm verificar"), salidaOrden());
  assert.equal(s.gancho("herramienta", bash("pnpm eval"))?.permissionDecision, "deny");
  s.transcripcion(turno, notificacion, ...consulta, feedbackStop, "{rota");
  assert.equal(s.gancho("bash", bash("pnpm eval")), undefined);
  s.transcripcion(turno);
  assert.equal(s.gancho("bash", bash('echo "pnpm eval"')), undefined);
});

test("D32 protege Edit y Write sobre decisiones y prerregistro", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (const [tool_name, file_path] of [["Edit", path.join(raiz, "docs/DECISIONES.md")], ["Write", "./eval/PRERREGISTRO.md"]]) {
    const r = s.gancho("herramienta", { tool_name, tool_input: { file_path } });
    assert.equal(r?.permissionDecision, "deny");
    assert.match(r.permissionDecisionReason, /D32: consulta antes al advisor/);
  }
});

for (const tool_name of ["Edit", "Write", "MultiEdit", "NotebookEdit"]) {
  test(`D32 normaliza rutas protegidas absolutas para ${tool_name}`, (t) => {
    const s = sesion(t);
    s.transcripcion(usuario("hola"));
    const principal = path.resolve(raiz, "..", path.basename(s.dir));
    const bin = path.join(s.dir, "bin");
    mkdirSync(bin);
    writeFileSync(path.join(bin, "git"), `#!/bin/sh
[ "$*" = "--no-optional-locks worktree list --porcelain -z" ] || exit 2
printf 'worktree %s\\000HEAD 0000000000000000000000000000000000000000\\000branch refs/heads/main\\000\\000' "$RAIZ_PRINCIPAL"
`, { mode: 0o755 });
    const env = { ...entornoGit, PATH: `${bin}:${entornoGit.PATH}`, RAIZ_PRINCIPAL: principal };
    const campo = tool_name === "NotebookEdit" ? "notebook_path" : "file_path";
    const escritura = (ruta) => s.gancho("herramienta", { tool_name, tool_input: { [campo]: ruta } }, {}, env);
    for (const base of new Set([principal, path.resolve(raiz)])) {
      for (const ruta of ["docs/DECISIONES.md", "docs/evidencia/sub/caso.md", "eval/PRERREGISTRO.md",
        "herramientas/lib/x.mjs", ".codex/config.toml"]) { // 14/12: también herramientas y configuración de Codex
        const r = escritura(path.join(base, ruta));
        assert.equal(r?.permissionDecision, "deny", ruta);
        assert.match(r.permissionDecisionReason, /D32: consulta antes al advisor/);
      }
    }
    assert.equal(escritura(path.join(s.dir, "docs/DECISIONES.md"))?.permissionDecision, undefined);
    assert.equal(escritura(path.join(principal, "docs/evidencia-ajena/caso.md"))?.permissionDecision, undefined);
    assert.equal(escritura(path.join(principal, "herramientas-ajenas/x.mjs"))?.permissionDecision, undefined);
    s.transcripcion(turno, ...consulta);
    assert.equal(escritura(path.join(principal, "docs/DECISIONES.md"))?.permissionDecision, undefined);
  });
}

test("transcripción ausente produce aviso y permite trabajar", (t) => {
  const s = sesion(t);
  for (const datos of [{}, { transcript_path: null }]) {
    const r = s.gancho("bash", bash("pnpm eval"), datos);
    assert.equal(r?.permissionDecision, undefined);
    assert.match(r?.additionalContext ?? "", /transcripci[oó]n/i);
  }
});

const acciones = ["Bash", "Edit", "Write", "MultiEdit", "NotebookEdit", "Agent"];
const permitidas = ["Read", "Grep", "Glob", "ctx_search", "mcp__context_mode__ctx_search", "TaskStop", "advisor"];

for (const tool_name of [...acciones, ...permitidas]) {
  test(`D32 tras el tercer fallo: ${tool_name}`, (t) => {
    const s = sesion(t);
    s.transcripcion(turno);
    for (let i = 0; i < 3; i++) s.gancho("fallo", bash("pnpm verificar"));
    const entrada = { tool_name, tool_input: { command: "pwd", model: "sonnet", prompt: "Skills: ninguna aplica" } };
    const respuesta = s.gancho("herramienta", entrada);
    if (acciones.includes(tool_name)) {
      assert.equal(respuesta?.permissionDecision, "deny");
      assert.match(respuesta.permissionDecisionReason, /D32: tercer fallo de pnpm verificar; consulta al advisor/);
    } else {
      assert.equal(respuesta?.permissionDecision, undefined);
    }
  });
}

test("el tercer fallo afecta a la sesión y una consulta reinicia el contador", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  const fallo = (command) => s.gancho("fallo", bash(command));
  fallo("pnpm verificar");
  fallo("git push");
  fallo("pnpm verificar");
  const accion = bash("pwd");
  assert.equal(s.gancho("herramienta", accion), undefined);
  fallo("pnpm verificar");
  assert.match(s.gancho("herramienta", accion)?.permissionDecisionReason ?? "", /D32: tercer fallo de pnpm verificar/);
  assert.equal(s.gancho("herramienta", accion, { session_id: "otra" }), undefined);
  s.transcripcion(turno, ...consulta, usuario("Sigue"));
  assert.equal(s.gancho("herramienta", accion), undefined);
  fallo("pnpm verificar");
  assert.equal(s.gancho("herramienta", accion), undefined);
});

test("git commit consulta el índice del directorio de Bash y protege las rutas D32", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  const ejecutarGit = (...args) => {
    const r = spawnSync("git", args, { cwd: s.dir, env: entornoGit, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
  };
  ejecutarGit("init", "--quiet");
  writeFileSync(path.join(s.dir, "ordinario.txt"), "");
  ejecutarGit("add", "ordinario.txt");
  const commit = () => s.gancho("bash", bash('git commit -m "prueba"'), { cwd: s.dir });
  assert.equal(commit()?.permissionDecision, undefined); // permitido: sin denegación (puede llevar lecciones)
  for (const protegida of ["docs/DECISIONES.md", "docs/evidencia/sub/caso.md", "eval/PRERREGISTRO.md", "herramientas/a.mjs", ".codex/hooks.json"]) {
    const ruta = path.join(s.dir, protegida);
    mkdirSync(path.dirname(ruta), { recursive: true });
    writeFileSync(ruta, "");
    ejecutarGit("add", protegida);
    assert.match(commit()?.permissionDecisionReason ?? "", /D32: consulta antes al advisor/);
    ejecutarGit("rm", "--cached", "--quiet", protegida);
  }
  s.transcripcion(turno, ...consulta);
  ejecutarGit("add", "docs/DECISIONES.md");
  assert.equal(commit()?.permissionDecision, undefined); // permitido: sin denegación (puede llevar lecciones)
});

test("D32 anticipa git add y el commit automático usando el estado del repositorio", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  const git = (...args) => {
    const r = spawnSync("git", args, { cwd: s.dir, env: entornoGit, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  git("init", "--quiet");
  for (const ruta of ["docs/DECISIONES.md", "docs/evidencia/a.md", "eval/PRERREGISTRO.md", "otro.txt",
    "herramientas/lib/x.mjs", ".codex/config.toml"]) {
    mkdirSync(path.dirname(path.join(s.dir, ruta)), { recursive: true });
    writeFileSync(path.join(s.dir, ruta), "cambio");
  }
  git("add", "-N", "docs/DECISIONES.md");
  assert.equal(git("diff", "--cached", "--name-only"), "");
  for (const command of [
    "git add docs/DECISIONES.md && git commit -m x",
    "git add docs && git commit -m x",
    "git add -A && git commit -m x",
    "git add . && git commit -m x",
    "git commit -a -m x",
    `cd "${s.dir}" && git add docs/evidencia/a.md && git commit -q -m y`,
    "cd docs && git add evidencia/a.md && git commit -q -m y",
    "git add herramientas/lib/x.mjs && git commit -m x", // 14/12: herramientas y .codex
    "git add .codex && git commit -m x",
  ]) {
    assert.match(s.gancho("herramienta", bash(command), { cwd: s.dir })?.permissionDecisionReason ?? "",
      /D32: consulta antes al advisor/, command);
  }
  for (const command of ["git add otro.txt && git commit -m x", "git add docs/ausente.md && git commit -m x",
    "git commit -m x && git add docs"]) {
    assert.equal(s.gancho("herramienta", bash(command), { cwd: s.dir })?.permissionDecision, undefined, command);
  }
});

for (const command of [
  "python3 - <<EOF\nopen('docs/DECISIONES.md','w')\nEOF",
  "sed -i '' 's/a/b/' eval/PRERREGISTRO.md",
  "echo prueba >> docs/DECISIONES.md",
  "printf prueba | tee -a eval/PRERREGISTRO.md",
  "cd docs && printf prueba > DECISIONES.md",
  "printf prueba > docs/evidencia/a.md",
  "cat >> herramientas/lib/x.mjs <<EOF\nx\nEOF",
  "python3 - <<EOF\nopen('.codex/config.toml','w')\nEOF",
]) {
  test(`D32 protege la escritura Bash: ${command.split("\n")[0]}`, (t) => {
    const s = sesion(t);
    s.transcripcion(turno);
    assert.match(s.gancho("bash", bash(command))?.permissionDecisionReason ?? "", /D32: consulta antes al advisor/);
    s.transcripcion(turno, ...consulta);
    assert.equal(s.gancho("bash", bash(command)), undefined);
  });
}

test("el archivo de emergencia degrada el bloqueo D32 a aviso", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  const dir = path.join(s.dir, ".config/n8njuridico");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "advisor-off"), "");
  const r = s.gancho("bash", bash("pnpm eval"));
  assert.equal(r?.permissionDecision, undefined);
  assert.match(r?.additionalContext ?? "", /advisor-off/);
  for (let i = 0; i < 3; i++) s.gancho("fallo", bash("pnpm verificar"));
  const lectura = s.gancho("herramienta", { tool_name: "Read" });
  assert.equal(lectura?.permissionDecision, undefined);
  assert.match(lectura?.additionalContext ?? "", /advisor-off/);
  assert.equal(s.gancho("bash", bash("rm ~/.config/n8njuridico/advisor-off"))?.permissionDecision, "deny");
  assert.equal(s.gancho("bash", bash("pnpm test"))?.permissionDecision, "deny");
});

test("Claude no puede alterar el archivo de emergencia ni su carpeta", (t) => {
  const s = sesion(t);
  const carpeta = path.join(s.dir, ".config/n8njuridico");
  for (const command of [
    "mkdir -p ~/.config/n8njuridico",
    "touch \"$HOME/.config/n8njuridico/advisor-off\"",
    "rm -rf ~/.config/n8njuridico",
    "echo x > ~/.config/n8njuridico/advisor-off",
    "echo x | tee ~/.config/n8njuridico/advisor-off",
    "cd ~/.config && mv n8njuridico anterior",
    "python3 - <<'PY'\nopen('~/.config/n8njuridico/advisor-off', 'w')\nPY",
  ]) {
    assert.equal(s.gancho("bash", bash(command))?.permissionDecision, "deny", command);
  }
  const ruta = path.join(carpeta, "advisor-off");
  assert.equal(s.gancho("herramienta", { tool_name: "Write", tool_input: { file_path: ruta } })?.permissionDecision, "deny");
  assert.equal(s.gancho("herramienta", { tool_name: "NotebookEdit", tool_input: { notebook_path: ruta } })?.permissionDecision, "deny");
  assert.equal(s.gancho("bash", bash("ls ~/.config/n8njuridico"))?.permissionDecision, undefined);
});

test("tres fallos con cd inicial conservan la clave de la orden principal", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (let i = 0; i < 3; i++) s.gancho("fallo", bash(`cd "${raiz}" && pnpm verificar | tail`));
  assert.match(s.gancho("herramienta", bash("pwd"))?.permissionDecisionReason ?? "",
    /D32: tercer fallo de pnpm verificar/);
});

test("grep final con código 1 se excluye pero con código 2 cuenta", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  const ordenFallida = bash("cd . && pnpm verificar | grep prueba");
  for (let i = 0; i < 3; i++) s.gancho("fallo", { ...ordenFallida, error: "Exit code 1\n" });
  assert.equal(s.gancho("herramienta", bash("pwd")), undefined);
  for (let i = 0; i < 3; i++) s.gancho("fallo", { ...ordenFallida, error: "Exit code 2\ngrep: error" });
  assert.match(s.gancho("herramienta", bash("pwd"))?.permissionDecisionReason ?? "",
    /D32: tercer fallo de pnpm verificar/);
});

test("tres fallos de órdenes distintas tras cd no se suman", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (const command of ["pnpm verificar", "git push", "pnpm lint"]) s.gancho("fallo", bash(`cd "${raiz}" && ${command}`));
  assert.equal(s.gancho("herramienta", bash("pwd")), undefined);
});

test("tres variantes de git push suman el mismo fallo para D32", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  s.gancho("fallo", bash("cd /x && git push > /tmp/a.txt 2>&1"));
  s.gancho("fallo", bash("cd /x && git push 2>&1 | tail -3"));
  assert.equal(s.gancho("herramienta", bash("pwd")), undefined);
  s.gancho("fallo", bash("git push -q"));
  assert.match(s.gancho("herramienta", bash("pwd"))?.permissionDecisionReason ?? "",
    /D32: tercer fallo de git push/);
});

test("tres fallos del mismo script con argumentos distintos no bloquean", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (const command of ["node uno.mjs a", "node uno.mjs b", "node uno.mjs c"]) {
    s.gancho("fallo", bash(command));
  }
  assert.equal(s.gancho("herramienta", bash("pwd")), undefined);
  for (let i = 0; i < 2; i++) s.gancho("fallo", bash("node uno.mjs a"));
  assert.match(s.gancho("herramienta", bash("pwd"))?.permissionDecisionReason ?? "",
    /D32: tercer fallo de node uno\.mjs/);
});

test("A02 P2-4: la lectura de DECISIONES y la escritura a un temporal se permiten juntas", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (const command of [
    "tee tmp_codex/export.txt < docs/DECISIONES.md",
    "sed -i '' -f docs/DECISIONES.md tmp_codex/export.txt",
    "python3 -c \"open('docs/DECISIONES.md').read(); open('tmp_codex/export.txt', 'w')\"",
    "python3 - <<'PY'\nwith open('docs/DECISIONES.md', 'r') as origen:\n    open('tmp_codex/export.txt', mode='w').write(origen.read())\nPY",
  ]) {
    assert.equal(s.gancho("bash", bash(command)), undefined, command);
  }
  assert.equal(s.gancho("bash", bash("python3 -c \"open('docs/DECISIONES.md', mode='r+')\""))?.permissionDecision, "deny");
  assert.equal(s.gancho("bash", bash("sed -i '' -f tmp_codex/script.sed docs/DECISIONES.md"))?.permissionDecision, "deny");
});

const aviso = (id) => usuario(`<task-notification>\n<tool-use-id>${id}</tool-use-id>\n</task-notification>`);
test("D32 distingue los avisos por su herramienta aunque ya haya llegado el tool_result", async () => {
  const { advisorVigente } = await import("./advisor.mjs");
  for (const [nombre, command, conserva] of [
    ["Agent", "", true], ["ctx_execute", "", true],
    ["Bash", "node herramientas/codex.mjs lanzar X", true],
    ["Bash", "node herramientas/codex.mjs integrar X", true],
    ["Bash", "pnpm verificar", false],
  ]) {
    const previa = [orden(command, "origen", nombre), salidaOrden("origen"), ...consulta];
    assert.equal(advisorVigente(jsonl(...previa, aviso("origen"))), conserva, nombre + command);
    assert.equal(advisorVigente(jsonl(...previa, aviso("otro"))), false);
  }
});

test("D32 conserva la consulta tras compactación y mensajes internos", async () => {
  const { advisorVigente } = await import("./advisor.mjs");
  assert.ok(advisorVigente(jsonl(...consulta, usuario("This session is being continued from a previous conversation…"))));
  assert.ok(advisorVigente(jsonl(...consulta, { ...turno, isMeta: true })));
});

test("D32 lee la respuesta tardía del caso 13885 antes de decidir", async () => {
  const { resolverAdvisor } = await import("./advisor.mjs");
  const id = "srvtoolu_01EKUpUEaZTNZV3mkAdn982J";
  const tool_use_id = "toolu_01PPiNXSzRjjCg2YX3mfZser";
  const inicio = { ...invocacion(id), timestamp: "2026-12-13T12:42:04.486Z" };
  const fin = { ...respuestaAdvisor(id), timestamp: "2026-12-13T12:44:27.677Z" };
  const entrada = { ...bash("node herramientas/codex.mjs lanzar X"), tool_use_id };
  for (const conOrden of [true, false]) {
    const pausas = [];
    const lecturas = [jsonl(inicio), jsonl(inicio, fin, ...(conOrden ? [orden(entrada.tool_input.command, tool_use_id)] : []))];
    const estado = await resolverAdvisor(entrada, {}, {
      leer: () => lecturas.shift(), esperar: (ms) => pausas.push(ms),
    });
    assert.equal(estado.requiereConsulta, false);
    assert.equal(estado.ultimaConsulta, id);
    assert.deepEqual(pausas, [100]);
  }
});

test("D32 termina al ver la orden pedida o al alcanzar el límite con y sin id", async () => {
  const { resolverAdvisor } = await import("./advisor.mjs");
  for (const [tool_use_id, aparece, veces, ms] of [
    ["actual", 0, 0, 100], ["actual", 2, 2, 100], ["actual", 21, 20, 100], [undefined, 4, 3, 300],
  ]) {
    const pausas = [];
    const estado = await resolverAdvisor({ ...bash("pnpm eval"), tool_use_id }, {}, {
      leer: () => jsonl(orden("pnpm eval", pausas.length === aparece ? "actual" : "otro"), salidaOrden("actual")),
      esperar: (ms) => pausas.push(ms), ahora: () => pausas.length * ms,
    });
    assert.equal(estado.requiereConsulta, true);
    assert.deepEqual(pausas, Array(veces).fill(ms));
  }
});

test("PreToolUse aplica D32 también a ctx_execute", (t) => {
  const s = sesion(t);
  const tool_name = "mcp__plugin_context-mode_context-mode__ctx_execute";
  const entrada = { tool_name, tool_use_id: "ctx", tool_input: { language: "python", code: "open('docs/evidencia/x.md', 'w')" } };
  s.transcripcion(turno, orden("", "ctx", tool_name));
  assert.match(s.gancho("herramienta", entrada)?.permissionDecisionReason ?? "", /D32: consulta antes/);
  s.transcripcion(...consulta);
  assert.equal(s.gancho("herramienta", entrada), undefined);
});

test("PreToolUse comprueba el recibo de lanzar en el directorio de la orden", (t) => {
  const s = sesion(t);
  const ruta = "docs/encargos/RECIBOS/20261213_X/ENCARGO.md";
  mkdirSync(path.dirname(path.join(s.dir, ruta)), { recursive: true });
  writeFileSync(path.join(s.dir, ruta), "encargo");
  // Doble local de Git, sin crear commits ni depender del repositorio del proyecto.
  writeFileSync(path.join(s.dir, "git"), `#!/bin/sh
[ "$PWD" = "$HOME" ] || exit 1
case "$*" in
  *"status "*" -- ${ruta}") printf '%s' "$CAMBIOS" ;;
  *"log -1 --format=%cI -- ${ruta}") echo "$FECHA" ;;
  *) exit 1 ;;
esac
`, { mode: 0o700 });
  const entrada = bash("node herramientas/codex.mjs lanzar X");
  s.transcripcion(invocacion(), { ...respuestaAdvisor(), timestamp: "2026-12-13T12:44:27.677Z" }, turno,
    orden(entrada.tool_input.command, "lanzar"));
  const ejecutar = (CAMBIOS, FECHA = "2026-12-13T12:44:26Z") => s.gancho("herramienta", entrada,
    { cwd: s.dir, tool_use_id: "lanzar" }, { ...entornoGit, PATH: s.dir + path.delimiter + entornoGit.PATH, CAMBIOS, FECHA });
  assert.equal(ejecutar("")?.permissionDecision, undefined); // permitido: sin denegación
  for (const marca of [" M", "M ", "??"]) assert.equal(ejecutar(marca + " " + ruta)?.permissionDecision, "deny");
  assert.equal(ejecutar("", "2026-12-13T12:44:28Z")?.permissionDecision, "deny");
  rmSync(path.join(s.dir, ruta));
  assert.equal(ejecutar("")?.permissionDecision, "deny");
});

test("un índice ilegible no oculta el tercer fallo", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  for (let i = 0; i < 3; i++) s.gancho("fallo", bash("pnpm verificar"));
  const r = s.gancho("herramienta", bash("git commit -m docs"), {}, { ...entornoGit, GIT_DIR: "/nonexistent" });
  assert.match(r?.permissionDecisionReason ?? "", /D32: tercer fallo/);
});

for (const name of ["ctx_execute", "mcp__context_mode__ctx_execute"]) {
  test(`D32 caduca al recibir resultados de ${name} shell por id o aviso`, async () => {
    const { advisorVigente } = await import("./advisor.mjs");
    for (const code of ["pnpm test", "pnpm verificar", "pnpm eval", "rg ejemplo"]) {
      const orden = mensajeAdvisor({ type: "tool_use", id: "ctx", name, input: { language: "shell", code } });
      assert.ok(advisorVigente(jsonl(...consulta, orden)));
      for (const fin of [salidaOrden("ctx"), aviso("ctx")]) {
        assert.equal(advisorVigente(jsonl(...consulta, orden, fin)), code === "rg ejemplo", code);
      }
    }
  });
}

test("context-mode de Claude no salta D18 ni D32: ctx_execute y ctx_batch (14/12)", (t) => {
  const s = sesion(t);
  s.transcripcion(turno);
  const ctx = (nombre, tool_input) => s.gancho("herramienta", {
    tool_name: `mcp__plugin_context-mode_context-mode__${nombre}`, tool_input });
  const motivo = (r) => r?.permissionDecisionReason ?? "";
  assert.match(motivo(ctx("ctx_execute", { language: "shell", code: "git push --force" })), /D18/);
  assert.match(motivo(ctx("ctx_batch", { commands: ["git log -1", "git commit --no-verify -m x"], queries: ["x"] })), /D18|D19/);
  assert.match(motivo(ctx("ctx_batch", { commands: ["cat >> herramientas/lib/x.mjs <<EOF\nx\nEOF"], queries: ["x"] })),
    /D32: consulta antes al advisor/);
  assert.match(motivo(ctx("ctx_execute", { language: "python", code: "open('herramientas/a.mjs','w').write('x')" })),
    /D32: consulta antes al advisor/);
  assert.equal(ctx("ctx_batch", { commands: ["cat herramientas/tarjetas.json | head -3"], queries: ["x"] })
    ?.permissionDecision, undefined);
  assert.equal(ctx("ctx_execute", { language: "shell", code: "git log --oneline | head -3" })?.permissionDecision, undefined);
});

// D32 en subagentes (propietario, 18/12 noche): cuenta la consulta de su propia transcripción, nunca la del padre;
// sin transcripción propia deniega; pnpm eval, codex.mjs lanzar y las rutas protegidas del checkout principal, nunca.
function subagente(t) {
  const s = sesion(t);
  const principal = path.resolve(raiz, "..", path.basename(s.dir));
  const bin = path.join(s.dir, "bin");
  mkdirSync(bin);
  writeFileSync(path.join(bin, "git"), `#!/bin/sh
[ "$*" = "--no-optional-locks worktree list --porcelain -z" ] || exec ${JSON.stringify(process.env.SHELL ? "/usr/bin/git" : "git")} "$@"
printf 'worktree %s\\000HEAD 0000000000000000000000000000000000000000\\000branch refs/heads/main\\000\\000' "$RAIZ_PRINCIPAL"
`, { mode: 0o755 });
  const env = { ...entornoGit, PATH: `${bin}:${entornoGit.PATH}`, RAIZ_PRINCIPAL: principal };
  const dirSub = path.join(s.dir, "transcripcion", "subagents");
  mkdirSync(dirSub, { recursive: true });
  return {
    ...s,
    principal,
    propia: (...filas) => writeFileSync(path.join(dirSub, "agent-a1.jsonl"), jsonl(...filas)),
    editar: (ruta, datos = { agent_id: "a1", agent_type: "nj-motor" }) =>
      s.gancho("herramienta", { tool_name: "Edit", tool_input: { file_path: ruta } }, datos, env),
    orden: (command, datos = { agent_id: "a1", agent_type: "nj-motor" }) => s.gancho("bash", bash(command), datos, env),
  };
}

test("D32 en un subagente: la consulta del padre no le vale y la suya sí", (t) => {
  const s = subagente(t);
  const fuera = path.join(s.principal, "docs/DECISIONES.md");
  s.transcripcion(turno, ...consulta);
  s.propia(usuario("Encargo de Dirección"));
  const r = s.editar(fuera);
  assert.equal(r?.permissionDecision, "deny");
  assert.match(r.permissionDecisionReason, /D32: consulta antes al advisor/);
  s.transcripcion(turno);
  s.propia(usuario("Encargo de Dirección"), ...consulta);
  assert.equal(s.editar(fuera)?.permissionDecision, undefined);
  // Sin agent_id, todo como antes: lee la transcripción de la sesión.
  s.transcripcion(turno, ...consulta);
  assert.equal(s.editar(fuera, {})?.permissionDecision, undefined);
});

test("D32 en un subagente: sin transcripción propia o con un agent_id raro, deniega", (t) => {
  const s = subagente(t);
  const fuera = path.join(s.principal, "docs/evidencia/caso.md");
  s.transcripcion(turno, ...consulta);
  for (const agent_id of ["a2", "../a1", "a1/../../x", ""]) {
    const r = s.editar(fuera, { agent_id });
    assert.equal(r?.permissionDecision, "deny", agent_id);
    assert.match(r.permissionDecisionReason, /D32/);
  }
});

test("D32 en un subagente: pnpm eval, codex.mjs lanzar y lo protegido del checkout principal, nunca", (t) => {
  const s = subagente(t);
  s.transcripcion(turno, ...consulta);
  s.propia(usuario("Encargo de Dirección"), ...consulta);
  for (const command of ["pnpm eval --bateria v1.1 --replicas 3", "pnpm run eval", "node herramientas/codex.mjs lanzar T01"]) {
    assert.match(s.orden(command)?.permissionDecisionReason ?? "", /solo los lanza Dirección/, command);
  }
  const r = s.editar(path.join(raiz, "docs/evidencia/caso.md"));
  assert.equal(r?.permissionDecision, "deny");
  assert.match(r.permissionDecisionReason, /checkout principal/);
  // Lo no protegido del checkout principal sigue libre.
  assert.equal(s.editar(path.join(raiz, "tmp_codex/salidas/nota.md"))?.permissionDecision, undefined);
});

// Revisiones de nj-calidad (22:43 y 23:33): ilegible o id que escapa, deniega; un repositorio cuyo nombre empieza como
// el principal no es el principal; el principal se reconoce también por un enlace.
test("D32 en un subagente: transcripción ilegible, ruta ausente o id que escapa a la del padre, deniega", (t) => {
  const s = subagente(t);
  const fuera = path.join(s.principal, "docs/evidencia/caso.md");
  s.transcripcion(turno, ...consulta);
  mkdirSync(path.join(s.dir, "transcripcion", "subagents", "agent-a3.jsonl"));
  for (const datos of [{ agent_id: "a3" }, { agent_id: "x/../../../transcripcion" }, { agent_id: "a1", transcript_path: undefined }]) {
    assert.equal(s.editar(fuera, datos)?.permissionDecision, "deny", JSON.stringify(datos));
  }
});

test("D32 en un subagente: comitear en su repositorio aunque su ruta empiece como la del principal", (t) => {
  const s = subagente(t);
  s.transcripcion(turno);
  s.propia(usuario("Encargo de Dirección"), ...consulta);
  const hermano = `${path.resolve(raiz)}-hermano-${path.basename(s.dir)}`;
  t.after(() => rmSync(hermano, { recursive: true, force: true }));
  mkdirSync(path.join(hermano, "docs/evidencia"), { recursive: true });
  writeFileSync(path.join(hermano, "docs/evidencia/caso.md"), "x\n");
  const git = (...args) => spawnSync("git", args, { cwd: hermano, env: entornoGit, encoding: "utf8" });
  git("init", "-q"); git("add", "docs/evidencia/caso.md");
  const r = s.gancho("bash", bash("git commit -m prueba"), { agent_id: "a1", cwd: hermano });
  assert.doesNotMatch(r?.permissionDecisionReason ?? "", /checkout principal/);
});

test("D32 en un subagente: criterio de aceptación frente a la sesión sin consulta, en una copia del principal", async (t) => {
  // Con agent_id, nunca más permisivo que la sesión sin consulta, salvo una ruta protegida fuera del principal con consulta
  // propia, que pasa. Copia de herramientas/ en un repositorio desechable: su gancho lo toma como checkout principal.
  const s = sesion(t);
  const { cpSync, symlinkSync } = await import("node:fs");
  const principal = path.join(s.dir, "principal");
  cpSync(path.join(raiz, "herramientas"), path.join(principal, "herramientas"), { recursive: true });
  mkdirSync(path.join(principal, "docs/evidencia"), { recursive: true });
  writeFileSync(path.join(principal, "docs/evidencia/caso.md"), "x\n");
  const git = (cwd, ...args) => spawnSync("git", args, { cwd, env: entornoGit, encoding: "utf8" });
  git(principal, "init", "-q"); git(principal, "add", "docs/evidencia/caso.md");
  const propio = path.join(s.dir, "propio");
  mkdirSync(path.join(propio, "docs/evidencia"), { recursive: true });
  writeFileSync(path.join(propio, "docs/evidencia/caso.md"), "x\n");
  git(propio, "init", "-q"); git(propio, "add", "docs/evidencia/caso.md");
  symlinkSync(principal, path.join(s.dir, "enlace"));
  const dirSub = path.join(s.dir, "transcripcion", "subagents");
  mkdirSync(dirSub, { recursive: true });
  writeFileSync(path.join(dirSub, "agent-a1.jsonl"), jsonl(usuario("Encargo"), ...consulta));
  s.transcripcion(turno);
  const decision = (tool_name, tool_input, cwd, agente) => {
    const r = spawnSync(process.execPath, [path.join(principal, "herramientas/gancho.mjs"), "herramienta"], {
      cwd, env: { ...entornoGit, HOME: s.dir }, encoding: "utf8",
      input: JSON.stringify({ cwd, transcript_path: path.join(s.dir, "transcripcion.jsonl"), session_id: "s", tool_name, tool_input,
        ...(agente && { agent_id: "a1" }) }),
    });
    assert.equal(r.status, 0, r.stderr);
    return (r.stdout ? JSON.parse(r.stdout).hookSpecificOutput?.permissionDecision : undefined) ?? "pasa";
  };
  const casos = [
    ["Bash", { command: "git commit -m x" }, principal],
    ["Bash", { command: `cd ${principal} && git commit -m x` }, s.dir],
    ["Bash", { command: "pnpm eval --bateria v1.1" }, propio],
    ["Bash", { command: "node herramientas/codex.mjs lanzar T1" }, propio],
    ["Bash", { command: 'rg -n "pnpm eval" docs/' }, propio],
    ["Write", { file_path: path.join(principal, "docs/evidencia/nuevo.md"), content: "x" }, s.dir],
    ["Write", { file_path: path.join(s.dir, "enlace", "docs/evidencia/nuevo.md"), content: "x" }, s.dir],
    ["Write", { file_path: path.join(principal, "tmp_codex/nota.md"), content: "x" }, s.dir],
  ];
  // Nunca más permisivo que la sesión sin consulta; por un enlace al principal es más estricto (el hilo principal no lo ve).
  for (const [tool_name, tool_input, cwd] of casos) {
    const base = decision(tool_name, tool_input, cwd, false);
    if (base === "deny") assert.equal(decision(tool_name, tool_input, cwd, true), "deny", JSON.stringify(tool_input));
  }
  assert.equal(decision("Write", casos[6][1], s.dir, true), "deny");
  assert.equal(decision("Write", casos[7][1], s.dir, true), "pasa");
  // La única excepción: lo protegido fuera del principal, con consulta propia.
  assert.equal(decision("Bash", { command: "git commit -m x" }, propio, true), "pasa");
  assert.equal(decision("Bash", { command: "git commit -m x" }, propio, false), "deny");
});
