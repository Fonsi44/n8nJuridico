# Capacidad del BOE por norma y por artículo

Censo de desarrollo del 14/12/2026, solo lectura. Complementa el [censo preliminar](2026-12-14-baterias-censo.md). No se generaron casos ni se seleccionó ninguna mitad. Los límites de cuatro casos por norma y uno por artículo son hipótesis para medir sensibilidad. No se han sellado.

## Separación por norma y concentración pendiente

Con la separación de [D30](../DECISIONES.md) y un máximo hipotético de cuatro casos por norma, el filtro actual no permitiría obtener los 16 DEROGADO propuestos por materia y mitad. La conclusión depende de ese máximo, aún pendiente. En penal y procesal hay tres normas derogadas con 28, 16 y 2 artículos candidatos. Suman 46, pero si cada norma queda entera en una mitad, el reparto más equilibrado con el tope de cuatro ofrece 4 y 6. El total bruto de diez tampoco se puede dividir en dos grupos de cinco.

Para llegar a 16 por mitad con esas normas habría que permitir al menos 16 casos de una misma norma. Una mitad contendría casos de una sola norma en ese cruce. Incluso con ese límite faltaría verificar el acto derogatorio, el efecto y que existan 16 cuestiones independientes. Varias preguntas sobre la misma fecha de derogación no lo demuestran. Separar artículos de una misma norma entre mitades mediría generalización a artículos de normas ya vistas y exigiría cambiar la definición de familia.

Por D30, el siguiente paso es ampliar la clasificación por disposición con reglas revisadas. Si persiste el déficit, decidir antes de generar si se reducen las cuotas de ese cruce y se redistribuyen dentro de materia, o se modifica el límite de concentración. La enmienda 2 conserva los 600 ordinarios, 480 respondibles y 120 abstenciones, en seis materias y seis tipos. Ninguna decisión de cuotas está aplicada.

## Universo y método

El título asigna una de seis materias solo cuando coincide con una única expresión del censo preliminar. Se exige ámbito estatal o autonómico y rango informado. Los resultados incluyen el número de estatales y de rangos distintos para examinar el sesgo de esa selección. El rango y el ámbito no determinan por sí mismos la materia. Sobre 12 505 documentos, 10 084 no coinciden con ningún patrón y 220 coinciden con varios. En total **10 304 sin materia única** antes de filtrar vigencia y artículos.

| Ámbito | Documentos | Ninguna | Varias | Única |
| --- | ---: | ---: | ---: | ---: |
| Estatal | 8876 | 6899 | 146 | 1831 |
| Autonómico | 3629 | 3185 | 74 | 370 |

La unidad de norma es doc_id. La aproximación a artículo usa doc_id y block_id con epígrafe numerado, agrupando todas sus versiones. Se conserva el corte del censo preliminar. Las columnas L, T y D representan literal, temporal y derogado. Cada fila es independiente. T está contenida en L. No sumar cupos entre filas. Compartir referencias o supuestos puede obligar a unir varias normas. El número de familias independientes solo puede bajar cuando se aplique esa agrupación.

