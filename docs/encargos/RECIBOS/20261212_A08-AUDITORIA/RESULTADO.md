Arreglos de la reapertura de A08: CONFORME
Los dos commits dejan sin acreditar la sonda previa, acotan el indicio retrospectivo, precisan las licencias y mantienen T57 sin autorización de integración.

# Reapertura 2 de A08 · Verificación D33

Alcance de la revisión: `5a5c64b` y `4c05f39`, sobre `c6817e3`. HEAD y `main` locales apuntaban a `8142d95`, que contiene el encargo de esta reapertura. El dictamen se limita a los arreglos solicitados.

## Skills usadas

- `superpowers:requesting-code-review` para el contraste independiente por un subagente sobre los dos commits y el respaldo local de la nota.
- `superpowers:verification-before-completion` para repetir las comprobaciones sin red y verificar la conservación íntegra de los dictámenes anteriores.

## Bloqueado

- La traza de la sonda previa sigue sin archivar. Las marcas históricas de Postgres, los cargos y las reservas quedan sin cotejo independiente en esta reapertura. Se leyeron los artefactos disponibles, sin acceso a red, APIs, Postgres ni `.env.local`.
- El tope de T57 queda pendiente de T57B. La escucha local del paquete web queda pendiente en `codex/web-workspace`, fuera de los dos commits.

## Cambiado

- `tmp_codex/RESULTADO.md` — antepuesto este dictamen. El archivo faltaba al inicio y se recuperó el contenido anterior concatenando las dos copias archivadas, primero `reapertura-a08-dictamen.md` y luego `reapertura-a08-original.md`, byte por byte.
- `tmp_codex/salidas/A08-R2-*` — diffs, comprobaciones y salidas resumidas de esta reapertura.

## Encontrado

### Verificación de los arreglos

1. **Sonda previa sin acreditar.** La desviación 3 y el punto 1 de «Lectura de la copia» (`docs/evidencia/2026-12-12-etapas-busqueda.md:60–62,93–98`) declaran la falta de traza y explicitan que la sonda fue en `9154f20` y la base en `83e1bc4`. El diff confirma los cambios en `src/pipeline/contrato.ts`, `src/pipeline/run.ts` y `src/server/chat.ts`, y ninguna diferencia en `src/cache` o `src/sources`. La salida versionada de la repetición posterior registra el art. 9 de la LAU, dos búsquedas y `PIDE /texto: false`. Esa salida corresponde a la repetición, y queda identificada como tal en el punto 2.
2. **Indicio después de las etapas.** El punto 4 (`docs/evidencia/2026-12-12-etapas-busqueda.md:109–116`) presenta la observación como compatible con una ejecución sin `/texto` y enumera los límites. El código confirma que la rama de origen llama a `putNorma` con la ficha (`src/cache/cached-connector.ts:72–79`), que el UPSERT puede rechazar una versión anterior (`src/cache/repo.ts:98–111`) y que cada intento crea una traza nueva (`eval/run.ts:518–532`). Los seis JSON contienen 143 identificadores distintos en la unión de candidatas y bloques previos. Los 143/143 con versiones iguales y la marca 04:39:34 UTC son datos declarados por el autor. El punto 3 también retira la atribución de la diferencia de conteos a aciertos de caché. Los scripts sellados reproducen 0 respuestas, 0 errores técnicos por réplica, cortes previstos 1/1/0 y 0/0/0, y 61 > 41; el criterio numérico se cumple y la sonda previa sigue sin acreditar (`eval/PRERREGISTRO.md:183–201`).
3. **DGT y DGSJFP.** `docs/conocimiento/paginas/reutilizacion-fuentes.md:15–26` distingue el enlace de la ficha de DGT al aviso de Petete de la inferencia basada en el RD 1495/2011. Marca la licencia aplicable a DGSJFP como sin verificar. Las fichas archivadas enlazan a Petete en `fuentes-fuente-catalogo.md:98,128` y al aviso primario de reutilización del BOE en `fuentes-fuente-boecatalogo.md:104`. La comprobación de nueve muestras archivadas dio rc 0.
4. **T57 y web.** `docs/encargos/RECIBOS/20261212_T57-EMBEDDINGS/REVISION.md:3–7` contiene un único `integrar la rama: NO` y exige T57B y el último brazo antes de integrar. La guarda del integrador exige `SÍ` literal (`herramientas/codex.mjs:289–291`). En la web, el prompt prescribe `-H 127.0.0.1` (`docs/web/PROMPT-codex-escritorio.md:44–45`). La lectura de `codex/web-workspace:web/package.json:7–8` devolvió los dos comandos aún sin `-H`.

### Hallazgo nuevo

- **P3 · La igualdad de versiones por sí sola no acredita la elegibilidad de la copia.** `docs/evidencia/2026-12-12-etapas-busqueda.md:109–112` llama elegibles a las 143 copias al informar del cotejo de versiones. El lector exige además un punto de avance con `started_at > desde` y `started_at <= now()` (`src/cache/repo.ts:193–194`, `src/cache/cached-connector.ts:72–75`). Orden: `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 TMPDIR="$PWD/tmp_codex" python3 tmp_codex/salidas/A08-R2-comprobar.py`. Rc 0. La cláusula extraída del código, con SQLite en memoria y umbrales `(5, 20]`, devolvió una fila con versiones iguales en cada caso y `0, 1, 0` filas elegibles con marcas `0, 10, 30`. La nota declara por separado las sincronizaciones de ambas etapas. Esta prueba sintética acredita la condición adicional y deja el estado histórico del punto de avance sin verificar. El dictamen de la reapertura se mantiene porque el punto 4 ya limita la observación a un indicio y conserva la desviación previa.

## Órdenes ejecutadas

