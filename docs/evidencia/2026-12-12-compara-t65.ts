import { readFileSync } from 'node:fs';
import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const vieja = (n: number) => `(d.doc_id, d.copy_updated_at) IN (SELECT t.norma_id, t.norma_copy_updated_at FROM boe_trozos t WHERE t.tsv @@ phraseto_tsquery('es_unaccent', $${n}))`;
const nueva = (n: number) => `d.doc_id = ANY(ARRAY(SELECT DISTINCT t.norma_id FROM boe_trozos t JOIN source_docs v ON v.source = 'boe' AND v.doc_id = t.norma_id AND v.copy_updated_at = t.norma_copy_updated_at WHERE t.tsv @@ phraseto_tsquery('es_unaccent', $${n})))`;
const src = readFileSync('docs/evidencia/2026-12-12-carga-busqueda.ts', 'utf8');
const banco = [...src.matchAll(/\['([^']*)'(?:, '([^']*)')?\]/g)].slice(0, 20).map(([, t, f]) => ({ t: t ?? '', f: f ? [f] : [] }));
const casos = readFileSync('eval/cases/v1.1.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const terms = casos.flatMap((c) => (c.terminos_clave ?? []).slice(0, 2).map((k: string) => ({ t: '', f: [String(k)] })));
let iguales = 0, total = 0; const t0 = { v: 0, n: 0 };
for (const q of [...banco, ...terms]) {
  const run = async (forma: (n: number) => string) => {
    const filtros = ["d.source='boe'", 'd.copy_updated_at=d.source_updated_at']; const v: string[] = [];
    if (q.t) { v.push(q.t); filtros.push(`d.titulo_tsv @@ plainto_tsquery('es_unaccent', $${v.length})`); }
    for (const f of q.f) { v.push(f); filtros.push(forma(v.length)); }
    const s = performance.now(); const { rows } = await pool.query(`SELECT d.doc_id FROM source_docs d WHERE ${filtros.join(' AND ')} ORDER BY d.doc_id`, v);
    return { ids: rows.map((r) => r.doc_id).join(','), ms: performance.now() - s };
  };
  const a = await run(vieja), b = await run(nueva); total++; if (a.ids === b.ids) iguales++; else console.log('DIFIERE', JSON.stringify(q));
  t0.v += a.ms; t0.n += b.ms;
}
console.log(`consultas ${total}, idénticas (ids y orden) ${iguales}; tiempo total vieja ${t0.v.toFixed(0)} ms, nueva ${t0.n.toFixed(0)} ms`);
await pool.end();