| Materia | Tipo | Normas | Artículos | Con tope 4 | Mayor norma | % bruto | Estatales | Rangos |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Civil y registral | L | 145 | 6698 | 544 | 652 | 9,7 | 122 | 12 |
| Civil y registral | T | 72 | 1221 | 215 | 255 | 20,9 | 55 | 10 |
| Civil y registral | D | 33 | 973 | 128 | 188 | 19,3 | 30 | 4 |
| Mercantil | L | 98 | 4841 | 374 | 813 | 16,8 | 67 | 9 |
| Mercantil | T | 53 | 1278 | 159 | 327 | 25,6 | 29 | 7 |
| Mercantil | D | 32 | 856 | 125 | 104 | 12,1 | 23 | 7 |
| Tributario | L | 239 | 7703 | 920 | 443 | 5,8 | 190 | 13 |
| Tributario | T | 131 | 2275 | 415 | 131 | 5,8 | 93 | 11 |
| Tributario | D | 26 | 723 | 100 | 144 | 19,9 | 17 | 7 |
| Laboral | L | 256 | 5621 | 995 | 385 | 6,8 | 235 | 9 |
| Laboral | T | 139 | 1100 | 387 | 169 | 15,4 | 129 | 9 |
| Laboral | D | 46 | 1338 | 178 | 306 | 22,9 | 45 | 7 |
| Administrativo | L | 127 | 5395 | 484 | 347 | 6,4 | 70 | 10 |
| Administrativo | T | 77 | 950 | 236 | 76 | 8,0 | 33 | 9 |
| Administrativo | D | 28 | 1656 | 109 | 339 | 20,5 | 20 | 7 |
| Penal y procesal | L | 26 | 3826 | 101 | 1061 | 27,7 | 26 | 5 |
| Penal y procesal | T | 17 | 962 | 59 | 400 | 41,6 | 17 | 5 |
| Penal y procesal | D | 3 | 46 | 10 | 28 | 60,9 | 3 | 2 |

## Qué puede obtenerse de una referencia calculada

Antes de redactar reglas individuales comprobé una vía acotada para PREMISA_FALSA y VARIOS_TURNOS. La consulta busca una única cantidad entera positiva de hasta seis dígitos en días, meses, años o euros por versión retenida. Cuenta aparte los artículos donde la cantidad o unidad cambia entre versiones con distintas fechas. Son coincidencias textuales. Queda por comprobar que no haya excepciones, que el valor sea la conclusión y que se mida la misma condición en ambas versiones.

| Materia | Normas con valor estable | Artículos | Normas con cambio | Artículos |
| --- | ---: | ---: | ---: | ---: |
| Civil y registral | 12 | 23 | 0 | 0 |
| Mercantil | 12 | 25 | 0 | 0 |
| Tributario | 91 | 248 | 3 | 6 |
| Laboral | 59 | 137 | 3 | 4 |
| Administrativo | 24 | 54 | 0 | 0 |
| Penal y procesal | 3 | 10 | 0 | 0 |

- PREMISA_FALSA puede derivar de un valor único alterado o de invertir una conclusión temporal o derogatoria ya acreditada. Conservar evidencia de la refutación y descartar la transformación si otra lectura admite el valor propuesto.
- VARIOS_TURNOS puede repartir sujeto, condición y fecha de una referencia calculable entre historial y pregunta final. Verificar que la omisión de un turno cambia la respuesta esperada o vuelve necesaria una aclaración. Las variantes comparten familia con su origen y no crean capacidad adicional.
- SIN_RESPUESTA por fuente excluida requiere el inventario de cobertura versionado. Un fallo de búsqueda no acredita exclusión. Las preguntas con hechos ausentes requieren dos soluciones incompatibles igualmente compatibles con lo aportado.
- Penal y procesal solo ofrece diez artículos con una cantidad estable bajo este filtro, frente a 32 premisas falsas previstas entre mitades. Faltan otras referencias computables. No contar como elegible ninguna de estas transformaciones hasta validarlas y revisar el protocolo. No hay prueba de que baste con reglas individuales exclusivamente para hechos ausentes.

## Precisión del filtro y siguiente contraste

El título de las tres candidatas al cruce penal y procesal con derogación menciona una cuestión del área. Una trata de medidas de embargo y prueba en procedimientos penales. Las otras dos combinan cuestiones jurisdiccionales con personal de Justicia y medidas procesales con organización. La coincidencia temática del título en las tres no prueba que cada uno de los 46 artículos regule esa materia. No se ha estimado la precisión por artículo ni la de las demás materias. Los recuentos son candidatos del filtro y pueden incluir falsos positivos.

### Regla previa para el piloto de penal y procesal

