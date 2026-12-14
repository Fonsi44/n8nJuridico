import { test } from "node:test";
import assert from "node:assert/strict";
import { claveOrden, evaluarBash, evaluarHerramienta, sinHeredocs } from "./normas.mjs";

for (const [command, clave] of [
  ["cd /x && git push > /tmp/a.txt 2>&1", "git push"],
  ["cd /x && git push 2>&1 | tail -3", "git push"],
  ["git push -q", "git push"],
  ["git push --quiet", "git push"],
  ["git log -n 5", "git log"],
  ["git log --max-count=5", "git log"],
  ["git log --max-count 5", "git log"],
  ["node uno.mjs < 'entrada con espacios' a", "node uno.mjs a"],
  ["node uno.mjs b", "node uno.mjs b"],
  ["node uno.mjs a>/tmp/salida", "node uno.mjs a"],
  ["node uno.mjs 'a>b'", 'node uno.mjs "a>b"'],
  ["node uno.mjs -- -a", "node uno.mjs -a"],
  ...["head", "grep x", "sed -n 1p", "cut -c1"].map((filtro) => [`git push | ${filtro}`, "git push"]),
]) {
  test(`D32: clave legible de ${command}`, () => {
    assert.equal(claveOrden(command), clave);
  });
}

const deniega = (orden, extra = {}) => evaluarBash({ command: orden, ...extra })?.decision === "deny";

test("context-mode obligatorio: las salidas grandes no van al chat", () => {
  for (const c of ["cat docs/README.md", "curl -s https://x.es/a", "git log", "git log --oneline", "git diff",
    "find . -name '*.ts'", "pnpm verificar", "pnpm test", "node --test herramientas/lib/x.test.mjs", "pnpm exec stryker run"]) {
    assert.ok(deniega(c), c);
  }
});

test("y deja pasar la misma orden cuando la salida se acota o se redirige", () => {
  for (const c of ["cat docs/README.md | head -20", "cat > a.txt <<'EOF'\nhola\nEOF", "curl -s -o /tmp/a.html https://x.es",
    "curl -s https://x.es | python3 -c 'print(1)'", "git log --oneline -5", "git log -n 3", "git diff --stat",
    "git diff -- src/a.ts", "find . -maxdepth 2 -name x", "pnpm verificar > /tmp/v.txt 2>&1",
    "node --test herramientas/lib/*.test.mjs 2>&1 | grep -E 'pass|fail'", "pnpm verificar >/dev/null 2>&1; echo $?", "ls -la", "git status --short"]) {
    assert.equal(evaluarBash({ command: c }), null, c);
  }
});

test("rg antes que grep -r", () => {
  assert.ok(deniega("grep -rn foo src"));
  assert.ok(deniega("grep -R foo ."));
  assert.equal(evaluarBash({ command: "grep -n foo a.txt" }), null);
});

test("los encargos a Codex van en segundo plano", () => {
  assert.ok(deniega("node herramientas/codex.mjs lanzar T01-X"));
  assert.equal(evaluarBash({ command: "node herramientas/codex.mjs lanzar T01-X", run_in_background: true }), null);
  assert.equal(evaluarBash({ command: "node herramientas/codex.mjs comprobar T01-X" }), null);
});

test("D18 sigue vigente y un heredoc que solo menciona órdenes no dispara nada", () => {
  assert.ok(deniega("git push -f"));
  assert.equal(evaluarBash({ command: "cat > a.md <<'EOF'\ncat docs/x.md\ngit log\nLEFTHOOK=0 git push\nEOF" }), null);
  assert.equal(sinHeredocs("cat > a <<'EOF'\nuno\ndos\nEOF\necho fin"), "cat > a <<'EOF'\necho fin");
});

test("D29: un subagente usa Sonnet y su briefing nombra las skills", () => {
  const agente = (tool_input) => evaluarHerramienta({ tool_name: "Agent", tool_input })?.decision;
  assert.equal(agente({ prompt: "Investiga X. Skills: superpowers:verification-before-completion", model: "sonnet" }), undefined);
  assert.equal(agente({ prompt: "Investiga X. Skills: ninguna aplica", model: "opus" }), "deny");
  assert.equal(agente({ prompt: "Investiga X sin más", model: "sonnet" }), "deny");
  assert.equal(agente({ prompt: "x", subagent_type: "fork" }), undefined);   // un fork hereda el modelo por diseño
});

