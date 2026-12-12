import pg from 'pg';
import { queryHash } from '../../src/cache/cached-connector';
import { rankNormas } from '../../src/sources/boe/parse';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const casos: [string, string[], string][] = [
  ['ET', ['Estatuto', 'Trabajadores'], 'BOE-A-2015-11430'], ['LSC', ['Sociedades', 'Capital'], 'BOE-A-2010-10544'],
  ['LAU', ['Arrendamientos', 'Urbanos'], 'BOE-A-1994-26003'], ['CP', ['Código', 'Penal'], 'BOE-A-1995-25444'],
  ['CC', ['Código', 'Civil'], 'BOE-A-1889-4763'], ['LEC', ['Enjuiciamiento', 'Civil'], 'BOE-A-2000-323'],
  ['LPH', ['Propiedad', 'Horizontal'], 'BOE-A-1960-10906'], ['LOPDGDD', ['Protección', 'Datos', 'Personales'], 'BOE-A-2018-16673'],
];
const ordenes: Record<string, string> = {
  actual: 'd.doc_id',
  rank: "ts_rank(d.titulo_tsv, plainto_tsquery('es_unaccent', $1)) DESC, d.doc_id",
  rank_cd_len: "ts_rank_cd(d.titulo_tsv, plainto_tsquery('es_unaccent', $1), 1) DESC, d.doc_id",
  simple_exacta: "ts_rank_cd(to_tsvector('simple', unaccent(d.metadata->>'titulo')), plainto_tsquery('simple', unaccent($1)), 1) DESC, d.doc_id",
};
for (const [n, t, esp] of casos) {
  const fila: string[] = [];
  for (const [nombre, orden] of Object.entries(ordenes)) {
    const { rows } = await pool.query(`SELECT d.metadata FROM source_docs d WHERE d.source='boe' AND d.copy_updated_at=d.source_updated_at
      AND d.titulo_tsv @@ plainto_tsquery('es_unaccent', $1) ORDER BY ${orden}`, [t.join(' ')]);
    const antes = rows.map((r) => r.metadata); const posRel = antes.findIndex((m) => m.id === esp) + 1;
    const corteLuegoRank = rankNormas(antes.slice(0, 3)); const posCorte = corteLuegoRank.findIndex((m) => m.id === esp) + 1;
    const rankLuegoCorte = rankNormas(antes).slice(0, 3); const posActual = rankLuegoCorte.findIndex((m) => m.id === esp) + 1;
    fila.push(`${nombre}: rel=${posRel || '—'} rankNormas→3=${posActual || '—'} 3→rankNormas=${posCorte || '—'}`);
  }
  const boe = await pool.query('SELECT results FROM search_cache WHERE query_hash = $1', [queryHash({ tituloWords: t, textoPhrases: [] } as never, 3)]);
  const ids = boe.rows[0]?.results?.map((m: { id: string }) => m.id) ?? null;
  const esperada = (await pool.query("SELECT metadata->>'rango' r FROM source_docs WHERE doc_id=$1", [esp])).rows[0]?.r;
  console.log(`${n} (${esperada}) | ${fila.join(' | ')} | BOE caché: ${ids ? ids.map((i: string) => i === esp ? `*${i}*` : i).join(',') : 'no'}`);
}
await pool.end();
