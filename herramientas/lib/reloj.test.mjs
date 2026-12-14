import { test } from "node:test";
import assert from "node:assert/strict";
import { crearRelojDespierto } from "./reloj.mjs";

test("el reloj despierto avanza con el tiempo normal entre lecturas", () => {
  let t = 1000;
  const reloj = crearRelojDespierto(() => t, 15_000);
  t += 5000; assert.equal(reloj(), 5000);
  t += 5000; assert.equal(reloj(), 10_000);
});

test("un salto mayor que el tope entre lecturas es una suspensión y cuenta solo el tope", () => {
  let t = 0;
  const reloj = crearRelojDespierto(() => t, 15_000);
  t += 5000; reloj();
  t += 3 * 3600_000; // el Mac durmió tres horas
  assert.equal(reloj(), 20_000);
  t += 5000; assert.equal(reloj(), 25_000);
});

test("un reloj que retrocede no resta tiempo", () => {
  let t = 10_000;
  const reloj = crearRelojDespierto(() => t, 15_000);
  t -= 4000; assert.equal(reloj(), 0);
  t += 1000; assert.equal(reloj(), 1000);
});
