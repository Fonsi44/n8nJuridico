import { test } from "node:test";
import assert from "node:assert/strict";
import { crearRelojDespierto, leerUltimoReposo, vigilarPlazo } from "./reloj.mjs";

// Reloj falso: `t` imita performance.now (cuenta también el reposo, como Node en macOS) y `p` la hora de pared.
function falso({ reposo = () => null, umbral = 3000 } = {}) {
  const r = { t: 0, p: 1_000_000 };
  r.reloj = crearRelojDespierto({ ahora: () => r.t, pared: () => r.p, reposo, umbral });
  r.pasar = (ms) => { r.t += ms; r.p += ms; };
  return r;
}

test("sin reposo, el reloj suma todo el tiempo entre lecturas, también un hueco largo (#0071)", () => {
  const r = falso();
  r.pasar(1000); assert.equal(r.reloj(), 1000);
  r.pasar(40_000); // el bucle estuvo bloqueado 40 s despierto: no es un reposo y cuenta entero
  assert.equal(r.reloj(), 41_000);
});

test("un hueco con reposo suma solo lo despierto antes y después del reposo (#0071)", () => {
  let reposo = null;
  const r = falso({ reposo: () => reposo });
  r.pasar(1000); r.reloj();
  const desde = r.p;
  reposo = { inicio: desde + 400, fin: desde + 3 * 3600_000 - 600 };
  r.pasar(3 * 3600_000);
  assert.equal(r.reloj(), 1000 + 400 + 600);
});

test("con varios reposos en un hueco solo se conoce el último: lo anterior se acota a `umbral` (#0071)", () => {
  let reposo = null;
  const r = falso({ reposo: () => reposo, umbral: 3000 });
  const desde = r.p;
  reposo = { inicio: desde + 3600_000, fin: desde + 3600_000 + 60_000 }; // último reposo, tras otros anteriores
  r.pasar(3600_000 + 60_000 + 500);
  assert.equal(r.reloj(), 3000 + 500);
});

test("un reposo anterior a la última lectura no cambia nada: el hueco cuenta entero", () => {
  const r = falso({ reposo: () => ({ inicio: 10, fin: 20 }) });
  r.pasar(10_000);
  assert.equal(r.reloj(), 10_000);
});

test("un reloj que retrocede no resta tiempo", () => {
  const r = falso();
  r.t -= 4000; assert.equal(r.reloj(), 0);
  r.pasar(1000); assert.equal(r.reloj(), 1000);
});

test("leerUltimoReposo lee kern.sleeptime y kern.waketime en ms de pared, y null si no puede", () => {
  const salida = "{ sec = 1797224798, usec = 36795 } Mon Dec 14 06:06:38 2026\n"
    + "{ sec = 1797224966, usec = 775701 } Mon Dec 14 06:09:26 2026\n";
  assert.deepEqual(leerUltimoReposo(() => salida), { inicio: 1797224798036.795, fin: 1797224966775.701 });
  assert.equal(leerUltimoReposo(() => { throw new Error("sin sysctl"); }), null);
  assert.equal(leerUltimoReposo(() => "basura"), null);
  assert.equal(leerUltimoReposo(() => salida.split("\n").reverse().join("\n")), null); // despertar antes de dormir
});

// Temporizador falso: guarda la siguiente revisión y la ejecuta al avanzar el reloj.
function temporizador(r) {
  const t = { pendiente: null, esperas: [] };
  t.programar = (fn, ms) => { t.pendiente = { fn, ms }; t.esperas.push(ms); return t.esperas.length; };
  t.cancelar = () => { t.pendiente = null; };
  t.avanzar = () => { const { fn, ms } = t.pendiente; t.pendiente = null; r.pasar(ms); fn(); };
  return t;
}

test("vigilarPlazo rechaza plazos que no son positivos y finitos sin programar nada (#0072)", () => {
  const r = falso();
  const t = temporizador(r);
  for (const ms of [NaN, 0, -5, Infinity, undefined]) {
    assert.throws(() => vigilarPlazo(ms, () => {}, { despierto: r.reloj, periodo: 1000, ...t }), RangeError);
  }
  assert.equal(t.esperas.length, 0);
});

test("vigilarPlazo vence en el plazo exacto aunque no sea múltiplo del periodo (#0074)", () => {
  const r = falso();
  const t = temporizador(r);
  let vencidoEn = null;
  const plazo = vigilarPlazo(6000, () => { vencidoEn = r.reloj(); }, { despierto: r.reloj, periodo: 5000, ...t });
  t.avanzar();
  assert.equal(vencidoEn, null);
  t.avanzar();
  assert.equal(vencidoEn, 6000);
  assert.deepEqual(t.esperas, [5000, 1000]);
  assert.equal(plazo.vencido(), true);
});

test("vigilarPlazo con un reposo de 3 h a 15 s del plazo no vence; sí al completar lo despierto (#0071)", () => {
  let reposo = null;
  const r = falso({ reposo: () => reposo });
  const t = temporizador(r);
  let vencido = false;
  vigilarPlazo(1800_000, () => { vencido = true; }, { despierto: r.reloj, periodo: 5000, ...t });
  while (r.reloj() < 1785_000) t.avanzar();
  const desde = r.p;
  reposo = { inicio: desde + 100, fin: desde + 3 * 3600_000 };
  t.pendiente.ms = 3 * 3600_000; // la revisión siguiente llega tras el reposo
  t.avanzar();
  assert.equal(vencido, false);
  while (!vencido) t.avanzar();
  assert.equal(r.reloj(), 1800_000);
});

test("vigilarPlazo.cancelar detiene las revisiones", () => {
  const r = falso();
  const t = temporizador(r);
  const plazo = vigilarPlazo(10_000, () => assert.fail("no debe vencer"), { despierto: r.reloj, periodo: 1000, ...t });
  plazo.cancelar();
  assert.equal(t.pendiente, null);
  assert.equal(plazo.vencido(), false);
});
