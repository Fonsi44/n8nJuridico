# F0-BATERIAS · Comprobación de la ampliación procesal

El intento del 14/12 terminó por tiempo de espera. Se descarta íntegro. Esta revisión responde al
dictamen agrupado del 14/12, incorpora las condiciones de la auditoría agrupada 015534 y conserva
el [SQL original](2026-12-14-ampliacion-procesal.sql) sin modificaciones. No aplica cuotas ni genera
casos. D30 sigue vigente.

## Corrección del dictamen 014131

La edición de 1ef63f4 atribuía al cuerpo coincidencias de la rúbrica integrada en el texto.
Separar la primera línea por LF antes de compactar espacios. Para computar cuerpo exigir
encabezado de artículo numerado y LF. Usar lo posterior al primer LF y retirar el número de
apartado inicial. La columna de título y la primera línea solo pueden contribuir señales
parciales y exclusiones previas. En textos sin esa estructura se pierde sensibilidad.
Persisten posibles rúbricas partidas en varias líneas. Revisar cada hallazgo sobre la copia.

Los controles 15 a 18 cubren rúbrica incrustada común con dos cuerpos de otra materia, un solo
cuerpo positivo, dos positivos y una única línea sin cuerpo identificable. Se publicará el número
de redacciones por bloque. Una versión única permite cotejar la señal, sin contraste temporal.
El sexto elemento de cada detalle cuenta redacciones elegibles antes de agregar las familias.

El séptimo campo avisa si el cuerpo empieza por la rúbrica de la columna de título en
alguna versión. Revisar a mano todos los hallazgos, en especial esas coincidencias. Los
dos últimos campos del lote cuentan redacciones sin patrón de cabecera y con cuerpo vacío
(incluye las anteriores). El total histórico bloques_estables cuenta coincidencias en todas
las versiones disponibles. El campo histórico estables_multiversion solo cuenta bloques estables con varias filas. Para estudiar contraste temporal aplicar el [control de inicios distintos](2026-12-15-vigencias.md).
Informar aparte coincidencias_unicas. Los documentos son un inventario de señales.

Antes y después de ambas consultas, cotejar las dos huellas completas y los recuentos de
[identidad de copia](2026-12-15-recuento-procesal.md). Toda discrepancia invalida ambas salidas.
El piloto requiere el archivo local histórico de la huella indicada. Si no está, detenerse.

## Criterio previo

La rúbrica común de un bloque puede aparecer aunque el cuerpo cambie de materia entre redacciones.
Tratamos #0177 como P2 para cualquier inferencia de estabilidad. Solo se considera estable la familia
cuya expresión aparece al inicio del cuerpo normalizado en **cada versión elegible** según los filtros
del SQL original. El título por sí solo proporciona una señal parcial que queda en duda. El control
14 exige precisamente ese resultado. La prueba 11 exige detectar la pérdida de la expresión entre
versiones. El filtro sigue sin resolver remisiones ni atribuir efectos jurídicos. Se conserva la
[revisión individual](2026-12-14-ampliacion-procesal.md) de materia, acto, fecha e independencia.
Ninguna cifra del piloto previo acredita estabilidad bajo este criterio.

El [generador y comprobador](2026-12-15-lotes-procesal.py) produce 32 sentencias en una sola
transacción de solo lectura y aislamiento repetible. Cada una redeclara temas y m. El primer byte
del MD5 del identificador UTF-8 módulo 32 asigna el documento entero a un solo lote en d. Los
controles se evalúan completos en todos los lotes. La etiqueta de título es un vector de ids entre
1 y 6. Un vector vacío acredita que no se detectó materia. Una etiqueta ausente invalida la salida.
Solo se agregan en los totales los bloques con familia estable. El recuento adicional de filas
incluye las parciales para detectar pérdidas. Una coincidencia de título con otra materia obliga a
revisar, sin apropiarse del mismo artículo para dos cruces.

Antes de interpretar, publicar huellas de revisión, copia y salida, y detalles por documento y
bloque. La salida requiere psql en UTF-8 con -XAtq y ON_ERROR_STOP=1. Redirigir directamente la
salida a un archivo nuevo y conservar el código de salida del proceso, incluido un eventual
timeout. Pasarlo a la orden validar leyendo el archivo por entrada estándar. Descartar el lote
completo ante cualquier rechazo o si falta el cierre satisfactorio de la transacción.