El piloto mide la precisión y el alcance de una señal de materia en artículos de normas con fecha de derogación. Conserva el corte, el ámbito, el rango, las exclusiones y la unidad de recuento de la consulta de capacidad. Para ampliar, se retira únicamente la exigencia de materia única del título. Se informa por separado del grupo inicial y de los candidatos adicionales. No se asigna ninguna mitad ni se producen preguntas.

1. Una disposición computable es un artículo numerado con clave única de documento y bloque. Se examinan las versiones que superan el filtro de la consulta. Apartados, versiones y menciones repetidas no multiplican el artículo. Excluir si las versiones discrepan en materia o alguna carece de señal inequívoca. Mantener la norma de origen y todas sus versiones juntas en los recuentos de concentración.
2. En cada versión, exigir en la rúbrica o en el comienzo del primer enunciado sustantivo una expresión completa de objeto procesal o penal. Para este piloto cerrar la lista a «procedimiento penal», «proceso penal», «acción penal», «responsabilidad penal», «recurso de apelación», «recurso de casación», «prisión provisional» y «juicio oral». Permitir mayúsculas y espacios normalizados. En la rúbrica exigir la expresión al inicio, en el enunciado permitir como único prefijo un artículo determinado. Retirar antes el número del artículo o apartado. Separar rúbrica y enunciado solo si hay delimitación inequívoca. Descartar en caso de duda.
3. Excluir remisiones sin regulación propia, negaciones de aplicabilidad, reformas de otra norma, menciones incidentales y mezcla de materias. Revisar el objeto del artículo completo para resolver esas exclusiones. Una señal automática solo propone candidatos. La derogación efectiva y su fecha requieren otra comprobación independiente.
4. Controles sintéticos previos. Admitir «Artículo 1. Juicio oral» con una regla propia de celebración y «El recurso de apelación se interpondrá ante el tribunal». Rechazar «Se comunicará al órgano responsable del proceso penal», «El recurso de casación se regula en otra ley» y «Responsabilidad penalizada». En frontera, dos versiones positivas de un mismo bloque cuentan una vez y una versión positiva junto a otra de objeto laboral se descarta. Dos apartados de un mismo bloque no suman dos.
5. Exigir todos los controles correctos antes de contar. Revisar íntegramente los 46 candidatos iniciales y todos los positivos adicionales con segunda revisión independiente. Publicar solo agregados por grupo, documentos, bloques únicos, concentración, descartes por motivo y desacuerdos. Calcular falsos positivos del filtro inicial sobre 46 y del ampliado sobre sus positivos automáticos, dejando aparte los dudosos y mostrando también el peor supuesto que los cuenta como errores. Un denominador vacío queda sin estimación. Para considerar útil la ampliación exigir al menos una norma adicional con algún artículo confirmado por ambos revisores y ningún artículo dudoso admitido. Si no se completa la revisión, el resultado queda exploratorio. No extrapolar a otras materias ni inferir exhaustividad, cuotas viables o validez jurídica.

## Reproducción

Ejecutar en una transacción de solo lectura sobre la misma copia de desarrollo. Las materias se numeran según la tabla. Para reproducir el universo, ejecutar esta consulta completa.

```sql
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
 FROM source_docs WHERE source='boe')
select ambito,count(*),count(*) filter(where cardinality(ids)=0),
 count(*) filter(where cardinality(ids)>1),count(*) filter(where cardinality(ids)=1)
from m group by 1;
```

La consulta completa devuelve las siete columnas numéricas por tipo, los tamaños de las normas penales derogadas y las cuatro columnas del contraste de valores.

