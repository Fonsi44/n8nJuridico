# Viabilidad preliminar de F0-BATERIAS

14/12/2026, copia local de desarrollo con 12 505 documentos BOE. Recuento de solo lectura,
sin generar preguntas ni usar modelos. Los números representan documentos candidatos antes
de unir familias. Para los tres tipos que exigen reglas específicas se cuentan solo reglas
revisadas y aportadas por este diseño. Todavía no hay ninguna. En SIN_RESPUESTA falta también
validar el inventario de fuentes excluidas. Ninguna de las 36 celdas está certificada.

| Materia | Literal | Sin respuesta | Premisa falsa | Varios turnos | Derogado | Temporal |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Civil y registral | 145 | 0 | 0 | 0 | 33 | 72 |
| Mercantil y sociedades | 98 | 0 | 0 | 0 | 32 | 53 |
| Tributario | 239 | 0 | 0 | 0 | 26 | 131 |
| Laboral y Seguridad Social | 256 | 0 | 0 | 0 | 46 | 139 |
| Administrativo | 127 | 0 | 0 | 0 | 28 | 77 |
| Penal y procesal | 26 | 0 | 0 | 0 | 3 | 17 |

La materia se aproxima por título con coincidencia única. Esto pierde normas transversales
e incluye falsos positivos. Una misma norma puede entrar en Literal y Temporal. Dos textos
distintos y dos fechas son indicios de cambio. Falta acreditar el cambio de conclusión.
La fecha de derogación del documento tampoco identifica por sí sola el acto derogatorio.
El primer filtro descartaba toda vigencia agotada y perdía las 2009 normas con fecha de
derogación y vigencia agotada. La consulta siguiente corrige ese sesgo.

El [segundo censo](2026-12-14-baterias-capacidad.md) compara normas y artículos, cuantifica la concentración y comprueba la capacidad de derivar referencias sin generar casos.

## Decisión previa a cualquier caso

No aprobar las cuotas aún. Bajo la hipótesis conservadora de un caso por familia, penal y
procesal necesitaría 32 familias derogadas entre mitades y el filtro encuentra tres documentos.
También faltan candidatos para las 32 literales y 36 temporales de esa materia. Los 26 y 28
de tributario y administrativo tampoco bastan para 32 derogadas por materia.

Primero clasificar por disposición y ampliar el reconocimiento de derogaciones parciales con
acto expreso y fecha. Incorporar reglas por disposición y probar cada regla con controles
positivos, negativos y de frontera. Después unir familias y calcular una asignación sin
reutilización entre mitades, reservando también canarios. Publicar por celda candidatos,
descartes por motivo y familias asignables sin exponer textos. Exigir 80 respondibles y 20
abstenciones por materia y presencia de los seis tipos en ambas mitades. Si sigue faltando
capacidad, proponer al propietario redistribuir las respondibles dentro de la misma materia,
limitando cada celda a familias disponibles en ambas mitades y manteniendo los totales.
Volver a auditar la tabla antes de generar. No sustituir faltantes por paráfrasis.

## Reproducción en la base chat de desarrollo

```sql
BEGIN READ ONLY;
SET LOCAL statement_timeout='60s';
WITH temas(i,patron) AS (VALUES
 (1,'civil|registro de la propiedad|hipotecari|arrendamiento|sucesiones'),
 (2,'mercantil|sociedades de capital|concursal|comercio|sociedades anónimas'),
 (3,'tributari|impuesto|fiscal|aduaner'),
 (4,'laboral|trabajador|seguridad social|empleo|convenio colectivo'),
 (5,'administrativ|administraciones públicas|sector público|función pública'),
 (6,'penal|procesal|enjuiciamiento|jurisdicción|procedimiento judicial')),
d AS MATERIALIZED (
 SELECT doc_id,min(i) i,metadata->>'fechaDerogacion' baja
 FROM source_docs JOIN temas ON lower(metadata->>'titulo') ~ patron
 WHERE source='boe' AND metadata->>'anulada'='false'
 AND (metadata->>'vigenciaAgotada'='false' OR metadata->>'fechaDerogacion'<='2026-12-14')
 GROUP BY doc_id,metadata->>'fechaDerogacion' HAVING count(*)=1),
b AS (
 SELECT i,doc_id,baja,block_id,count(distinct v->>'fechaVigencia') fechas,
 count(distinct md5(v->>'text')) textos
 FROM d JOIN source_blocks USING(doc_id)
 CROSS JOIN LATERAL jsonb_array_elements(versions) v
 WHERE source='boe' AND titulo ~* '^artículo [0-9]' AND length(trim(v->>'text'))>60
 AND v->>'fechaPublicacion'<='2026-12-14' AND v->>'fechaVigencia'<='2026-12-14'
 AND v->>'fechaVigencia' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 AND v->>'fechaPublicacion' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 GROUP BY i,doc_id,baja,block_id)
SELECT i,count(distinct doc_id) FILTER(WHERE baja IS NULL),
 count(distinct doc_id) FILTER(WHERE baja<='2026-12-14'),
 count(distinct doc_id) FILTER(WHERE fechas>=2 AND textos>=2 AND baja IS NULL)
 FROM b GROUP BY i ORDER BY i;
ROLLBACK;
```
