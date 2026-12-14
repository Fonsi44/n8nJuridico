# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F2-CATALOGOB · Cerrar las formas del catálogo, el corte de línea y el destino del recuento

Complejidad: alta (reparación prioritaria sobre el acumulado de F2-CATALOGO)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Dictamen NO de coordinación y D32 comunicado en `tmp_codex/mesa/respuestas/20261214-083113-F2-CATALOGO.md` del principal. Conserva el trabajo en `catalogo-boe`. Lee el recibo de A que facilita coordinación, `docs/encargos/RECIBOS/20261214_F2-CATALOGO/`, en especial `ENCARGO.md:15-24,69-89` y `RESULTADO.md:31-36,61-64,88-103`. Lee también `REVISION.md` de A, guardada en `3ff61f9`. En las citas al código, las líneas corresponden a A. Contrasta también `tmp_codex/salidas/coord-catalogo-1/sonda.mts:7-48` en ese worktree.
- Lee `docs/superpowers/specs/2026-12-14-comprobador-citas-design.md:17-34,47-51,83-95,124-134` y el Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,78-96`. Lista cerrada de 100 a 200 normas estatales, con códigos y Constitución incluidos. Solo coincidencias completas. D5, D7, D22, D32, D34 y D35 en `docs/DECISIONES.md`. TypeScript estricto sin `any` y Zod en la frontera. Desde el principal consulta `pjm search "F2-CATALOGO"` (evt_0e53213e55994443b040) y `docs/conocimiento/paginas/trampas-encargos.md`.
- P1 en `src/comprobador/catalogo.ts:131-149,152-184`. El filtro negativo deja pasar fechas que convierten siglas en una atribución falsa. P2 en `catalogo.ts:17-46,58-70` y su consumo en `src/comprobador/contar-citas.ts:42-66,97-116`. La sangría ASCII deja expuesta la cola de un rango y pierde designaciones válidas. P2 en `src/comprobador/catalogo-cli.ts:10-22`. La URL comprobada admite que pg complete o reinterprete el destino.
- Las dos restricciones del final quedan confirmadas para esta reparación. PENDIENTE DEL COORDINADOR: incorporar el script compartido `comprobador:catalogo`, ejecutar el recuento autorizado y proponer y generar el catálogo real. PENDIENTE DEL PROPIETARIO: revisar la lista antes de medir. La validación local solo prueba coherencia. Sin catálogo real, red externa, modelos, gasto, medición, datos de trabajo, instalaciones ni cambios en herramientas, dependencias, ganchos, configuraciones o puertas.

## Lo que hay que hacer

1. Coteja la base y el acumulado antes de editar. Conserva las seis rutas y el contrato de A. Empieza por pruebas que fallen por cada causa sobre ese acumulado. Guarda rojo, verde, rc y razón. No rehagas la entrega, ni reviertas o prepares cambios en el índice. Si los bytes no corresponden, documenta la diferencia y no atribuyas a A el resultado de otro árbol.
2. En `catalogo.ts` protege `crearCatalogo(recuento, propuestas)` y `cargarCatalogo(ruta)` con la misma validación estricta. Primero verifica fichas, designación y forma larga frente a título, rango y calendario, además de todas las invariantes del recuento. Construye el conjunto de claves oficiales solo con `designacion` y `formaOficialLarga` no nula verificadas de las entradas presentes. Nada de aceptar como autoridad el propio texto propuesto, una propuesta vecina, el prefijo de un título o un id BOE. Mantén la igualdad literal entre propuesta y recuento para la forma larga, incluido null.
3. Para cada `tituloCorto` y cada elemento de `siglas` y `variantes` exige pertenecer por `clave` a ese conjunto oficial completo o cumplir la frontera editorial positiva del apartado de dudas. Solo la primera vía admite números o fechas. Ninguna excepción por campo o por id. Un fallo rechaza todo el documento antes de publicarlo, sin borrar o recortar la forma conflictiva. Conserva grafía, orden binario y salida determinista. No extraigas formas del texto libre ni generes variantes. Las coincidencias se resuelven únicamente entre formas expresamente presentes.
4. Mantén `resolverForma(catalogo, forma)` sobre un catálogo válido. Una colisión entre ids distintos da `ambigua` con candidatas únicas ordenadas antes de aplicar el veto por homónimo externo. Incluye el caso de una clave oficial completa que otro id declare como forma editorial. Las repeticiones dentro de un id cuentan una vez. Conserva el veto de la designación numérica desnuda con homónimo externo, aunque esté en varios campos. Una forma larga verificada y única o una sigla inequívoca sí pueden dar `unica`. Ante duda, texto sobrante o fecha discordante devuelve `no_reconocida` sin rescatar una parte.
5. Define una sola vez el horizontal `[\t\p{Zs}]` y el salto `\r?\n` seguido de cero o más de esos horizontales. Reutiliza el mismo patrón de corte tras guion en la composición de los rangos, la frontera izquierda y la normalización del rango. Comparte las fronteras de palabra, barra y guion de A en `designaciones`, `clave` e `identificar`. Conserva NFC, tildes, espacios entre palabras y alrededor de la barra. Distingue el guion léxico de `Real Decreto-ley` del tipográfico dentro de las palabras fijas. Consume `Decreto-ley` entero sin hacerlo elegible. No aplanes el documento, no unas números, no admitas otros rangos ni rescates `Ley` detrás de un prefijo unido. El contador y la consulta han de usar la misma representación que la ficha. Conserva las frecuencias por aparición y la huella calculada con el original.
6. En `catalogo-cli.ts` valida en `--fecha` antes de construir `pg.Pool`. Exige `DATABASE_URL` explícita con protocolo `postgres:` o `postgresql:`, usuario y host explícitos no vacíos, puerto decimal entero de 1 a 65535 y una sola base no vacía. Rechaza blancos o controles en el destino, ruta ambigua, barra dentro de la base incluso codificada, codificación inválida, fragmentos, parámetros duplicados o contradictorios y cualquier destino incompleto. Aplica la política de parámetros confirmada al final. No basta con que `new URL` acepte la cadena. Garantiza que pg recibe el mismo usuario, host, puerto, base y opciones comprobados, sin resolución implícita de esos datos por el entorno ni sobrescritura por la consulta. Conserva el tiempo de conexión de A y `pool.end()` en `finally`.
7. Conserva las firmas de `ejecutarCatalogo(args: string[]): Promise<string>` y `publicarCatalogo`. `--recuento <ruta> --propuestas <ruta>` funciona sin conexión, incluso sin URL. Conserva los errores de opciones y modos. Solo JSON completo por stdout al terminar con éxito, sangrado de dos espacios y LF final. Ante fallo, rc 1, stdout vacío y `No se pudo generar el catálogo.` con LF final por stderr. Sin cargar archivos de entorno, leer o mostrar secretos, URL, argumentos privados, contenidos, errores internos ni trazas.

## Comprobación previa

En el principal, `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-CATALOGO/codex.diff` y en `/Users/fonsi/Documents/n8nJuridico-wt-catalogo-boe`, `git diff --cached --binary | shasum -a 256`, dieron `798bc432e8078481b617aef6145a554fdf94eb011e1c70eca70723cf3042d99e`. Base histórica de A `584f68289894eff206d3992751cca279f51f7009`. Coordinación avanzó el worktree a `e3c616c470cf84ca6148493a9591073a40834d25`. Tras ese avance `git diff --cached --name-status` dio las seis altas de A, el diff binario de su índice conservó la misma huella y `git diff --name-status` quedó vacío. La sonda volvió a dar rc 1 con `discrepancias 59` en `tmp_codex/salidas/sonda-coord-b.SEAZRCiw/ejecucion.log`.

Ejecutado sobre A con la sonda de coordinación y salida temporal nueva, sin red ni conexión. Para repetir desde el worktree usa un directorio propio bajo salidas en cada intento. No edites la sonda ni los resultados anteriores.

```sh
destino=$(mktemp -d "$PWD/tmp_codex/salidas/sonda-b.XXXXXXXX") || exit 1
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent PGPORT=1234 PGUSER=usuarioSintetico node --import tsx tmp_codex/salidas/coord-catalogo-1/sonda.mts "$destino"
```

Rojo observado, rc 1, `discrepancias 59`. Las líneas 7-11, 12-38 y 39-48 de la sonda fijan los casos, el doble y los contadores.

- La LEC `BOE-A-2000-323` lleva `Ley 1/2000, de 7 de enero`. Para `LEC, de 08-01-2000`, `LEC, de 8 enero de 2000`, `LEC (08.01.2000)`, `LEC, de 2000-01-08`, `LEC, de ８ de enero` y `LEC, de ocho de enero de dos mil` observé `original no_reconocida creación 3 carga 3` por forma. Son 36 atribuciones únicas falsas, al inyectar por separado en los tres campos por ambas entradas. `LEC, de 8 de enero` ya daba 0 y 0. Sigla LEC y forma larga correctas daban `unica`, `Ley 1/ 2000` daba `no_reconocida` por homónimo.
- Para cada S de la tabla prueba, en este orden, `Decreto-<S>ley 1/2000`, `Real Decreto-<S>ley 1/2000`, `anti-<S>Ley 1/2000`, `Le-<S>y 1/2000` y `Le-<S>y Orga\u0301nica 10/1995`. El guion precede a S. Las cuatro sangrías que fallan por los cinco casos suman 20 discrepancias.

| S, salto y sangría en orden | Secuencia de salidas de designaciones en A |
| --- | --- |
| LF + U+0020 o CRLF + tabulador | `[[],["REAL DECRETO-LEY 1/2000"],[],["LEY 1/2000"],["LEY ORGÁNICA 10/1995"]]` |
| LF + U+00A0, CRLF + U+202F, LF + U+2003 o LF + U+00A0 + U+0020 | `[["LEY 1/2000"],["LEY 1/2000"],["LEY 1/2000"],[],[]]` |

- Tres llegadas al doble de `pg.Pool`. `postgres://127.0.0.1/db` heredó usuario y puerto 1234. `postgres://yo@127.0.0.1:5433/db?port=incorrecto` dio puerto NaN. `postgres://yo@127.0.0.1:5433/db?database=otra` conservó `db`. El fallo en esta última es aceptar datos contradictorios. No hubo cambio de base ni se intentó conectar.