- Lectura de `AGENTS.md`, `docs/README.md`, `docs/DECISIONES.md`, `docs/conocimiento/paginas/encargos-codex.md` y las dos skills citadas, rc 0. La primera búsqueda de D33 en encabezados dio rc 1, y la búsqueda literal halló la fila de la tabla, rc 0.
- `git status --short --branch`, `git rev-parse HEAD`, `git rev-parse --short main`, `git show -s --format='%H %P %s' 5a5c64b 4c05f39 8142d95 main`, rc 0. `ls -l tmp_codex/RESULTADO.md` dio rc 1 al inicio, archivo ausente. `ls` y `wc -l` sobre las dos copias archivadas, rc 0, 60 y 106 líneas.
- `git show --format=fuller 5a5c64b` y `git show --format=fuller 4c05f39`, rc 0 ambos, diffs en `A08-R2-<sha>.txt`. `git diff --stat c6817e3..4c05f39` y `git diff --check c6817e3..4c05f39`, rc 0, tres archivos de documentación y sin errores de espacios.
- `git diff --name-status 9154f20..83e1bc4 -- src/cache src/sources src/pipeline/run.ts src/pipeline/contrato.ts src/server/chat.ts`, rc 0, tres archivos T54. `git show 4c05f39:docs/evidencia/2026-12-12-sonda-lee-copia.salida.txt`, rc 0, dos búsquedas y `PIDE /texto: false`.
- Desde el repo principal, `pjm brief`, rc 0, y `pjm search 'sonda lee copia'`, rc 0, sin coincidencias. Salidas en `A08-R2-pjm-*.txt`.
- `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 python3 tmp_codex/salidas/A08-R2-comprobar.py`, rc 0, 6 × 105 casos, 143 normas, fixture del punto de avance y veredicto literal de T57. `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 python3 tmp_codex/salidas/fuentes-verificar.py`, rc 0, nueve muestras archivadas.
- `awk '/Condiciones de uso|Avisolegal|[Uu]so comercial/{print FILENAME ":" FNR ":" $0}' tmp_codex/salidas/fuentes-fuente-{catalogo,boecatalogo}.md`, rc 0, dos enlaces a Petete y uno al aviso primario del BOE. `git show codex/web-workspace:web/package.json | rg -n '"dev"|"start"'`, rc 0, ambos comandos sin `-H`.
- `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 python3 docs/evidencia/2026-12-12-<script>.py eval/resultados/*179965c3*busqueda-r[123].json eval/resultados/*0d6d6035*busqueda-r[123].json`, para `validez` y `alcance`, rc 0 ambos. Salidas en `A08-R2-<script>.txt`.
- `TMPDIR="$PWD/tmp_codex" node herramientas/saber.mjs lint`, rc 0, 18 páginas, avisos de tope en `CLAUDE.md` y `docs/DECISIONES.md`. Ensamblado con `cat` y comprobación con `python3`, rc 0, primera línea literal, ambos dictámenes previos conservados y Git sin cambios versionados.

Siguiente paso: precisar en la nota qué prueba la igualdad de versiones y mantener documentados los pendientes de T57B y la escucha local de la web.

---

Arreglos de A08: NO CONFORME
La sonda previa a la base sigue sin acreditarse en la revisión medida. Las atribuciones de licencia a las fichas de DGT y BOE siguen excediendo lo que muestran las fuentes archivadas.

# Reapertura de A08 · Verificación D33

Revisión de `df99bde`, `70a76a6` y la corrección de cargos `c1b1b6e`. El worktree estaba en `4922b47` y la referencia local de `main` en `c6817e3`. La única diferencia de árbol entre ambos es una reapertura de T58 en su `ENCARGO.md`, ajena a estos arreglos. Se cotejaron los mismos archivos que en `main` mediante lecturas de Git.

## Skills usadas

- `superpowers:requesting-code-review` para contrastar de forma independiente los cambios de licencias, el prompt web y la revisión de T57.
- `superpowers:verification-before-completion` para cotejar los diffs, reproducir los cálculos y comprobar la preservación del recibo.

## Bloqueado

- La primera sonda se describe por referencia a una anotación de projectmem. La nota confirma que carece de traza de rutas archivada. El resultado histórico de las consultas SQL, las reservas y la atribución de los cargos se mantienen sin verificación independiente en esta reapertura. Se trabajó con Git, artefactos y fixtures locales, sin acceso a red, Postgres ni `.env.local`.
- El lint documental requiere Git para enumerar los archivos. Con Git normal dio rc 0, con `GIT_DIR=/nonexistent` dio rc 1 y el subcomando Git devolvió 128. Las pruebas sobre fixtures y los tres scripts de evaluación dieron rc 0 sin acceso a `.git`.

## Cambiado

- `tmp_codex/RESULTADO.md` — antepuesto el dictamen de reapertura. Las 106 líneas del recibo anterior se recuperaron de la escritura registrada en la sesión A08 previa, incluida su corrección final, y se conservaron al pie.
- `tmp_codex/salidas/reapertura-a08-*` — copia recuperada, diffs y salidas de comprobación.

## Encontrado

### Hallazgos de A08

