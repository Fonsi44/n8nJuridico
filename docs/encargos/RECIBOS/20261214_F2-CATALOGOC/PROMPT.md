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

# F2-CATALOGOC · Conservar la ambigüedad antes de seleccionar y validar las formas oficiales

Complejidad: alta (reparación prioritaria de dos P1 y dos P2 en el acumulado de catálogo)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Dictamen NO de coordinación y revisión independiente en `docs/encargos/RECIBOS/20261214_F2-CATALOGOB/REVISION.md:8-104`. Lee ese recibo, `ENCARGO.md:9-22,51-80` de B y `docs/encargos/RECIBOS/20261214_F2-CATALOGO/ENCARGO.md:15-24,69-89` de A. Continúa en `catalogo-boe`. Las líneas del producto se refieren a B. Devolución `tmp_codex/mesa/respuestas/20261214-095709-F2-CATALOGOB.md` del principal.
- Lee `docs/superpowers/specs/2026-12-14-comprobador-citas-design.md:17-34,47-51,83-95,124-134` y el Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,78-96`. D5, D7, D22, D34 y D35 en `docs/DECISIONES.md`. Desde el principal, `pjm search "F2-CATALOGOB"`, `pjm precheck` para las tres fuentes y `docs/conocimiento/paginas/trampas-encargos.md:45-47,57`. #0078 y #0080 en el contrato de catálogo, #0079 en el contador y #0081 en la CLI.
- Las atribuciones incorrectas se han reproducido con datos sintéticos. El contraste de coordinación en `REVISION.md:23-27` encontró una ficha del Penal entre 12.504 metadatos frescos. Esa comprobación de metadatos no mide frecuencia de errores en texto. No consultes la copia de trabajo.
- PENDIENTE DEL COORDINADOR: añadir el script compartido `comprobador:catalogo`, realizar el recuento autorizado sobre la copia pública y proponer y generar el catálogo real. PENDIENTE DEL PROPIETARIO: revisar la lista antes de medir. Sin conexión externa, instalaciones, gasto, modelos, anotación, mediciones del comprobador ni cambios en datos reales, herramientas, dependencias, ganchos o puertas.

## Lo que hay que hacer

1. Coteja la base efectiva y los seis archivos acumulados. Conserva los cierres de A y B y el formato v1, sin nuevos campos ni cambios de firmas públicas. TDD en español, TypeScript estricto sin `any` y Zod en la frontera. Para cada causa registra el rojo de comportamiento sobre B antes de corregir. No prepares el índice. La lista sigue cerrada y provisional, de 100 a 200 normas estatales incluidas las cuatro obligatorias. No amplíes rangos, grafías ni la gramática de artículos. Ante una consulta sin coincidencia completa válida conserva `no_reconocida`.
2. **#0078.** En `src/comprobador/catalogo.ts:46-74,101-117,142-159` aplica la misma consistencia global al esquema del recuento y al catálogo cargado. Tras contrastar id, título y rango, calcula con `identificar` la posible forma larga de cada título de entrada, aunque la ficha declare `formaOficialLarga:null`. Agrupa por `clave` del prefijo fechado completo e ids distintos. Cada forma larga declarada no nula debe seguir coincidiendo literalmente con la de su ficha y proceder de un único título identificable en el documento. Rechaza la contradicción en `esquemaRecuento`, `crearCatalogo`, `cargarCatalogo` y el modo de ficheros antes de publicar. No cuentes las propuestas como fichas. No elimines el conflicto ni lo disimules poniendo el campo a null.
3. Un null puede reflejar duplicación en la copia completa, fuera de la selección. No lo rellenes ni lo conviertas por sí solo en error. Conserva el veto de homónimo externo sobre la designación numérica desnuda, la necesidad de una forma oficial realmente presente para autorizar números o fechas y la frontera editorial acordada de B. Una forma larga legítima propuesta además como clave editorial de otro id sigue siendo `ambigua`, con ids únicos en orden binario. Mantén esa precedencia en `resolverForma` (179-196). Sin elegir por frecuencia, posición, ámbito preferido o prefijo.
4. **#0079.** En `src/comprobador/contar-citas.ts:31-69,85-96,107-116` contrasta el conjunto completo de fichas BOE frescas de la misma vista antes de seleccionar. Registra por designación obligatoria los ids estatales distintos, independientemente de las apariciones y del orden de lectura. Para Penal usa `clave` de la designación identificada `Ley Orgánica 10/1995`, aunque las fechas difieran. Para Civil, Comercio y Constitución coteja también los títulos literales completos de igual rango tras normalización, incluso si otro id no da designación numérica en `identificar`. Haz ese contraste antes de descartar las fichas sin número. Usa la única tabla de `catalogo.ts:6-15`, NFC, la clave de B y el punto final opcional. No basta un prefijo o la mera mención del código en otro título. La identidad y el título de la obligatoria en sí continúan siendo estrictos.
5. Con más de un id estatal para cualquiera de las cuatro, aborta con `new Error("Designación obligatoria ambigua")` sin incluir valores. No emitas un recuento parcial aunque ambos destinos tengan frecuencia cero. No admitas un id sustituto de la obligatoria ni confundas otro estatal con un destino externo. La CLI mantiene el error público genérico. Conserva el cómputo de `ambiguas` para coincidencias estatales ordinarias, el veto externo, las formas largas nulas cuando el prefijo se repite fuera de la selección, la huella de los originales y el orden determinista. Mantén `REPEATABLE READ READ ONLY`, el cursor, `ROLLBACK` y liberación incluso al lanzar (120-134).
6. **#0080.** En `catalogo.ts:17-49,62-74` separa los guiones que impiden tomar un fragmento de los que la gramática admite dentro de una palabra fija. Una sola definición de los límites izquierdo y derecho, compartida por `designaciones`, `clave` e `identificar`, con `-`, U+2010, U+2011 y U+00AD. Impide rescatar una cola tras cualquiera de ellos, también si termina la línea con el salto y la sangría de B. Impide asimismo cortar la designación antes de un guion pegado al año. No borres los tres caracteres nuevos ni los conviertas en guion léxico o de corte admitido. Conserva el ASCII de `Real Decreto-ley`, el descarte íntegro de `Decreto-ley`, cortes internos lícitos, fronteras con letras, marcas, números, conectores y barras y puntuación ordinaria.
7. **#0081.** En `src/comprobador/catalogo-cli.ts:24-56` rechaza en `--fecha` antes de `new pg.Pool` el entorno con valores no vacíos que la versión instalada de pg heredaría para `PGREPLICATION`, `PGAPPNAME`, `PGSSLMODE`, `PGSSLNEGOTIATION`, `PGBINARY` o `PGCLIENT_ENCODING`. Consulta solo las variables pertinentes, sin enumerar el entorno ni leer secretos. No fuerces SSL a falso ni relajes verificación, cambies parámetros del proceso, añadas otra conexión o imprimas valores. Fuentes locales, `node_modules/pg/lib/connection-parameters.js:9-38,57-85,102-130` y `node_modules/pg/lib/client.js:543-571`. Distingue parámetros del cliente y campos de inicio.
8. Mantén la validación del destino de B y el rechazo de `PGOPTIONS` no vacío cuando la URL carece de `options`. Con `options` explícito solo sirve el valor de esquema aislado de B, que tiene prioridad. Las variables de usuario, host, puerto, base, contraseña y tiempo de conexión que quedan sustituidas por valores explícitos no invalidan un destino válido. Conserva la función de contraseña sin herencia ni lectura de ficheros y el plazo de 10 000 ms de `catalogo-cli.ts:51`. Ninguna guarda de conexión al importar ni en `--recuento <ruta> --propuestas <ruta>`. Publica JSON completo determinista solo al finalizar. Ante fallo, rc 1, stdout vacío y solo `No se pudo generar el catálogo.` con LF final en stderr (63-95). Sin datos, URL, argumentos privados, trazas o mensajes internos.

## Comprobación previa

En el principal, `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-CATALOGOB/codex.diff` y en `/Users/fonsi/Documents/n8nJuridico-wt-catalogo-boe`, `git diff --cached --binary | shasum -a 256`, dieron `a0df5b6c6928041e74f98a789673cee7b7229a6f6ef4e220eca435b90bc66198`. `git rev-parse HEAD` dio `e3c616c470cf84ca6148493a9591073a40834d25`. Esta era la base histórica de B. Coordinación avanzó el worktree a `b0003bc3ddcb1aff1db54d45c4b7dcf22b0b7aa4`, base efectiva de C. Tras el avance se contrastaron el índice con el diff binario de B y sus seis altas en `git diff --cached --name-status`, sin salida de `git diff --name-status`. Antes de editar lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`.

