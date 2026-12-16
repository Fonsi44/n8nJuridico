import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { access, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as pausa } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { argumentosAislado, directorioDatos, servidorPorDefecto } from "./ctx-aislado.mjs";

test("cada directorio de trabajo tiene su carpeta de datos propia bajo la raíz", () => {
  const a = directorioDatos("/raiz", "/Users/x/n8nJuridico");
  const b = directorioDatos("/raiz", "/Users/x/n8nJuridico-trabajo/oro");
  assert.match(a, /^\/raiz\/[0-9a-f]{16}$/);
  assert.notEqual(a, b);
  assert.equal(directorioDatos("/raiz", "/Users/x/n8nJuridico"), a);
});

// macOS limita la ruta de un socket Unix a 104 bytes con el nulo final (EINVAL si se pasa). #0263: el primer
// directorio donde quepa y se pueda crear, porque TMPDIR se hereda y puede ser largo.
const MAX_SOCKET = 103;
async function directorioSocket(candidatos) {
  for (const base of candidatos) {
    const dir = await mkdtemp(path.join(base, "d22e-sock-")).then(realpath, () => null);
    if (dir && Buffer.byteLength(path.join(dir, "eco.sock")) <= MAX_SOCKET) return dir;
    if (dir) await rm(dir, { recursive: true, force: true });
  }
  throw new Error(`Ningún directorio deja la ruta del socket en ${MAX_SOCKET} bytes: ${candidatos.join(", ")}`);
}

function conectar(net, destino) {
  return new Promise((resolve) => {
    const cliente = net.createConnection(destino);
    cliente.setEncoding("utf8");
    let eco = "";
    cliente.setTimeout(1500, () => cliente.destroy(new Error("Tiempo de espera del eco agotado")));
    cliente.on("connect", () => cliente.end("sonda-d22e"));
    cliente.on("data", (datos) => { eco += datos; });
    cliente.once("end", () => resolve({ eco }));
    cliente.once("error", (error) => resolve({ error: error.code ?? error.message }));
  });
}

function servidorEco(t) {
  const sockets = new Set();
  let conexiones = 0;
  const servidor = net.createServer((socket) => {
    conexiones += 1;
    sockets.add(socket);
    socket.once("close", () => sockets.delete(socket));
    socket.on("error", () => socket.destroy());
    socket.on("data", (datos) => socket.write(datos));
  });
  t.after(async () => {
    for (const socket of sockets) socket.destroy();
    if (servidor.listening) await new Promise((resolve) => servidor.close(resolve));
  });
  return { servidor, conexiones: () => conexiones };
}

