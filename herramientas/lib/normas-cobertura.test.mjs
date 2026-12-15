import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
  bashProduceResultado, claveOrden, evaluarBash, evaluarBashCodex, evaluarHerramienta,
  ordenDeHerramienta, ordenShell, protegeDesactivacion, requiereAdvisor, sinHeredocs,
} from "./normas.mjs";

const repo = "/proyecto";
const contexto = {
  cwd: repo,
  home: "/home/ana",
  rutaRelativa: (ruta) => path.relative(repo, ruta),
  rutasEnIndice: () => [],
  rutasCambiadas: () => [],
};
const bash = (command) => ({ tool_name: "Bash", tool_input: { command } });
const ctx = (language, code) => ({ tool_name: "ctx_execute", tool_input: { language, code } });
const decisiones = "docs/DECISIONES.md";
const interruptor = "~/.config/n8njuridico/advisor-off";

function comprobarBash(exige, comandos) {
  for (const command of comandos) {
    assert.equal(requiereAdvisor(bash(command), contexto), exige, command);
  }
}

function comprobarEmergencia(bloquea, comandos) {
  for (const command of comandos) {
    assert.equal(protegeDesactivacion(bash(command), contexto), bloquea, command);
    const resultado = evaluarBashCodex({ command }, contexto);
    if (bloquea) {
      assert.equal(resultado?.decision, "deny", command);
      assert.match(resultado.motivo, /D32: .*interruptor.*propietario/, command);
    } else {
      assert.equal(resultado, null, command);
    }
  }
}

test("D32 distingue los destinos de las lecturas, los datos citados y los directorios vecinos", () => {
  comprobarBash(true, [
    "printf x >docs/DECISIONES.md",
    "echo x 2>> 'docs/evidencia/dos palabras'",
    'echo ">" > libre >> "herramientas/con espacios"',
    "echo x | /usr/bin/tee -a libre '.codex/config.toml' >/dev/null",
    "cd docs && cd evidencia && tee -a informe",
    "env _A9=1 B=2 tee eval/PRERREGISTRO.md",
    "false || cd docs\n: >> ./DECISIONES.md",
    "cat <<'EOF' > docs/evidencia/x\ntexto\nEOF",
  ]);
  comprobarBash(false, [
    "cat < docs/DECISIONES.md > copia",
    'echo "x > docs/DECISIONES.md"',
    "printf '%s' '>>docs/DECISIONES.md' | tee salida",
    "tee copia <docs/DECISIONES.md 2>&1",
    "tee docs/evidencias/x herramientas2/x .codex-bak/x",
    "echo x > docs/DECISIONES.md.bak",
    "cd /copia && echo x > docs/DECISIONES.md",
    "cat <<EOF\ntee docs/DECISIONES.md\nEOF",
    "echo tee docs/DECISIONES.md",
  ]);
});

test("D32 reserva al propietario las operaciones sobre la carpeta de emergencia", () => {
  for (const [nombre, opciones = ""] of [
    ["mkdir"], ["rmdir"], ["touch"], ["rm"], ["mv", "origen "], ["cp", "origen "],
    ["install", "origen "], ["ln", "-s origen "], ["chmod", "600 "], ["chown", "ana "],
    ["truncate", "-s 0 "], ["unlink"], ["rsync", "origen "],
  ]) {
    const orden = (destino) => `${nombre} ${opciones}${destino}`;
    comprobarEmergencia(true, [orden(interruptor)]);
    comprobarEmergencia(false, [orden("~/.config/n8njuridico2/advisor-off")]);
  }
  comprobarEmergencia(true, [
    "dd if=origen of=/home/ana/.config/n8njuridico/advisor-off", "rm -r ~/.config", "mv ${HOME}/.config copia",
    "touch ~/.config/n8njuridico", "cd ~ && cd .config && tee n8njuridico/otro",
    "cd $HOME && rm -r .config/n8njuridico/", "echo x >> /home/ana/.config/n8njuridico/a/b",
    "cp origen $HOME/.config/n8njuridico/archivo",
  ]);
  comprobarEmergencia(false, [
    "ls ~/.config/n8njuridico", "mkdir ~/.config", "touch ~/.conf",
    "rm -r ~/.conf", "dd if=origen of=/home/ana/.config/n8njuridico2/advisor-off",
    "touch /tmp/home/ana/.config/n8njuridico", "echo x > ~/.config/n8njuridico.bak",
  ]);
});

