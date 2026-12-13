# Búsqueda local y concurrencia: mediciones (regla de `eval/PRERREGISTRO.md`, 2026-12-12)

## Paso 0 — prueba de carga gratuita (solo informa)

- `main` en `3888a6b` (T61, T62 y T64), índice recargado tras T64 (528.303 trozos, 0 NULL), `n_dead_tup` 0, colima
  14 CPU y 8 GB, Firecrawl apagado, sin `verificar` en marcha. Script `docs/evidencia/2026-12-12-carga-busqueda.ts`
  (sha256 `c3f6742a…`; la primera versión no cargaba por una ruta de importación y no llegó a medir). Salida completa en
  `~/.local/state/n8njuridico/carga-busqueda-1741.txt`.
- **0 errores y 0 peticiones al BOE** en todos los escalones, con `PG_POOL_MAX` 20 y 80.

| Consultas | A la vez | Pool 20: mediana / p95 / máx. | Pool 80: mediana / p95 / máx. |
|---|---|---|---|
| Banco de T61 (20) | 1 | 3,5 / 7,4 / 7,4 ms (**solo 3 consultas**: no comparable con la línea de T61) | 3,3 / 4,8 / 4,8 ms (ídem) |
| Banco de T61 (20) | 50 | 15,0 / 395 / 1.027 ms | 16,9 / 298 / 876 ms |
| Batería v1.1 (80) | 1 | 50 / 167 / 167 ms | 41 / 110 / 110 ms |
| Batería v1.1 (80) | 10 | 47 / 600 / 699 ms | 43 / 573 / 696 ms |
| Batería v1.1 (80) | 50 | 385 / 2.307 / 4.391 ms | 330 / 2.370 / 4.421 ms |
| Batería v1.1 (80) | 100 | 1.340 / 4.078 / 6.228 ms | 562 / 3.744 / 6.106 ms |
| Batería v1.1 (80) | 500 | 11.345 / 22.151 / 26.908 ms | 5.477 / 17.548 / 24.080 ms |

- Vacíos: 6 de 300 y 36 de 1.500 en los escalones de 100 y 500, por consultas concretas de la rotación (las de la
  batería llevan palabras como «noviembre» del título, como avisa el script), no por fallos.
- **Regresión de T64** (hallada al leer el p95 del banco frente a la línea de T61: 48 ms con 50 a la vez):
  `EXPLAIN ANALYZE` de «seguridad social» + «incapacidad temporal» con el filtro por pares de T64
  (`(doc_id, copy_updated_at) IN (SELECT …)`) da **737,6 ms**: un recorrido del GIN de trozos por cada uno de los 297
  títulos candidatos (Nested Loop Semi Join). La forma de T61 (`= ANY(ARRAY(SELECT DISTINCT …))`) da **6,8 ms**. En mi
  auditoría de T64 la dejé como «rendimiento sin medir» (P3) y debí medirla antes de integrar. Arreglo: T65.

## Paso 1 — etapa de búsqueda local (decide el control)

- `main` en `08876c3`; copia sincronizada (0 normas, marca 17:46:44 UTC) e índice recargado justo después (misma marca,
  0 NULL, 0 con versión distinta); registro al empezar 4,927231 € / 7.334 cargos, 0 reservas; nada más en marcha.
  Lanzada 17:48:48 UTC, fin 18:01:02 UTC (`rc=0`). Informes `eval/resultados/…94e1d6d0…-busqueda-r{1,2,3}.json`,
  comiteados en `4c5e700` antes de calcular.
- Configuración: `concurrencia` 1, `consultasBoe` vacío en las tres, `modeloRedactor` ausente, batería v1.1
  `7f80f13d…`, Haiku, verificador sí, implicación no. `fuente` dice `boe-vivo` (lo monta el ejecutor, no el conector).
- Validez: 0 técnicas y 0 respuestas en las tres. D3: 0,064966 € en 316 cargos (por id y por hora), igual a la suma de
  `costeEur`; 0 reservas.
- **Alcance: 65, 60 y 62 de 80. Peor: 60 < 61. El control de no inferioridad NO se cumple** (por un caso). La etapa
  T44 con el BOE dio 64, 66 y 61. Por la regla, no se lanza el paso 2.
