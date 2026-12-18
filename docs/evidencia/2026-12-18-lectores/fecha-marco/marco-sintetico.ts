// Comprobación previa sintética de fecha-marco (laboratorio, 18/12). Sin API, sin red, sin Postgres: ejecuta la función pura
// `validarFechaDelPlan` del árbol medido sobre el conjunto sellado marco-sintetico.json y compara el resultado con el de un árbol base.
// Uso, desde la raíz de cualquier árbol con node_modules:
//   node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts <raíz del árbol medido> <raíz del árbol base>
// Condición previa del lanzamiento de la terna 3 (REGLA-terna-fecha-marco.md): `apta` verdadero. No es una métrica de la terna.
// No depende del enfoque de la rama: solo de la firma `validarFechaDelPlan(propuesta, hoy, mensajesUsuario) -> fecha | null`.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export type Fn = (propuesta: string, hoy: string, mensajes: readonly string[]) => string | null;
export type Caso = { id: string; grupo: string; nombre: string; mensajes: string[]; propuesta: string; hoy: string; esperado: string | null; exigido: boolean };
type CasoBateria = { id: string; pregunta: string; fecha_referencia: string; historial?: { role: string; content: string }[] };

export const OBJETIVOS = ['temp-lsc-capital-original', 'temp-lsc-formulacion-anterior'];
const HOY_DE_LA_TERNA = '2026-12-18';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function evaluar(fn: Fn, casos: readonly Caso[]) {
  return casos.map(c => {
    const obtenido = fn(c.propuesta, c.hoy, c.mensajes);
    return { id: c.id, grupo: c.grupo, nombre: c.nombre, esperado: c.esperado, obtenido, exigido: c.exigido, ok: obtenido === c.esperado };
  });
}

function sondas(c: CasoBateria) {
  const previos = (c.historial ?? []).filter(t => t.role === 'user').map(t => t.content).reverse();
  const mensajes = [c.pregunta, ...previos];
  const propuestas = new Set<string>([c.fecha_referencia]);
  const texto = mensajes.join(' ').toLowerCase();
  for (const m of texto.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)) { propuestas.add(`${m[1]}-01-01`); propuestas.add(`${m[1]}-02-01`); }
  for (const m of texto.matchAll(/(\d{1,2}) de (\w+) de (\d{4})/g)) {
    const mes = MESES.indexOf(m[2]!) + 1;
    if (mes > 0) propuestas.add(`${m[3]}-${String(mes).padStart(2, '0')}-${m[1]!.padStart(2, '0')}`);
  }
  return { mensajes, hoys: [c.fecha_referencia, HOY_DE_LA_TERNA], propuestas: [...propuestas] };
}

/** Compara `fn` con `base` sobre las preguntas de la batería (propuestas y «hoy» derivados). Devuelve los casos en que difieren. */
export function regresion(fn: Fn, base: Fn, bateria: readonly CasoBateria[]) {
  const distintos = new Set<string>();
  let n = 0;
  for (const c of bateria) {
    const s = sondas(c);
    for (const hoy of s.hoys) for (const prop of s.propuestas) {
      n++;
      if (fn(prop, hoy, s.mensajes) !== base(prop, hoy, s.mensajes)) distintos.add(c.id);
    }
  }
  return { sondas: n, distintos: [...distintos].sort() };
}

export function veredicto(filas: ReturnType<typeof evaluar>, distintos: readonly string[]) {
  const motivos: string[] = [];
  const mal = filas.filter(f => f.exigido && !f.ok).map(f => f.id);
  if (mal.length) motivos.push(`casos exigidos que fallan (${mal.length}): ${mal.join(', ')}`);
  const fuera = distintos.filter(i => !OBJETIVOS.includes(i));
  if (fuera.length) motivos.push(`regresión: cambia la fecha de casos de la batería que no son objetivo: ${fuera.join(', ')}`);
  return { apta: motivos.length === 0, motivos };
}

const sha = (ruta: string) => createHash('sha256').update(readFileSync(ruta)).digest('hex');

async function cargar(raiz: string): Promise<Fn> {
  const modulo = await import(pathToFileURL(join(raiz, 'src/pipeline/plan.ts')).href);
  if (typeof modulo.validarFechaDelPlan !== 'function') throw new Error(`sin validarFechaDelPlan en ${raiz}`);
  return modulo.validarFechaDelPlan as Fn;
}

if (process.argv[1]?.endsWith('marco-sintetico.ts')) {
  const [medida, base] = process.argv.slice(2);
  if (!medida || !base) throw new Error('Uso: <raíz medida> <raíz base>');
  const rutaBateria = (r: string) => join(r, 'eval/cases/v1.1.jsonl');
  if (sha(rutaBateria(medida)) !== sha(rutaBateria(base))) throw new Error('la batería v1.1 difiere entre los dos árboles');
  const conjunto = join(import.meta.dirname, 'marco-sintetico.json');
  const { casos } = JSON.parse(readFileSync(conjunto, 'utf8')) as { casos: Caso[] };
  const bateria = readFileSync(rutaBateria(medida), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as CasoBateria);
  const fn = await cargar(medida);
  const filas = evaluar(fn, casos);
  const reg = regresion(fn, await cargar(base), bateria);
  const v = veredicto(filas, reg.distintos);
  console.log(JSON.stringify({
    conjunto_sha256: sha(conjunto), casos: filas.length, exigidos: filas.filter(f => f.exigido).length,
    exigidos_fallan: filas.filter(f => f.exigido && !f.ok).map(f => ({ id: f.id, nombre: f.nombre, esperado: f.esperado, obtenido: f.obtenido })),
    informativos_fallan: filas.filter(f => !f.exigido && !f.ok).map(f => ({ id: f.id, nombre: f.nombre, esperado: f.esperado, obtenido: f.obtenido })),
    regresion: reg, ...v,
  }, null, 1));
  process.exitCode = v.apta ? 0 : 1;
}