## Archivos que puedes tocar

`src/comprobador/catalogo.ts`, `src/comprobador/contar-citas.ts`, `src/comprobador/catalogo-cli.ts`, `tests/comprobador/catalogo.test.ts`, `tests/comprobador/contar-citas.db.test.ts`, `tests/comprobador/catalogo-cli.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/comprobador/catalogo.test.ts` para `catalogo.ts`. Mantén los positivos y negativos de A (líneas 18-55,137-217,242-272). Exige el rechazo de cada una de las siete cadenas anteriores en cada campo tanto al crear como al cargar JSON válido alterado en ese único punto, con listas unitarias para evitar fallos de orden. Comprueba también palabras de fecha sin coma, dígitos no ASCII, sigla con año, fecha falsa tras nombre de código y forma larga ajena ausente o nula. Verifica antes el control intacto y que el catálogo válido se abstiene en cada consulta falsa. Conserva `Única` y NFD, distinción frente a `Unica`, códigos, siglas, puntos, espacios, veto y colisiones en los tres campos. Distingue grafías declaradas de variantes sin declarar. Prueba la matriz de S en `designaciones`, en títulos no obligatorios por `identificar` con rango concordante y contrario, y en `clave` y `resolverForma` con destinos inequívocos. Añade cortes dentro de las palabras del rango, número partido, prefijos, restos y barras sucesivas. Usa el id y título literales en las obligatorias.
- `tests/comprobador/contar-citas.db.test.ts` para `contar-citas.ts`. Amplía la prueba de las líneas 120-135 sobre bloques sintéticos y PostgreSQL real con los cinco textos de cada fila y sangría de la sonda y ambas terminaciones LF y CRLF. Para los cinco textos aislados la secuencia correcta de frecuencias añadidas `[Real Decreto-ley, Ley, Ley Orgánica]` es `[0,0,0]`, `[1,0,0]`, `[0,0,0]`, `[0,1,0]` y `[0,0,1]`. Siembra los tres destinos estatales inequívocos, incluida la ficha correcta de Código Penal, y exige cero sin destino y cero ambiguas para esos bloques. Contrasta también con cortes válidos en títulos de fichas no obligatorias y la misma forma en consulta. Conserva cursor, cierre, versiones, huella y orden del recuento.
- `tests/comprobador/catalogo-cli.test.ts` para `catalogo-cli.ts`. Con entorno sintético aislado, intercepta el constructor y restaura dobles y entorno incluso ante fallo. Exige rechazo y cero construcciones para las tres URL, ausencia individual de usuario, host, puerto o base, puertos 0 y 65536, destino duplicado incluso coincidente, clave de consulta codificada, dos `options`, opción distinta, fragmento y barra codificada. No vale que la prueba pase por un error posterior. Comprueba positivos con ambos protocolos, puertos frontera 1 y 65535 y usuario y base sintéticos mientras `PGUSER`, `PGPORT`, `PGHOST` y `PGDATABASE` difieren, cotejando valores efectivos sin conectar ni exponer datos. Usa también un `PGOPTIONS` sintético distinto con y sin `options` explícito. No heredes ese valor. Si no puedes asegurar la ausencia de opciones heredadas, rechaza esa configuración antes del Pool y comprueba el positivo sin conflicto. Prueba las dos rutas sin conectar al exterior. No leas `.pgpass` ni heredes credenciales. Si falta contraseña, admite esa forma de URL sin buscar una contraseña en otro lugar. Contrasta los valores efectivos con `pg` en memoria y entorno aislado. `node_modules/pg/lib/connection-parameters.js:9-22,79-83` usa el entorno incluso con una opción vacía, y `node_modules/pg/lib/client.js:274-304` puede buscar credenciales cuando el valor es nulo. No cambies el entorno global de producción. Comprueba rc, salida, error genérico y ausencia de señuelos al publicar. Conserva el modo de ficheros sin Pool y el camino real de la CLI y su hijo con PostgreSQL desechable y esquema aislado (líneas 18-32,105-107,183-223).
- En los dos archivos con BD conserva la guarda antes de crear esquema y el cotejo de base y esquema propios después y antes del hijo. `herramientas/lib/postgres.mjs:12-15,31-41,57-70` y `herramientas/verificar.mjs:318-324`. Únicamente verificador local con `N8N_VERIFICAR=1`, `127.0.0.1:5433` y nombre temporal exacto `verif_*` sin parámetros ni fragmento antes de montar. En los servicios efímeros de CI conserva exclusivamente la excepción preexistente de A para `chat` de `.github/workflows/verificar.yml:18-19` y `.github/workflows/mutaciones.yml:17-18`. Nunca simules CI contra una BD ni admitas `chat` en local. Conserva el paso de `options` al hijo. Mantén la guarda de pruebas separada de la CLI. Sin omitir los casos de BD en producto ni cambiar la base de trabajo.