| Artefacto | SHA-256 |
| --- | --- |
| Generador | aeca20c5e773c5099ed87c849206d1613652f8647318f69b4e4bc77cb923dcd7 |
| Salida de la orden sql | 171d9f768775d81751c53899cca8c15d0d5d2b86f5335248f18b288e08c4fba4 |

## Controles sin corpus

Postgres efímero del envoltorio, dos tablas temporales y un documento sintético de título civil,
con dos bloques de una versión. El primero empieza por «Vista oral». El segundo solo menciona
«Libertad provisional» en la rúbrica. Se obtuvieron 18/18 controles en cada uno de los 32 lotes,
un documento estable, un bloque estable de actuaciones y uno solo parcial de penal. No se conoce
aún la duración en la copia completa.

Este bloque comprueba el rechazo de salidas dañadas y la distinción de escenarios de #0181 con
una regla sintética. Ejecutarlo desde la raíz con Python 3.

```python
import json
import runpy
from copy import deepcopy

validar = runpy.run_path("docs/evidencia/2026-12-15-lotes-procesal.py")["validar"]
filas = [[i, 18, 18, 0, 0, 0, [], 0, 0] for i in range(32)]
a = ["sintetico", "a", "actuaciones", None, [1], 1, False]
b = ["sintetico", "b", None, "penal", [1], 1, False]
filas[5] = [5, 18, 18, 1, 1, 2, [a, b], 0, 1]
assert validar(map(json.dumps, filas), 0) == {
    "documentos_estables": 1, "bloques_estables": 1, "solo_parciales": 1,
    "coincidencias_unicas": 1, "estables_multiversion": 0, "sin_patron": 0,
    "cuerpo_vacio": 1, "rubrica_repetida": 0}
doble = deepcopy(filas)
doble[5][6][0][5:] = [2, True]
r = validar(map(json.dumps, doble), 0)
assert r["estables_multiversion"] == r["rubrica_repetida"] == 1
assert r["coincidencias_unicas"] == 0


def rechazo(datos, codigo=0):
    try:
        validar(map(json.dumps, datos), codigo)
    except ValueError:
        return
    raise AssertionError("salida inválida aceptada")


rechazo(filas, 3)
rechazo(filas[:-1])
rechazo(filas + [filas[0]])
for ruta, valor in [
    ([5, 7], 2), ([5, 8], False), ([5, 6, 0, 6], 1), ([5, 0], 4), ([5, 2], 13), ([5, 3], 2), ([5, 4], 2),
    ([5, 6], [a]), ([5, 6, 1, 1], "a"), ([5, 6, 0, 4], None),
    ([5, 6, 0, 4], [6]), ([5, 6, 0, 4], [2]), ([5, 6, 1, 2], "penal"),
    ([5, 6, 0, 0], "otro-documento"), ([5, 6, 0, 5], 0), ([5, 6, 0, 5], True),
]:
    copia = deepcopy(filas)
    destino = copia
    for paso in ruta[:-1]:
        destino = destino[paso]
    destino[ruta[-1]] = valor
    rechazo(copia)


def decisivo(regla, valores):
    return len({regla(v) for v in valores}) > 1


assert decisivo(lambda dias: dias >= 10, [9, 10])
assert not decisivo(lambda dias: dias >= 10, [10, 11])
assert not decisivo(lambda dias: True, [9, 10])

def por_fecha(fecha):
    version = "anterior" if fecha < "2020-01-01" else "nueva"
    return version, ("plazo_dias", 10 if version == "anterior" else 15)


fechas = ["2019-12-31", "2020-01-01"]
assert [por_fecha(f) for f in fechas] == [
    ("anterior", ("plazo_dias", 10)), ("nueva", ("plazo_dias", 15))
]
assert decisivo(lambda f: por_fecha(f)[1], fechas)
assert not decisivo(lambda f: por_fecha(f)[1], ["2020-01-01", "2020-01-02"])
assert not decisivo(lambda f: ("plazo_dias", 10), fechas)
```

## Reproducción sintética

Desde la raíz, el envoltorio aporta la base efímera. Se espera un documento estable con un
bloque estable de actuaciones y otro exclusivamente parcial de penal. El validador exige los
18 aciertos en cada uno de los 32 lotes. La reproducción histórica también debe exigir el contenido exacto de ambos bloques. Para probar dos publicaciones con igual inicio ejecutar además el [control ampliado](2026-12-15-vigencias.md).

