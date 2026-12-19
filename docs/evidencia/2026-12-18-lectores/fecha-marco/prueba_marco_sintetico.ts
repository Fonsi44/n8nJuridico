// Pruebas de marco-sintetico.ts, sin API ni red ni Postgres. Desde la raíz del repo:
//   node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_marco_sintetico.ts
// Dobles de `validarFechaDelPlan` construidos a mano, y el conjunto sellado marco-sintetico.json.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluar, regresion, veredicto, type Caso, type Fn } from './marco-sintetico';

const carpeta = 'docs/evidencia/2026-12-18-lectores/fecha-marco';
const { casos } = JSON.parse(readFileSync(`${carpeta}/marco-sintetico.json`, 'utf8')) as { casos: Caso[] };

// --- 1. el conjunto sellado ---
assert.equal(casos.length, 74);
assert.equal(new Set(casos.map(c => c.id)).size, 74);
assert.equal(casos.filter(c => c.exigido).length, 62);
// v2 (P2-1 de nj-calidad): «una sola fecha» significa un solo año en los mensajes del usuario, y N307 (con dos) no puede rotularse así.
const anios = (c: Caso) => c.mensajes.join(' ').match(/\b\d{4}\b/g)?.length ?? 0;
const porId = (id: string) => casos.find(c => c.id === id)!;
for (const c of casos) {
  if (c.grupo === 'N5' || ['N305', 'N306'].includes(c.id)) assert.equal(anios(c), 1, `${c.id}: una sola fecha`);
  if (/una sola fecha/.test(c.nombre)) assert.equal(anios(c), 1, `${c.id}: rotulado «una sola fecha» y lleva ${anios(c)}`);
}
assert.ok(anios(porId('N307')) >= 2 && /dos fechas/.test(porId('N307').nombre), 'N307 lleva dos fechas y lo dice');
// la fecha futura única (N305 mes, y N501-N504 con día, ISO, numérica y año suelto) esperan null y son EXIGIDAS (v3: decisión del propietario,
// 19/12 00:53; en la v2 eran informativas por el choque con la fila P1-5 de tests/pipeline/run.test.ts); el control de la batería, valor y exigido
const FUTURA_UNICA = ['N305', 'N501', 'N502', 'N503', 'N504'];
assert.deepEqual(FUTURA_UNICA.map(i => [porId(i).exigido, porId(i).esperado]), Array(5).fill([true, null]));
assert.deepEqual(['N505', 'N506'].map(i => porId(i).exigido), [false, false]);
assert.deepEqual([porId('N507').exigido, porId('N507').esperado, porId('N507').hoy], [true, '2012-02-01', '2012-01-09']);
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
assert.deepEqual(malaB.filter(f => !f.ok && f.exigido).map(f => f.id), ['O01', 'O02', 'N507']);
// un valor distinto de la propuesta no vale (ni hoy, ni otra fecha)
const conHoy: Fn = (prop, hoy, msgs) => (perfecta(prop, hoy, msgs) === null ? null : hoy);
assert.deepEqual(evaluar(conHoy, casos).filter(f => !f.ok && f.exigido).map(f => f.id), ['O01', 'O02', 'N507']);
// P3-1 de nj-calidad: el arreglo natural «propuesta > hoy → null» rompe der-lau-retracto. Lo ven dos cosas: N507 (control directo, sin batería)
// y `regresion` sobre la batería (comprobado con `main` real: `distintos` = der-lau-retracto; abajo, con el doble de `main` de la sección 3)
const ingenuo: Fn = (prop, hoy, msgs) => (prop > hoy ? null : perfecta(prop, hoy, msgs));
assert.deepEqual(evaluar(ingenuo, casos).filter(f => !f.ok && f.exigido).map(f => f.id), ['N507']);
// una rama sin el arreglo de la fecha futura única (la de P2-C, y `main`) da la propuesta en esos cinco casos y falla exactamente esos cinco exigidos
const sinN305: Fn = (prop, hoy, msgs) => { const c = casos.find(x => x.propuesta === prop && x.hoy === hoy && x.mensajes.join('|') === msgs.join('|'))!; return FUTURA_UNICA.includes(c.id) ? prop : c.esperado; };
assert.deepEqual(evaluar(sinN305, casos).filter(f => !f.ok && f.exigido).map(f => f.id), FUTURA_UNICA);
assert.equal(veredicto(evaluar(sinN305, casos), []).apta, false);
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
const ingenuoSobreMain: Fn = (prop, hoy, msgs) => (prop > hoy ? null : main(prop, hoy, msgs));
assert.ok(regresion(ingenuoSobreMain, main, bateria).distintos.includes('der-lau-retracto'), 'el arreglo ingenuo cambia der-lau-retracto en la regresión');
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
