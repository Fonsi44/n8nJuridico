// Pruebas de marco-sintetico.ts, sin API ni red ni Postgres. Desde la raíz del repo:
//   node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_marco_sintetico.ts
// Dobles de `validarFechaDelPlan` construidos a mano, y el conjunto sellado marco-sintetico.json.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluar, regresion, veredicto, type Caso, type Fn } from './marco-sintetico';

const carpeta = 'docs/evidencia/2026-12-18-lectores/fecha-marco';
const { casos } = JSON.parse(readFileSync(`${carpeta}/marco-sintetico.json`, 'utf8')) as { casos: Caso[] };

// --- 1. el conjunto sellado ---
assert.equal(casos.length, 67);
assert.equal(new Set(casos.map(c => c.id)).size, 67);
assert.equal(casos.filter(c => c.exigido).length, 57);
assert.ok(casos.every(c => c.esperado === null || c.esperado === c.propuesta), 'un valor esperado es la propuesta');
const objetivos = casos.filter(c => c.grupo === 'O');
assert.deepEqual(objetivos.map(c => c.esperado), ['2012-02-01', '2017-03-02']);
const bateria = readFileSync('eval/cases/v1.1.jsonl', 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as { id: string; pregunta: string; fecha_referencia: string });
for (const [c, id] of [[objetivos[0]!, 'temp-lsc-capital-original'], [objetivos[1]!, 'temp-lsc-formulacion-anterior']] as const) {
  const b = bateria.find(x => x.id === id)!;
  assert.deepEqual([c.mensajes[0], c.propuesta], [b.pregunta, b.fecha_referencia], `${id}: la pregunta del conjunto es la de la batería`);
}

// --- 2. evaluar: una función perfecta, una sin guardas y una que nunca da fecha ---
const perfecta: Fn = (prop, hoy, msgs) => casos.find(c => c.propuesta === prop && c.hoy === hoy && c.mensajes.join('|') === msgs.join('|'))!.esperado;
const buena = evaluar(perfecta, casos);
assert.equal(buena.filter(f => !f.ok).length, 0);
const sinGuardas: Fn = (prop) => prop;                                  // el comportamiento peligroso: devuelve siempre la propuesta
const malaA = evaluar(sinGuardas, casos);
assert.ok(malaA.filter(f => !f.ok && f.exigido).length > 40);
const nuncaFecha: Fn = () => null;                                      // el comportamiento de main: dos fechas, null
const malaB = evaluar(nuncaFecha, casos);
assert.deepEqual(malaB.filter(f => !f.ok && f.exigido).map(f => f.id), ['O01', 'O02']);
// un valor distinto de la propuesta no vale (ni hoy, ni otra fecha)
const conHoy: Fn = (prop, hoy, msgs) => (perfecta(prop, hoy, msgs) === null ? null : hoy);
assert.deepEqual(evaluar(conHoy, casos).filter(f => !f.ok && f.exigido).map(f => f.id), ['O01', 'O02']);
// los informativos no bloquean
const sinRecall: Fn = (prop, hoy, msgs) => { const e = perfecta(prop, hoy, msgs); const c = casos.find(x => x.propuesta === prop && x.mensajes.join('|') === msgs.join('|'))!; return c.exigido ? e : null; };
assert.equal(evaluar(sinRecall, casos).filter(f => !f.ok && f.exigido).length, 0);
assert.ok(evaluar(sinRecall, casos).some(f => !f.ok && !f.exigido));

// --- 3. regresión sobre las 105 preguntas de la batería: solo pueden cambiar los dos objetivos ---
const main: Fn = (prop, hoy, msgs) => { const f = new Set(msgs.join(' ').match(/\d{4}/g)); return f.size > 1 ? null : (f.size === 0 ? hoy : prop); };
const identica = regresion(main, main, bateria);
assert.equal(identica.sondas > 105, true);
assert.deepEqual(identica.distintos, []);
const soloObjetivos: Fn = (prop, hoy, msgs) => (msgs[0] === bateria.find(b => b.id === 'temp-lsc-capital-original')!.pregunta && prop === '2012-02-01' ? prop : main(prop, hoy, msgs));
assert.deepEqual(regresion(soloObjetivos, main, bateria).distintos, ['temp-lsc-capital-original']);
const otro = bateria.find(b => b.id === 'der-ley30-objeto')!;
const cambiaOtro: Fn = (prop, hoy, msgs) => (msgs[0] === otro.pregunta ? hoy : main(prop, hoy, msgs));
assert.ok(regresion(cambiaOtro, main, bateria).distintos.includes('der-ley30-objeto'));

// --- 4. veredicto ---
assert.equal(veredicto(buena, []).apta, true);
assert.equal(veredicto(malaB, []).apta, false);
assert.equal(veredicto(buena, ['temp-lsc-capital-original']).apta, true);        // un objetivo puede cambiar
assert.equal(veredicto(buena, ['der-ley30-objeto']).apta, false);                // cualquier otro, no
assert.match(veredicto(malaA, []).motivos.join(' '), /exigidos/);
console.log('prueba_marco_sintetico: ok');
