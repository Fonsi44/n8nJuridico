-- Exploración de la copia local del BOE. Ejecutar con psql -X -v ON_ERROR_STOP=1.
BEGIN READ ONLY;
SET LOCAL statement_timeout='60s';
-- Ocho controles. La columna propia la proporciona la revisión humana simulada.
WITH controles(id,k,t,propia,espera) AS (VALUES
 (1,1,'Artículo 1. Juicio oral',true,true),
 (2,1,'El recurso de apelación se interpondrá ante el tribunal',true,true),
 (3,1,'Se comunicará al órgano responsable del proceso penal',true,false),
 (4,1,'El recurso de casación se regula en otra ley',false,false),
 (5,1,'Responsabilidad penalizada',true,false),
 (6,1,'PRISIÓN   PROVISIONAL',true,true),(6,2,'La prisión provisional se acordará por el tribunal',true,true),
 (7,1,'El procedimiento penal se inicia',true,false),(7,2,'La jornada laboral se establece',true,false),
 (8,1,'1. El juicio oral se celebrará. 2. El juicio oral se grabará.',true,true)
), regla(p) AS (VALUES ('^((el|la) )?(procedimiento penal|proceso penal|acción penal|responsabilidad penal|recurso de apelación|recurso de casación|prisión provisional|juicio oral)\M')),
 partes as (select id as doc_id,1 as block_id, true as inicial, propia,espera,
case when id=1 then lower(t) else 'artículo 1.' end titulo_n,trim(regexp_replace(lower(t),'[[:space:]]+',' ','g')) texto_n from controles), normal as (select *,regexp_replace(titulo_n,'^artículo [0-9]+[.)] *','') rubrica,
 regexp_replace(case when left(texto_n,length(titulo_n))=titulo_n then ltrim(substr(texto_n,length(titulo_n)+1),' .') else texto_n end,'^[0-9]+[.)] +','') cuerpo from partes),
senales as (select inicial,doc_id,block_id,bool_and(propia and (rubrica ~ p or cuerpo ~ p)) todas,bool_and(espera) esperado,bool_or(rubrica ~ p or cuerpo ~ p) alguna from normal cross join regla group by 1,2,3)
select count(*), count(*) filter(where todas=esperado),bool_and(todas=esperado) from senales;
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
partes as (select inicial,doc_id,block_id,
 trim(regexp_replace(lower(titulo),'[[:space:]]+',' ','g')) titulo_n,
 trim(regexp_replace(lower(v->>'text'),'[[:space:]]+',' ','g')) texto_n
 FROM d JOIN source_blocks USING(doc_id)
 CROSS JOIN LATERAL jsonb_array_elements(versions) v
 WHERE source='boe' AND titulo ~* '^artículo [0-9]' AND length(trim(v->>'text'))>60
 AND v->>'fechaPublicacion'<='2026-12-14' AND v->>'fechaVigencia'<='2026-12-14'
 AND v->>'fechaVigencia' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 AND v->>'fechaPublicacion' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
), normal as (select *,regexp_replace(titulo_n,'^artículo [0-9]+[.)] *','') rubrica,
 regexp_replace(case when left(texto_n,length(titulo_n))=titulo_n then ltrim(substr(texto_n,length(titulo_n)+1),' .') else texto_n end,'^[0-9]+[.)] +','') cuerpo from partes),
senales as (select inicial,doc_id,block_id,bool_and(rubrica ~ p or cuerpo ~ p) todas,bool_or(rubrica ~ p or cuerpo ~ p) alguna from normal cross join regla group by 1,2,3)
select inicial,count(distinct doc_id),count(*),count(*) filter(where todas),count(distinct doc_id) filter(where todas),count(*) filter(where alguna and not todas) from senales group by 1;
ROLLBACK;