1. **P2 · Sonda previa y gasto (`70a76a6`). Abierto por la sonda previa.** La nota distingue la repetición posterior y reconoce que las seis réplicas carecen de trazas de rutas (`docs/evidencia/2026-12-12-etapas-busqueda.md:93–102`). La salida versionada muestra una respuesta con el art. 9 de la LAU y dos rutas de búsqueda, con `PIDE /texto: false`, para la ejecución posterior. La primera sonda figura en `9154f20`. La etapa base corrió en `83e1bc4`. La nota, líneas 89–92, menciona solo el diff vacío de `src/cache` y `src/sources`. `git diff 9154f20 83e1bc4 --stat -- src/cache src/sources src/pipeline src/server` dio rc 0, con 20 inserciones y 9 borrados en `src/pipeline/contrato.ts`, `src/pipeline/run.ts` y `src/server/chat.ts`. El diff muestra instrumentación de candidatas y evidencia en el camino de lectura, además del filtrado de esos eventos en SSE. La omisión importa para identificar qué revisión se probó. El diff no demuestra que cambiara la ruta de red. La prueba local con conector simulado dio `con copia elegible: []` y `sin copia elegible: ["ficha","/texto"]`. Sigue sin prueba que la etapa real pidiera `/texto`. Las líneas 72–82 incorporan consultas y ventanas para repetir el cotejo de gasto. Los seis JSON reproducen 0,063459 € y 0,069582 €. Los conteos de filas y las reservas requieren el registro histórico.
2. **P2 · DGT (`df99bde`). Abierto en la atribución de la licencia.** `docs/conocimiento/paginas/reutilizacion-fuentes.md:15–19` cita y resume correctamente el aviso general para documentos sujetos a sus condiciones. La ficha archivada enlaza el aviso de Petete en «Condiciones de uso» y en los recursos, sin enlazar el aviso general de Hacienda. La orden `awk` de abajo dio rc 0 y devolvió las líneas 98 y 128 de la ficha. `fuentes-verificar.py` dio rc 0 y confirmó el alcance del aviso general y la ausencia de mención de Petete en él. Sigue pendiente distinguir el enlace efectivo de la ficha de la aplicación a Petete del régimen general, que se infiere del RD 1495/2011 y admite condiciones específicas.
3. **P2 · DGSJFP (`df99bde`). Abierto en la atribución del permiso comercial.** `docs/conocimiento/paginas/reutilizacion-fuentes.md:23–25` declara que el aviso primario no se ha leído y deja su alcance y exclusiones sin verificar. La frase «uso comercial según la ficha de datos.gob.es» sigue siendo más fuerte que su evidencia. La orden `awk` dio rc 0 y devolvió en `fuentes-fuente-boecatalogo.md:104` un enlace al aviso primario en «Condiciones de uso», sin una afirmación de permiso comercial en la ficha archivada. La licencia aplicable al subconjunto de DGSJFP queda sin verificar.
4. **P2 · Tope T57 (`df99bde`). Declarado y pendiente de T57B.** `docs/encargos/RECIBOS/20261212_T57-EMBEDDINGS/REVISION.md:18–20` reconoce que un lote admitido por estimación puede cerrar por encima sin aviso. Exige cotejar la liquidación y corregir antes de integrar. La prueba con tres respuestas grabadas y un uso aumentado sintéticamente dio rc 0, 1.026 tokens estimados, 1.027 registrados, tope de 0,00006669 USD, liquidación de 0,000066755 USD y retorno normal. No acredita un exceso real de 22 USD. La línea 3 de la revisión sigue siendo una aprobación condicionada a terminar las mediciones. La mención de T57B está en el cuerpo y el integrador exige un veredicto literal sin condiciones (`herramientas/codex.mjs:289–291`).
5. **P2 · Escucha local web (`df99bde`). Cerrado en el prompt y declarado pendiente en la rama web.** `docs/web/PROMPT-codex-escritorio.md:44–46` fija `-H 127.0.0.1 -p 3100` tanto para `dev` como para `start`. `git show codex/web-workspace:web/package.json | rg -n '"dev"|"start"'` dio rc 0 y devolvió `next dev -p 3100` y `next start -p 3100` en las líneas 7–8. No se arrancó el servidor ni se probaron privilegios de la base.
6. **P3 · Cargos de la web (`c1b1b6e`, conservado en `70a76a6`). Corrección documental verificada.** `docs/evidencia/2026-12-12-etapas-busqueda.md:67–70` da 8 cargos y 0,00606 €, IDs 4256–4263. `git show c1b1b6e` dio rc 0 y muestra la rectificación de 5 a 8 y la atribución a la tercera grabación de los tres omitidos. Los totales de la nota cuadran por aritmética. Los cargos y su atribución quedan por contrastar con el registro.
7. **P3 · Ley 37/2007 (`df99bde`). Cerrado.** `docs/conocimiento/paginas/reutilizacion-fuentes.md:10–14` recupera los términos del art. 4.1, el carácter abierto y potestativo de las condiciones del art. 8 y el supuesto de reversión de la disociación. `sed -n '333,339p;584,593p;612,617p' tmp_codex/salidas/fuentes-fuente-amend.md` dio rc 0 y coincide con esos extremos.

Los criterios numéricos sellados vuelven a salir de los seis informes. `validez`, `alcance` y `bloques` dieron rc 0. Cada informe tiene 0/105 errores técnicos y 0 respuestas. El peor alcance de T44 es 61 y el mejor de la base 41. Los cortes previstos son 1/1/0 y 0/0/0. Esto reproduce la regla numérica de parada de `eval/PRERREGISTRO.md:187–193`. El requisito de evidencia previa de las líneas 195–196 sigue pendiente.

### Hallazgo nuevo en la nota corregida

- **P3 · La diferencia de conteos no identifica los aciertos de caché.** `docs/evidencia/2026-12-12-etapas-busqueda.md:99–102` reconoce que faltan las rutas, pero afirma que «el resto salió de la caché de búsquedas». `eval/run.ts:65–70,650` registra instantes para las solicitudes HTTP. `src/cache/cached-connector.ts:58–65,72–79` contempla tanto caché de búsquedas como lectura de texto desde origen. La prueba local de conteos, rc 0, imprime dos distribuciones compatibles con 462 búsquedas lógicas y 376 peticiones observadas. Una tiene 376 búsquedas remotas y 86 de caché. La otra tiene 375 búsquedas remotas, 87 de caché y una petición `/texto`. Son distribuciones sintéticas. La atribución exacta a caché queda sin verificar.

## Órdenes ejecutadas