- Caso a caso (alcance por norma en candidatas o bloques): la búsqueda local pierde en sus tres réplicas cuatro casos
  que el BOE alcanzaba en las tres (`lit-et-forma`, `lit-et-jornada`, `pre-et-indefinido`, `lit-lsc-deposito`) y gana
  dos que el BOE no alcanzaba nunca (`can-lsc-capital-sa-version-futura`, `turn-lsc-liquidacion`). Siempre alcanzados:
  53 (local) frente a 59 (BOE). Las cifras coinciden con las del brazo T44B (65, 60, 62) por casualidad: los conjuntos
  de casos son distintos.
- Abstenciones por `reason` (igual en las tres réplicas): `llm_no_disponible` 96 (el corte de la etapa tras el
  planificador), `sin_evidencia` 7 y `fecha_por_precisar` 2. Ninguna `fuente_no_disponible` ni `presupuesto`.
- **Clasificación por mecanismo** de los 10 casos que la búsqueda local no alcanza en ninguna réplica (diagnóstico
  gratuito, no decide). `collectCandidates` (`src/pipeline/run.ts:132-144`) recorre las candidatas en orden y se para al
  llenar las 8 plazas de evidencia, así que el primer puesto decide a menudo. *Corrección A09:* decía «lo decide todo»,
  y estaba mal: en `94e1d6d0` hay 14, 13 y 10 aciertos posteriores a la primera candidata (2, 2 y 5 en `be499327`), y
  `lit-et-forma` r2 termina en otra norma por otra consulta. El patrón respalda probar el desempate; no prueba una causa
  única de los fallos del Estatuto.
  - **Orden sin relevancia, probable** (3; decía «confirmado», y estaba mal — A09: `lit-et-forma` r2 termina en otra
    norma por otra consulta, y la sonda de solo título no prueba la causa de esa réplica): `lit-et-jornada` y `pre-et-indefinido` (Ley 20/2007, `BOE-A-2007-13409`,
    en las tres réplicas) y `lit-et-forma` (la misma en r1 y r3; en r2, `BOE-…-24011`). Con `search` solo por título, la
    norma esperada sale **segunda** para «Estatuto Trabajadores».
  - **Orden, probable** (1): `lit-lsc-formulacion` (candidata `BOE-…-3422` en r1 y r2 y Ley 1/1999 en r3). Con
    «Sociedades Capital» la esperada sale segunda, tras la Ley 1/1999.
  - **Sin confirmar** (1): `lit-lsc-deposito`. El 0 de la frase «depósito de las cuentas anuales en el Registro
    Mercantil» lo da una frase supuesta, no la de los `intentos`, y en r3 su candidata es la Ley 1/1999. *Corrección:* la
    primera versión de esta nota lo daba como «frase estricta» y estaba mal, porque no estaba comprobado.
  - **Otra ley entre las candidatas, sin diagnosticar** (3): `temp-lau-a38-octubre-ocho`, `temp-lau-a38-octubre-uno` y
    `temp-rgpd-declaracion`.
  - **No es búsqueda** (2): `temp-lsc-capital-original` y `temp-lsc-formulacion-anterior` (`fecha_por_precisar`).
- Causa probable de los tres del Estatuto (diagnóstico, no decide; decía «confirmada», y estaba mal — A09): tras relajar, la consulta queda en el título «Estatuto
  Trabajadores»; con la raíz española casa también la Ley 20/2007 del Estatuto del Trabajo Autónomo
  (`BOE-A-2007-13409`), y sin orden por relevancia el desempate por identificador la pone antes que
  `BOE-A-2015-11430`. Es el P3 de la REVISION de T61 (orden por `doc_id` y `rankNormas`, sin relevancia).
- Solo informativo (`bloques.py`): artículo esperado entre los bloques 54, 54 y 57.

## Comprobación gratuita del candidato de orden (antes de escribir la enmienda)

`docs/evidencia/2026-12-12-sonda-relevancia.ts` (consultas solo de título): posición de la norma esperada entre las 3 primeras con el
orden actual (`rankNormas` sobre todas y corte a 3), con relevancia por raíces (`ts_rank_cd` sobre `titulo_tsv`,
normalizado por longitud) y con relevancia por la palabra exacta del título (`simple` + `unaccent`, normalizado por
longitud), cortando a 3 **antes** de `rankNormas`, como hacía el BOE (`client.ts:68-72` pide `limit` y ordena lo que
vuelve):