// En estas entradas python designa Python 3, con los archivos apropiados para cada modo.
test("python en Bash distingue modos de lectura y escritura, también con argumentos nombrados", () => {
  for (const modo of ["w", "a", "x", "ab", "wt", "w+b", "rb+", "rt+", "r+", "r+b", "r+t"]) {
    comprobarBash(true, [`python -c "open('${decisiones}', '${modo}')"`]);
  }
  for (const modo of ["r", "rt", "rb"]) {
    comprobarBash(false, [`python -c "open('${decisiones}', '${modo}')"`]);
  }
  const programa = 'open ( file = "docs/DECISIONES.md" , mode = "w" )';
  for (const nombre of ["python3", "python3.12"]) {
    comprobarBash(true, [`/opt/bin/${nombre} -B -c '${programa}'`]);
  }
  comprobarBash(true, [
    `python3 -c 'open(file="docs/DECISIONES.md",mode="w")'`,
    `python3 -c 'open(  file  =  "docs/DECISIONES.md",  mode  =  "a"  )'`,
    "cd docs && python3 -c \"open('copia','w'); open('DECISIONES.md','a')\"",
    `python3 - <<'FIN_2'\n# inicio\n${programa}\nFIN_2\necho fin`,
    `python <<- "PY"\n${programa}\nPY`,
    `python <<PY\n${programa}\nPY\ntrue`,
  ]);
  comprobarBash(false, [
    `echo python -c '${programa}'`,
    `python -c '# ${programa}'`,
    `python -c 'open("docs/DECISIONES.md").read()'`,
    `python3 - <<'PY'\nprint("open('docs/DECISIONES.md', 'w')")\nPY`,
    "python -c \"open('copia','w').write('docs/DECISIONES.md')\"",
  ]);
});

test("emergencia también cubre las operaciones de pathlib, os y shutil", () => {
  for (const operacion of [
    "p.unlink()", "p.rmdir()", "p.mkdir()", "os.makedirs(p)", "p.rename('destino')",
    "p.replace('destino')", "p.write_text ('x')", "p.write_bytes(b'x')", "p.touch()", "shutil.rmtree(p)",
  ]) {
    const orden = (ruta) => `python3 -c "from pathlib import Path; import os, shutil; p = Path('${ruta}'); ${operacion}"`;
    comprobarEmergencia(true, [orden("/home/ana/.config/n8njuridico/archivo")]);
    comprobarEmergencia(false, [orden("/home/ana/.config/otra/archivo")]);
  }
  comprobarEmergencia(false, [
    "python3 -c \"from pathlib import Path; Path('/home/ana/.config/n8njuridico/a').read_text()\"",
    "python3 -c \"open('/home/ana/.config/n8njuridico/a','r')\"",
  ]);
});

const zonas = [decisiones, "eval/PRERREGISTRO.md", "docs/evidencia/a", "herramientas/lib/a", ".codex/hooks.json"];

// Instantánea previa al Bash. Solo rutas literales, sin renombres ni ignorados.
// status -z filtra desde cwd y devuelve nombres desde el tope, igual que diff --cached.
function escenarioGit({ indice = [], rastreadas = [], nuevas = [], externas = [] }) {
  const consultas = [];
  const raiz = (dir) => {
    const base = [repo, "/otro"].find((r) => dir === r || dir.startsWith(r + "/"));
    assert.ok(base, dir);
    return base;
  };
  const datos = {
    ...contexto,
    rutasEnIndice(cwd) {
      consultas.push(["índice", cwd]);
      assert.equal(raiz(cwd), repo);
      return indice;
    },
    rutasCambiadas(add, dirCommit) {
      const { cwd, rutas, soloRastreados } = add;
      const base = raiz(cwd);
      const cambios = base === repo ? [...indice, ...rastreadas] : externas;
      if (base === repo && !soloRastreados) cambios.push(...nuevas);
      const destinos = rutas.map((ruta) => path.relative(base, path.resolve(cwd, ruta)));
      const resultado = base !== raiz(dirCommit) ? [] : cambios.filter((archivo) =>
        !destinos.length || destinos.some((d) => !d || archivo === d || archivo.startsWith(d + "/")));
      consultas.push(["cambios", add, dirCommit, resultado]);
      return resultado;
    },
  };
  return { datos, consultas };
}