- Lectura de `AGENTS.md`, `docs/README.md`, D33 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/encargos-codex.md` y las dos skills citadas, rc 0 para las lecturas. El primer intento de localizar D33 como encabezado no dio coincidencias. Su regla está en la fila de la tabla.
- `git status --short --branch`, `git rev-parse HEAD`, `git log --oneline 4922b47..main`, `git diff HEAD main --name-status` y comprobación del blob de la nota en ambos árboles, rc 0. `ls -l tmp_codex/RESULTADO.md`, rc 1 al inicio, archivo ausente.
- `git show --format=medium <sha>` para `df99bde`, `70a76a6` y `c1b1b6e`, rc 0 en los tres. Diffs guardados en `tmp_codex/salidas/reapertura-a08-<sha>.txt`.
- `git diff 9154f20 83e1bc4 -- src/cache src/sources src/pipeline src/server`, rc 0, salida en `reapertura-a08-t54.diff`. `git diff --name-status 83e1bc4 c1b1b6e -- src app eval/run.ts`, rc 0, sin diferencias en esas rutas.
- `git show main:docs/evidencia/2026-12-12-sonda-lee-copia.salida.txt`, rc 0, respuesta y dos rutas de búsqueda archivadas. Lectura de la sonda fuente, rc 0. La sonda real quedó sin reejecutar.
- `GIT_DIR=/nonexistent TMPDIR="$PWD/tmp_codex" node --disable-warning=ExperimentalWarning tmp_codex/salidas/copia-a08.mjs`, rc 0, fallback reproducido con fixture.
- `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 python3 tmp_codex/salidas/fuentes-verificar.py`, rc 0, nueve muestras archivadas. `awk '/Condiciones de uso|Avisolegal|[Uu]so comercial/{print FILENAME ":" FNR ":" $0}' tmp_codex/salidas/fuentes-fuente-{catalogo,boecatalogo}.md`, rc 0, dos enlaces a Petete y uno al aviso primario del BOE. Lectura de la reforma de la Ley 37/2007 con `sed`, rc 0.
- `git show codex/web-workspace:web/package.json | rg -n '"dev"|"start"'`, rc 0. Lectura del prompt, de la revisión de T57 y de la puerta de veredicto del integrador, rc 0.
- `GIT_DIR=/nonexistent TMPDIR="$PWD/tmp_codex" node --experimental-transform-types tmp_codex/salidas/tope-t57-a08.mjs`, rc 0, salida en `reapertura-a08-tope-t57.txt`.
- `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 python3 docs/evidencia/2026-12-12-<script>.py eval/resultados/*179965c3*busqueda-r[123].json eval/resultados/*0d6d6035*busqueda-r[123].json`, para `validez`, `alcance` y `bloques`, rc 0 cada uno. Salidas en `reapertura-a08-<script>.txt`.
- `GIT_DIR=/nonexistent PYTHONDONTWRITEBYTECODE=1 python3 tmp_codex/salidas/reapertura-a08-consultas.py`, rc 0, salida en `reapertura-a08-consultas.txt`. Suma decimal de `costeEur` por lote mediante `python3 -`, rc 0, salida en `reapertura-a08-costes.txt`.
- `TMPDIR="$PWD/tmp_codex" node herramientas/saber.mjs lint`, rc 0, 18 páginas y avisos en 40/40 y 30/30. Con `GIT_DIR=/nonexistent`, rc 1 por el Git que invoca el lint.
- Extracción local con `python3 -` de las escrituras registradas en la sesión A08 previa, líneas 311 y 318, rc 0, 106 líneas. Se leyó el texto archivado sin ejecutar sus órdenes.

Siguiente paso: el autor precisa en la nota la revisión de la sonda previa y el límite de los conteos de caché, corrige las atribuciones de DGT y DGSJFP y devuelve los cambios para verificación D33.

---

# A08-AUDITORIA · Dictamen D33

**NO CONFORME para cerrar el rango.** La comparación numérica de la etapa de búsqueda habilita el paso de T44 según la regla de parada sellada. Hay una comprobación previa sin acreditar y correcciones pendientes en gasto, aislamiento local y licencias. La etapa de búsqueda no confiere adopción ni demuestra la calidad jurídica de una respuesta.

Corte auditado `cb034e5727a43e1a00bb53c079d1dc72e4861ec7..a78b2dcab9027e52648df0a2b5733b840614f1f3`. El worktree estaba en `c1b1b6e`. Se usó `git show` para fijar las lecturas y se cotejaron los archivos usados directamente con el corte. `e4abbc0` pertenece al rango y se incluyó por petición expresa, aunque no figura entre los 193 hashes enumerados. El `REVISION.md` de T57 (`63b61b8`), la corrección de los cargos web (`c1b1b6e`) y la rama web `3f77eba` se usaron como evidencia posterior identificada. La prueba de T57 toma el código `4c03d5c` que su revisión señala expresamente.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables al encargo.
- `superpowers:requesting-code-review` para revisar en paralelo las prioridades y contrastar los resultados con Git, los informes y reproducciones locales independientes.
- `superpowers:verification-before-completion` para repetir los cálculos, comprobar sus entradas y salidas y verificar el árbol y el recibo.
- `cierre-de-sesion` para revisar el estado de Git, ejecutar el lint documental y cerrar con este recibo de Codex.

## Bloqueado

- El prerregistro exige la traza de una pregunta real previa a la etapa base. Las marcas de sincronización, borrados de caché, estado de Git al lanzar, concurrencia, cargos y reservas proceden de anotaciones operativas. Los JSON no incluyen la traza de rutas ni un extracto del registro de gasto. Sus cifras se cotejaron hasta el límite que permiten los artefactos.
- En T57, la salida completa figuraba en curso en el estado local leído. Quedan la aceptación del fichero completo y la confirmación en vivo del rechazo por cola y de los errores por entrada. T58 se auditó como encargo y corrección de rama. Los precios locales sirven para comprobar la aritmética. Las afirmaciones sobre la API no se ensayaron.
- La configuración versionada respalda las tablas y el contrato de conexión de la web. Los privilegios efectivos del rol, los datos de las variables de conexión y la disponibilidad de los puertos quedan pendientes de evidencia del entorno. No se abrió `.env.local`, arrancó la web ni consultó Postgres.
- El intento amplio de pruebas Node no pudo cargar `fast-check` en este worktree sin dependencias. Se completó la tanda local de 23 pruebas focales con y sin `GIT_DIR`, además de los cotejos de informes y fixtures. No se ejecutó la suite completa ni Stryker.
- D33 exige que el autor corrija y el auditor verifique. Este recibo mantiene abierta esa comprobación. La corrección posterior de los cargos se cotejó documentalmente, sin acceso al registro de gasto.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, alcance y pruebas.
- `tmp_codex/salidas/inventario-a08.tsv` — hash, motivación y rutas del diff de los 193 pendientes y la corrección de T58.
- `tmp_codex/salidas/muestra-a08.txt` — diffs de los 26 commits muestreados, con las restricciones de ruta cuando aplican.
- `tmp_codex/salidas/*` — comandos auxiliares, fixtures extraídas desde Git y salidas de prueba citadas en el recibo.

## Encontrado

### 1. Etapas de búsqueda y regla de parada

Los seis informes publicados en `f146758` y `06fd621` conservan sus blobs y los seis prefijos SHA-256 publicados. Los hashes completos de `validez.py`, `alcance.py` y la batería v1.1 coinciden con el prerregistro. Hay 105 casos distintos por informe y los identificadores coinciden con la batería. Las seis réplicas tienen 0/105 errores técnicos, cero respuestas, cero evidencias finales, cero cortes del BOE registrados y código de validez 0. `rechazados` y `deriva` están vacíos. Es esperable en una etapa que omite los controles de adjudicación (`83e1bc4:eval/run.ts:387–388`).

| Medida | Base r1/r2/r3 | T44 r1/r2/r3 |
| --- | --- | --- |
| Norma esperada entre candidatas, sobre 80 | 39 / 41 / 39 | 64 / 66 / 61 |
| Artículo esperado entre bloques, sobre 80 | 33 / 31 / 31 | 53 / 57 / 49 |
| Cortes previstos, tokens contados `> 95.000` | 1 / 1 / 0 | 0 / 0 / 0 |
| Coste exacto sumado de los tres JSON | 0,063459 € | 0,069582 € |

`mínimo(T44) = 61 > máximo(base) = 41` y ninguna réplica supera dos cortes. Se reproducen las 14 ganancias de T44 en sus tres réplicas frente a ninguna de base, y cero pérdidas en sentido inverso. La comparación aplica `eval/PRERREGISTRO.md:183–192`. Los números de euros de la nota redondean correctamente. 3.624 + 315 = 3.939 y 3.939 + 316 = 4.255 son recuentos coherentes con tres réplicas de 105 y un reintento adicional en T44. Los JSON prueban los costes sumados. Los recuentos efectivos y las reservas requieren el registro de gasto. Los inicios de lote en JSON son 06:22:12.655 y 06:48:33.166 UTC. La nota registra 06:22:06 y 06:48:23 UTC como inicio sin indicar si es el arranque del comando. Las horas son compatibles con dos momentos distintos. El compromiso de 24 horas es compatible con los horarios de publicación y las marcas declaradas.

El diff `83e1bc4..412e61e` contiene exactamente `src/pipeline/prompts.ts`, `src/pipeline/run.ts` y sus dos tests. El diff `83e1bc4..a78b2dc` se limita a `docs/` y `eval/resultados/`. T54 y T56 son antecesores de `83e1bc4`. La configuración de los seis informes coincide salvo la revisión, y cambian los metadatos de lote y la huella entre brazos. `eval/run.ts:557` confirma que `sha256CambiosGit` vale el hash del vacío por construcción. Los hashes publicados respaldan la identidad de los ficheros, pero el orden exacto de lectura anterior al commit consta por declaración del coordinador.

**P2 · Falta el comprobante previo que exige la enmienda.** `eval/PRERREGISTRO.md:179–182,195–196` exige la pregunta real previa, con registro de rutas y sin petición `/texto`. `docs/evidencia/2026-12-12-etapas-busqueda.md:10–22,43` anota copia e inicio y da paso a pago, sin enlazar esa traza. En `83e1bc4:eval/run.ts:65–70` el contador conserva instantes, sin rutas, y `83e1bc4:src/cache/cached-connector.ts:72–79` permite una lectura de red al faltar copia elegible. `GIT_DIR=/nonexistent node --disable-warning=ExperimentalWarning tmp_codex/salidas/copia-a08.mjs` dio rc 0 y `con copia elegible: []` / `sin copia elegible: ["ficha","/texto"]` con un origen simulado. `git show a78b2dc:docs/encargos/RECIBOS/20261212_A07-AUDITORIA/RESULTADO.md` ya incluye el pendiente en la línea 102. Queda acreditada la falta de comprobante localizable y que una marca reciente no demuestra una lectura desde copia. Que la pregunta no se ejecutara o que la etapa real usara `/texto` queda como sospecha sin prueba.

**P3 · Cargos posteriores a la etapa mal contados en el SHA auditado, con corrección posterior documentada.** `docs/evidencia/2026-12-12-etapas-busqueda.md:67` atribuye a la web 5 cargos (0,00302 €). `git diff a78b2dc c1b1b6e -- docs/evidencia/2026-12-12-etapas-busqueda.md` dio rc 0 y muestra la rectificación del autor a 8 cargos (0,00606 €, IDs 4256–4263). La nota identifica tres cargos de la tercera grabación omitidos. Cuadra el cierre anotado de 4.263 cargos y 2,17401 € sumando la corrección a los importes del informe redondeados. El contraste con el registro atribuido a un `SELECT` permanece fuera de la auditoría. El ajuste es posterior a T44 y deja intactos sus recuentos reproducidos.

### 2. Cotejo de bloques del artículo esperado

`bloques.py:15–67,85` casa por una tabla estática de identificadores. `eval/judge.ts:25–28` normaliza el número y contrasta el título del bloque leído. Se ejecutó la función real del juez, extraída del SHA, sobre los XML versionados. Dio **51/51 pares de la batería con un solo bloque y el mismo ID que la tabla**, incluido `BOE-A-2018-16673`, artículo 12 → `a1-4`. La equivalencia queda confirmada para esos fixtures. La misma prueba sintética dio `true false` para el ID esperado con otro título y `false true` para un ID nuevo con `Artículo 012. Título`. Es una limitación informativa de la tabla fija. Los seis informes solo conservan `<norma>#<bloque>`, de modo que no permiten cotejar los títulos del snapshot usado en vivo. El script excluye la fecha de vigencia por diseño y la regla de parada usa el alcance por norma. Prueba `GIT_DIR=/nonexistent node --disable-warning=ExperimentalWarning tmp_codex/salidas/cotejo-bloques-a08.mjs`, rc 0.

### 3. Gasto y separación de T57 y T58

- **T57.** El corpus y manifiesto citados dan 528.303 filas, 528.210 huellas únicas, 93 repetidas, máximo 8.000 bytes y hash de manifiesto válido. El recuento por bytes/3 da 328.234.286 tokens y 21,33522859 USD a la tarifa registrada. Los 262.725.385 tokens por `cl100k_base` y su máximo de 5.925 vienen del coordinador. A partir del total declarado el coste teórico es 17,077150025 USD. Se verificaron los tres ejemplos grabados (105/651/112 tokens, 3.072 `float32`, correspondencia por huella y 200 con 0 tokens para entrada vacía). En el piloto figuran 100 huellas, 1.228.800 bytes F32, 36.728 tokens facturados frente a 48.041 estimados y archivo de errores vacío. Los cosenos frente a las muestras redondean a 1,000000 / 0,999999 / 0,999997. El corpus completo tenía 11 lotes con un intento cada uno y estado `in_progress` al leerlo. El `REVISION.md:8–17` atribuye al coordinador los 90 tests, el lint, typecheck y la reanudación. Su puntuación de mutación es incremental y el recibo deja la corrida completa para integración después de la medición.
- **P2 · T57, el tope es una previsión de admisión y puede superarse al liquidar sin aviso.** `docs/encargos/RECIBOS/20261212_T57-EMBEDDINGS/ENCARGO.md:49–52` llama conservadora a la división por tres. `4c03d5c:src/indice/embeber.ts:86–87,166,346–362,413–421,466–477` admite según esa estimación, registra el uso al terminar y omite la comprobación si el último lote ya no tiene pendientes. `GIT_DIR=/nonexistent node --experimental-transform-types tmp_codex/salidas/tope-t57-a08.mjs` dio rc 0 con un lote, 1.026 tokens estimados, 1.027 registrados, tope `0.00006669` USD, liquidado `0.000066755` USD y retorno normal. Se usaron las tres respuestas grabadas con el uso de una fila aumentado de forma sintética. Se demuestra la posibilidad lógica y la ausencia de aviso al cerrar, sin afirmar un exceso real de 22 USD. Hace falta documentar el límite de la estimación y controlar la liquidación antes de dar el gasto por cerrado.
- **T58.** `e4abbc0` corrige `INICIO.json:3–8` a `codex/redactor-sonnet` desde `35ae2b9`. Se cotejaron `git worktree list --porcelain`, los refs y el ancestro, incluida la rama T37 aparcada en `1862e99`. Los dos encargos pasan `comprobar`, que valida el texto del encargo, de modo que la identidad de rama se acredita con los comandos Git. `ENCARGO.md:20–32,46–54` exige conservar proveedor, precios e identidad por defecto, distinguir caché y coste del redactor y compartir un tope. Las tarifas ordinarias locales de Haiku (0,10/0,50) y las de Sonnet citadas (2/10) dan un factor 20 para entrada y salida ordinarias. La caché tiene factores propios. La lista de modelos, la ausencia de los dos parámetros en el constructor y el caso de `refusal` se verificaron por lectura de `provider.ts` y `anthropic.ts`.

### 4. Aislamiento de la web

El prompt fija raíz propia, `web/pnpm-workspace.yaml` antes de instalar, lockfile propio y puertos 3100 y 3199 (`docs/web/PROMPT-codex-escritorio.md:22–46`). El mapa de primer nivel se amplía en `33ff17d`. En `a78b2dc` el árbol principal todavía carece de `web/`. La rama web posterior tiene `web/pnpm-workspace.yaml` con `packages: []`, `web/pnpm-lock.yaml`, un manifiesto propio y scripts en 3100. Las tres grabaciones están versionadas en esa rama desde `d1f3178`. El servidor de grabaciones en 3199 queda como requisito de fase posterior en la revisión consultada. El prompt describe adecuadamente dos conexiones diferenciadas (`:72–83`). `db/migrations/001_init.sql:17–34` y `003_boe_copy.sql:1–4` respaldan las columnas, pero el Compose inicial crea la base `chat` y el Git auditado carece de una declaración de creación del rol/base `web` o concesiones. La entrega posterior declara haberlos comprobado. No se pudo cotejar la afirmación de SELECT sobre exactamente dos tablas, ni el recuento de 578.791 filas en `:79`. Acceso excesivo del rol queda como sospecha sin prueba.

**P2 · El puerto de desarrollo no conserva la escucha local del núcleo.** `docs/web/PROMPT-codex-escritorio.md:44–46` ordena `next dev -p 3100` y `next start -p 3100` sin interfaz. `git show 3f77eba:web/package.json` muestra las mismas dos órdenes en líneas 7–8. `rg -n '0\.0\.0\.0' /Users/fonsi/Documents/n8nJuridico-wt-web/web/node_modules/next/dist/docs/app/api-reference/cli/next.md` dio rc 0 y documenta `0.0.0.0` en líneas 73 y 126. `git show a78b2dc:package.json` muestra `-H 127.0.0.1` para el núcleo en líneas 10–11. El puerto independiente se sostiene. Con las órdenes de la web, la escucha local por defecto abarca todas las interfaces. La accesibilidad desde otros equipos no se ensayó.

### 5. Reutilización y licencias

**P2 · DGT, la cadena documental y las condiciones requieren precisión.** `docs/conocimiento/paginas/reutilizacion-fuentes.md:3,13–16` atribuye a Hacienda condiciones para Petete sin citar el aviso general. La ficha oficial remite a Petete y el aviso de Petete solo explica el efecto vinculante. Hacienda autoriza el uso comercial de documentos sujetos a sus condiciones. Los arts. 7–8 y el anexo del RD 1495/2011 apoyan el régimen general con posible condición específica. La fórmula de atribución del aviso es un ejemplo y la fecha se exige cuando consta en origen. La prueba `GIT_DIR=/nonexistent python3 tmp_codex/salidas/fuentes-verificar.py` dio rc 0. La salida confirma el enlace de la ficha a Petete, el objeto del aviso de Petete y los literales del aviso de Hacienda. El defecto es de fuente, alcance y condiciones, sin prueba de prohibición del uso comercial. [Ficha oficial DGT](https://datos.gob.es/es/catalogo/e05250001-consultas-tributarias-de-la-direccion-general-de-tributos) · [Aviso de Hacienda](https://www.hacienda.gob.es/es-es/paginas/avisolegal.aspx) · [RD 1495/2011, Norm@Doc](https://www.hacienda.gob.es/Boletines/2011/28264.pdf)

**P2 · DGSJFP, falta la referencia directa de la licencia.** La página, líneas 19–21, da por verificado el uso comercial bajo licencia BOE. `rg -n 'Condiciones de uso|Sumario' tmp_codex/salidas/fuentes-fuente-boecatalogo.md` dio rc 0 y devuelve en líneas 53 y 104 el sumario y el enlace al aviso primario de reutilización. Ese enlace y el alcance de sus condiciones están ausentes de la página auditada. Por la restricción del encargo se consultó la ficha oficial de datos.gob.es y se dejó pendiente la lectura del aviso BOE. [Ficha oficial Diario Oficial BOE](https://datos.gob.es/es/catalogo/ea0040819-diario-oficial-boe)

**P3 · El resumen legal general convierte condiciones posibles en una lista categórica.** En la misma página, líneas 10–12, el art. 4.1 pierde la remisión a términos y modalidades, y la prohibición de reidentificar se formula sin acotar la reversión de la disociación con datos de otras fuentes. `sed -n '333,339p;584,593p;612,617p' tmp_codex/salidas/fuentes-fuente-amend.md` dio rc 0 y recoge «en los términos previstos», «podrá estar sometida, entre otras» y el supuesto del art. 8. [Reforma de la Ley 37/2007, Norm@Doc](https://www.hacienda.gob.es/boletineshacienda/Boletines/2021/MDP7439516932.pdf)

La copia ministerial del TRLPI confirma el art. 13. La muestra oficial de TEAC confirma el HTML con «Criterio» y «Referencias normativas» separados. La licencia de TEAC, exámenes y TC y la cobertura de sentencias por la API quedan declaradas inciertas. El sitio oficial del TC confirma la referencia de la STC 10/2023 como `BOE-A-2023-8217`. Se dejó sin comprobar la proposición de cobertura de la API y sin resolver por inferencia si el TC entra por alguna de las categorías del art. 2.

### Muestreo del resto del rango

Inventario de cada pendiente por `git show`, con lectura de motivación y rutas. Se profundizó en 26 commits distintos de los cinco frentes prioritarios, elegidos por gobernanza, gasto, procedimiento e instrumento de medición. La selección y sus diffs están en `tmp_codex/salidas/muestra-a08.txt`. Las 254 entradas del rango incluyen commits excluidos por el generador. `6597293`, `055053c` y `f8ee5c3` se evaluaron exclusivamente en las rutas declaradas.

- **Estructura, ganchos y D33.** `03d59e0`, `f084fcc`, `2dbcf1`, `a50b35c`, `d291b7c`, `6890f8f`, `02b46e5`, `6597293`, `055053c`, `05e0b85`, `f8ee5c3`. El lint reproduce 18 páginas y los topes al límite (40/40 y 30/30). La prueba de D33 confirma inclusión de rutas mixtas, exclusiones y la exigencia de recibir verificación con cobertura de lo listado. La guía final exige redactar lo aprendido después de integrar, en consonancia con la puerta de `main` limpio y su excepción de recibos.
- **Evaluación, correcciones y gasto.** `e4aaef3`, `1d5d6b9`, `d00fa0d`, `cdd8a4a`, `a43f5f2`, `40f4b22`, `f5f049d`, `f00d7e5`, `68f35ea`, `2af823d`, `4f912e6`, `8172e94`, `89d06ce`, `66b7223`, `f054a9c`. La lectura de los tres JSON históricos de 23:48 reproduce 12, 6 y 15 errores técnicos, código 2 en los tres. Esos JSON solo dan el motivo `llm_no_disponible` sin sitio y no atribuyen la causa por sí mismos. No se reutilizaron para la comparación. Las enmiendas fijan la batería de desarrollo, las huellas, la puerta de parada y el alcance de los 403/429. Los 865 s y los recuentos de sesiones de `68f35ea` siguen siendo cifras históricas del registro de la sesión. No se reejecutaron mutantes ni las mediciones de pago.
- El inventario restante acredita revisión de alcance y motivación. La prueba de comportamiento se concentra en las prioridades, la muestra y los contratos señalados en el recibo. No se acredita exhaustividad funcional de cada commit restante.

## Órdenes ejecutadas

| Orden o tanda | Salida resumida y código |
| --- | --- |
| `cat AGENTS.md docs/README.md` y `git show a78b2dc:<ruta>` para D33, páginas citadas, regla, código y documentos; `rg`/`nl` para líneas | Lecturas principales rc 0. El primer tanteo de dos rutas inexistentes (`src/sources/connector.ts`, `src/sources/boe/connector.ts`) dio rc 128; se usó `src/cache/cached-connector.ts`. |
| `(cd /Users/fonsi/Documents/n8nJuridico && pjm brief && pjm search D33)` y `pjm search 'reutilización comercial'` desde el mismo repo | rc 0; anotación del lanzamiento de la base y memoria de las auditorías previas. En reutilización, `No matches.` |
| `git log --format='%H %s' cb034e5..a78b2dc`; `git show --no-ext-diff <sha>`; `python3 -I tmp_codex/salidas/inventario-a08.py` | rc 0; 254 en el rango, 193 pendientes declarados, más `e4abbc0` por petición expresa. Los 194 `git show` del inventario y los 26 de la muestra dieron rc 0. |
| `git rev-parse HEAD`; `git diff --name-only 83e1bc4 412e61e`; `git diff --name-status 83e1bc4 a78b2dc -- . ':!docs' ':!eval/resultados'`; comparaciones por ruta contra `HEAD` | rc 0; `c1b1b6e…`, cuatro rutas T44 y ninguna ruta fuera de documentación e informes entre base y corte. |
| `shasum -a 256 docs/evidencia/2026-12-12-{validez,alcance,bloques}.py`; `python3 -I tmp_codex/salidas/med-cotejo.py` | rc 0; hashes del sello y los seis blobs cotejados con Git. |
| `GIT_DIR=/nonexistent python3 -I docs/evidencia/2026-12-12-<validez,alcance,bloques>.py eval/resultados/2026-12-12T*-busqueda-r*.json` (una ejecución por script) | rc 0 en los tres, también en ejecución ordinaria. Salidas `a08-validez.txt`, `a08-alcance.txt`, `a08-bloques.txt`. |
| `GIT_DIR=/nonexistent python3 -I tmp_codex/salidas/medidas-a08.py` | rc 0; 105 IDs por réplica, `61 > 41`, cortes `[1, 1, 0, 0, 0, 0]`, 0 pérdidas, 14 ganancias y costes `0.063459 / 0.069582`. |
| `GIT_DIR=/nonexistent node --disable-warning=ExperimentalWarning tmp_codex/salidas/copia-a08.mjs`; `git diff a78b2dc c1b1b6e -- docs/evidencia/2026-12-12-etapas-busqueda.md` | rc 0 en ambas. Fallback a `/texto` en el caso simulado; corrección documentada 5 → 8 cargos. |
| `GIT_DIR=/nonexistent python3 -I tmp_codex/salidas/preparar-bloques-a08.py`; `GIT_DIR=/nonexistent node --disable-warning=ExperimentalWarning tmp_codex/salidas/cotejo-bloques-a08.mjs` | rc 0 en ambas; 51/51 fixtures y dos diferencias sintéticas al variar ID/título. |
| `python3 -I tmp_codex/salidas/rw-fixtures.py`; `python3 tmp_codex/salidas/rw-piloto.py`; `python3 tmp_codex/salidas/rw-corpus.py` | rc 0 en las tres; artefactos T57, 100 vectores del piloto y manifiesto de 528.303 filas. |
| `GIT_DIR=/nonexistent node --experimental-transform-types tmp_codex/salidas/tope-t57-a08.mjs` | rc 0; supera el tope simulado de 1.026 tokens y retorna normalmente. Antes, `node` sin transformación dio rc 1 con `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. |
| `GIT_DIR=/nonexistent node herramientas/codex.mjs comprobar <T57-EMBEDDINGS / T58-REDACTOR>`; `git merge-base --is-ancestor e4abbc0 a78b2dc`; `git merge-base --is-ancestor 83e1bc4 codex/embeddings`; `git worktree list --porcelain` | rc 0; dos «encargo listo», corrección dentro del rango, base de T57 confirmada y worktree de T58 separado. |
| `git ls-tree -r --name-only a78b2dc -- web/`; `git ls-tree -r --name-only 3f77eba -- web/`; `git show 3f77eba:web/{package.json,pnpm-workspace.yaml}` (por archivo); `rg -n '0\.0\.0\.0' …/next/dist/docs/app/api-reference/cli/next.md` | rc 0; `web/` vacío al corte, lockfile propio en la rama web, puerto 3100 y escucha por defecto `0.0.0.0`. La búsqueda de SQL versionado para altas y permisos del rol `web` dio rc 1, sin coincidencias. |
| Firecrawl local por CLI, `POST /v2/search` y `/v2/scrape`, con consulta de robots, y `GIT_DIR=/nonexistent python3 tmp_codex/salidas/fuentes-verificar.py` | `/v1/search` devolvió NOT_FOUND; `/v2` funcionó. Verificación rc 0, nueve muestras HTTP 200. Las fuentes y sus literales están en `fuentes-*`. Se omitió el destino BOE por restricción expresa. |
| `node --test herramientas/lib/{auditoria,estructura,limites,mutantes,verificar-producto}.test.mjs` normal y con `GIT_DIR=/nonexistent` | rc 1 en ambos por `ERR_MODULE_NOT_FOUND` de `fast-check` al cargar `mutantes.test.mjs`. |
| `node --test herramientas/lib/{auditoria,estructura,limites,verificar-producto}.test.mjs` normal y con `GIT_DIR=/nonexistent` | rc 0 en ambos, 23 aprobadas, 0 fallos, 0 omitidas. La prueba de huella usa un repositorio efímero propio en `tmp_codex/salidas/`. |
| `node herramientas/saber.mjs lint`; `git diff --check`; `git status --short` | rc 0; 18 páginas, avisos 40/40 y 30/30, árbol versionado limpio. |

Siguiente paso: el autor aporta la traza y el extracto de gasto y corrige los hallazgos. El auditor verifica la evidencia y los arreglos antes de avanzar la marca D33.