test("secretos solo en .env.local", () => {
  const escribe = (file_path, content) => evaluarHerramienta({ tool_name: "Write", tool_input: { file_path, content } })?.decision;
  const clave = "sk-ant-api03-" + "a".repeat(40);
  assert.equal(escribe("/r/src/a.ts", `const k = "${clave}";`), "deny");
  assert.equal(escribe("/r/.env.local", `ANTHROPIC_API_KEY=${clave}`), undefined);
  assert.equal(escribe("/r/.env.example", "ANTHROPIC_API_KEY="), undefined);
  const edita = evaluarHerramienta({ tool_name: "Edit", tool_input: { file_path: "/r/a.md", new_string: clave } })?.decision;
  assert.equal(edita, "deny");
});

test("antes de ir a la web, recordar docs/ y projectmem (no bloquea)", () => {
  const r = evaluarHerramienta({ tool_name: "WebSearch", tool_input: { query: "x" } });
  assert.equal(r?.decision, "recordar");
  assert.match(r.motivo, /rg -i .* docs\/.*pjm search/);
  assert.equal(evaluarHerramienta({ tool_name: "Read", tool_input: { file_path: "/r/a" } }), null);
});

test("lo pesado va por la cola: Stryker y Vitest directos se deniegan aunque se filtre la salida", () => {
  for (const c of ["npx vitest run 2>&1 | tail -3", "pnpm exec stryker run > s.txt 2>&1", "npx stryker run | tail", "vitest run > a.txt", "pnpm test 2>&1 | tail -3", "pnpm run test > a.txt"]) {
    assert.match(evaluarBash({ command: c })?.motivo ?? "", /cola/, c);
  }
  for (const c of ["pnpm mutar > s.txt 2>&1", "pnpm test:cobertura > c.txt", "pnpm verificar >/dev/null 2>&1", "node herramientas/pesado.mjs ejecutar -- npx vitest run > a.txt 2>&1"]) {
    assert.equal(evaluarBash({ command: c }), null, c);
  }
});

test("una asignación de entorno delante no salta las normas (issue 0003)", () => {
  assert.match(evaluarBash({ command: "N8N_LIVE=0 pnpm exec vitest run tests/integration > a.txt 2>&1" })?.motivo ?? "", /cola/);
  assert.match(evaluarBash({ command: "env A=1 B=2 npx stryker run | tail" })?.motivo ?? "", /cola/);
  assert.match(evaluarBash({ command: "DEBUG=1 git log" })?.motivo ?? "", /context-mode/);
  assert.equal(evaluarBash({ command: "DATABASE_URL=postgres://x pnpm verificar > v.txt 2>&1" }), null);
});

test("A02 P3-6: el contador distingue patrones de test en opciones largas, cortas y negativas", () => {
  const clave = (selector) => claveOrden(`node --test ${selector} pruebas.mjs > salida.txt`);
  assert.equal(new Set(["fixture-a", "fixture-b", "fixture-c"]
    .map((patron) => clave(`--test-name-pattern=${patron}`))).size, 3);
  assert.equal(clave('--test-name-pattern="con espacios"'), clave('--test-name-pattern "con espacios"'));
  assert.notEqual(clave("-t fixture-a"), clave("--test-name-pattern fixture-a"));
  assert.notEqual(clave("--test-skip-pattern fixture-a"), clave("--test-name-pattern fixture-a"));
});

const ctx = (language, code) => ({
  tool_name: "mcp__plugin_context-mode_context-mode__ctx_execute", tool_input: { language, code },
});
const contexto = {
  cwd: "/repo", home: "/home", rutaRelativa: (ruta) => ruta.slice(6),
  rutasEnIndice: () => [], rutasCambiadas: ({ rutas }) => rutas,
};

test("una lectura sin consulta vigente nunca espera", async () => {
  const { resolverAdvisor } = await import("./advisor.mjs");
  const estado = await resolverAdvisor(ctx("shell", "rg D32 docs/DECISIONES.md"), contexto, {
    leer: () => "", esperar: () => assert.fail("espera innecesaria"),
  });
  assert.equal(estado.requiereConsulta, false);
});