test("D32 filtra add desde docs y consulta el índice donde se confirma", () => {
  const todas = ["src/a", "docs/evidencia/a", "docs/evidencias/b", "docs/notas",
    "docs/uno", "docs/dos", "docs/-n", "docs/-u", "docs/-A", "docs/dos palabras", "herramientas/x"];
  for (const [args, rutas, soloRastreados, esperadas, exige] of [
    ["--all", [], false, todas, true], ["-A", [], false, todas, true], ["-vAf", [], false, todas, true],
    ["-v -A", [], false, todas, true],
    ["-u", [], true, todas, true], ["--update", [], true, todas, true], ["-vuf", [], true, todas, true],
    ["-f uno dos", ["uno", "dos"], false, ["docs/uno", "docs/dos"], false],
    ["-u -- uno '-n' dos", ["uno", "-n", "dos"], true, ["docs/uno", "docs/dos", "docs/-n"], false],
    ["-- -u '-A' '-n'", ["-u", "-A", "-n"], false, ["docs/-n", "docs/-u", "docs/-A"], false],
    ["-A -- 'dos palabras'", ["dos palabras"], false, ["docs/dos palabras"], false],
    ["-f -- notas", ["notas"], false, ["docs/notas"], false],
    ["-- evidencia", ["evidencia"], false, ["docs/evidencia/a"], true],
    ["-u -- evidencias", ["evidencias"], true, ["docs/evidencias/b"], false],
    ["-- ../herramientas/x", ["../herramientas/x"], false, ["herramientas/x"], true],
  ]) {
    const { datos, consultas } = escenarioGit({ indice: ["src/a"], rastreadas: todas.slice(1) });
    const orden = `cd docs && /usr/bin/git add ${args} && cd .. && git commit -m mensaje`;
    assert.equal(requiereAdvisor(bash(orden), datos), exige, orden);
    assert.deepEqual(consultas, [
      ["índice", repo], ["cambios", { cwd: "/proyecto/docs", rutas, soloRastreados }, repo, esperadas],
    ], orden);
  }
});

test("D32 separa repositorios y distingue archivos nuevos de rastreados", () => {
  for (const [paso, cwd, rutas, soloRastreados, resultado, exige] of [
    ["cd /otro && git add docs", "/otro", ["docs"], false, [], false],
    ["git add docs", repo, ["docs"], false, ["docs/notas", decisiones], true],
    ["git add -u docs", repo, ["docs"], true, ["docs/notas"], false],
    ["git add -A", repo, [], false, ["docs/notas", decisiones], true],
    ["git add -u", repo, [], true, ["docs/notas"], false],
  ]) {
    const { datos, consultas } = escenarioGit({
      rastreadas: ["docs/notas"], nuevas: [decisiones], externas: [decisiones],
    });
    const orden = `${paso} && cd /proyecto && git commit -m prueba`;
    assert.equal(requiereAdvisor(bash(orden), datos), exige, orden);
    assert.deepEqual(consultas, [
      ["índice", repo], ["cambios", { cwd, rutas, soloRastreados }, repo, resultado],
    ], orden);
  }
});

test("D32 no anticipa cambios para simulaciones ni para commits del índice", () => {
  for (const orden of [
    "git add docs/DECISIONES.md", "git add -A && git status", "echo git commit",
    "git commit -m alta", "git commit -- -a", "git commit -- --all",
    "git commit --allow-empty", "git commit -m rama-a", "git commit -m 'a'",
    "git add --dry-run -A && git commit", "git add -n -u && git commit",
    "git add -vnA && git commit", "git add -Anv -- docs && git commit",
    "git add --dry-run -- docs && git commit",
  ]) {
    const { datos, consultas } = escenarioGit({ indice: ["normal"], rastreadas: [decisiones, "-a", "--all"] });
    assert.equal(requiereAdvisor(bash(orden), datos), false, orden);
    assert.ok(consultas.every(([tipo]) => tipo === "índice"), orden);
  }
});

test("D32 consulta cambios rastreados para -a y conserva los add anteriores", () => {
  for (const flags of ["-a", "-am mensaje", "-vam mensaje", "--all"]) {
    for (const [rastreadas, nuevas, exige] of [
      [["herramientas/x"], ["libre"], true],
      [["normal"], ["libre", "herramientas/x"], false],
    ]) {
      const { datos, consultas } = escenarioGit({ rastreadas, nuevas });
      const orden = `git add libre && cd docs && git commit ${flags}`;
      assert.equal(requiereAdvisor(bash(orden), datos), exige, orden);
      assert.deepEqual(consultas, [
        ["índice", "/proyecto/docs"],
        ["cambios", { cwd: repo, rutas: ["libre"], soloRastreados: false }, "/proyecto/docs", ["libre"]],
        ["cambios", { cwd: "/proyecto/docs", rutas: [], soloRastreados: true }, "/proyecto/docs", rastreadas],
      ], orden);
    }
  }
  const { datos } = escenarioGit({ nuevas: [decisiones], rastreadas: ["normal"] });
  assert.equal(requiereAdvisor(bash("git add docs/DECISIONES.md && git commit -a"), datos), true);
});

test("las rutas del índice y las añadidas se comparan desde la raíz y con límite de directorio", () => {
  for (const ruta of [...zonas, "docs/evidencias/a", "src/herramientas/a", ".codex-old/x", "eval/PRERREGISTRO.md2"]) {
    const exige = zonas.includes(ruta);
    const indice = escenarioGit({ indice: ["normal", ruta] });
    assert.equal(requiereAdvisor(bash("git commit"), indice.datos), exige, ruta);
    const cambios = escenarioGit({ nuevas: ["normal", ruta] });
    assert.equal(requiereAdvisor(bash(`git add normal && git add ${ruta} && git commit`), cambios.datos), exige, ruta);
  }
});

