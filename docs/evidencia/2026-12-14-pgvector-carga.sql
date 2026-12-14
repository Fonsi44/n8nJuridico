-- NUEVO-PORQUE: contraste de tamaño, plan y orden para medir T57 en una instancia desechable.
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned
\timing on
SET statement_timeout = '70min';
SET max_parallel_workers_per_gather = 2;
SET min_parallel_table_scan_size = 0;
SET max_parallel_maintenance_workers = 2;
SET client_min_messages = NOTICE;
SELECT 'motor',current_setting('server_version'),extversion,current_setting('shared_buffers'),
       current_setting('maintenance_work_mem'),current_setting('max_parallel_maintenance_workers')
FROM pg_extension WHERE extname='vector';
SELECT 'control', count(*), count(DISTINCT id), count(DISTINCT clave), min(id), max(id),
       min(vector_dims(v)), max(vector_dims(v)), min(pg_column_size(v)), max(pg_column_size(v)),
       count(*) FILTER (WHERE l2_norm(v) <= 0 OR l2_norm(v) >= 'Infinity'::float8)
FROM t57;
SELECT 'fila',id,encode(sha256(clave),'hex'),encode(sha256(halfvec_send(v)),'hex')
FROM t57 WHERE id IN (1,(:filas + 1)/2,:filas) ORDER BY id;
SELECT 'antes',pg_table_size('t57'),pg_total_relation_size('t57');
ANALYZE t57;
CREATE INDEX vecinos ON t57 USING hnsw (v halfvec_cosine_ops) WITH (m = 16, ef_construction = 64);
ANALYZE t57;
SELECT 'despues',pg_table_size('t57'),pg_indexes_size('t57'),pg_total_relation_size('t57'),
       pg_relation_size('vecinos'),indisvalid,indisready,pg_relation_size('vecinos','fsm'),
       pg_relation_size('vecinos','vm'),pg_relation_size('vecinos','init')
FROM pg_index WHERE indexrelid='vecinos'::regclass;
CREATE TEMP TABLE consultas AS
  SELECT id AS origen,v AS q FROM t57 WHERE id IN (1,1+(:filas-1)/4,(:filas+1)/2,1+3*(:filas-1)/4,:filas);
SET enable_indexscan = off;
SET enable_bitmapscan = off;
CREATE TEMP TABLE exactos AS
  SELECT origen, ARRAY(SELECT t.id FROM t57 t ORDER BY t.v <=> c.q,t.id LIMIT 10) AS ids
    FROM consultas c;
SELECT 'control-exacto',origen,ids[1],cardinality(ids) FROM exactos ORDER BY origen;
SET enable_indexscan = on;
SET enable_seqscan = off;
SET hnsw.iterative_scan = strict_order;
SET hnsw.ef_search = 40;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF)
SELECT id FROM t57 ORDER BY v <=> (SELECT q FROM consultas WHERE origen=1) LIMIT 40;
CREATE TEMP TABLE bolsa AS
SELECT c.origen,x.id,x.pos FROM consultas c,
  LATERAL unnest(ARRAY(SELECT t.id FROM t57 t ORDER BY t.v <=> c.q LIMIT 40)) WITH ORDINALITY AS x(id,pos);
SET hnsw.ef_search = 100;
CREATE TEMP TABLE bolsa100 AS
SELECT c.origen,x.id,x.pos FROM consultas c,
  LATERAL unnest(ARRAY(SELECT t.id FROM t57 t ORDER BY t.v <=> c.q LIMIT 100)) WITH ORDINALITY AS x(id,pos);
RESET enable_seqscan;
RESET enable_bitmapscan;
WITH reunidos AS (
  SELECT 40 AS ef,* FROM bolsa UNION ALL SELECT 100 AS ef,* FROM bolsa100
), distancias AS MATERIALIZED (
  SELECT r.*,t.v <=> c.q AS d FROM reunidos r JOIN consultas c USING(origen) JOIN t57 t USING(id)
), saltos AS (
  SELECT *,LAG(d) OVER(PARTITION BY ef,origen ORDER BY pos) AS anterior FROM distancias
), grupos AS (
  SELECT ef,origen,COUNT(*) AS n,COUNT(DISTINCT id) AS distintos,COUNT(*) FILTER (WHERE d < anterior) AS inversiones,
    (ARRAY_AGG(id ORDER BY pos))[1:10] AS brutos,(ARRAY_AGG(id ORDER BY d,id))[1:10] AS reordenados
  FROM saltos GROUP BY ef,origen
)
SELECT 'vecinos',g.ef,g.origen,g.n,g.distintos,g.inversiones,g.brutos[1],g.reordenados[1],
       cardinality(ARRAY(SELECT unnest(g.brutos) INTERSECT SELECT unnest(e.ids))),
       cardinality(ARRAY(SELECT unnest(g.reordenados) INTERSECT SELECT unnest(e.ids))),
       g.brutos=e.ids,g.reordenados=e.ids
FROM grupos g JOIN exactos e USING(origen) ORDER BY g.ef,g.origen;
