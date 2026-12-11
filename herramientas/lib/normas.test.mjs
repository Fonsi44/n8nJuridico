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
