// Comprobación gratuita del candidato de orden (enmienda 1 de la regla de la búsqueda local). Sin modelo ni red.
// Orden de hoy: rankNormas(todas por doc_id) y corte a 3. Candidato: la relevancia del título con la palabra exacta
// solo desempata dentro de cada clase de rankNormas (a igualdad, o sin palabras de título, idéntico) y después se corta.
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { rankNormas } from '../../src/sources/boe/parse';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const banco = readFileSync(new URL('./2026-12-12-carga-busqueda.ts', import.meta.url), 'utf8');
const lista = [...banco.matchAll(/\['([^']*)'(?:, '([^']*)')?\]/g)].slice(0, 20).map(([, t, f]) => ({ titulo: t ?? '', frase: f ?? '' }));
let iguales = 0;
for (const { titulo, frase } of lista) {
  const filtros = ["d.source='boe'", 'd.copy_updated_at=d.source_updated_at']; const v: string[] = [];
  if (titulo) { v.push(titulo); filtros.push(`d.titulo_tsv @@ plainto_tsquery('es_unaccent', $${v.length})`); }
  if (frase) { v.push(frase); filtros.push(`d.doc_id = ANY(ARRAY(SELECT DISTINCT t.norma_id FROM boe_trozos t JOIN source_docs w ON w.doc_id=t.norma_id AND w.copy_updated_at=t.norma_copy_updated_at WHERE t.tsv @@ phraseto_tsquery('es_unaccent', $${v.length})))`); }
  const rel = titulo ? `ts_rank_cd(to_tsvector('simple', public.unaccent(d.metadata->>'titulo')), plainto_tsquery('simple', public.unaccent($1)), 1)` : '0';
  const { rows } = await pool.query(`SELECT d.metadata, ${rel} AS rel FROM source_docs d WHERE ${filtros.join(' AND ')} ORDER BY d.doc_id`, v);
  const hoy = rankNormas(rows.map((r) => r.metadata)).slice(0, 3).map((m) => m.id);
  const relDe = new Map(rows.map((r) => [r.metadata.id, Number(r.rel)]));
  // Variante A: la relevancia manda sobre el orden de hoy. Variante B: rankNormas manda; la relevancia desempata dentro de cada clase.
  const candA = rankNormas(rows.map((r) => r.metadata)).map((m, i) => ({ m, i })).sort((a, b) => (relDe.get(b.m.id)! - relDe.get(a.m.id)!) || (a.i - b.i)).slice(0, 3).map(({ m }) => m.id);
  const porRel = rows.map((r) => r.metadata).map((m, i) => ({ m, i })).sort((a, b) => (relDe.get(b.m.id)! - relDe.get(a.m.id)!) || (a.i - b.i)).map(({ m }) => m);
  const cand = rankNormas(porRel).slice(0, 3).map((m) => m.id);
  void candA;
  const igual = hoy.join() === cand.join(); if (igual) iguales++;
  console.log(`${igual ? '=' : '≠'} «${titulo}»${frase ? ` + «${frase}»` : ''}: hoy ${hoy.join(',')} | candidato ${cand.join(',')}`);
}
console.log(`iguales ${iguales} de ${lista.length}`);
await pool.end();