function comprobarCodigo(language, exige, ejemplos) {
  const inicio = language === "python"
    ? "from pathlib import Path\nraiz = Path.cwd()\n"
    : "const fs = require('node:fs'); const raiz = process.cwd(); const x = 'dato';\n";
  for (const code of ejemplos) assert.equal(requiereAdvisor(ctx(language, inicio + code), contexto), exige, code);
}

test("ctx_execute identifica escrituras Python por destino, modo y receptor", () => {
  comprobarCodigo("python", true, [
    "open(file='docs/DECISIONES.md',mode='w')",
    "open(  file  =  'docs/DECISIONES.md',  mode  =  'a')",
    "open ( file = 'docs/DECISIONES.md', mode = 'x' )",
    "open( 'docs/DECISIONES.md', 'wb')",
    "open(Path('docs/DECISIONES.md'), 'rb+')",
    "Path ('docs/DECISIONES.md').open ( mode = 'rt+')",
    "Path('docs/DECISIONES.md').write_bytes (b'x')",
    "p1  =  Path('docs/DECISIONES.md'); p1.write_text('ok')",
    "p1 = Path( 'docs/DECISIONES.md' )\np1.write_text ('ok')",
    "p = raiz / 'docs/DECISIONES.md'; open(p, 'a')",
    "f = Path('docs/DECISIONES.md'); otra = f; otra.open('r+')",
    "open('normal','r'), open('docs/DECISIONES.md','w')",
    "p = 'libre'\np = 'docs/DECISIONES.md'\nopen(p, 'w')",
    "# comentario\nopen('docs/DECISIONES.md', 'w')",
  ]);
  comprobarCodigo("python", false, [
    "open('docs/DECISIONES.md', 'r')", "Path('docs/DECISIONES.md').open('rb')",
    "Path('docs/DECISIONES.md').read_bytes()",
    "p = 'docs/DECISIONES.md'; p = 'libre'; open(p,'x')",
    "p = 'docs/DECISIONES.md'; open(p, 'rt')",
    "open('docs/DECISIONES.md.bak', 'a')",
    "# open('docs/DECISIONES.md', 'w')",
    "print(\"open('docs/DECISIONES.md', 'w')\")",
    "open('destino', 'w').write('docs/DECISIONES.md')",
    "p = Path('docs/DECISIONES.md'); otro = Path('libre'); otro.write_text('p')",
  ]);
});

test("ctx_execute sigue variables y literales en las escrituras de Node", () => {
  for (const api of ["writeFile", "appendFile"]) {
    comprobarCodigo("javascript", true, [`fs.${api} ( 'docs/DECISIONES.md', x, () => {})`]);
    comprobarCodigo("javascript", false, [`fs.${api}('otro', 'docs/DECISIONES.md', () => {})`]);
  }
  for (const api of ["writeFileSync", "appendFileSync"]) {
    comprobarCodigo("javascript", true, [`fs.${api} ( 'docs/DECISIONES.md', x)`]);
    comprobarCodigo("javascript", false, [`fs.${api}('otro', 'docs/DECISIONES.md')`]);
  }
  comprobarCodigo("javascript", true, ["fs.createWriteStream('docs/DECISIONES.md').end(x)"]);
  for (const declaracion of ["const", "var", "let"]) {
    comprobarCodigo("javascript", true, [
      `  ${declaracion} ruta_2 = raiz + '/docs/DECISIONES.md'; fs.writeFileSync(ruta_2, x)`,
    ]);
  }
  comprobarCodigo("javascript", true, [
    "const  p  =  'docs/DECISIONES.md'; fs.writeFileSync(p, x)",
    "const etiquetas = ['a','b','c','d','e','f','g','h']; fs.writeFileSync('docs/DECISIONES.md', x)",
    "fs.writeFileSync(`docs/DECISIONES.md`, x)",
    "fs.writeFileSync(raiz + '/lib/../herramientas/a', x)",
    "const p='docs/DECISIONES.md'; p == 'libre'; fs.writeFileSync(p,x)",
    "// dos\nfs.appendFileSync('docs/DECISIONES.md',x)",
    "fs.writeFileSync('libre',x), fs.writeFileSync('docs/DECISIONES.md',x)",
  ]);
  comprobarCodigo("javascript", false, [
    "// fs.writeFileSync('docs/DECISIONES.md',x)", "fs.readFileSync('docs/DECISIONES.md')",
    "let p='docs/DECISIONES.md'; p='libre'; fs.writeFileSync(p,x)",
    "fs.writeFileSync(raiz + '/docs/DECISIONES.md.bak', x)",
    "fs.createWriteStream('/otro/docs/DECISIONES.md').end(x)",
  ]);
});

