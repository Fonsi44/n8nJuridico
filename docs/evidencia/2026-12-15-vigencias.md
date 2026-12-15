# Comprobación de vigencias y cobertura del segundo recuento

El [inventario](2026-12-15-recuento-corregido.md) conserva el recuento histórico de filas.
Para #0203 contar por separado las fechas de inicio distintas de las redacciones elegibles.
Dos publicaciones con igual inicio cuentan una vez. Varios inicios son condición necesaria
para estudiar un contraste temporal en este recuento. Aún hay que verificar que la versión
seleccionada y el efecto cambian y acreditar el acto derogatorio.

El [complemento](2026-12-15-vigencias.py) exige que los nueve primeros campos coincidan con los
32 lotes publicados. Añade el número de redacciones elegibles antes de buscar señales, en el
mismo universo de la CTE normal sin controles, y el número de inicios distintos por clave.
Dividir las 1695 omisiones por la suma de esos denominadores. Si cambia la identidad de la
copia, falla psql o cambia un dato del inventario, invalidar el complemento. Publicar salida
y huella antes de interpretar. No se repite el piloto ni se cambian cuotas.

## Controles en Postgres efímero

Para #0204 y #0205 exigir tres bloques y cinco redacciones. El estable a tiene dos
publicaciones con un inicio común. El parcial b tiene un inicio. El estable c tiene dos
inicios distintos y debe contribuir una vez al agregado de contraste temporal. Comprobar
que se rechaza también la sustitución de todos los recuentos por la constante uno.

```sh
set -eu
d=$(mktemp -d tmp_codex/salidas/fase0/vigencias.XXXXXXXX)
echo "$d"
p=docs/evidencia/2026-12-15-vigencias.py
python3 "$p" sql > "$d/procesal.sql"
test "$(shasum -a 256 "$d/procesal.sql" | cut -d' ' -f1)" = 020340f4639884d3fd9ac35bf374c72cd183ca715dc270a3e4204eeeff1a94b1
sed -n '/^CREATE TEMP TABLE source_docs /,/^FROM (VALUES /p' docs/evidencia/2026-12-15-lotes-procesal.md > "$d/sintetico.sql"
cat >> "$d/sintetico.sql" <<'EOF'
UPDATE source_blocks SET versions = versions ||
 jsonb_build_array((versions->0) || '{"fechaPublicacion":"2001-02-01"}'::jsonb)
 WHERE block_id='a';
INSERT INTO source_blocks
 SELECT doc_id,'c',source,'Artículo 3.',jsonb_build_array(versions->0,
 (versions->0) || '{"fechaPublicacion":"2001-02-01","fechaVigencia":"2001-02-01"}'::jsonb)
 FROM source_blocks WHERE block_id='a';
EOF
cat "$d/procesal.sql" >>"$d/sintetico.sql"
rc=0
timeout -k 8 280 node herramientas/verificar.mjs producto bash -c 'test "$N8N_VERIFICAR" = 1 && test -n "$DATABASE_URL" && psql -XAtq -v ON_ERROR_STOP=1 -d "$DATABASE_URL" -f "$1"' _ "$d/sintetico.sql" >"$d/sintetico.jsonl" 2>"$d/sintetico.err" || rc=$?
python3 "$p" sintetico "$rc" < "$d/sintetico.jsonl"
python3 - "$p" "$d/sintetico.jsonl" <<'PY'
import json, runpy, sys
validar = runpy.run_path(sys.argv[1])["validar"]
for modo in ("todos a uno", "sin bloques", "dos inicios", "otro denominador", "otro grupo", "psql fallido"):
    filas = [json.loads(l) for l in open(sys.argv[2])]
    f = filas[5]
    if modo == "todos a uno":
        for clave in f[10]:
            clave[2] = 1
    if modo == "sin bloques":
        f[3:7], f[10] = [0, 0, 0, []], []
    if modo == "dos inicios":
        f[10][0][2] = 2
    if modo == "otro denominador":
        f[9] += 1
    if modo == "otro grupo":
        f[6][1][3] = "recursos"
    try:
        validar(map(json.dumps, filas), int(modo == "psql fallido"), True)
    except ValueError as exc:
        print(modo, str(exc))
    else:
        raise SystemExit("aceptado indebidamente " + modo)
PY
```

## Ampliación de los agregados en la copia de desarrollo

Ejecutar tras el commit del complemento y la comprobación sintética.