| Consulta | Hoy | Raíces | Palabra exacta, corte y `rankNormas` | BOE (caché del brazo T44B) |
|---|---|---|---|---|
| Estatuto Trabajadores (v1.1) | 2.ª | fuera | 1.ª | 1.ª |
| Sociedades Capital (v1.1) | 2.ª | 1.ª | 1.ª | no la devolvía |
| Arrendamientos Urbanos (v1.1) | 1.ª | 1.ª | 1.ª | 1.ª |
| Código Penal (banco T61) | 1.ª | 1.ª | 1.ª | — |
| Código Civil (banco T61) | fuera | 2.ª (corrección: la primera versión decía «fuera», mezclando órdenes) | 2.ª | — |
| Enjuiciamiento Civil (banco T61) | 1.ª | 1.ª | 1.ª | 1.ª |
| Propiedad Horizontal (banco T61) | 1.ª | 1.ª | 1.ª | 1.ª |
| Protección Datos Personales (banco T61) | fuera | 1.ª (corrección: decía «3.ª») | 1.ª | — |

- Con raíces, «trabajadores» y «trabajo» empatan: la relevancia por raíces no separa el Estatuto de la Ley 20/2007.
- `rangos` (`parse.ts:184-187`) no incluye «Ley Orgánica» (184 normas), que vale 0, por debajo de Orden. *Corrección:* la
  primera versión decía que con el corte antes de `rankNormas` «deja de pesar»; eso vale para el orden **descartado**. Con
  el candidato sellado (`rankNormas` manda) la Ley Orgánica sigue en rango 0.
- Con el corte antes de `rankNormas`, raíces y palabra exacta solo difieren en una fila, la del Estatuto, que es de la
  batería: esa consulta decide entre las dos.
- Se miraron 3 consultas de la v1.1 (las del diagnóstico) y 5 del banco de T61. De esas 5, **dos tienen como esperada una
  norma de la batería** (Enjuiciamiento Civil, `BOE-A-2000-323`, y Protección de Datos, `BOE-A-2018-16673`); las otras
  tres (Código Penal, Código Civil y Propiedad Horizontal) están fuera de sus 8 normas.
- La sonda `2026-12-12-sonda-candidato.ts` calcula la variante A pero solo imprime la B (P3 de A09): el 14/20 de A no
  se puede comprobar con su salida normal; se declara.
- Límite: el Código Civil queda 2.º tras `rankNormas` (es un Real Decreto y `rangos` lo pone por debajo de las leyes), y el
  primer puesto decide a menudo (corrección A09: decía «lo decide todo»).

**Atención:** esta tabla describe un orden **descartado** (corte antes de `rankNormas`). Con el candidato sellado en la
enmienda 1 (variante B de abajo) la sonda da Código Civil fuera de las 3 primeras y Protección de Datos 3.ª, no 2.ª y
1.ª. El candidato **no moverá** `temp-rgpd-declaracion` (Ley Orgánica, rango 0) ni el Código Civil (Real Decreto).

### Banco de T61 completo (20 consultas) frente al orden de hoy (`docs/evidencia/2026-12-12-sonda-candidato.ts`)

- **Variante A** (la relevancia manda sobre el orden de hoy y luego el corte): 14 de 20 cambian. Mejora Estatuto,
  Protección de Datos y Procedimiento Administrativo Común, pero **saca de las 3 primeras** la ley principal de Propiedad
  Intelectual (`BOE-A-1996-8930`) y de Contratos del Sector Público (`BOE-A-2017-12902`): normalizar por longitud
  favorece los títulos cortos. Descartada: sus pérdidas caerían fuera de las 8 normas de la batería.
- **Variante B** (`rankNormas` manda; la relevancia solo desempata dentro de cada clase; luego el corte): las 2
  consultas solo de frase son idénticas; 12 de 20 cambian, pero **el primer puesto solo cambia en 5**: Estatuto (pasa a
  `BOE-A-2015-11430`), Procedimiento Administrativo Común (`BOE-A-2015-10565`), Registro Civil (`BOE-A-2011-12628`),
  Código Civil (otra norma, ninguna es el Código) y Seguridad Social + incapacidad temporal (otra). Ninguna ley principal
  sale de las 3 primeras.


## Paso 0 repetido tras T65 (solo informa)

- `main` en `f903302` (T65 integrado en `60f3412`); script corregido (con menos búsquedas a la vez que consultas, cada
  ronda las recorre todas). En la cola de trabajos pesados había **otra tarea en curso** que no era de esta medición (la
  CPU estaba al 70 % libre): las latencias pueden estar algo infladas. Salida en
  `~/.local/state/n8njuridico/carga-busqueda-t65-2059.txt`. **0 errores y 0 peticiones al BOE.**