Repetí sobre B la primera sonda de `REVISION.md:67-82` sin conexión, con directorio temporal nuevo. Para repetirla en el worktree usa una salida propia. Conserva intactas las sondas y salidas de coordinación.

```sh
f=tmp_codex/salidas/coord-catb-1
d=$(mktemp -d "$PWD/tmp_codex/salidas/c-contraste.XXXXXXXX") || exit 1
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent PGREPLICATION=true PGAPPNAME=sintetica PGSSLMODE=require PGSSLNEGOTIATION=direct node --import tsx "$f/contraste2.mts" "$d"
```

Coordinación repitió esta sonda sobre la base efectiva y el mismo acumulado. Rc 1, `desviaciones 10` (`contraste2.mts:26-58`). Las tres grafías duplicadas dieron seis falsas atribuciones a `BOE-A-2000-323` entre creación y carga, aunque la designación corta salía ambigua. El día distinto siguió siendo control válido. Cada guion nuevo dio tres colas `LEY 1/2000`, contadas como tres grupos. El doble de Pool observó las cuatro banderas verdaderas, un grupo. TLS solo acredita activación. La sonda no intenta negociar ni conectar.

- En la prueba de coordinación con PostgreSQL temporal del verificador, `contraste-cp.mts:17-45,52-95` y `contraste-cp.log:1-3` de ese directorio, el control dio `0 100 1 false unica con fecha unica` y la colisión estatal `1 100 0 false unica con fecha unica`. Orden de valores, ambiguas, tamaño, frecuencia del Penal, marca externa, resolución corta y larga. Rc 1 y cero esquemas restantes según `REVISION.md:41-48,69-73`. Cotejé los artefactos, sin ejecutar esa orden de BD. En una sonda propia de `contarCitas` con filas sintéticas en memoria, las 96 leyes y cuatro obligatorias del mismo ejemplo, reproduje los dos resultados y el recuento aceptó también el segundo Penal sin cita y las tres duplicaciones estatales de título literal sin cita. Rc 1, cinco contradicciones aceptadas. El doble no acredita PostgreSQL. Las pruebas de C deben probar las cuatro obligatorias en BD real.
- También ejecuté sobre B estas dos sondas sin conexión, cada una con rc 1. La primera encontró doce límites falsos, cuatro por guion. En la segunda, `PGBINARY` y `PGCLIENT_ENCODING` alcanzaron el cliente con su valor sintético. `PGCLIENTENCODING` sin guion bajo no lo hizo. `PGCONNECT_TIMEOUT` no cambió el plazo explícito. Estos controles amplían #0080 y #0081.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {designaciones} from './src/comprobador/catalogo.ts'
let n=0
for(const g of ['\u2010','\u2011','\u00ad']){
 const casos=['anti'+g+'Ley 1/2000','anti'+g+'\r\n\u202fLey 1/2000','Ley 1/2000'+g+'2','Ley 1/2000'+g+'\n\u00a02']
 const falsas=casos.filter(t=>[...designaciones(t)].includes('LEY 1/2000')).length
 console.log(g.codePointAt(0).toString(16),falsas)
 n+=falsas
}
console.log('colas o prefijos',n)
if(n)process.exitCode=1
JS