```sh
set -eu
d=$(mktemp -d tmp_codex/salidas/fase0/sintetico.XXXXXXXX)
echo "$d"
p=docs/evidencia/2026-12-15-lotes-procesal.py
git rev-parse HEAD > "$d/revision"
python3 "$p" sql > "$d/procesal.sql"
test "$(shasum -a 256 "$p" | cut -d' ' -f1)" = aeca20c5e773c5099ed87c849206d1613652f8647318f69b4e4bc77cb923dcd7
test "$(shasum -a 256 "$d/procesal.sql" | cut -d' ' -f1)" = 171d9f768775d81751c53899cca8c15d0d5d2b86f5335248f18b288e08c4fba4
cat > "$d/sintetico.sql" <<'EOF'
CREATE TEMP TABLE source_docs (doc_id text,source text,metadata jsonb);
CREATE TEMP TABLE source_blocks (doc_id text,block_id text,source text,titulo text,versions jsonb);
INSERT INTO source_docs SELECT 'sintetico','boe','{"titulo":"Ley civil","fechaDerogacion":"2002-01-01","anulada":"false","vigenciaAgotada":"false","ambito":"Estatal","rango":"Ley"}'::jsonb;
INSERT INTO source_blocks SELECT 'sintetico',id,'boe',titulo,jsonb_build_array(jsonb_build_object('fechaPublicacion','2001-01-01','fechaVigencia','2001-01-01','text',E'Artículo 1.\n'||cuerpo || repeat(' sintético',12)))
FROM (VALUES ('a','Artículo 1.','Vista oral'),('b','Artículo 2. Libertad provisional','Otra cuestión')) s(id,titulo,cuerpo);
EOF
cat "$d/procesal.sql" >>"$d/sintetico.sql"
rc=0
timeout -k 8 280 node herramientas/verificar.mjs producto bash -c 'test "$N8N_VERIFICAR" = 1 && test -n "$DATABASE_URL" && psql -XAtq -v ON_ERROR_STOP=1 -d "$DATABASE_URL" -f "$1"' _ "$d/sintetico.sql" >"$d/sintetico.jsonl" 2>"$d/sintetico.err" || rc=$?
python3 "$p" validar "$rc" < "$d/sintetico.jsonl"
python3 - "$d/sintetico.jsonl" <<'PYTEST'
import json, sys
filas = [json.loads(l) for l in open(sys.argv[1])]
if [d for f in filas for d in f[6]] != [
    ["sintetico", "a", "actuaciones", None, [1], 1, False],
    ["sintetico", "b", None, "penal", [1], 1, False],
]:
    raise SystemExit("bloques sintéticos incorrectos")
PYTEST
```

## Ejecución en desarrollo

El límite de 280 segundos se aplica dentro del contenedor directamente a psql. Cada sentencia
conserva el límite de 60 segundos de la transacción de solo lectura.

```sh
set -eu
d=$(mktemp -d tmp_codex/salidas/fase0/censo.XXXXXXXX)
echo "$d"
p=docs/evidencia/2026-12-15-lotes-procesal.py
git rev-parse HEAD > "$d/revision"
python3 "$p" sql > "$d/procesal.sql"
test "$(shasum -a 256 "$p" | cut -d' ' -f1)" = aeca20c5e773c5099ed87c849206d1613652f8647318f69b4e4bc77cb923dcd7
test "$(shasum -a 256 "$d/procesal.sql" | cut -d' ' -f1)" = 171d9f768775d81751c53899cca8c15d0d5d2b86f5335248f18b288e08c4fba4
rc=0
docker exec -i -e PGCLIENTENCODING=UTF8 n8njuridico-db-1 timeout -k 8 280 psql -XAtq -v ON_ERROR_STOP=1 -U chat -d chat < "$d/procesal.sql" > "$d/salida.jsonl" 2> "$d/error" || rc=$?
echo "$rc" > "$d/estado"
python3 "$p" validar "$rc" < "$d/salida.jsonl" > "$d/validacion"
shasum -a 256 "$d/salida.jsonl"
```

## Contraste del piloto del 14 de diciembre

Solo las 52 claves de la [extracción histórica](2026-12-14-contraste-penal.md), verificadas por
huella. Los índices 0 a 5 son las señales adicionales y 6 a 51 el grupo por título. Conservar
el orden del insumo. Para cada índice publicar número de versiones, señal de rúbrica y señal
de cuerpo en todas las versiones, sin divulgar texto ni claves. Cualquier fallo invalida la salida.