test("D32 vincula lanzar a la fecha del resultado y al ENCARGO limpio de cada tarjeta", async () => {
  const { resolverAdvisor } = await import("./advisor.mjs");
  const lanzar = "node herramientas/codex.mjs lanzar X";
  const entrada = { tool_name: "Bash", tool_input: { command: lanzar } };
  const fecha = "2026-12-13T12:44:27.677Z";
  const leer = () => [
    { type: "assistant", message: { content: [{ type: "server_tool_use", name: "advisor", id: "srv" }] } },
    { type: "assistant", timestamp: fecha, message: { content: [
      { type: "advisor_tool_result", tool_use_id: "srv", content: { type: "advisor_redacted_result" } },
    ] } },
    { type: "user", message: { content: "<task-notification>sin id</task-notification>" } },
    { type: "user", message: { content: "otro mensaje" } },
  ].map((r) => JSON.stringify(r)).join("\n");
  const anterior = "2026-12-13T13:44:26+01:00";
  for (const [commit, requiere] of [[anterior, false], [fecha, true], ["2026-12-13T12:44:28Z", true], [null, true]]) {
    const datos = { ...contexto, commitEncargoLimpio: (dir, tarjeta) => dir === "/repo" && tarjeta === "X" ? commit : null };
    const resolver = (d) => resolverAdvisor(d, datos, { leer, esperar: () => {} });
    assert.equal((await resolver(entrada)).requiereConsulta, requiere);
    assert.equal((await resolver(ctx("shell", lanzar))).requiereConsulta, requiere);
    for (const extra of ["pnpm eval", lanzar + "2", "echo a > docs/DECISIONES.md"]) {
      assert.equal((await resolver(ctx("shell", lanzar + " && " + extra))).requiereConsulta, true);
    }
  }
});

test("ctx_execute shell comparte el control del índice, add, eval y escrituras de Bash", async () => {
  const { requiereAdvisor } = await import("./normas.mjs");
  const commit = "git commit -m docs";
  assert.ok(requiereAdvisor(ctx("shell", commit), { ...contexto, rutasEnIndice: () => ["docs/DECISIONES.md"] }));
  for (const code of ["git add docs/DECISIONES.md && " + commit, "pnpm eval", "echo x >> eval/PRERREGISTRO.md"]) {
    assert.ok(requiereAdvisor(ctx("shell", code), contexto), code);
  }
  for (const code of [commit, "git add otro && " + commit, "rg x docs/DECISIONES.md"]) {
    assert.equal(requiereAdvisor(ctx("shell", code), contexto), false);
  }
});

test("ctx_execute con otros lenguajes protege rutas escritas y órdenes críticas", async () => {
  const { requiereAdvisor } = await import("./normas.mjs");
  for (const code of ["open(Path('docs/evidencia/x.md'), 'w')",
    "open('docs/evidencia/x.md', 'a')", "open(\n'docs/evidencia/x.md',\n'w')", "Path('docs/DECISIONES.md').write_text(x)",
    "p='docs/evidencia/x.md'; open(p, mode='w')", "run('pnpm eval')", "run('node herramientas/codex.mjs lanzar X')"]) {
    assert.ok(requiereAdvisor(ctx("python", code), contexto), code);
  }
  assert.ok(requiereAdvisor(ctx("javascript", "fs.writeFileSync('eval/PRERREGISTRO.md', x)"), contexto));
  for (const code of ["open('docs/evidencia/x.md', 'r')", "open('otro', 'w')", "run('rg x docs/DECISIONES.md')"]) {
    assert.equal(requiereAdvisor(ctx("python", code), contexto), false);
  }
});

test("ctx_execute distingue el texto del destino y sigue la variable de ruta", async () => {
  const { requiereAdvisor } = await import("./normas.mjs");
  const exige = (code) => requiereAdvisor(ctx("python", code), contexto);
  assert.equal(exige("texto='ver docs/DECISIONES.md'; open(R+'otro','w').write(texto)"), false);
  assert.equal(exige("p=R+'docs/DECISIONES.md'; open(p,'w')"), true);
  assert.equal(exige("p=R+'docs/DECISIONES.md'; open(p,'r'); Path('otro').write_text(p)"), false);
  assert.equal(exige("p='docs/DECISIONES.md'; p='otro'; open(p,'w')"), false);
  assert.equal(requiereAdvisor(ctx("javascript", "fs.writeFileSync('otro', 'docs/DECISIONES.md')"), contexto), false);
});