env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import pg from 'pg'
import {ejecutarCatalogo} from './src/comprobador/catalogo-cli.ts'
process.env.DATABASE_URL='postgresql://yo@127.0.0.1:5433/db'
const anterior=pg.Pool
let observado
pg.Pool=class {
 constructor(config) {
  const c=new pg.Client(config), p=c.connectionParameters
  observado={binario:p.binary==='1',codificacion:p.client_encoding==='prueba',plazo:p.connect_timeout===10}
  throw Error('interceptado')
 }
}
let fallos=0
try {
 for(const [k,v,conflicto] of [['PGBINARY','1',true],['PGCLIENT_ENCODING','prueba',true],['PGCLIENTENCODING','prueba',false],['PGCONNECT_TIMEOUT','60',false]]){
   observado=null
   process.env[k]=v
   try {await ejecutarCatalogo(['--fecha','2026-12-14'])}catch{}
   delete process.env[k]
   console.log(k,observado)
   if(conflicto?observado!==null:(!observado?.plazo||observado.binario||observado.codificacion))fallos++
 }
} finally {pg.Pool=anterior}
console.log('discrepancias',fallos)
if(fallos)process.exitCode=1
JS
```

## Archivos que puedes tocar

`src/comprobador/catalogo.ts`, `src/comprobador/contar-citas.ts`, `src/comprobador/catalogo-cli.ts`, `tests/comprobador/catalogo.test.ts`, `tests/comprobador/contar-citas.db.test.ts`, `tests/comprobador/catalogo-cli.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/comprobador/catalogo.test.ts` para `catalogo.ts`. Reutiliza las pruebas de las líneas 18-55,91-116,169-217,281-344. Desde una muestra válida, segunda ficha de id distinto con igual designación `Ley 1/2000`, título acabado en `, de prueba.`, forma larga null y título corto `Otra`. Alterna `Ley 1/2000, de 7 de enero`, `LEY 1/ 2000, DE 7 DE ENERO` y `Ley 1/2000, de 7\u00a0de enero`. La LEC conserva la larga. Exige rechazo del recuento, creación y carga desde JSON alterado solo en la ficha y propuesta correspondientes. Evita un fallo incidental de orden, frecuencia o tamaño. Invierte cuál declara null y prueba también ambas no nulas. Con ambas nulas y sin alias indebido, corta ambigua y larga no reconocida. Si la segunda lleva 8 de enero y null, se acepta y la larga del 7 identifica únicamente la LEC. Mantén los casos de null por duplicado externo y colisión de una larga autorizada como propuesta editorial de otro id, con `ambigua`.
- Para cada guion nuevo y cada inicio `Decreto`, `Real Decreto` y `anti`, prueba la unión directa y la unión tras guion con LF o CRLF y las sangrías de B, incluida mezcla de espacio duro y normal. Ninguna designación, ni la cola `LEY 1/2000`. Comprueba también `Ley 1/2000` pegada por la derecha a cada guion con y sin salto y continuación. Contrasta los cuatro caminos, extracción, identificación del título, clave y consulta. Ninguna grafía no autorizada puede resolverse como una designación válida. Positivos con `«Ley 1/2000»`, paréntesis y punto, `Real Decreto-ley 1/2000` y cortes ASCII de B. Sigue sin sumar `Decreto-ley 1/2000` ni `anti-Ley 1/2000`.
- `tests/comprobador/contar-citas.db.test.ts` para `contar-citas.ts`. PostgreSQL real, siembra de 96 leyes y las cuatro obligatorias como en `contraste-cp.mts:52-93`, destino inequívoco y bloque con `Ley Orgánica 10/1995`. Verifica los valores exactos del control, incluido el id de Penal en ambas resoluciones. Añade `BOE-A-1995-99888` estatal de rango `Ley Orgánica` y título `Ley Orgánica 10/1995, de 1 de marzo, de prueba.`. Con y sin bloque de Penal exige el error específico del paso 5 y comprueba la liberación. Repite con otro id estatal por cada obligatoria sin número, igual rango y título literal, incluidos cambios de caja, espacios, NFD y punto final opcional. Prueba que se detecta aunque el duplicado preceda al id reservado. Contrasta diferente rango, texto solo parecido y copia no fresca. La prueba debe distinguir este rechazo de una avería de BD, tamaño o ausencia de una de las cuatro.
- Conserva las ambiguas ordinarias y el veto externo de 75-120,183-200,321-330. Con una sola ficha estatal del Penal y una externa del mismo número y de otro día, mantén frecuencia, marca externa verdadera, abstención para la desnuda y coincidencia de la larga verificada. Si un título externo duplica el mismo prefijo fechado, conserva null. Amplía 121-182 con bloques sintéticos de las colas y sufijos rechazados y controles positivos. Comprueba frecuencias del destino y ausencia de falsos incrementos en `ambiguas` y `sinDestino`, además de huellas reproducibles, orden y tamaño.
- `tests/comprobador/catalogo-cli.test.ts` para `catalogo-cli.ts`. Prueba el modo de ficheros con las tres contradicciones de #0078, el control válido y una colisión editorial legítima, incluso con el entorno sintético conflictivo. Ningún acceso a BD y nada de JSON parcial. Prueba también el fallo de publicación por #0079 tras un control bueno de la CLI real en el esquema propio, conservando la LAU y las comprobaciones del hijo de 286-320. No evalúes un rechazo solo por el rc.
- En la prueba sin conexión de 116-194 intercepta el constructor y restaura el entorno sintético y los dobles aun ante fallo. Para una URL completa exige cero construcciones con cada variable conflictiva del paso 7 por separado y con las cuatro juntas de `contraste2.mts`, también si la URL lleva el esquema válido. Cubre `PGSSLNEGOTIATION=direct` y `PGSSLMODE=require` sin intentar negociar. Para `PGSSLNEGOTIATION` aislada prueba también `postgres`. No dejes que una excepción de `new pg.Client` enmascare la entrada en Pool. Conserva los destinos incompletos, las opciones contradictorias y los positivos de B con ambos protocolos, puertos límite, secreto sintético o ausente, opciones explícitas y variables reemplazadas. Comprueba parámetros efectivos sin abrir conexión ni mostrar credenciales. Mantén los positivos con BD real, comparación del hijo por bytes y cierre de Pool.
- En ambas pruebas con BD conserva la guarda previa a crear esquema de A y B y comprueba base y esquema propios tras montar y antes del hijo. `herramientas/lib/postgres.mjs:12-15,31-41,57-70` y `herramientas/verificar.mjs:318-324`. Solo `N8N_VERIFICAR=1`, verificador local `127.0.0.1:5433`, nombre temporal exacto `verif_*` y sin parámetros ni fragmento antes del montaje. Mantén la excepción exacta y exclusiva del servicio efímero de GitHub Actions de `.github/workflows/verificar.yml:18-19` y `.github/workflows/mutaciones.yml:17-18`. Nunca simules CI contra una BD ni aceptes `chat` local. No traslades la guarda de pruebas a producción. Sin omitir los casos de BD en producto ni alterar el destino de trabajo.

Desde la raíz del worktree, una orden cada vez y máximo cinco minutos por orden. Salidas largas en `tmp_codex/salidas/`. En `producto` pon `env GIT_DIR=/nonexistent` en el hijo. Guarda rojos antes de corregir. Con los bytes finales de C repite los positivos y las sondas sin conexión, incluida la de A, y ejecuta la sonda de A y las cinco órdenes de prueba y verificación siguientes.

```sh
d=$(mktemp -d "$PWD/tmp_codex/salidas/c-control.XXXXXXXX") || exit 1
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent PGPORT=1234 PGUSER=usuarioSintetico node --import tsx tmp_codex/salidas/coord-catalogo-1/sonda.mts "$d"
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/contar-citas.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo-cli.ts
```

- Las sondas `sonda.mts` y `contraste2.mts` deben quedar respectivamente en cero discrepancias y cero desviaciones, con controles correctos. Comprueba los positivos por separado porque `contraste2.mts` tolera excepciones. `contraste-cp.mts` presupone que se emite el segundo recuento. Su captura genérica no comprueba el motivo del rechazo de C. Usa la prueba real con control y error específico, sin retocar la sonda ni exigirle rc 0.
- Antes de otra orden conserva cada `reports/mutation/mutation.json` fresco en `tmp_codex/salidas/` por fuente, intento y tramo. Coteja ruta única exacta y bytes finales. Si una ejecución completa no cabe, registra el intento incompleto y sigue `ENCARGO.md:68-69` de B. Para `archivo` igual a una de las tres fuentes, obtén `awk 'END { print NR }' "$archivo"` y divide desde la línea 1 a la última en tramos inclusivos contiguos y disjuntos por funciones completas con tipos, auxiliares y módulo. Usa `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"`. Coteja extremos, ausencia de huecos y unicidad por ruta, posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sobre idénticos bytes, sin promediar ni combinar versiones. Si una función no cabe o falla el cotejo, informa del bloqueo.
- Informa por fuente los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`. Calcula `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste conservador con `Timeout` y `RuntimeError` añadidos únicamente al denominador. Nunca acredites tiempos agotados ni errores como eliminados. Contrasta posiciones y sustituciones al repetir y explica los errores de ejecución y límites. Cotejé los cinco JSON finales de B, 353, 110 y 127 mutantes por fuente incluidos errores. En el mismo orden de las órdenes, fracciones conservadoras 257/278, 67/74 y 85/93 (`REVISION.md:89-104`). La focal de coordinación 52/52 y el producto 1.893 aprobadas y una omitida son antecedentes de B.

## Aceptación

- Los cuatro hallazgos tienen rojo y verde propios. Ningún prefijo duplicado valida una larga como única. Ningún segundo destino estatal de una obligatoria desaparece al recortar. Sin colas o prefijos tras guiones ajenos, herencia de los modos de pg ni regresión de A y B. Las ambigüedades editoriales legítimas siguen visibles.
- Focal, verificación sin mutantes y tres medidas completas finales a cero, o los tramos completos previstos. Cada fuente con datos puntuables y ≥ 85 % sin aprovechar agotados ni errores (Plan 5:25 y spec:134). En RESULTADO distingue B y C, sondas, pruebas reales, órdenes, rc, tiempos, omisiones, informes, estados por archivo, limpieza y pendientes. No declares generado o aprobado el catálogo editorial.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