async function ejecutarPorMcp({ trabajo, raizDatos, servidor, home, temporales, codigo }) {
  const lanzador = fileURLToPath(new URL("../ctx-aislado.mjs", import.meta.url));
  const hijo = spawn(process.execPath, [lanzador], {
    cwd: trabajo,
    env: {
      PATH: `${path.dirname(process.execPath)}:/usr/bin:/bin`,
      HOME: home,
      TMPDIR: temporales,
      GIT_DIR: "/nonexistent",
      CTX_AISLADO_RAIZ: raizDatos,
      CTX_AISLADO_SERVIDOR: servidor,
    },
    stdio: ["pipe", "pipe", "pipe"],
    detached: true,
  });
  let stderr = "";
  let falloArranque;
  hijo.on("error", (error) => { falloArranque = error.message; });
  hijo.stdin.on("error", (error) => { falloArranque ??= error.message; });
  hijo.stderr.setEncoding("utf8");
  hijo.stderr.on("data", (datos) => { stderr = (stderr + datos).slice(-2000); });
  const cierre = new Promise((resolve) => hijo.once("close", (codigo, senal) => resolve({ codigo, senal })));
  const salida = createInterface({ input: hijo.stdout, crlfDelay: Infinity });
  const lineas = salida[Symbol.asyncIterator]();
  const enviar = (mensaje) => hijo.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...mensaje }) + "\n");

  async function solicitar(id, method, params) {
    enviar({ id, method, params });
    const plazo = new AbortController();
    // #0265: un solo plazo por solicitud; las notificaciones MCP no lo renuevan.
    const vencimiento = pausa(10000, { vencido: true }, { signal: plazo.signal });
    try {
      while (true) {
        const linea = await Promise.race([lineas.next(), vencimiento]);
        if (linea.vencido) throw new Error(`MCP agotó el plazo en ${method}. ${stderr.trim()}`);
        if (linea.done) {
          const estado = await Promise.race([cierre, pausa(500, {})]);
          const detalle = stderr.trim() || falloArranque || "sin diagnóstico en stderr";
          if (detalle.includes("sandbox_apply")) throw new Error(`Seatbelt no pudo aplicar el perfil. ${detalle}`);
          throw new Error(`Servidor MCP sin respuesta en ${method} (salida ${estado.codigo ?? estado.senal ?? "desconocida"}). ${detalle}`);
        }
        let mensaje;
        try {
          mensaje = JSON.parse(linea.value);
        } catch (error) {
          throw new Error(`JSON inválido en stdio durante ${method}`, { cause: error });
        }
        assert.equal(mensaje.jsonrpc, "2.0", `Versión JSON-RPC durante ${method}`);
        if (mensaje.id === undefined && mensaje.method) continue;
        assert.equal(mensaje.id, id, `ID JSON-RPC durante ${method}`);
        assert.ok(!mensaje.error, `Error MCP en ${method}: ${JSON.stringify(mensaje.error)}`);
        return mensaje.result;
      }
    } finally {
      plazo.abort();
    }
  }

  try {
    const version = "2025-03-26";
    const inicio = await solicitar(1, "initialize", {
      protocolVersion: version,
      capabilities: {},
      clientInfo: { name: "fixture-d22e", version: "1" },
    });
    assert.equal(inicio.serverInfo.name, "context-mode");
    assert.equal(inicio.protocolVersion, version);
    enviar({ method: "notifications/initialized" });
    const resultado = await solicitar(2, "tools/call", {
      name: "ctx_execute",
      arguments: { language: "javascript", code: codigo, timeoutMs: 5000 },
    });
    const contenido = resultado.content.map(({ text }) => text).join("\n");
    assert.ok(!resultado.isError, `ctx_execute falló: ${contenido}`);
    const linea = contenido.split("\n").find((texto) => texto.startsWith("D22E "));
    assert.ok(linea, `ctx_execute terminó sin el resultado del fixture: ${contenido}`);
    return JSON.parse(linea.slice("D22E ".length));
  } finally {
    hijo.stdin.end();
    salida.close();
    if (await Promise.race([cierre.then(() => false), pausa(750, true)]) && hijo.pid) {
      try {
        process.kill(-hijo.pid, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
      assert.ok(await Promise.race([cierre, pausa(750, null)]), "El grupo del lanzador no se cerró");
    }
  }
}

test("Seatbelt bloquea Unix y conserva el eco TCP, MCP por stdio y los límites de escritura", {
  skip: process.platform !== "darwin" && "Requiere macOS con sandbox-exec y context-mode instalado",
  timeout: 30000,
}, async (t) => {
  const ejecutable = "/usr/bin/sandbox-exec";
  await access(ejecutable);
  const servidor = process.env.CTX_AISLADO_SERVIDOR ?? servidorPorDefecto(process.execPath);
  await access(servidor).catch((error) => {
    throw new Error(`Context-mode no disponible en ${servidor}. Indica su server.mjs con CTX_AISLADO_SERVIDOR.`, { cause: error });
  });

  const repo = fileURLToPath(new URL("../../", import.meta.url));
  const raizFixtures = path.join(repo, "tmp_codex");
  await mkdir(raizFixtures, { recursive: true });
  const raiz = await realpath(await mkdtemp(path.join(raizFixtures, "d22e-")));
  const trabajo = path.join(raiz, "trabajo");
  const raizDatos = path.join(raiz, "datos");
  const datos = directorioDatos(raizDatos, trabajo);
  const temporales = path.join(trabajo, "tmp");
  const fuera = path.join(raiz, "fuera.txt");
  const dirSocket = await directorioSocket([os.tmpdir(), "/tmp", raiz]);
  const unix = { path: path.join(dirSocket, "eco.sock") };
  const ecoUnix = servidorEco(t);
  const ecoTcp = servidorEco(t);
  t.after(async () => {
    await rm(raiz, { recursive: true, force: true });
    await rm(dirSocket, { recursive: true, force: true });
    await assert.rejects(access(raiz), { code: "ENOENT" });
    t.diagnostic("Servidores cerrados y directorio del fixture eliminado");
  });
  assert.ok(!/^\/private\/(tmp|var\/folders)(\/|$)/.test(raiz), "El fixture de escritura debe quedar fuera de los temporales autorizados");
  await mkdir(temporales, { recursive: true });
  await writeFile(fuera, "control");
  assert.equal(await readFile(fuera, "utf8"), "control");

  ecoUnix.servidor.listen(unix.path);
  await once(ecoUnix.servidor, "listening");
  ecoTcp.servidor.listen(0, "127.0.0.1");
  await once(ecoTcp.servidor, "listening");
  const tcp = { host: "127.0.0.1", port: ecoTcp.servidor.address().port };
  assert.deepEqual(await conectar(net, unix), { eco: "sonda-d22e" }, "El control llega al socket Unix de prueba");
  assert.equal(ecoUnix.conexiones(), 1);
  t.diagnostic("Control sin el perfil: una conexión Unix aceptada y escritura externa comprobada");

  const ficheroTrabajo = path.join(trabajo, "prueba.txt");
  const ficheroDatos = path.join(datos, "prueba.txt");
  const codigo = `
    import net from "node:net";
    import fs from "node:fs";
    const conectar = ${conectar};
    async function probar() {
      const resultado = {
        unix: await conectar(net, ${JSON.stringify(unix)}),
        tcp: await conectar(net, ${JSON.stringify(tcp)})
      };
      fs.writeFileSync(${JSON.stringify(ficheroTrabajo)}, "trabajo");
      fs.writeFileSync(${JSON.stringify(ficheroDatos)}, "datos");
      try {
        fs.writeFileSync(${JSON.stringify(fuera)}, "aislado");
      } catch (error) {
        resultado.escrituraFuera = error.code;
      }
      console.log("D22E " + JSON.stringify(resultado));
    }
    probar().catch((error) => { console.error(error); process.exitCode = 1; });
  `;
  const resultado = await ejecutarPorMcp({ trabajo, raizDatos, servidor, temporales, home: trabajo, codigo });

  assert.deepEqual(resultado.unix, { error: "EPERM" }, "Seatbelt debe rechazar la conexión Unix con EPERM");
  assert.equal(ecoUnix.conexiones() - 1, 0, "El servidor Unix no debe aceptar conexiones del cliente aislado");
  assert.deepEqual(resultado.tcp, { eco: "sonda-d22e" }, "El cliente aislado recibe el eco TCP");
  assert.equal(ecoTcp.conexiones(), 1);
  assert.equal(await readFile(ficheroTrabajo, "utf8"), "trabajo");
  assert.equal(await readFile(ficheroDatos, "utf8"), "datos");
  assert.ok(["EPERM", "EACCES"].includes(resultado.escrituraFuera), "El perfil debe rechazar la escritura externa");
  assert.equal(await readFile(fuera, "utf8"), "control");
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