test("ctx_execute distingue las órdenes críticas de nombres parecidos", () => {
  const ejecutar = (orden) => `import subprocess; subprocess.run('${orden}', shell=True)`;
  comprobarCodigo("python", true, [
    "pnpm eval", "pnpm  run  eval", "node herramientas/codex.mjs  lanzar T01",
  ].map(ejecutar));
  comprobarCodigo("python", false, [
    "pnpm run test", "node herramientas/codex.mjs estado",
    "echo xpnpm eval", "echo pnpm evaluar", "echo pnpm runeval",
    "echo micodex.mjs lanzar", "echo codexXmjs lanzar", "echo codex.mjs lanzarlo",
  ].map(ejecutar));
});

test("sed solo modifica los operandos de archivo con edición in situ", () => {
  // GNU sed. Se suponen ficheros de instrucciones válidos (por ejemplo, "p").
  for (const opcion of ["-i", "-i.bak", "--in-place", "--in-place=.bak"]) {
    for (const programa of [
      "'s/a/b/'", "-e 's/a/b/'", "-es/a/b/", "--expression 's/a/b/'",
      "--expression=s/a/b/", "-f reglas", "-freglas", "--file reglas", "--file=reglas",
      "-e p -f reglas", "-n -e p --", "-- 's/a/b/'",
    ]) {
      const orden = `sed ${opcion} ${programa} libre`;
      comprobarBash(true, [`${orden} docs/DECISIONES.md`, `${orden} 'herramientas/a b' > salida`]);
      comprobarBash(false, [`${orden} copia`]);
    }
  }
  // BSD sed consume la extensión vacía como argumento separado.
  comprobarBash(true, ["sed -i '' -e p docs/DECISIONES.md"]);
  comprobarBash(false, ["sed -i '' -e p libre"]);
  comprobarBash(true, [
    "sed -n p libre > docs/DECISIONES.md", "sed -i -e p -- docs/DECISIONES.md",
    "sed -i -e p -- docs/DECISIONES.md libre", "sed -i 's/-i/x/' docs/DECISIONES.md",
  ]);
  comprobarBash(false, [
    "sed -n p docs/DECISIONES.md", "sed --file reglas docs/DECISIONES.md",
    "sed -i -f docs/DECISIONES.md copia", "sed -i --file docs/DECISIONES.md copia",
    "sed -i --file=docs/DECISIONES.md copia", "sed -i 's|docs/DECISIONES.md|x|' copia",
    "sed -i -e p copia < docs/DECISIONES.md", "sed -i 's/a/b/' copia 2> salida",
  ]);
});

test("D32 reconoce tareas con resultado directas, con run y bajo la cola", () => {
  for (const tarea of ["verificar", "eval", "test", "mutar"]) {
    for (const orden of [`pnpm ${tarea}`, `/bin/pnpm run ${tarea}`]) {
      for (const command of [
        orden, `cd . && env _X9=1 A=1 ${orden} | tail`,
        `/bin/node ./herramientas/pesado.mjs ejecutar -- ${orden}`,
      ]) assert.equal(bashProduceResultado(command), true, command);
    }
  }
  for (const command of [
    "node herramientas/verificar.mjs commit", "/bin/node ./herramientas/verificar.mjs",
    "node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs",
    "echo fin; pnpm 'test'", "pnpm \"mutar\"", "cd .\npnpm eval",
  ]) assert.equal(bashProduceResultado(command), true, command);
  assert.equal(bashProduceResultado(), false);
  for (const command of [
    "pnpm run", "pnpm run lint", "echo pnpm test",
    "node --version", "node herramientas/codex.mjs estado", "node herramientas/codex.mjs comprobar T01",
    "node --check herramientas/verificar.mjs", "node herramientas/pesado.mjs estado", "node herramientas/pesado.mjs ejecutar -- pnpm lint",
    "echo node herramientas/pesado.mjs ejecutar -- pnpm test", "echo 'x; pnpm test'",
    "cat <<FIN\npnpm verificar\nFIN", "pnpm test:cobertura", "echo x | tail",
  ]) assert.equal(bashProduceResultado(command), false, command);
});

test("clave de fallos distingue grep final sin coincidencias de un fallo real", () => {
  const filtro = "cd . && pnpm verificar | /usr/bin/grep ejemplo";
  for (const error of ["Exit code 1", "Exit code 1\nsin coincidencias", "Exit code 1 detalle"]) {
    assert.equal(claveOrden(filtro, error), null);
  }
  for (const error of [undefined, "Exit code 2", "Exit code 10", "otro: Exit code 1"]) {
    assert.equal(claveOrden(filtro, error), "pnpm verificar");
  }
  assert.equal(claveOrden("grep algo archivo | tail", "Exit code 1"), "grep algo archivo");
  assert.equal(claveOrden("git push | tail", "Exit code 1"), "git push");
  assert.equal(claveOrden(), null);
  assert.equal(claveOrden("cd docs"), null);
});