```sh
set -eu
d=$(mktemp -d tmp_codex/salidas/fase0/inicios.XXXXXXXX)
echo "$d"
p=docs/evidencia/2026-12-15-vigencias.py
git rev-parse HEAD > "$d/revision"
python3 "$p" sql > "$d/procesal.sql"
test "$(shasum -a 256 "$d/procesal.sql" | cut -d' ' -f1)" = 020340f4639884d3fd9ac35bf374c72cd183ca715dc270a3e4204eeeff1a94b1
sed -n '41,50p' docs/evidencia/2026-12-15-recuento-procesal.md > "$d/identidad.sql"
sed -n '8,9p' docs/evidencia/2026-12-15-recuento-corregido.md > "$d/esperado"
consultar_copia() {
  docker exec -i -e PGCLIENTENCODING=UTF8 n8njuridico-db-1 timeout -k 8 280 psql -XAtq -v ON_ERROR_STOP=1 -U chat -d chat
}
consultar_copia < "$d/identidad.sql" > "$d/antes"
cmp "$d/antes" "$d/esperado"
rc=0
consultar_copia < "$d/procesal.sql" > "$d/salida.jsonl" 2>"$d/error" || rc=$?
echo "$rc" > "$d/estado"
consultar_copia < "$d/identidad.sql" > "$d/despues"
cmp "$d/despues" "$d/esperado"
python3 "$p" validar "$rc" < "$d/salida.jsonl" > "$d/validacion"
shasum -a 256 "$d/salida.jsonl"
```

## Salida antes de interpretar

[32 lotes](2026-12-15-vigencias.jsonl) de la revisión
`8ecc8c1a9cb5405d782e33b8c5756852aea72c53`, estado 0. Ambas huellas de
identidad antes y después coinciden con el [inventario](2026-12-15-recuento-corregido.md).
Los nueve campos históricos se conservan en cada lote. El control de Postgres efímero
pasó y las cinco alteraciones fueron rechazadas.

En el control ampliado de #0205, Postgres efímero devolvió cinco redacciones elegibles,
dos estables con varias filas y exactamente uno con varios inicios. Las seis alteraciones
fallaron, incluida la constante uno. Se mantuvo la huella del SQL y se validaron otra vez
los lotes guardados sin consultar de nuevo la copia.

SHA-256 de la salida `99e85bf721dcf6feb81ccb970e1924b5f5a62adea78f88d7d7547e5bc65def83`.

## Interpretación tras publicar 09405c5

El cuerpo queda vacío en 1695 de 54 284 redacciones elegibles (3,12 %). Son las
mismas que carecen del patrón de cabecera. La tasa mide la pérdida por formato en
esta consulta. No estima el porcentaje de disposiciones procesales omitidas.

Se revisaron las diez redacciones de los ocho bloques del inventario. Coordinación
fijó su lectura antes de recibir la revisión independiente de Claude por la CLI
(dictamen de custodia y censo del 15/12, 02:14:44). Las discrepancias quedan en duda.

| Norma y bloque | Inicios | Coordinación | Claude | Uso |
| --- | ---: | --- | --- | --- |
| BOE-A-1995-8758 a191 | 1 | Sí | Sí | Objeto de la suplicación, laboral |
| BOE-A-1995-8758 a192 | 2 | Sí | Sí | Anuncio y consignación, laboral |
| BOE-A-1995-8758 a93 | 2 | Duda | Sí | Prueba pericial, señal parcial, duda |
| BOE-A-2003-15800 a43 | 1 | Duda | Duda | Ejecución y presupuesto, duda |
| BOE-A-2003-21104 a4, a50 y a75 | 1 cada uno | No | No | Aranceles y remisión |
| BOE-A-2020-17267 a2 | 1 | No | No | Crédito presupuestario para una sentencia |

De los tres estables, dos tienen señal procesal confirmada en una norma laboral y uno
es un falso positivo (1/3). Solo a192 tiene dos inicios, 1995-05-01 y 2010-05-04. Cambia
el órgano, se mantienen los cinco días. El otro bloque con dos inicios, a93, es parcial.
En los cinco parciales hay dos dudas y tres exclusiones. Ninguno de los ocho acredita
acto derogatorio, efecto individual ni capacidad adicional para penal y procesal.

En el [piloto](2026-12-15-recuento-corregido.md) los 52 bloques tienen una única
redacción elegible. De los seis adicionales solo dos conservan señal de cuerpo y
corresponden a casación laboral. Los cuatro restantes dependían del título. Las dos
lecturas accidentales, marcadas INVALIDO en tmp_codex/salidas/fase0, permanecen
excluidas. piloto.CN5W2dT1 registró estado 0 y piloto.no0m3TFw carece de estado
registrado. Solo se usó piloto.71K2E8YF de 9d54706 con el cotejo de identidad.

Persiste el déficit de 16 DEROGADO por mitad en este cruce. Incluso la cota anterior
de 24 señales antes de acreditar materia y derogación quedaba por debajo de las
32 exigidas. El tope por norma no resuelve por sí solo esa diferencia. Se ha elevado
al propietario la posible redistribución dentro de la materia. Se mantienen las
cuotas y la separación por norma de D30. No se asignaron mitades.