test("ctx_execute distingue el receptor de Path.open del texto escrito", async () => {
  const { requiereAdvisor } = await import("./normas.mjs");
  const exige = (code) => requiereAdvisor(ctx("python", code), contexto);
  assert.equal(exige("Path('docs/DECISIONES.md').open('w')"), true);
  assert.equal(exige("p=Path('docs/DECISIONES.md'); p.open('r')"), false);
  assert.equal(exige("p=Path('docs/DECISIONES.md'); p.open(mode='a')"), true);
  assert.equal(exige("texto=\"open('docs/DECISIONES.md','w')\"; Path('otro').write_text(texto)"), false);
  assert.equal(exige("p='docs/DECISIONES.md'; p=open(p,'w')"), true);
});

test("ctx_execute resuelve el destino dentro del worktree, sin confundir copias", async () => {
  const { requiereAdvisor } = await import("./normas.mjs");
  const exige = (ruta) => requiereAdvisor(ctx("python", `open('${ruta}', 'w')`), contexto);
  assert.equal(exige("tmp_codex/docs/DECISIONES.md"), false);
  assert.equal(exige("/repo/docs/DECISIONES.md"), true);
  assert.equal(exige("docs/../docs/DECISIONES.md"), true);
});

test("Codex: solo las normas neutrales (D18 y la desactivación de D32), no las de Claude", async () => {
  const { evaluarBashCodex } = await import("./normas.mjs");
  const contexto = { cwd: "/repo", home: "/home/x" };
  for (const command of ["git commit --no-verify -m x", "LEFTHOOK=0 git commit -m x", "git push --force", "git reset --hard HEAD~1",
    "touch /home/x/.config/n8njuridico/advisor-off",
    "LANG=C git reset --hard", "LC_ALL=C git commit --no-verify -m x"]) { // A16-03: con asignación de entorno delante
    assert.equal(evaluarBashCodex({ command }, contexto)?.decision, "deny", command);
  }
  // Lo propio de Claude no se aplica: lanzar sin run_in_background, vitest directo, salidas sin acotar.
  for (const command of ["node herramientas/codex.mjs lanzar F4-X", "pnpm -C web exec vitest run pruebas/a.test.ts",
    "git log", "cat package.json", "git commit -m 'feat: x'"]) {
    assert.equal(evaluarBashCodex({ command }, contexto), null, command);
  }
});

test("Codex: context-mode no es una puerta trasera de D18 (ctx_execute y ctx_batch)", async () => {
  const { ordenDeHerramientaCodex, evaluarBashCodex } = await import("./normas.mjs");
  const contexto = { cwd: "/repo", home: "/home/x" };
  const evalua = (tool_name, tool_input) => {
    const command = ordenDeHerramientaCodex(tool_name, tool_input);
    return command === null ? null : evaluarBashCodex({ command }, contexto)?.decision ?? "permite";
  };
  assert.equal(evalua("Bash", { command: "git push --force" }), "deny");
  assert.equal(evalua("mcp__context_mode__ctx_execute", { language: "shell", code: "cd x && git reset --hard" }), "deny");
  assert.equal(evalua("mcp__context_mode__ctx_execute", { language: "javascript",
    code: "require('child_process').execSync('git commit --no-verify -m x')" }), "deny");
  assert.equal(evalua("mcp__context_mode__ctx_batch", { commands: [{ label: "a", command: "git log" },
    { label: "b", command: "LEFTHOOK=0 git commit -m x" }], queries: ["x"] }), "deny");
  // context-mode 2.2.20: `commands` es una lista de textos (el arreglo del 14/12 solo leía objetos y lo dejaba pasar).
  assert.equal(evalua("mcp__context_mode__ctx_batch", { commands: ["git log", "git push --force"], queries: ["x"] }), "deny");
  assert.equal(evalua("mcp__context_mode__ctx_execute", { language: "shell", code: "git log --oneline | head" }), "permite");
  assert.equal(evalua("mcp__context_mode__ctx_search", { queries: ["git push --force"] }), null);
  assert.equal(evalua("apply_patch", { input: "x" }), null);
});