test("la clave descarta redirecciones y límites, conserva rutas y argumentos citados", () => {
  for (const [command, clave] of [
    ["git log -n 12 rama", "git log rama"], ["git log --max-count 2 rama", "git log rama"],
    ["grep -n 12a fichero", "grep 12a fichero"], ["grep -n a12 fichero", "grep a12 fichero"],
    ["grep -n foo bar", "grep foo bar"], ["git add -- -f ruta-2", "git add -f ruta-2"],
    ["echo 'uno > dos'", 'echo "uno > dos"'], ['echo "a < b"', 'echo "a < b"'],
    ["echo 'a|b' x", 'echo "a|b" x'], ["echo a-b:c/d.e", "echo a-b:c/d.e"],
    ["cd src; /bin/echo -n texto", "echo texto"], ["echo antes>salida", "echo antes"],
    ["node app2>log", "node app2"], ["pnpm test 12>log", "pnpm test"],
    ["node app 2>&1", "node app"], ["node app &>salida", "node app"],
    ["node app >|salida", "node app"], ["node app <>entrada", "node app"],
    ["node app <<< 'dato'", "node app"], ["node app >> \"dos palabras\"", "node app"],
    ["node app 2>&-", "node app"], ["node app <<EOF\ndato\nEOF", "node app"],
    ["echo " + "ghp_" + "Z".repeat(36), "echo [secreto]"],
  ]) assert.equal(claveOrden(command), clave, command);
});

test("la clave conserva el selector, incluso si lleva espacios o un signo igual", () => {
  for (const [programa, selector] of [
    ["node --test", "--test-name-pattern"], ["node --test", "--test-skip-pattern"],
    ["vitest run", "--testNamePattern"], ["vitest run", "-t"],
  ]) {
    const clave = programa === "node --test" ? "node" : "vitest run";
    for (const separador of selector === "-t" ? [" "] : ["=", " "]) {
      const command = `${programa} ${selector}${separador}'a = b' archivo`;
      assert.equal(claveOrden(command), `${clave} ${selector} "a = b" archivo`, command);
    }
  }
});

function deniega(command, regla) {
  const resultado = evaluarBash({ command });
  assert.equal(resultado?.decision, "deny", command);
  assert.match(resultado.motivo, regla, command);
}

test("las excepciones de salida acotada se aplican solo al comando correspondiente", () => {
  for (const flag of ["--stat", "--name-only", "--name-status", "--shortstat", "--", "--quiet", "--check"]) {
    assert.equal(evaluarBash({ command: `git diff ${flag} ruta` }), null, flag);
  }
  for (const command of [
    "git log -12", "git log -n 3", "git log --max-count=3", "curl -fsSo salida https://ejemplo.invalid/a",
    "curl --output salida https://ejemplo.invalid/a", "curl -O https://ejemplo.invalid/a", "echo git log", "echo git diff",
    "echo pnpm verificar", "echo pnpm verificarlo", "echo cat", "echo grep -r",
    "echo '; cat x'", 'echo "&& cat x"', 'echo "a \\"; cat x\\""',
    "cat archivo 1>> salida", "cat archivo | head", "grep foo-r archivo", "grep -- foo -r.txt",
    "grep -- foo -r2", "echo A=1 cat archivo", "cat archivo > salida",
  ]) assert.equal(evaluarBash({ command }), null, command);
  // Tras -- son nombres de archivo, aunque empiecen por guion.
  for (const command of ["git log -- rama-10", "git log -- rama--max-count", "git log -- x-n",
    "git log -- -notes", "git log -- -1x"]) {
    deniega(command, /context-mode.*git log/);
  }
  for (const command of ["curl https://ejemplo.invalid/url-o", "curl https://ejemplo.invalid/url--output"]) {
    deniega(command, /context-mode.*curl/);
  }
  for (const command of [
    "pnpm   verificar", "pnpm mutar", "node    --test archivo", "echo x;  cat archivo",
    "env   _X9=abc A=3 cat archivo", "X=  cat x", "cat archivo 2>errores",
    "true\ncat x", "false || cat archivo", "echo ok && cat archivo",
  ]) deniega(command, /context-mode/);
  deniega("grep   -inR x src", /Usa rg/);
  deniega("node herramientas/codex.mjs  lanzar T01", /segundo plano.*run_in_background/);
});

test("la cola se exige aunque se redirija, se use --dir o vaya dentro de una tubería", () => {
  for (const command of [
    "pnpm   exec  vitest run | tail", "npx   stryker run >log", "pnpm  test>log",
    "pnpm   --dir=web  run  test  >log", "pnpm -C  web   test | tail",
    "pnpm --dir web run test | tail", "pnpm run test | tail",
    "echo ok |   vitest run | tail", "echo ok | X=1 stryker run | tail",
  ]) deniega(command, /cola del 15 %/);
  for (const command of [
    "pnpm test:cobertura | tail", "pnpm run lint | tail", "echo vitest",
    "echo vitestx | head", "echo pnpm exec strykerx | tail", "echo ok >|vitest",
    "node herramientas/pesado.mjs ejecutar -- pnpm test | tail",
  ]) assert.equal(evaluarBash({ command }), null, command);
});