Desde la raíz del worktree, con el tope de cinco minutos por orden, salidas grandes a `tmp_codex/salidas/` y comprobación de limpieza de recursos propios. Para `producto` pon `env GIT_DIR=/nonexistent` en el hijo como se indica.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/contar-citas.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo-cli.ts
```

- Repite la sonda y las medidas con los bytes finales de B. El doble de la sonda solo comprueba que las entradas inválidas se rechacen antes del constructor. Exige además las pruebas reales del camino válido. Antes de otra orden copia cada `reports/mutation/mutation.json` nuevo a `tmp_codex/salidas/` con fuente, intento y tramo propios. Exige ruta única exacta, fuente idéntica por bytes, informe nuevo y completo, y estados y ubicaciones cotejados. Si una ejecución completa no cabe, identifica el intento como incompleto. Aplica `ENCARGO.md:85` de A con el entorno corregido. Para `archivo` igual a una de las tres fuentes, obtén `awk 'END { print NR }' "$archivo"` y usa tramos inclusivos contiguos y disjuntos desde 1 hasta esa línea, por funciones completas con tipos, auxiliares y módulo. Ejecuta `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"`. Coteja extremos, ausencia de huecos y unicidad por ruta, posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo de la misma versión. No promedies ni mezcles bytes o intentos. Si una función no cabe o falla el cotejo, declara el bloqueo.
- Comprobé los informes `tmp_codex/salidas/{catalogo,contar-citas,catalogo-cli}-completa-2.json` de A, cada uno con la única fuente correspondiente e idéntica. Los seis `RuntimeError` de `catalogo.ts`, ids 33, 34, 38, 39, 44 y 49, son mutaciones `StringLiteral` en 21, 22, 26 y 27 con expresión regular inválida al cargar. Los `Timeout` 56, 110 y 113 del contador están en 80, 126 y 130. Contrasta los nuevos por ubicación, mutador, sustitución y causa, aunque cambie el id. Informa los siete estados de `herramientas/lib/mutacion-web.mjs:13-25` por fuente. Calcula además la puntuación de `RESULTADO.md:97-103` de A, `100 × Killed / (Killed + Survived + NoCoverage)`, y como contraste el valor conservando también agotados y errores de ejecución en el denominador. Nunca los acredites como eliminados. En A el contraste conservador da 237/257, 67/74 y 49/53 respectivamente según los tres JSON. Aclara cualquier error del entorno o de la suite y distingue los mutantes inválidos. Sin desactivar mutantes ni rebajar puertas.

