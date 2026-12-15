# Recuento exploratorio de penal y procesal

Ejecución del 15 de diciembre sobre la copia de desarrollo, revisión
`825a3b38ddc497024c9f079761f1f218493e6fe1`. Se siguió la [orden publicada](2026-12-15-lotes-procesal.md)
con sus dos huellas de entrada. Estado de psql 0. Los 32 lotes pasan los 14 controles cada uno.
El validador de la [salida íntegra](2026-12-15-recuento-procesal.jsonl) da tres documentos con
seis bloques estables y un bloque adicional con señal exclusivamente parcial. SHA-256 de la salida
`0f651eb30a31b84e9dc665a91093f04339e88f2effa02b9bc15290ccf962a48e`.

| Documento | Bloque | Estable | Solo parcial | Vector del título |
| --- | --- | --- | --- | --- |
| BOE-A-2003-15800 | a43 | resoluciones | — | [] |
| BOE-A-1995-8758 | a191 | recursos | — | [4] |
| BOE-A-1995-8758 | a192 | recursos | — | [4] |
| BOE-A-1995-8758 | a93 | — | actuaciones | [4] |
| BOE-A-2003-21104 | a4 | actuaciones | — | [] |
| BOE-A-2003-21104 | a50 | recursos | — | [] |
| BOE-A-2003-21104 | a75 | resoluciones | — | [] |

Este inventario precede a la doble revisión del [protocolo de ampliación](2026-12-14-ampliacion-procesal.md).
No asigna materias, capacidad, cuotas ni casos. La atribución inicial al cuerpo era errónea.
En a43, a4, a50 y a75 la señal salía de la rúbrica incluida en la primera línea del texto.
Solo a192 entre las seis filas marcadas estables tenía más de una redacción. Se retira la
clasificación de estabilidad de esta salida. Se conserva para reproducir el error en 1ef63f4
con el generador y la orden de aquella revisión. El recuento corregido requiere repetir el
ensayo tras separar las líneas antes de normalizar espacios.

## Identidad de la copia

Antes y después del recuento se obtuvieron las mismas dos filas de conteo y SHA-256 de los
metadatos BOE y de los bloques del universo filtrado por ficha, respectivamente. Son comprobaciones
externas a la transacción del censo. No equivalen a un sello de la copia completa.

```text
12505|b321bf7f86675260efd06f3d702c6e6ef3be2efea91ad0920386eaf76a2d3e0e
90693|956f3942c69e29cd233b383dc9f84ec421eb49be52d815317a5d7e7c7099b9ac
```

```sh
docker exec -i -e PGCLIENTENCODING=UTF8 n8njuridico-db-1 timeout -k 8 280 psql -XAtq -v ON_ERROR_STOP=1 -U chat -d chat <<'SQL'
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout='60s';
WITH m AS MATERIALIZED (SELECT doc_id,metadata FROM source_docs WHERE source='boe'),
d AS (SELECT doc_id FROM m WHERE metadata->>'anulada'='false' AND metadata->>'fechaDerogacion'<='2026-12-14'
AND metadata->>'ambito' IN ('Estatal','Autonómico') AND nullif(trim(metadata->>'rango'),'') IS NOT NULL),
b AS (SELECT doc_id,block_id,titulo,versions FROM source_blocks JOIN d USING(doc_id) WHERE source='boe')
SELECT count(*),encode(sha256(convert_to(string_agg(encode(sha256(convert_to(jsonb_build_array(doc_id,metadata)::text,'UTF8')),'hex'),'' ORDER BY doc_id COLLATE "C"),'UTF8')),'hex') FROM m
UNION ALL
SELECT count(*),encode(sha256(convert_to(string_agg(encode(sha256(convert_to(jsonb_build_array(doc_id,block_id,titulo,versions)::text,'UTF8')),'hex'),'' ORDER BY doc_id COLLATE "C",block_id COLLATE "C"),'UTF8')),'hex') FROM b;
ROLLBACK;
SQL
```
