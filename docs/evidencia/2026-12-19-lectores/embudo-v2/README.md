# Embudo de réplicas v2 (concurrencia como parámetro)

Versión nueva del embudo congelado `docs/evidencia/2026-12-16-embudo-replicas.py` (v1, sha256 `acf17b76…`, que no se toca).
Solo lectura, sin API ni red. Base de la preparación: `main` f4f768cc.

## Por qué

El `leer` de v1 llama a `validar` con `n=1` y exige `r['concurrencia'] == n`: ante un lote a 10 aborta con `ValueError: configuración`
(comprobado con 68040639, revisión 604ce065). Un lector sellado no se cambia: v2 es una versión nueva que recibe la concurrencia
del lote como parámetro explícito. Decisión del propietario (18/12): ternas a concurrencia 10 con guarda.

## Uso (desde la raíz del repo, con `python3 -I`)

```text
python3 -I docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py <lote> <sha_de_lanzamiento>                       # concurrencia 1, como v1
python3 -I docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py <lote> <sha_de_lanzamiento> --concurrencia 10   # lote a 10
python3 -I docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py --historico                                      # el de v1 (concurrencia 100)
python3 -IB docs/evidencia/2026-12-19-lectores/embudo-v2/prueba_embudo_v2.py                                                   # pruebas
```

- `--concurrencia N`: entero positivo sin ceros a la izquierda; en cualquier posición; una sola vez. Sin él, 1.
- La concurrencia del lote tiene que ser exactamente N: si no, aborta con `ValueError: configuración` (pedir 10 a un lote a 1,
  pedir 1 a un lote a 10 o pedir 2 a cualquiera de los dos).
- Argumentos inválidos (sin valor, 0, negativa, `01`, `1.0`, texto, repetida, `--concurrencia=1`, argumento de más,
  `--historico` con flag) abortan antes de leer ningún informe.
- `--historico` es el de v1, con la misma salida, y no admite `--concurrencia`.

## Qué cambia respecto de v1 (`diff` completo en la entrega)

1. Docstring.
2. `argumentos(argv)` y el bloque `__main__`: leen `--concurrencia`.
3. Nada más. `validar`, `leer`, `contar`, `paso`, `detalle`, `balance` y **`contraste`** son texto idéntico a v1
   (`cmp` de `def contraste` a `def balance`). `--historico` da la misma salida que v1, byte a byte (3195 B).

## Contraste entre concurrencias (decisión de Dirección, 19/12 00:32)

`articulo_en_ambas` se da **solo si las dos réplicas van a concurrencia 1**, como en v1: con 1 y 10, 10 y 10 o cualquier otro par no aparece
y no se añade ninguna clave. Nadie la consume (ninguna regla de terna la cita; `rg -l articulo_en_ambas`, salvo `eval/resultados` y
`tmp_codex/salidas`, solo da v1). Si se quiere a 10, será un cambio aparte, con regla, antes de sellar. Una versión previa de v2 daba la
clave a concurrencias iguales y omitía la mixta con `articulo_en_ambas_omitida`: nj-calidad la declaró no apta (P2-1: cambiaba la salida
sellada de `--historico`, 3195 B a 3285 B); estaba mal y se retiró. Con el CLI las réplicas de un lote comparten concurrencia, así que a 10
la clave no sale nunca.

## Verificación

Prueba: `python3 -IB docs/evidencia/2026-12-19-lectores/embudo-v2/prueba_embudo_v2.py`, 6 pruebas, código 0.

1. Los 10 lotes a concurrencia 1 (75c99080, ea1bea78, 16f93923, b64091cb, 05cb1c0f, e975eb40, eb1d8e3f, 07cd1ca1, 9822d9af y 66b31d05) con su
   revisión: la salida de v2, sin flag, con `--concurrencia 1` y con el flag delante, es idéntica byte a byte a la de v1, con stderr vacío.
1b. `--historico`: salida idéntica a la de v1 byte a byte (3195 B, sin `articulo_en_ambas`).
2. 68040639: v1 y v2 sin flag abortan con `ValueError: configuración`; v2 con `--concurrencia 10` lo lee y sus filas por réplica
   coinciden con `contar` de v1 ejecutado con `n=10`.