## Criterios confirmados por coordinación

- Aplica esta frontera local para las formas sin fecha. Tras NFC y normalización de espacios de A, letras del alfabeto español con sus tildes y diéresis, en una sola palabra sin separadores (incluye `Única` y `LEC`) o como iniciales individuales separadas por un espacio o punto con espacio opcional y con punto final opcional (incluye `L.E.C.`). Para los nombres de varias palabras admite exclusivamente las claves completas `Código Civil`, `Código Penal`, `Código de Comercio`, `Constitución Española`, `Ley de Enjuiciamiento Civil` y `Ley de Arrendamientos Urbanos`. Proceden de la spec 31-34,83-88 y las fichas y controles de `catalogo.test.ts:18-55`. Conserva puntos, espacios entre iniciales y tildes en la clave. Así `L E C` sin declarar sigue ausente. Las designaciones oficiales contrastadas, incluida la forma numérica, siguen sirviendo como título corto. Reservamos la ampliación de esta lista y sus pruebas al contrastar las fichas del catálogo real. No se convierte en alias ninguno de esos nombres por el mero hecho de ser admisible.
- Para evitar interpretaciones distintas del destino acepta la URL completa sin consulta o solo un parámetro `options` cuyo valor decodificado una vez sea exactamente `-c search_path=t61_` seguido de 32 hexadecimales minúsculos, como en `catalogo-cli.test.ts:26-31`. Conserva usuario con o sin contraseña y ambos protocolos. El intervalo de puertos es el de destinos TCP no nulos. El destino efectivo debe coincidir y no heredar campos de `PG*`. No fijes a la CLI los nombres de base ni el host del verificador.

## Aceptación

- Sonda con rc 0, `discrepancias 0`, controles originales correctos y ninguna llegada al constructor en los negativos. Pruebas que acrediten rechazo completo, equivalencia de las sangrías, frecuencias reales en la base desechable y coincidencia del destino efectivo. El contador puede quedar intacto si basta la corrección compartida. Verifica las tres fuentes acumuladas en todos los casos.
- Focal, verificación sin mutantes y tres medidas finales completas a cero, o los tramos completos previstos. Cada fuente con datos puntuables y ≥ 85 % sin aprovechar agotados (Plan 5:25 y spec:134). En RESULTADO distingue evidencia de A y B, pruebas en rojo y verde, órdenes, rc, tiempos, omisiones, informes y estados por fuente, límites, limpieza, decisiones de repertorio y conexión y pendientes editoriales. Sin declarar aprobada la lista ni medida su calidad.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
