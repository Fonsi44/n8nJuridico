import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { setTimeout as pausa } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import {
  decidirEstancado, esMiTurno, hayMargen, parsearMemoryPressure, parsearTop, parsearVmStat,
  procesosOptimos, siguienteTicket,
} from "./pesado.mjs";

const cpu = (idle) => `CPU usage: 12.50% user, 11.79% sys, ${idle}% idle \n`;
const memoria = "System-wide memory free percentage: 71%\n";
const paginas = "Mach Virtual Memory Statistics: (page size of 16384 bytes)\nPages free: 8383.\n";
const total = 25_769_803_776;

test("top ignora la primera muestra y conserva el mínimo de las demás", () => {
  assert.equal(parsearTop(cpu(0) + cpu("75.70")), 75.7);
  assert.equal(parsearTop(cpu(0) + cpu("75.70") + cpu("62.25")), 62.25);
  assert.equal(parsearTop(cpu(99)), null);
  assert.equal(parsearTop(cpu(99) + cpu(78) + "CPU usage: 11% user"), null);
  assert.equal(parsearTop(cpu(0) + cpu(101)), null);
  assert.equal(parsearTop(""), null);
});

test("memory_pressure reconoce el porcentaje completo", () => {
  assert.equal(parsearMemoryPressure(memoria), 71);
  assert.equal(parsearMemoryPressure("System-wide memory free percentage: 7"), null);
  assert.equal(parsearMemoryPressure("System-wide memory free percentage: 101%"), null);
  assert.equal(parsearMemoryPressure(""), null);
});

test("vm_stat suma páginas libres y especulativas con el tamaño indicado", () => {
  assert.equal(parsearVmStat(paginas, total), 100 * 8383 * 16384 / total);
  assert.equal(parsearVmStat(paginas + "Pages speculative: 317.\n", total), 100 * 8700 * 16384 / total);
  assert.equal(parsearVmStat(paginas.replace("8383.", "8383"), total), null);
  assert.equal(parsearVmStat(paginas + "Pages speculative: 3", total), null);
  assert.equal(parsearVmStat(paginas, 0), null);
  assert.equal(parsearVmStat("", total), null);
});

test("el margen mínimo es del 15 % para cualquier ticket y exige mediciones", () => {
  const margen = (cpuLibre, memLibre, exclusivo = false) => hayMargen({ cpuLibre, memLibre, exclusivo });
  assert.equal(margen(10, 90), false);
  assert.equal(margen(40, 14), false);
  assert.equal(margen(25, 90), true);
  assert.equal(margen(15, 15), true);
  assert.equal(margen(null, 90, true), false);
  assert.equal(margen(90, null, true), false);
});

test("el cupo deja el margen de CPU y descuenta los procesos de los tickets activos", () => {
  const maquina = { nucleos: 18, memLibreMB: 24_000, reservaMB: 3600 };
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 90 }), 13);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 40, procesosAsignados: 10 }), 4);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 10 }), 0);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 50, procesosAsignados: 8 }), 6);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 90, procesosAsignados: 14 }), 1);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 90, procesosAsignados: 15 }), 0);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 90, memLibreMB: 6800 }), 3);
  assert.equal(procesosOptimos({ ...maquina, cpuLibre: 90, memLibreMB: 4500 }), 0);
});