3. `--concurrencia 10` sobre un lote a 1, `--concurrencia 1` y `--concurrencia 2` sobre el de 10: abortan con `configuración`.
3b. 13 entradas inválidas abortan con `ValueError` sin salida.
4. `contraste`: 1 y 1 igual que v1 (con el entero); 10 y 10, 1 y 10 y 10 y 1 dan exactamente lo de v1 (cuatro claves, ninguna nueva).

Mutación a mano de v2 (7 mutantes sobre copias en el scratchpad, con la prueba actual): concurrencia por defecto 2, regex que acepta 0, flag repetido,
`n` ignorado, `--historico` que admite flag, y el contraste que da a concurrencia igual o a 1 y 10. La prueba mata los 7.

Salida de v2 sobre 68040639 con `--concurrencia 10`: `lote_valido` falso (réplica 2 con 1 error técnico); réplicas (aciertos, indebidas,
errores técnicos) = (40, 32, 0), (43, 25, 1), (40, 28, 0); contrastes con las cuatro claves de v1.

## sha256

| Archivo | sha256 |
|---|---|
| `embudo-replicas-v2.py` | `17fbea524aec4e88ae611a8574015bca01540796ed862c8efd3b89cc246d5ff3` |
| `prueba_embudo_v2.py` | `a443040348815db1559ac915e6d46238b127e8365809a033249b99f245cbea11` |
| v1 (sin tocar) | `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d` |

## Los demás lectores sobre 68040639 (concurrencia 10), sin cambiarlos

Orden: cada uno sobre los tres informes de 68040639 y, de control, sobre los de 9822d9af (concurrencia 1).

| Lector (sha256, 12 primeros) | 68040639 (10) | Causa |
|---|---|---|
| `retiradas-terna.py` (36ca84b5) | **aborta**: `ValueError: configuración` | Concurrencia: usa `embudo-individual`/v1 `leer` con `n=1` (`validar`, línea 77). |
| `lineas-citas.py` (c2ac58b4) | aborta: `ValueError: diagnóstico de lit-et-forma` | **No es la concurrencia:** el informe del 12/12 no trae `diagnosticoAuditoria`. |
| `fecha-marco.py` (367270d7) | lee | No mira la concurrencia. |
| `articulo-casos.py` (ece5ca44) | lee | No mira la concurrencia. |
| `p0-historial.py` (39ad195d) | lee | No mira la concurrencia. |
| `firma-hecho.py` (1e98d026) | lee | No mira la concurrencia (con `disparos-hecho.ts` sobre los mismos informes). |
| `guarda-concurrencia.py` (d838d0ca) | lee y se aplica | Es quien mira la concurrencia: `aplica` verdadero, `invalida_concurrencia` falso, 0 de 429, un error técnico en la réplica 2. |

Con 9822d9af a 1 los siete leen. Como 68040639 es anterior al formato con diagnóstico, para saber si `lineas-citas.py` y los demás
abortarían por la concurrencia con un informe actual se ensayó una copia sintética en el scratchpad (no es un dato de medición): los tres
informes de 9822d9af con solo `concurrencia: 10`. Resultado: `fecha-marco`, `articulo-casos`, `p0-historial`, `firma-hecho`,
`lineas-citas` y `norma-casos` dan una salida idéntica a la del original a 1; `guarda-concurrencia` solo cambia `concurrencia` (10) y `aplica`
(verdadero), como está diseñado. Extra (no pedidos): `huella-configuracion.mjs` y `norma-casos.py` leen 68040639; `comparar-ternas.py`
sobre (9822d9af a 1, 68040639 a 10) termina en «Sin comparación válida configuración», porque su `leer` es el de v1.

## Límites

- Hace falta una versión nueva de `retiradas-terna.py` y de `comparar-ternas.py` (y de `embudo-individual.py`/`retiradas-individual.py`
  que arrastran) para leer ternas a 10: siguen cargando v1. No se han hecho, y un lector sellado no se cambia.
- Los lectores que cargan v1 solo para `contar`, `paso`, `casos` o `responden` (`norma-casos`, `articulo-casos`, `firma-hecho`) siguen valiendo
  con v1 a 10: esas funciones no miran la concurrencia y son texto idéntico en v2.
- No hay ningún informe a 10 con el formato actual (`diagnosticoAuditoria`, `planEfectivo`) en `eval/resultados` fuera de los
  posteriores a las 23:24, que no se han abierto; el ensayo con formato actual es la copia sintética.
- `articulo_en_ambas` a concurrencia 10 no existe: que no dependa de la concurrencia no está probado.