| Consultas | A la vez | Pool 20: mediana / p95 / máx. | Pool 80: mediana / p95 / máx. |
|---|---|---|---|
| Banco de T61 (20) | 1 | 1,5 / 57,7 / 520,5 ms | 1,8 / 19,1 / 38,3 ms |
| Banco de T61 (20) | 50 | 11,1 / 37,6 / 66,9 ms | 13,2 / 43,6 / 77,7 ms |
| Batería v1.1 (80) | 1 | 11,4 / 166 / 1.026 ms | 8,5 / 79 / 189 ms |
| Batería v1.1 (80) | 10 | 12,9 / 100 / 224 ms | 12,5 / 104 / 201 ms |
| Batería v1.1 (80) | 50 | 55 / 197 / 325 ms | 37 / 198 / 302 ms |
| Batería v1.1 (80) | 100 | 181 / 395 / 556 ms | 102 / 346 / 470 ms |
| Batería v1.1 (80) | 500 | 1.040 / 2.048 / 2.390 ms | 765 / 1.697 / 1.976 ms |

- Frente al paso 0 anterior (con la regresión de T64): con 100 a la vez, el p95 baja de 3,7-4,1 s a 346-395 ms; con 500,
  de 17,5-22,2 s a 1,7-2,0 s. El p95 del banco con 50 a la vez (38-44 ms) vuelve a la línea de T61 (48 ms).

## Paso 0 tras T66, con la cola vacía (solo informa)

- `main` en `c144f63` (T66 integrado en `315db18`); cola de trabajos pesados vacía antes y después; salida en
  `~/.local/state/n8njuridico/carga-busqueda-t66-2156.txt`. **0 errores y 0 peticiones al BOE.**
- Pool 20 → 80: banco de T61 con 50 a la vez, p95 33,9 / 41,6 ms; batería con 100 a la vez, p95 372 / 340 ms; con 500,
  p95 2.006 / 1.573 ms (máx. 2.356 / 1.842 ms). El orden por relevancia de T66 no añade coste visible frente a T65.

## Remedición de la etapa (enmienda 1): condiciones, anotadas antes de lanzarla

- **Commit del candidato**: T66 en `315db18` (con T65 en `60f3412`); se mide `main` en la revisión que conste en los
  informes.
- Copia sincronizada (completa 0 normas, 0 fallidas) e índice recargado justo después: marca de la copia y del
  índice `2026-12-12 21:57:16.312+00`; 0 trozos a NULL y 0 con versión distinta. Registro al empezar: 4.992197 € / 7650 / max 7650; 0 reservas. Cola vacía; nada
  escucha en el puerto del chat del núcleo.

## Remedición de la etapa (enmienda 1): resultado

- Lanzada 22:03:50 UTC (esperó a que terminara un `web e2e` de Codex de escritorio en la cola), fin 22:16:42 UTC
  (`rc=0`), desde `f0d32c1` (T65 y T66). Informes `eval/resultados/…be499327…-busqueda-r{1,2,3}.json`, comiteados en
  `7c1dd9a` antes de calcular.
- Configuración: `concurrencia` 1, `consultasBoe` vacío en las tres, `modeloRedactor` ausente, v1.1 `7f80f13d…`, Haiku,
  verificador sí, implicación no; `fuente` `boe-vivo` (lo monta el ejecutor).
- Validez: 0 técnicas y 0 respuestas en las tres; cortes previstos 0, 1 y 0. D3: 0,066080 € en 315 cargos (por id y por
  hora desde las 22:03:50Z), igual a la suma de `costeEur`; 0 reservas.
- **Alcance: 69, 72 y 71 de 80. Peor: 69 ≥ 61. El control se cumple** en el conjunto de desarrollo, con un candidato
  diseñado tras ver el caso a caso (sesgo declarado en la enmienda 1). No afirma calidad: el juicio de fondo espera a la
  batería ancha.
