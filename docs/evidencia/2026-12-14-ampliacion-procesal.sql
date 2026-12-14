-- Ampliación descriptiva, sin cambios de cuotas ni asignación. Misma copia y corte que el piloto.
-- Excluir los tres documentos iniciales y bloques con cualquier señal anterior.
-- Exigir una misma familia en todas las versiones elegibles y contar cada bloque una sola vez.
-- La prueba 9 debe dar señal. Solo la lectura humana puede excluir la mera remisión.
-- Revisar todas las señales nuevas con el criterio de 2026-12-14-ampliacion-procesal.md
-- (Codex y Claude por separado, discrepancias a duda). No inferir derogación de la etiqueta.
BEGIN READ ONLY;
SET LOCAL statement_timeout='60s';
WITH temas(i,patron) AS (VALUES
 (1,'civil|registro de la propiedad|hipotecari|arrendamiento|sucesiones'),
 (2,'mercantil|sociedades de capital|concursal|comercio|sociedades anónimas'),
 (3,'tributari|impuesto|fiscal|aduaner'),
 (4,'laboral|trabajador|seguridad social|empleo|convenio colectivo'),
 (5,'administrativ|administraciones públicas|sector público|función pública'),
 (6,'penal|procesal|enjuiciamiento|jurisdicción|procedimiento judicial')),
m AS MATERIALIZED (
 SELECT doc_id,metadata->>'fechaDerogacion' baja,
 metadata->>'ambito' ambito,metadata->>'rango' rango,
 metadata->>'anulada' anulada, metadata->>'vigenciaAgotada' agotada,
 array(select i from temas where lower(metadata->>'titulo') ~ patron) ids
 FROM source_docs WHERE source='boe'),
d AS MATERIALIZED (
 SELECT doc_id,(ids=ARRAY[6]) inicial,baja,ambito,rango FROM m
 WHERE anulada='false' AND (agotada='false' OR baja<='2026-12-14')
 AND ambito in ('Estatal','Autonómico') AND nullif(trim(rango),'') is not null
 AND baja <= '2026-12-14'),
regla(p) AS (VALUES ('^((el|la) )?(procedimiento penal|proceso penal|acción penal|responsabilidad penal|recurso de apelación|recurso de casación|prisión provisional|juicio oral)\M')),
-- Por control, familia estable esperada y familias parciales esperadas. NULL significa ninguna.
pruebas(id,inicial,t1,t2,estable,parcial) AS (VALUES
 (1,false,'El recurso de suplicación','Recurso de queja','recursos',NULL),
 (2,false,'La contestación a la demanda',NULL,'actuaciones',NULL),
 (3,false,'Ejecución provisional de sentencias',NULL,'resoluciones',NULL),
 (4,false,'El delito de estafa',NULL,'penal',NULL),
 (5,false,'La sentencia firmemente',NULL,NULL,NULL),
 (6,false,'Sin perjuicio de la acusación particular',NULL,NULL,NULL),
 (7,false,'Recurso de casación','Recurso de queja',NULL,NULL),
 (8,false,'La ejecución de subvenciones',NULL,NULL,NULL),
 (9,false,'La sentencia firme a que se refiere otra ley',NULL,'resoluciones',NULL),
 (10,true,'La sentencia firme',NULL,NULL,NULL),
 (11,false,'La sentencia firme','Otra cuestión',NULL,'resoluciones'),
 (12,false,'Recurso de queja','Vista oral',NULL,'actuaciones,recursos'),
 (13,false,'VISTA  ORAL','La contestación a la demanda','actuaciones',NULL),
 (14,false,'Otra cuestión',NULL,'penal',NULL)),
entrada AS (
 SELECT null::int prueba,inicial,doc_id::text,block_id::text,source,titulo,versions
 FROM d JOIN source_blocks USING(doc_id)
 UNION ALL
 SELECT id,inicial,'control',id::text,'boe',
 case when id=14 then 'Artículo 1. Libertad provisional' else 'Artículo 1.' end,
 (select jsonb_agg(jsonb_build_object('fechaPublicacion','2001-01-01','fechaVigencia','2001-01-01',
 'text','Artículo 1. 1. '||t||' se regula en esta disposición sintética de longitud suficiente para el filtro.'))
 from unnest(array[t1,t2]) t where t is not null)
 FROM pruebas),
partes as (select prueba,inicial,doc_id,block_id,
 trim(regexp_replace(lower(titulo),'[[:space:]]+',' ','g')) titulo_n,
 trim(regexp_replace(lower(v->>'text'),'[[:space:]]+',' ','g')) texto_n
 FROM entrada
 CROSS JOIN LATERAL jsonb_array_elements(versions) v
 WHERE source='boe' AND titulo ~* '^artículo [0-9]' AND length(trim(v->>'text'))>60
 AND v->>'fechaPublicacion'<='2026-12-14' AND v->>'fechaVigencia'<='2026-12-14'
 AND v->>'fechaVigencia' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 AND v->>'fechaPublicacion' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
), normal as (select *,regexp_replace(titulo_n,'^artículo [0-9]+[.)] *','') rubrica,
 regexp_replace(case when left(texto_n,length(titulo_n))=titulo_n then ltrim(substr(texto_n,length(titulo_n)+1),' .') else texto_n end,'^[0-9]+[.)] +','') cuerpo from partes),
familias(f,q) AS (VALUES
 ('recursos','recurso de (suplicación|queja|revisión penal)|recursos contra (sentencias|autos)'),
 ('actuaciones','demanda judicial|contestación a la demanda|vista oral|práctica de la prueba|diligencias preliminares|audiencia previa al juicio|actos de conciliación y juicio'),
 ('resoluciones','ejecución (provisional |forzosa )?de (la sentencia|sentencias|resoluciones judiciales)|sentencia firme|auto de apertura del juicio oral'),
 ('penal','acción civil derivada del delito|acusación particular|detención preventiva|libertad provisional|prisión preventiva|pena de prisión|responsabilidad criminal|delito de [[:alpha:]]+')
), nuevas as (select f,'^((el|la|los|las) )?('||q||')\M' patron from familias), por_familia as (
 select prueba,doc_id,block_id,f,bool_and(coalesce(rubrica ~ patron or cuerpo ~ patron,false)) todas,
 bool_or(rubrica ~ patron or cuerpo ~ patron) alguna,bool_or(rubrica ~ p or cuerpo ~ p) antigua
 from normal cross join nuevas cross join regla where inicial is false group by 1,2,3,4
), bloques as (
 select prueba,doc_id,block_id,
 string_agg(f,',' order by f) filter(where todas) estable,
 string_agg(f,',' order by f) filter(where not todas) parcial
 from por_familia where alguna and antigua is false group by 1,2,3
), controles as (
 select count(*) n,count(*) filter(where b.estable is not distinct from p.estable
 and b.parcial is not distinct from p.parcial) aciertos
 from pruebas p left join bloques b on p.id=b.prueba
), reales as (select * from bloques where prueba is null)
select 'control' tipo,n::text documento,aciertos::text bloque,null::text estable,null::text parcial from controles
union all
select 'detalle',doc_id,block_id,estable,parcial from reales,controles where n=14 and aciertos=n
union all
select 'total',count(distinct doc_id)::text,count(*)::text,null,null
from reales where estable is not null having (select n=14 and aciertos=n from controles)
order by 1,2,3;
ROLLBACK;