test("el heredoc preserva el encabezado y la orden siguiente, sin ejecutar el cuerpo", () => {
  assert.equal(sinHeredocs("cat <<- 'FIN_1' >salida\nuno\ndos\nFIN_1\necho ok"), "cat <<- 'FIN_1' >salida\necho ok");
  assert.equal(sinHeredocs('cat <<"FIN"\ndato\nFIN'), 'cat <<"FIN"');
  assert.equal(sinHeredocs("echo uno\necho dos\n"), "echo uno\necho dos");
  assert.equal(sinHeredocs("cat <<A\nx\nA\ncat <<B\ny\nB"), "cat <<A\ncat <<B");
});

test("Bash y Codex conservan el motivo D18 para una orden peligrosa", () => {
  const orden = { command: "git reset --hard" };
  const resultado = evaluarBash(orden);
  assert.equal(resultado.decision, "deny");
  assert.match(resultado.motivo, /Bloqueado: .*reset/);
  assert.deepEqual(evaluarBashCodex(orden, contexto), resultado);
});

test("D32 protege los destinos declarados por cada herramienta, incluido el cuaderno", () => {
  for (const [tool_name, campo] of [
    ["Write", "file_path"], ["Edit", "file_path"], ["MultiEdit", "file_path"], ["NotebookEdit", "notebook_path"],
  ]) {
    const entrada = (ruta) => ({ tool_name, tool_input: { [campo]: ruta } });
    for (const ruta of zonas) {
      assert.equal(requiereAdvisor(entrada(ruta), contexto), true, tool_name);
      assert.equal(protegeDesactivacion(entrada(ruta), contexto), false, tool_name);
    }
    for (const ruta of [interruptor, "$HOME/.config/n8njuridico", "${HOME}/.config/n8njuridico/x"]) {
      assert.equal(protegeDesactivacion(entrada(ruta), contexto), true, ruta);
      assert.equal(requiereAdvisor(entrada(ruta), contexto), false, ruta);
    }
    assert.equal(requiereAdvisor(entrada("/copia/" + decisiones), contexto), false);
    assert.equal(protegeDesactivacion(entrada("/tmp/.config/n8njuridico"), contexto), false);
  }
  for (const tool_name of ["Read", "WriteFile", "PreEdit", "NotebookEdit2"]) {
    const entrada = { tool_name, tool_input: { file_path: decisiones, notebook_path: decisiones } };
    assert.equal(requiereAdvisor(entrada, contexto), false, tool_name);
    assert.equal(protegeDesactivacion({ tool_name, tool_input: { file_path: interruptor } }, contexto), false);
  }
});

test("D32 reconoce eval y lanzar por programa, acción, tarjeta y vigencia", () => {
  for (const nombre of ["pnpm eval", "pnpm run eval", "/opt/bin/pnpm run eval"]) {
    comprobarBash(true, [nombre]);
  }
  comprobarBash(false, [
    "pnpm run", "pnpm run test", "echo pnpm evaluar", "echo pnpm eval",
    "node --version", "node herramientas/codex.mjs estado", "node herramientas/codex.mjs comprobar T01",
    "node --check herramientas/codex.mjs", "echo node herramientas/codex.mjs lanzar T01",
  ]);
  const lanzar = "cd .. && /bin/node ./herramientas/codex.mjs lanzar";
  const fecha = "2026-01-02T00:00:00+00:00";
  const posterior = "2026-01-02T00:00:01Z";
  const datos = {
    ...contexto,
    cwd: "/proyecto/docs",
    commitEncargoLimpio(cwd, tarjeta) {
      assert.equal(cwd, repo);
      assert.ok(["T01", "T02"].includes(tarjeta));
      return tarjeta === "T01" ? fecha : null; // T02 tiene cambios pendientes en su recibo.
    },
  };
  assert.equal(requiereAdvisor(bash(lanzar + " T02"), datos, posterior), true);
  for (const consulta of [undefined, "sin fecha", fecha, "2026-01-01T23:59:59Z"]) {
    assert.equal(requiereAdvisor(bash(lanzar + " T01"), datos, consulta), true);
  }
  assert.equal(requiereAdvisor(bash(lanzar + " T01"), datos, posterior), false);
  assert.equal(requiereAdvisor(bash(lanzar + " T01 && pnpm eval"), datos, posterior), true);
});

