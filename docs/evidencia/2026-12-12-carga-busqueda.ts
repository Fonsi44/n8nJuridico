// Prueba de carga gratuita de la búsqueda local (regla «Búsqueda local y concurrencia», paso 0). Sin modelo ni red.
// Uso: tsx --env-file=.env.local docs/evidencia/2026-12-12-carga-busqueda.ts <PG_POOL_MAX>
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { crearConectorBoe } from '../../src/server/deps';

const poolMax = Number(process.argv[2] ?? 20);
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: poolMax });
const red: string[] = [];
const boe = crearConectorBoe(pool, (async (u: string | URL | Request) => { red.push(String(u)); throw new Error('red prohibida'); }) as typeof fetch);

// Consultas deterministas desde la batería v1.1: título de la norma esperada y un término clave del caso.
const vacias = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'por', 'que', 'se', 'en', 'a', 'sobre', 'para', 'con']);
const casos = readFileSync('eval/cases/v1.1.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const ids = [...new Set(casos.flatMap((c) => (c.citas_esperadas ?? []).map((e: { norma_id: string }) => e.norma_id)))];
const { rows } = await pool.query<{ doc_id: string; titulo: string }>(
  "SELECT doc_id, metadata->>'titulo' AS titulo FROM source_docs WHERE doc_id = ANY($1)", [ids]);
const titulos = new Map(rows.map((r) => [r.doc_id, r.titulo]));
const consultas = casos.map((c) => {
  const id = c.citas_esperadas?.[0]?.norma_id;
  const titulo = (titulos.get(id) ?? '').replace(/^.*?, (de|por) /u, '').split(/[^\p{L}]+/u)
    .filter((w: string) => w.length > 3 && !vacias.has(w.toLowerCase())).slice(0, 3);
  const frase = (c.terminos_clave ?? [])[0];
  return { tituloWords: titulo, textoPhrases: frase ? [String(frase)] : [] };
}).filter((q) => q.tituloWords.length + q.textoPhrases.length > 0);

// Banco de 20 consultas del RESULTADO de T61 (su línea: 3 ms y 23 ms en serie; 23 ms y 48 ms con 50 a la vez).
const banco: { tituloWords: string[]; textoPhrases: string[] }[] = [
  ['arrendamientos urbanos'], ['arrendamientos urbanos', 'arrendatario podrá desistir del contrato'], ['estatuto trabajadores'],
  ['estatuto trabajadores', 'despido improcedente'], ['código civil'], ['código penal', 'pena de prisión'], ['enjuiciamiento civil'],
  ['enjuiciamiento criminal', 'prisión provisional'], ['propiedad horizontal'], ['propiedad intelectual'], ['protección datos personales'],
  ['procedimiento administrativo común'], ['seguridad social', 'incapacidad temporal'], ['contratos sector público'], ['general tributaria'],
  ['prevención riesgos laborales'], ['registro civil'], ['hipotecaria', 'registro de la propiedad'], ['', 'interés superior del menor'],
  ['', 'derecho a la tutela judicial efectiva'],
].map(([t, f]) => ({ tituloWords: t ? t.split(' ') : [], textoPhrases: f ? [f] : [] }));
console.log('cinco consultas de la batería:', JSON.stringify(consultas.slice(0, 5)));

const percentil = (v: number[], p: number) => v.toSorted((a, b) => a - b)[Math.max(0, Math.ceil(v.length * p) - 1)]!;
console.log(`PG_POOL_MAX=${poolMax} consultas=${consultas.length}`);
const mensajes = new Map<string, number>();
async function escalon(nombre: string, lista: typeof consultas, n: number) {
  const tiempos: number[] = []; let errores = 0; let vacios = 0; let maxConexiones = 0;
  // Con n menor que el número de consultas, cada ronda recorre todas en tandas de n a la vez (antes, con 1 a la vez solo
  // se medían 3 consultas y no era comparable con la línea de T61).
  for (let ronda = 0; ronda < 3; ronda++) {
    const lote = Array.from({ length: Math.max(n, lista.length) }, (_, i) => lista[(i + ronda * 7) % lista.length]!);
    for (let desde = 0; desde < lote.length; desde += n) await Promise.all(lote.slice(desde, desde + n).map(async (q) => {
      const t = performance.now();
      try { if ((await boe.search({ source: 'boe', ...q } as never, 3)).length === 0) vacios++; }
      catch (e) { errores++; const m = String((e as Error).message).slice(0, 80); mensajes.set(m, (mensajes.get(m) ?? 0) + 1); }
      tiempos.push(performance.now() - t); maxConexiones = Math.max(maxConexiones, pool.totalCount);
    }));
  }
  console.log(`${nombre} a la vez=${n} obs=${tiempos.length} mediana=${percentil(tiempos, 0.5).toFixed(1)}ms p95=${percentil(tiempos, 0.95).toFixed(1)}ms max=${Math.max(...tiempos).toFixed(1)}ms errores=${errores} vacios=${vacios} conexiones=${maxConexiones}`);
}
for (const n of [1, 50]) await escalon('banco-T61', banco, n);
for (const n of [1, 10, 50, 100, 500]) await escalon('bateria', consultas, n);
for (const [m, k] of mensajes) console.log(`error ×${k}: ${m}`);
console.log(`peticiones al BOE: ${red.length}`);
await pool.end();