```sql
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
 SELECT doc_id,ids[1] i,baja,ambito,rango FROM m
 WHERE anulada='false' AND (agotada='false' OR baja<='2026-12-14')
 AND ambito in ('Estatal','Autonómico') AND nullif(trim(rango),'') is not null
 AND cardinality(ids)=1),
b AS (
 SELECT i,doc_id,baja,block_id,count(distinct v->>'fechaVigencia') fechas,
 count(distinct md5(v->>'text')) textos,
 count(distinct substring(lower(v->>'text') from '(?<![[:alnum:].,/-])([1-9][0-9]{0,5} (?:días?|mes(?:es)?|años?|euros?))\M')) cifras,
 bool_and(regexp_count(lower(v->>'text'),'(?<![[:alnum:].,/-])[1-9][0-9]{0,5} (días?|mes(?:es)?|años?|euros?)\M')=1) unica
 FROM d JOIN source_blocks USING(doc_id)
 CROSS JOIN LATERAL jsonb_array_elements(versions) v
 WHERE source='boe' AND titulo ~* '^artículo [0-9]' AND length(trim(v->>'text'))>60
 AND v->>'fechaPublicacion'<='2026-12-14' AND v->>'fechaVigencia'<='2026-12-14'
 AND v->>'fechaVigencia' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 AND v->>'fechaPublicacion' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 GROUP BY i,doc_id,baja,block_id)
, n as (select i,doc_id,ambito,rango,tipo,count(*) a from b join (select i,doc_id,ambito,rango from d) d using(i,doc_id) cross join lateral (values('L',b.baja is null),('T',b.baja is null and fechas>=2 and textos>=2),('D',b.baja<='2026-12-14')) x(tipo,ok) where ok group by 1,2,3,4,5),
 r as (select i,tipo, count(*) normas,sum(a) articulos,sum(least(a,4)) tope,max(a) mayor,
 round(100.0*max(a)/sum(a),1) porcentaje,count(*) filter(where ambito='Estatal') estatales,
 count(distinct rango) rangos from n group by 1,2)
select i,string_agg(tipo||' '||concat_ws('/',normas,articulos,tope,mayor,porcentaje,estatales,rangos),' ' order by tipo),
 (select string_agg(a::text,',' order by a desc) from n where n.i=r.i and n.i=6 and tipo='D'),
 (select concat_ws('/',count(distinct doc_id) filter(where unica and cifras=1),
 count(*) filter(where unica and cifras=1),
 count(distinct doc_id) filter(where unica and cifras>1 and fechas>=2),
 count(*) filter(where unica and cifras>1 and fechas>=2)) from b where b.i=r.i and baja is null)
from r group by 1 order by 1;
```

## Alcance del piloto tras la revisión de la regla

D30 fija la separación por norma. Solo sigue en estudio el límite de concentración. La [consulta del piloto](2026-12-14-piloto-penal.sql) incluye las normas cuyo título señala otra materia, varias materias o ninguna. Las compara con el grupo inicial del filtro de título. No suma automáticamente las señales de artículo al filtro de título.

El primer barrido local se ejecutó después de fijar la regla en bb3f1fe y antes de recibir las condiciones de la auditoría y de versionar el SQL. Ya se conocían los recuentos al precisar este protocolo. Tanto ese barrido como su repetición son **solo descriptivos**. No acreditan una mejora, no seleccionan casos y no validan cuotas. La condición de una norma adicional solo indica si se encontró un ejemplo fuera del grupo original.

Codex y Claude revisan por separado el mismo universo. Los controles de remisión y de objeto propio necesitan juicio humano. El campo sintético propia del SQL expresa el dictamen previsto, no lo infiere el patrón. Las condiciones sintácticas por sí solas no bastan.

Para cada filtro, el denominador fijo incluye todos sus positivos automáticos, también los dudosos. Un descarte confirmado requiere acuerdo en la exclusión por materia ajena, mezcla, falta de regulación propia u otra exclusión explícita. Si falta contexto para resolverlo o hay discrepancia, el artículo queda dudoso y fuera de los admitidos. Solo se admite al recuento temático la coincidencia positiva de ambos revisores. Informar el intervalo desde descartes confirmados hasta descartes más dudosos sobre el mismo denominador. Separar las revisiones aún incompletas. La falta de señal nueva en el grupo inicial no equivale por sí misma a un falso positivo del título.