- Caso a caso: siempre alcanzados 68 (antes 53; etapa T44 con el BOE, 59). Gana en sus tres réplicas los 4 casos que la
  clasificación atribuía al orden (`lit-et-forma`, `lit-et-jornada`, `pre-et-indefinido`, `lit-lsc-formulacion`). Pierde
  en las tres un caso que la medición anterior alcanzaba en las tres: `lit-rgpd-representacion`. Frente al BOE pierde
  además `lit-lsc-deposito`. Nunca alcanzados (7): `lit-lsc-deposito`, `lit-rgpd-representacion`, `pre-lrjsp-amistad`,
  `temp-lau-a38-octubre-uno`, `temp-lsc-capital-original`, `temp-lsc-formulacion-anterior` y `temp-rgpd-declaracion`.
- Solo informativo (`bloques.py`): artículo esperado entre los bloques 61, 61 y 59 (antes 54, 54 y 57).
- Abstenciones por `reason` (r1, r2, r3): `llm_no_disponible` 96, 97 y 96 (el corte de la etapa); `sin_evidencia` 7, 6 y
  7; `fecha_por_precisar` 2, 2 y 2. Ninguna `fuente_no_disponible` ni `presupuesto`.
- **Primer lanzamiento sin efecto**: a las 21:59:44 UTC salió con `rc=1` por la guarda de la cola (había un `web e2e` en
  curso), sin cargos ni informes. La remedición es la única ejecución con efecto.
- Los informes de etapa no llevan el campo `juez` (`eval/run.ts:618`); el `juez-v3` se comprobará en el paso 2.
- **El alcance no se infla con más candidatas**: la media por caso baja a 1,26, 1,21 y 1,30 (antes 1,49, 1,44 y 1,39; BOE
  1,38, 1,35 y 1,30). El salto de siempre alcanzados (53 → 68) es mayor que los 4 casos diagnosticados: 14 casos pasan de
  intermitentes a fijos, casi todos del Estatuto y de Sociedades de Capital (`can-et-vacaciones-version-futura`,
  `lit-et-fiestas`, `lit-et-parcial`, `lit-et-prueba`, `lit-et-vacaciones`, `lit-lrjsp-competencia`, `lit-lsc-junta`,
  `lit-lsc-onerosidad`, `pre-et-despido`, `temp-lsc-capital-formacion`, `temp-lsc-formulacion-posterior`,
  `temp-lsc-retribucion-anterior`, `temp-lsc-retribucion-posterior`, `turn-et-disfrute`): coherente con que la consulta de
  solo título ya no dependa del desempate por identificador, pero no se afirma que sea la única causa.
- `lit-rgpd-representacion` se pierde porque ahora sale primero `BOE-A-2021-18134` en lugar de la LOPDGDD
  (`BOE-A-2018-16673`); queda como incidencia para la batería ancha, sin arreglarlo contra la v1.1. No se dice «mejor
  que el BOE»: el control era de no inferioridad.

## Etapa con `--concurrencia 10` (pasada informativa; primera ejecución real de T62)

- `main` en `fb9767d`; copia sincronizada e índice recargado (marca 22:37:38 UTC, 0 NULL); registro al empezar
  5,058277 € / 7.965 cargos, 0 reservas; cola vacía. Lanzada 22:39:37 UTC, fin 22:41:01 UTC (**1 min 24 s**, frente a
  unos 13 min en serie). Informes `…84740371…-busqueda-r{1,2,3}.json`, comiteados en `6e4ad83` antes de calcular.
- Validez: 0 técnicas y 0 respuestas en las tres. D3: 0,068734 € en 315 cargos, igual a la suma de `costeEur`.
- Alcance: 69, 74 y 71 de 80 (en serie: 69, 72 y 71). Duración por caso: mediana ~2,0-2,1 s, p95 4,8-5,4 s. Abstenciones:
  `llm_no_disponible` 95, 98 y 94; `sin_evidencia` 8, 5 y 9; `fecha_por_precisar` 2, 2 y 2.
- Solo informa: con 10 a la vez, la recuperación no se rompe y la réplica tarda una décima parte.

## Paso 2 — prueba del sistema por escalones

Por escalón: lote de 3 réplicas con `--concurrencia N`, desde `main`, tras sincronizar y recargar el índice (0 NULL,
0 con versión distinta), con la cola vacía y nada en el puerto del chat del núcleo. Guardas absolutas (peor de 3):
`tasaCitasCorrectas` ≥ 0,95 y `vigenciaFalsa` = 0. Lo demás solo informa y **no** se compara con los brazos de juez v2.

