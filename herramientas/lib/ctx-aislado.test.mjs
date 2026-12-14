import { test } from "node:test";
import assert from "node:assert/strict";
import { argumentosAislado, directorioDatos, servidorPorDefecto } from "./ctx-aislado.mjs";

test("cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz", () => {
  const a = directorioDatos("/raiz", "/Users/x/n8nJuridico");
  const b = directorioDatos("/raiz", "/Users/x/n8nJuridico-trabajo/oro");
  assert.match(a, /^\/raiz\/[0-9a-f]{16}$/);
  assert.notEqual(a, b);
  assert.equal(directorioDatos("/raiz", "/Users/x/n8nJuridico"), a);
});

test("sandbox-exec recibe el perfil, el trabajo, los datos y el servidor de context-mode para Codex", () => {
  assert.deepEqual(
    argumentosAislado({ perfil: "/h/ctx-aislado.sb", trabajo: "/w", datos: "/d", node: "/bin/node", servidor: "/s.mjs" }),
    ["-f", "/h/ctx-aislado.sb", "-D", "TRABAJO=/w", "-D", "DATOS=/d", "/bin/node", "/s.mjs", "--agent", "codex"],
  );
});

test("rechaza rutas relativas, que el perfil no podría acotar", () => {
  assert.throws(() => argumentosAislado({ perfil: "p.sb", trabajo: "/w", datos: "/d", node: "/n", servidor: "/s" }), /absoluta/);
  assert.throws(() => argumentosAislado({ perfil: "/p.sb", trabajo: "w", datos: "/d", node: "/n", servidor: "/s" }), /absoluta/);
});

test("el servidor por defecto es el context-mode global junto al node en uso", () => {
  assert.equal(
    servidorPorDefecto("/fnm/v24/installation/bin/node"),
    "/fnm/v24/installation/lib/node_modules/context-mode/server.mjs",
  );
});
