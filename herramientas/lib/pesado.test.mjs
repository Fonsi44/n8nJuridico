import assert from "node:assert/strict";
import { test } from "node:test";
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

test("margen mínimo y degradación conservadora", () => {
  const margen = (cpuLibre, memLibre, exclusivo = false) => hayMargen({ cpuLibre, memLibre, exclusivo });
  assert.equal(margen(14, 16, true), false);
  assert.equal(margen(16, 14), false);
  assert.equal(margen(15, 15), true);
  assert.equal(margen(16, 16), true);
  assert.equal(margen(null, 16), false);
  assert.equal(margen(16, undefined, true), true);
  assert.equal(margen(null, null, true), true);
  assert.equal(margen(null, 14, true), false);
  assert.equal(hayMargen({ cpuLibre: 15, memLibre: 15 }, 16), false);
});

test("procesos limitados por CPU o memoria, con suelo de uno", () => {
  const procesos = (memLibreMB) => procesosOptimos({ nucleos: 18, memLibreMB, reservaMB: 3600 });
  assert.equal(procesos(24_000), 15);
  assert.equal(procesos(6800), 3);
  assert.equal(procesos(3500), 1);
  assert.equal(procesosOptimos({ nucleos: 1, memLibreMB: 3000, reservaMB: 0, costeMB: 500 }), 1);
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
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const cli = fileURLToPath(new URL("../pesado.mjs", import.meta.url));
  const resultado = spawnSync(process.execPath, [cli, "ejecutar", "--", process.execPath, "-e",
    "console.log(process.env.N8N_PESADO_PROCESOS, process.argv[1]); process.exitCode = 7;", "--", "--help"], {
    env: { ...process.env, N8N_PESADO_TITULAR: "1", N8N_PESADO_PROCESOS: "4" },
    encoding: "utf8", timeout: 5000,
  });
  assert.equal(resultado.status, 7, resultado.stderr);
  assert.equal(resultado.stdout.trim(), "4 --help");
});