```sh
set -eu
d=$(mktemp -d tmp_codex/salidas/fase0/piloto.XXXXXXXX)
echo "$d"
python3 docs/evidencia/2026-12-15-revisar-piloto.py < tmp_codex/salidas/coord-relevo/penal52.jsonl > "$d/piloto.sql"
test "$(shasum -a 256 "$d/piloto.sql" | cut -d' ' -f1)" = 58d649facc7221fc7d6e92d5887c1e5b1ed425f57597ab651c2f7914ef62439c
git rev-parse HEAD > "$d/revision"
rc=0
docker exec -i -e PGCLIENTENCODING=UTF8 n8njuridico-db-1 timeout -k 8 280 psql -XAtq -v ON_ERROR_STOP=1 -U chat -d chat < "$d/piloto.sql" > "$d/salida" 2> "$d/stderr" || rc=$?
echo "$rc" > "$d/estado"
test "$rc" = 0
python3 - "$d/salida" <<'PY'
from pathlib import Path
import sys
filas = Path(sys.argv[1]).read_text().splitlines()
if len(filas) != 52:
    raise ValueError("faltan filas")
for i, fila in enumerate(filas):
    indice, n, titulo, cuerpo = fila.split("|")
    if int(indice) != i or int(n) < 1 or titulo not in ("t","f") or cuerpo not in ("t","f"):
        raise ValueError("resultado inválido")
PY
shasum -a 256 "$d/salida"
```

## Evidencia sintética del dictamen 015534

En 8fe26b9b356eb6b209b1a156fc8f7890ca359fd3 la reproducción de 4de9e6e terminó con
estado 0 y SHA-256 de sintetico.jsonl
`4c6e45c73b3d401b38d06c7a92f25478898e90933e11a30b6a3dba4653fe61c0`.
Con el generador y SQL identificados arriba sobre 14a1905, estado 0, SHA-256
`ee2ef5dc3a7b4663896245cc74146a899135b56a43995785b23b2000463d21d8`.
Los 32 lotes superan sus 18 controles. La coincidencia única deja cero estables multiversión.

El control del piloto en 14a1905 terminó con estado 0, SHA-256 de salida
`93c03315d4f3f1ea7b708a586e8535bff6bf2411a29a2e58fedaf1362ac673e8`.
El segundo control es cuerpo positivo, el tercero fija la pérdida por sufijo y el cuarto
detecta una rúbrica repetida. Se sustituye únicamente la lista de claves y el origen de datos.
Dos invocaciones accidentales de lectura del piloto durante la edición se invalidaron sin
consultar resultados por faltar el cotejo de identidad y el commit previo.

```sh
set -eu
d=$(mktemp -d tmp_codex/salidas/fase0/prueba-piloto.XXXXXXXX)
echo "$d"
python3 docs/evidencia/2026-12-15-revisar-piloto.py < tmp_codex/salidas/coord-relevo/penal52.jsonl > "$d/piloto.sql"
cat > "$d/test.sql" <<'EOF'
CREATE TEMP TABLE source_blocks (doc_id text,block_id text,source text,titulo text,versions jsonb);
INSERT INTO source_blocks SELECT 's',id,'boe',titulo,jsonb_build_array(jsonb_build_object('fechaPublicacion','2001-01-01','fechaVigencia','2001-01-01','text',cuerpo || repeat(' sintético',12)))
FROM (VALUES ('a','Artículo 1.',E'Artículo 1. Juicio oral.\nOtra cuestión'),('b','Artículo 2.',E'Artículo 2.\nJuicio oral'),('c','Artículo 3 bis.',E'Artículo 3 bis.\nJuicio oral'),('d','Artículo 4. Juicio oral',E'Artículo 4.\nJuicio oral')) s(id,titulo,cuerpo);
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
WITH d(inicial,doc_id,block_id) AS (VALUES (0,'s','a'),(1,'s','b'),(2,'s','c'),(3,'s','d')),
EOF
sed -n '/^regla(p) AS/,$p' "$d/piloto.sql" >> "$d/test.sql"
git rev-parse HEAD > "$d/revision"
rc=0
timeout -k 8 280 node herramientas/verificar.mjs producto bash -c 'test "$N8N_VERIFICAR" = 1 && test -n "$DATABASE_URL" && psql -XAtq -v ON_ERROR_STOP=1 -d "$DATABASE_URL" -f "$1"' _ "$d/test.sql" >"$d/salida" 2>"$d/stderr" || rc=$?
echo "$rc" > "$d/estado"
test "$rc" = 0
printf '0|1|t|f\n1|1|f|t\n2|1|f|f\n3|1|t|t\n' | cmp - "$d/salida"
shasum -a 256 "$d/salida"
```