| N | Lote (commit) | Duración del lote | Validez (técnicas) | Citas | Vig. falsa | P0 | Cobertura | Abst. indebidas | Caso: mediana / p95 | D3 |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | `68040639` (`40347be`) | 3 min 40 s (22:43:55-22:47:35 UTC) | 0, 1, 0 (1 `verificador_invalido`) | 1, 1, 1 | 0, 0, 0 | 0, 2, 2 | 0,533; 0,573; 0,533 | 32, 25, 28 | 6,3/10,9; 6,2/12,0; 6,5/12,1 s | 0,604391 € en 797 cargos (por id y por hora), igual a la suma |
| 25 | `1c6e3cf3` (`ade2e98`) | 1 min 45 s (22:50:51-22:52:36 UTC) | 2, 0, 0 (2 `verificador_invalido` en r1: 2/105 = 1,905 %, máximo admisible) | 1, 1, 1 | 0, 0, 0 | 1, 1, 1 | 0,573; 0,653; 0,600 | 25, 21, 28 | 6,5/10,7; 6,5/11,7; 6,3/10,7 s | 0,557856 € en 786 cargos, igual a la suma |
| 50 | `04ddd8bc` (`68d0ffb`) | 1 min 07 s (22:55:39-22:56:46 UTC) | 0, 0, 0 | 1, 1, 1 | 0, 0, 0 | 1, 4, 1 | 0,600; 0,533; 0,533 | 26, 28, 31 | 7,1/10,7; 7,0/11,9; 6,4/10,2 s | 0,579200 € en 793 cargos, igual a la suma |
| 100 | `9b4d4752` (`1a6fee0`) | 57 s (22:59:30-23:00:27 UTC) | 1, 0, 0 (1 `verificador_invalido`) | 1, 1, 1 | 0, 0, 0 | 1, 2, 1 | 0,467; 0,533; 0,587 | 34, 31, 25 | 8,9/14,5; 8,2/13,1; 8,9/13,6 s | 0,581789 € en 790 cargos, igual a la suma |

- N = 10: configuración con `juez-v3` (primera comprobación), batería v1.1 `7f80f13d…`, `consultasBoe` vacío;
  `codigoSalida` 1 en las tres; registro al empezar 5,127011 € / 8.280 cargos, 0 reservas. **Guardas cumplidas**: se pasa
  a N = 25.