test("la extracción de órdenes conserva el texto de shell y separa los literales del código", () => {
  const code = "printf '%s' \"dos\"";
  const js = "console.log('uno', \"dos\", `tres`)";
  for (const nombre of ["ctx_execute", "mcp__context_mode__ctx_execute"]) {
    for (const language of [undefined, "sh", "shell", "bash", "zsh"]) {
      assert.equal(ordenDeHerramienta(nombre, { language, code }), code);
    }
    assert.equal(ordenDeHerramienta(nombre, { language: "javascript", code: js }), js + "\nuno\ndos\ntres");
    assert.equal(ordenDeHerramienta(nombre), "");
    assert.equal(ordenShell(nombre, { language: "shell", code }), code);
    assert.equal(ordenShell(nombre, { language: "javascript", code: js }), null);
    assert.equal(ordenShell(nombre, { language: "shell", code: 123 }), null);
  }
  for (const nombre of ["ctx_batch", "mcp__context_mode__ctx_batch"]) {
    const lote = { commands: ["echo ok", "pnpm eval"] };
    assert.equal(ordenDeHerramienta(nombre, lote), "echo ok\npnpm eval");
    assert.equal(ordenDeHerramienta(nombre), "");
    assert.equal(ordenDeHerramienta(nombre, { commands: [{ command: "echo ok" }] }), "echo ok");
    assert.equal(ordenShell(nombre, lote), "echo ok\npnpm eval");
    assert.equal(ordenShell(nombre, { commands: "pnpm eval" }), null);
    assert.equal(requiereAdvisor({ tool_name: nombre, tool_input: lote }, contexto), true);
    assert.equal(requiereAdvisor({ tool_name: nombre, tool_input: { commands: ["echo pnpm eval"] } }, contexto), false);
  }
  for (const nombre of ["ctx_batch_extra", "prectx_batch", "ctx_execute_2", "prectx_execute", "Read"]) {
    const input = { commands: ["pnpm eval"], language: "shell", code: "pnpm eval", command: "pnpm eval" };
    assert.equal(ordenDeHerramienta(nombre, input), null);
    assert.equal(ordenShell(nombre, input), null);
    assert.equal(requiereAdvisor({ tool_name: nombre, tool_input: input }, contexto), false);
  }
  assert.equal(ordenDeHerramienta("Bash"), "");
  assert.equal(ordenShell("Bash", { command: 4 }), null);
  assert.equal(ordenShell("Bash", { command: "" }), "");
  assert.equal(protegeDesactivacion({ tool_name: "Read", tool_input: { command: "rm " + interruptor } }, contexto), false);
});

test("el aviso web y los bloqueos del agente identifican la regla aplicable", () => {
  for (const tool_name of ["WebSearch", "WebFetch", "mcp__firecrawl_local__firecrawl_search"]) {
    const aviso = evaluarHerramienta({ tool_name });
    assert.equal(aviso.decision, "recordar");
    assert.match(aviso.motivo, /docs.*pjm search/);
  }
  for (const tool_name of ["WebSearchExtra", "PreWebFetch", "mcp__otro__search"]) {
    assert.equal(evaluarHerramienta({ tool_name }), null);
  }
  const agente = (tool_input) => evaluarHerramienta({ tool_name: "Agent", tool_input });
  for (const [model, prompt, regla] of [
    ["opus", "Skills: ninguna aplica", /D29.*Sonnet/],
    ["sonnet", "Revisa las pruebas", /D23.*skills/],
  ]) {
    const resultado = agente({ model, prompt });
    assert.equal(resultado.decision, "deny");
    assert.match(resultado.motivo, regla);
  }
  assert.equal(agente({ model: "sonnet", prompt: "SKILLS: ninguna aplica" }), null);
});

test("las tres vías de escritura comprueban el contenido nuevo y solo permiten .env.local exacto", () => {
  const muestras = [
    ["sk-ant-", "z_9-".repeat(5)], ["ghp_", "b3".repeat(18)], ["AKIA", "A1".repeat(8)],
  ];
  for (const [prefijo, cuerpo] of muestras) {
    const muestra = prefijo + cuerpo;
    for (const [tool_name, datos] of [
      ["Write", { content: muestra }], ["Edit", { new_string: muestra }],
      ["MultiEdit", { edits: [{ new_string: "normal" }, { new_string: muestra }] }],
    ]) {
      const evaluar = (file_path) => evaluarHerramienta({ tool_name, tool_input: { file_path, ...datos } });
      for (const archivo of ["docs/x", "dir/.env.local.bak", ".env.local/notas"]) {
        const resultado = evaluar(archivo);
        assert.equal(resultado?.decision, "deny", tool_name);
        assert.match(resultado.motivo, /Secretos.*\.env\.local/);
      }
      assert.equal(evaluar("dir/.env.local"), null);
    }
    const escribir = (content) => evaluarHerramienta({ tool_name: "Write", tool_input: { file_path: "docs/x", content } });
    assert.equal(escribir(muestra.slice(0, -1)), null);
    assert.equal(escribir(prefijo + "!".repeat(cuerpo.length)), null);
  }
});
