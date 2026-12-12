import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { setTimeout as pausa } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import {
  decidirEstancado, esMiTurno, hayMargen, parsearMemoryPressure, parsearTop, parsearVmStat,
  procesosOptimos, requiereExclusividad, siguienteTicket,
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

test("margen mínimo y degradación conservadora", () => {
  const margen = (cpuLibre, memLibre, exclusivo = false) => hayMargen({ cpuLibre, memLibre, exclusivo });
  assert.equal(margen(14, 16, true), false);
  assert.equal(margen(16, 14), false);
  assert.equal(margen(20, 40), false);
  assert.equal(margen(29, 40), false);
  assert.equal(margen(30, 15), true);
  assert.equal(margen(15, 15, true), true);
  assert.equal(margen(null, 16), false);
  assert.equal(margen(16, undefined, true), true);
  assert.equal(margen(null, null, true), true);
  assert.equal(margen(null, 14, true), false);
  assert.equal(hayMargen({ cpuLibre: 40, memLibre: 15 }, 16), false);
});

test("procesos limitados por CPU o memoria, con suelo de uno", () => {
  const procesos = (memLibreMB, cpuLibre = 100) => procesosOptimos({ nucleos: 18, cpuLibre, memLibreMB, reservaMB: 3600 });
  assert.equal(procesos(24_000, 40), 6);
  assert.equal(procesos(24_000), 15);
  assert.equal(procesos(6800), 3);
  assert.equal(procesos(3500), 1);
  assert.equal(procesos(24_000, null), 1);
  assert.equal(procesosOptimos({ nucleos: 1, memLibreMB: 3000, reservaMB: 0, costeMB: 500 }), 1);
});

test("Stryker sin --exclusivo publica un ticket exclusivo y espera al exclusivo activo", async () => {
  const salidas = fileURLToPath(new URL("../../tmp_codex/salidas/", import.meta.url));
  await fs.mkdir(salidas, { recursive: true });
  const dir = await fs.mkdtemp(path.join(salidas, "cola-test-"));
  const cli = fileURLToPath(new URL("../pesado.mjs", import.meta.url));
  const nombre = `ticket-${process.pid}-0000.json`;
  const activo = ticket(1, process.pid, true, true);
  let hijo, cierre;
  try {
    await fs.writeFile(path.join(dir, nombre), JSON.stringify(activo));
    hijo = spawn(process.execPath, [cli, "ejecutar", "--", path.join(dir, "stryker"), "run"], {
      env: { ...process.env, N8N_PESADO_DIR: dir, N8N_PESADO_TITULAR: "" },
      stdio: "ignore",
    });
    cierre = new Promise((resolver) => hijo.once("close", resolver));
    const plazo = Date.now() + 5000;
    let pendiente;
    while (Date.now() < plazo) {
      const entrada = (await fs.readdir(dir)).find((archivo) => archivo.startsWith(`ticket-${hijo.pid}-`));
      if (entrada) {
        pendiente = JSON.parse(await fs.readFile(path.join(dir, entrada), "utf8"));
        if (pendiente.numero !== null) break;
      }
      await pausa(20);
    }
    assert.equal(pendiente?.numero, 2);
    assert.equal(pendiente.enCurso, false);
    assert.equal(pendiente.exclusivo, true);
    assert.equal(esMiTurno(pendiente, [activo, pendiente], vivo), false);
    assert.equal(esMiTurno(pendiente, [{ ...activo, exclusivo: false }, pendiente], vivo), false);
  } finally {
    hijo?.kill();
    await cierre;
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("reconoce las entradas de la suite completa, Stryker y el pre-push", () => {
  for (const orden of [
    ["pnpm", "mutar", "--mutate", "src/a.ts"],
    ["pnpm", "test"],
    ["pnpm", "run", "test:cobertura"],
    ["pnpm", "-C", ".", "test"],
    ["pnpm", "verificar", "--sin-mutantes"],
    ["pnpm", "exec", "stryker", "run"],
    ["sh", "-c", "exec stryker run"],
    ["sh", "-c", "pnpm lint && pnpm -C . test"],
    ["node", "herramientas/verificar.mjs", "push"],
  ]) assert.equal(requiereExclusividad(orden), true, JSON.stringify(orden));
  assert.equal(requiereExclusividad(["pnpm", "test:live"]), false);
  assert.equal(requiereExclusividad(["node", "herramientas/verificar.mjs", "commit"]), false);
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
    env: { ...process.env, N8N_PESADO_TITULAR: "1", N8N_PESADO_PROCESOS: "4" },
    encoding: "utf8", timeout: 5000,
  });
  assert.equal(resultado.status, 7, resultado.stderr);
  assert.equal(resultado.stdout.trim(), "4 --help");
});