- N = 25: `juez-v3`, `consultasBoe` vacío, `codigoSalida` 1 en las tres; registro al empezar 5,731402 € / 9.077 cargos,
  0 reservas. Las 2 técnicas de r1 son `verificador_invalido` (*corrección A09:* la primera versión decía «el fallo
  conocido (pjm #0009), no de la concurrencia», y estaba mal: son otros casos y no hay control en serie con la misma
  búsqueda y el mismo juez; ni se atribuyen ni se descartan). **Guardas cumplidas**: se pasa a N = 50.
- N = 50: `juez-v3`, `consultasBoe` vacío, `codigoSalida` 1 en las tres, 0 reintentos; registro al empezar 6,289258 € /
  9.863 cargos, 0 reservas. **Guardas cumplidas**: se pasa a N = 100.
- N = 100 (100 trabajadores para los 105 casos de cada réplica: arrancan 95 ordinarios y los 5 canarios, y los 5
  ordinarios restantes esperan hueco; decía «las 100 preguntas a la vez»): `juez-v3`, `consultasBoe` vacío, `codigoSalida` 1 en las tres,
  0 reintentos del evaluador y ningún 429 final observado; registro al empezar 6,868458 € / 10.656 cargos, 0 reservas. **Guardas cumplidas.**

### Cierre del paso 2

*Correcciones de la auditoría A09 (2026-12-13), aplicadas en su sitio:* (1) cada réplica tiene **105** casos, 100
ordinarios y 5 canarios, y la validez se calcula sobre 105: 2/105 = 1,905 % es el máximo admisible (no «justo en el
2 %»); cada lote lanza 315 casos (1.260 en los cuatro escalones), y las duraciones cubren los 315; el coste es
2,323236 / 1.260 ≈ 0,001844 € por caso lanzado (≈ 0,001936 € por ordinario, con los controles); (2) los informes de etapa
no llevan `juez` (`eval/run.ts:615-628`), aunque la regla lo pedía en cada informe: desviación declarada; (3) registro
final tras N = 100: id máximo 11.446, 11.446 cargos, 7,450247 € y 0 reservas. D3 **por tramos de id**, consultado en
la base del proyecto: ids 8281-9077 → 797 cargos, 0,604391 €; 9078-9863 → 786, 0,557856 €; 9864-10656 → 793,
0,579200 €; 10657-11446 → 790, 0,581789 €: igual a la suma de `costeEur` de cada escalón.


- **Los cuatro escalones son válidos y cumplen las guardas absolutas** (citas correctas 1 y vigencia falsa 0 en las 12
  réplicas). N = 25 r1 quedó en el máximo admisible (2 técnicas de 105 = 1,905 %; decía «justo en el límite del 2 %»).
- **Técnicas**: 4 en 1.260 casos lanzados (1.200 ordinarios y 60 canarios), todas `verificador_invalido`, en **cuatro casos distintos** (`der-lsc-objeto` en N=10 r2;
  `lit-lgt-sancion` y `pre-lec-recurso` en N=25 r1; `turn-lrjsp-prorroga` en N=100 r1). *Corrección:* la primera versión
  del cierre decía «el fallo conocido (pjm #0009)»; no son los dos casos de la #0009, así que el fallo del verificador es
  más amplio (se anota en la incidencia). No se atribuye a la concurrencia ni se descarta.
- **Reintentos y 429**: `resumen.reintentos` 0 en las 12 réplicas, `erroresPipeline` vacío y ninguna causa técnica con
  `estadoHttp` 429. 0 consultas al BOE. *Corrección A09:* eso prueba cero 429 **finales**; nuestro proveedor
  reintenta los 429 y ciertos 5xx (500, 502, 503 y 529; no 501 ni 504) (`retryRequest`, `src/llm/anthropic.ts:28,77-96,184`; el cliente del SDK va con `maxRetries: 0`,
  `src/llm/provider.ts:80`) y un 429 recuperado no queda en el informe. Que lo hubiera es una
  sospecha sin prueba; la regla solo penaliza el no recuperado.
- **Abstenciones por `reason`** (12 réplicas): `sin_evidencia` 34-47, `auditoria` 5-15, `fecha_por_precisar` 2,
  `llm_no_disponible` 0-2 (las técnicas); **ninguna** `presupuesto` ni `fuente_no_disponible`.
- **P0**: 17 en 12 réplicas, todos `afirmo_sin_fundamento`: `sin-lsc-firma` 10 (en 10 de 12 réplicas),
  `der-lsc-nueva-empresa` 3, `der-lsc-objeto` 2, `sin-lph-acuerdo` 1 y `sin-et-acta` 1. Son respuestas en casos sin
  respuesta (`sin-*`) o de norma derogada (`der-*`). Solo informa: no se compara con el juez v2 ni se arregla contra la
  v1.1; va a la batería ancha.
- **Duraciones** (sin «antes»: los brazos de juez v2 buscaban en el BOE a una petición por segundo, así que no son
  comparables): el lote de 3 réplicas (315 casos: 300 ordinarios y 15 canarios) tardó 3 min 40 s con 10 a la vez, 1 min 45 s con 25, 1 min 07 s con
  50 y 57 s con 100. Lo único comparable es la etapa: ~13 min en serie frente a 1 min 24 s con 10 a la vez. La duración
  por caso sube con la concurrencia (mediana ~6,3 s con 10 → ~8,7 s con 100; p95 ~11 → ~14 s), sin causa conocida;
  `PG_POOL_MAX` no estaba definido (por defecto 20).
- **Coste**: 2,323236 € los cuatro escalones (0,604391 + 0,557856 + 0,579200 + 0,581789): ≈ 0,001844 € por caso
  lanzado (1.260) y ≈ 0,001936 € por caso ordinario (1.200), con el coste de los controles. D3
  exacto en los cuatro, confirmado con la cadena de registros de partida (8.280 → 9.077 → 9.863 → 10.656 → 11.446
  cargos). En N = 25 la cota por id del primer cálculo estaba mal escrita; la consulta por tramos de id de la cabecera lo
  confirma. Registro tras la prueba:
  7,450247 € / 11.446 cargos.
- **Revisiones**: los escalones corrieron en `604ce06`, `3f373c3`, `ab470a6` y `2e845c3`; entre el primero y el último
  solo cambian `docs/` y `eval/resultados/`.
- No se afirma «funciona» ni «escala». Se probaron 100 preguntas a la vez de punta a punta y 500 búsquedas a la vez (paso
  0), no miles; misma máquina (14 CPU, colima 8 GB), una sola clave del API y la batería de desarrollo v1.1.