test("dos Stryker comparten la cola y el segundo espera si el primero agota el cupo", async () => {
  const salidas = fileURLToPath(new URL("../../tmp_codex/salidas/", import.meta.url));
  await fs.mkdir(salidas, { recursive: true });
  const dir = await fs.mkdtemp(path.join(salidas, "cola-test-"));
  const cli = fileURLToPath(new URL("../pesado.mjs", import.meta.url));
  const stryker = path.join(dir, "stryker");
  const espera = "setInterval(() => {}, 1000)";
  const supervisores = [];

  function iniciar(cpuLibre) {
    // Solo se simulan las mediciones. La cola, el supervisor y el hijo son reales.
    const precarga = `
      import os from "node:os";
      import childProcess from "node:child_process";
      import { syncBuiltinESMExports } from "node:module";
      import { promisify } from "node:util";
      Object.defineProperty(process, "platform", { value: "darwin" });
      os.availableParallelism = () => 18;
      os.totalmem = () => ${total};
      childProcess.execFile = () => {};
      childProcess.execFile[promisify.custom] = async (orden) => ({
        stdout: { top: ${JSON.stringify(cpu(0) + cpu(cpuLibre))},
          memory_pressure: ${JSON.stringify(memoria)} }[orden] ?? "",
      });
      syncBuiltinESMExports();
    `;
    const hijo = spawn(process.execPath, ["--import", `data:text/javascript,${encodeURIComponent(precarga)}`,
      cli, "ejecutar", "--max-min", "0.3", "--", stryker, "-e", espera], {
      // Este test mide el reparto del cupo de CPU; el límite de plazas tiene su propio test (hayPlaza).
      env: { ...process.env, N8N_PESADO_DIR: dir, N8N_PESADO_TITULAR: "", N8N_PESADO_MAX_ACTIVOS: "10" },
      stdio: ["ignore", "ignore", "inherit"],
    });
    const cierre = new Promise((resolver) => hijo.once("close", resolver));
    supervisores.push({ hijo, cierre });
    return hijo;
  }

  async function esperarTicket(hijo, condicion) {
    const plazo = Date.now() + 5000;
    while (Date.now() < plazo) {
      const archivo = (await fs.readdir(dir)).find((nombre) => nombre.startsWith(`ticket-${hijo.pid}-`));
      if (archivo) {
        const actual = JSON.parse(await fs.readFile(path.join(dir, archivo), "utf8"));
        if (actual.numero !== null && condicion(actual)) return actual;
      }
      await pausa(20);
    }
    assert.fail(`el ticket de ${hijo.pid} no alcanzó el estado esperado`);
  }

  try {
    await fs.symlink(process.execPath, stryker);
    const primero = iniciar(60);
    const activo = await esperarTicket(primero, (actual) => actual.enCurso);
    assert.equal(activo.exclusivo, false);
    assert.equal(activo.procesos, 8);

    const segundo = iniciar(50);
    const concurrente = await esperarTicket(segundo, (actual) => actual.enCurso);
    assert.equal(concurrente.exclusivo, false);
    assert.equal(concurrente.procesos, 6);

    const tercero = iniciar(97);
    const restante = await esperarTicket(tercero, (actual) => actual.enCurso);
    assert.equal(restante.procesos, 1);

    const cuarto = iniciar(97);
    const pendiente = await esperarTicket(cuarto, () => true);
    assert.equal(pendiente.enCurso, false);
    primero.kill();
    await supervisores[0].cierre;
    const admitido = await esperarTicket(cuarto, (actual) => actual.enCurso);
    assert.equal(admitido.procesos, 8);
  } finally {
    for (const { hijo } of supervisores) hijo.kill();
    await Promise.all(supervisores.map(({ cierre }) => cierre));
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("los scripts de suite, verificación y mutación comparten la cola por defecto", async () => {
  const { scripts } = JSON.parse(await fs.readFile(new URL("../../package.json", import.meta.url), "utf8"));
  for (const nombre of ["test", "test:cobertura", "verificar", "mutar", "mutar:herramientas"]) {
    assert.doesNotMatch(scripts[nombre], /\s--exclusivo\b/, nombre);
  }
});

test("un trabajo compartido no presta su turno a una orden anidada exclusiva", () => {
  const cli = fileURLToPath(new URL("../pesado.mjs", import.meta.url));
  const resultado = spawnSync(process.execPath, [cli, "ejecutar", "--exclusivo", "--", process.execPath, "-e", ""], {
    env: { ...process.env, N8N_PESADO_TITULAR: "1" },
    encoding: "utf8", timeout: 5000,
  });
  assert.equal(resultado.status, 1, resultado.stderr);
  assert.match(resultado.stderr, /necesita un turno exclusivo/);
});

test("el estancamiento usa la actividad más reciente y prevalece el tope", () => {
  const opciones = { inicio: 0, ultimaActividad: 0, estancadoMin: 20, maxMin: 90 };
  assert.equal(decidirEstancado({ ...opciones, ahora: 1_199_999 }), null);
  assert.equal(decidirEstancado({ ...opciones, ahora: 1_200_000 }), "estancado");
  assert.equal(decidirEstancado({ ...opciones, ahora: 1_200_000, ultimaActividad: 1 }), null);
  assert.equal(decidirEstancado({ ...opciones, ahora: 5_399_999, estancadoMin: null }), null);
  assert.equal(decidirEstancado({ ...opciones, ahora: 5_400_000 }), "tope");
});

const ticket = (numero, pid, exclusivo = false, enCurso = false) => ({ numero, pid, exclusivo, enCurso });
const vivo = (pid) => pid !== 99;

test("secuencia numérica y desempate de solicitudes concurrentes", () => {
  assert.equal(siguienteTicket([]), 1);
  assert.equal(siguienteTicket(["2-25.json", "11-40.json", "9-21.json", ".ultimo", "sin-ticket"]), 12);
  const a = ticket(1, 21), b = ticket(1, 22);
  assert.equal(esMiTurno(b, [b, a], vivo), false);
  assert.equal(esMiTurno(a, [b, a], vivo), true);
  assert.equal(esMiTurno(b, [b, { ...a, numero: null }], vivo), false);
});

test("FIFO entre pendientes, compartidos concurrentes y exclusivos solos", () => {
  const muerto = ticket(1, 99, true, true);
  const activo = ticket(2, 22, false, true);
  const comun = ticket(3, 23), solo = ticket(4, 24, true), posterior = ticket(5, 25);
  assert.equal(esMiTurno(comun, [solo, muerto, activo, comun], vivo), true);
  assert.equal(esMiTurno(solo, [muerto, activo, solo], vivo), false);
  assert.equal(esMiTurno(solo, [muerto, solo], vivo), true);
  assert.equal(esMiTurno(posterior, [posterior, solo], vivo), false);
  assert.equal(esMiTurno(posterior, [posterior, { ...solo, enCurso: true }], vivo), false);
  assert.equal(esMiTurno(solo, [solo, { ...posterior, enCurso: true }], vivo), false);
});

test("el titular reutiliza su cupo, conserva los argumentos y devuelve el código del hijo", async () => {
  const cli = fileURLToPath(new URL("../pesado.mjs", import.meta.url));
  const resultado = spawnSync(process.execPath, [cli, "ejecutar", "--", process.execPath, "-e",
    "console.log(process.env.N8N_PESADO_PROCESOS, process.argv[1]); process.exitCode = 7;", "--", "--help"], {
    env: { ...process.env, N8N_PESADO_TITULAR: "1", N8N_PESADO_PROCESOS: "13" },
    encoding: "utf8", timeout: 5000,
  });
  assert.equal(resultado.status, 7, resultado.stderr);
  assert.equal(resultado.stdout.trim(), "13 --help");
});

test("hayPlaza limita los trabajos compartidos en curso a la vez", async () => {
  const { hayPlaza } = await import("./pesado.mjs");
  const yo = { pid: 1 };
  const enCurso = (pid) => ({ pid, enCurso: true, numero: pid });
  assert.equal(hayPlaza(yo, [yo, enCurso(2)], 2), true);
  assert.equal(hayPlaza(yo, [yo, enCurso(2), enCurso(3)], 2), false);
  // los que esperan no ocupan plaza, y mi propio ticket no cuenta
  assert.equal(hayPlaza(yo, [{ ...yo, enCurso: true }, enCurso(2), { pid: 3, enCurso: false, numero: 3 }], 2), true);
});

test("leerMaxActivos: vacío es 2; solo enteros positivos (#0073)", async () => {
  const { leerMaxActivos } = await import("./pesado.mjs");
  assert.equal(leerMaxActivos(undefined), 2);
  assert.equal(leerMaxActivos(""), 2);
  assert.equal(leerMaxActivos("3"), 3);
  for (const malo of ["-1", "0", "2.5", "abc", "Infinity"]) assert.throws(() => leerMaxActivos(malo), RangeError, malo);
});

test("hayPlaza aplica el máximo menor de los tickets vivos, en los dos órdenes de llegada (#0070)", async () => {
  const { hayPlaza } = await import("./pesado.mjs");
  const t = (pid, maxActivos, enCurso = true) => ({ pid, numero: pid, enCurso, maxActivos });
  // dos en curso con máximo 2: un tercero con máximo 10 no entra, llegue antes o después de ellos
  assert.equal(hayPlaza(t(3, 10, false), [t(1, 2), t(2, 2), t(3, 10, false)], 10), false);
  assert.equal(hayPlaza(t(1, 10, false), [t(1, 10, false), t(2, 2), t(3, 2)], 10), false);
  // un ticket que espera con máximo 1 también fija la política común
  assert.equal(hayPlaza(t(1, 2, false), [t(1, 2, false), t(2, 2), t(3, 1, false)], 2), false);
  // un cliente anterior sin el campo ocupa plaza pero no rompe el mínimo (Math.min con undefined daría NaN)
  assert.equal(hayPlaza(t(1, 2, false), [t(1, 2, false), { pid: 2, numero: 2, enCurso: true }], 2), true);
  assert.equal(hayPlaza(t(1, 2, false), [t(1, 2, false), { pid: 2, numero: 2, enCurso: true }, t(3, 2)], 2), false);
});

test("un máximo de activos inválido falla antes de publicar el ticket (#0073)", async () => {
  const dir = await fs.mkdtemp(path.join(process.env.TMPDIR ?? "/tmp", "pesado-max-"));
  try {
    const cli = fileURLToPath(new URL("../pesado.mjs", import.meta.url));
    const resultado = spawnSync(process.execPath, [cli, "ejecutar", "--", process.execPath, "-e", "0"], {
      env: { ...process.env, N8N_PESADO_DIR: dir, N8N_PESADO_TITULAR: "", N8N_PESADO_MAX_ACTIVOS: "-1" },
      encoding: "utf8", timeout: 5000,
    });
    assert.notEqual(resultado.status, 0);
    assert.match(resultado.stderr, /N8N_PESADO_MAX_ACTIVOS/);
    assert.deepEqual(await fs.readdir(dir), []);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
