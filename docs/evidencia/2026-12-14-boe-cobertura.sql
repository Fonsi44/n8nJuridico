BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '90s';
SET LOCAL lock_timeout = '2s';
SET LOCAL TIME ZONE 'Europe/Madrid';
SELECT 'LECTURA', current_setting('transaction_read_only'),date_trunc('second',now()),current_date;
SELECT 'COPIA', (SELECT started_at FROM boe_copy_checkpoint), (SELECT started_at FROM boe_trozos_marca);
WITH origen AS MATERIALIZED (
 SELECT doc_id,copy_updated_at AS marca,source_updated_at,metadata->>'fechaVigencia' AS inicio
 FROM source_docs WHERE source='boe'
), chat AS MATERIALIZED (
 SELECT norma_id, count(*) AS filas, min(norma_copy_updated_at) AS primera, max(norma_copy_updated_at) AS ultima
 FROM boe_trozos GROUP BY norma_id
), historia AS MATERIALIZED (
 SELECT norma_id, count(*) AS filas, min(norma_copy_updated_at) AS primera, max(norma_copy_updated_at) AS ultima,
 min(vigente_desde) AS desde,count(*) FILTER (WHERE vigente_desde<=current_date) AS pasadas
 FROM boe_trozos_versiones GROUP BY norma_id
), cruce AS MATERIALIZED (
 SELECT o.*,c.filas AS fc, h.filas AS fh,h.desde,h.pasadas, c.primera=o.marca AND c.ultima=o.marca AS mc,
 h.primera=o.marca AND h.ultima=o.marca AS mh
 FROM origen o LEFT JOIN chat c ON c.norma_id=o.doc_id LEFT JOIN historia h ON h.norma_id=o.doc_id
)
SELECT 'TOTALES',json_build_object(
 'normas',count(*),'frescas',count(*) FILTER(WHERE marca=source_updated_at),
 'chat',count(fc),'historia',count(fh),'chat_filas',(SELECT sum(filas) FROM chat),'historia_filas',(SELECT sum(filas) FROM historia),
 'chat_frescas',count(*) FILTER(WHERE mc),'historia_frescas',count(*) FILTER(WHERE mh),
 'chat_ajenas',(SELECT count(*) FROM chat c WHERE NOT EXISTS (SELECT 1 FROM origen o WHERE o.doc_id=c.norma_id)),
 'historia_ajenas',(SELECT count(*) FROM historia h WHERE NOT EXISTS (SELECT 1 FROM origen o WHERE o.doc_id=h.norma_id)),
 'faltan_chat',count(*) FILTER(WHERE fc IS NULL),'solo_historia',count(*) FILTER(WHERE fc IS NULL AND mh),
 'unicamente_futuras',count(*) FILTER(WHERE fc IS NULL AND mh AND pasadas=0),
 'fecha_coincidente',count(*) FILTER(WHERE fc IS NULL AND mh AND inicio=desde::text),
 'otros_casos',count(*) FILTER(WHERE fc IS NULL AND (pasadas>0 OR mh IS NOT TRUE)),
 'max_marca',max(marca))::text FROM cruce
UNION ALL
SELECT 'FALTA', concat_ws('|',doc_id,coalesce(inicio,'-'),coalesce(desde::text,'-'),coalesce(fh,0),coalesce(pasadas,-1),coalesce(mh,false),marca)
FROM cruce WHERE fc IS NULL AND doc_id~'^BOE-[A-Z]-[0-9]{4}-[0-9]+$';
SELECT 'MARCAS', 'chat',count(*) FILTER(WHERE t.norma_copy_updated_at IS NULL),
 count(*) FILTER(WHERE t.norma_copy_updated_at IS DISTINCT FROM o.copy_updated_at OR o.copy_updated_at IS DISTINCT FROM o.source_updated_at)
FROM boe_trozos t LEFT JOIN source_docs o ON o.source='boe' AND o.doc_id=t.norma_id
UNION ALL SELECT 'MARCAS', 'historia',count(*) FILTER(WHERE t.norma_copy_updated_at IS NULL),
 count(*) FILTER(WHERE t.norma_copy_updated_at IS DISTINCT FROM o.copy_updated_at OR o.copy_updated_at IS DISTINCT FROM o.source_updated_at)
FROM boe_trozos_versiones t LEFT JOIN source_docs o ON o.source='boe' AND o.doc_id=t.norma_id;
SELECT 'ACTO',doc_id,copy_updated_at=source_updated_at AS fresca,metadata->>'fechaVigencia' AS inicio,
 titulo_tsv @@ plainto_tsquery('es_unaccent','salario mínimo interprofesional') AS por_titulo
 FROM source_docs WHERE source='boe' AND doc_id IN ('BOE-A-2026-24189','BOE-A-2026-24701');
SELECT 'POR_FECHA', q.d,count(b.id),count(DISTINCT b.block_id)
FROM (VALUES ('2026-12-31'::date),('2027-01-01'::date)) q(d)
LEFT JOIN (boe_trozos_versiones b JOIN source_docs o ON o.source='boe' AND o.doc_id=b.norma_id
 AND o.copy_updated_at=o.source_updated_at AND o.copy_updated_at=b.norma_copy_updated_at)
ON b.norma_id='BOE-A-2026-24189' AND b.vigente_desde<=q.d AND (b.vigente_hasta IS NULL OR b.vigente_hasta>q.d)
AND b.tsv @@ plainto_tsquery('es_unaccent','salario mínimo interprofesional')
GROUP BY q.d ORDER BY q.d;
WITH sinchat AS (
 SELECT d.doc_id, d.metadata->>'fechaVigencia' AS inicio, d.copy_updated_at AS marca, d.source_updated_at=d.copy_updated_at AS fresca,
    d.metadata->>'anulada' AS anulada,d.metadata->>'derogada' AS derogada,d.metadata->>'vigenciaAgotada' AS agotada
 FROM source_docs d WHERE source='boe' AND NOT EXISTS (SELECT 1 FROM boe_trozos t WHERE t.norma_id=d.doc_id)
), bloques AS (
 SELECT a.doc_id, count(distinct b.block_id) AS bloques,
 count(distinct b.block_id) FILTER (WHERE b.copy_position is not null) AS con_posicion,
 count(v) AS versiones, min(v->>'fechaVigencia') AS primera, count(v) FILTER (WHERE length(trim(v->>'text'))>0) AS no_vacias
 FROM sinchat a LEFT JOIN source_blocks b ON b.source='boe' AND b.doc_id=a.doc_id
 LEFT JOIN LATERAL jsonb_array_elements(b.versions) v ON TRUE GROUP BY a.doc_id
)
SELECT 'BLOQUES',s.doc_id, s.inicio,s.marca,s.fresca,s.anulada,s.derogada,s.agotada,b.bloques,b.con_posicion,b.versiones,b.primera,b.no_vacias,
 (SELECT count(*) FROM boe_trozos_versiones h WHERE h.norma_id=s.doc_id AND h.norma_copy_updated_at=s.marca)
FROM sinchat s JOIN bloques b USING(doc_id) ORDER BY s.doc_id COLLATE "C";
ROLLBACK;
