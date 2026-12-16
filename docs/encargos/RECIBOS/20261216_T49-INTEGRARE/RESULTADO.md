# T49-INTEGRARE

## Skills usadas
- encargo-codex para delimitar el papel del ejecutor y superpowers:test-driven-development para el ciclo de pruebas.

- superpowers:verification-before-completion para cotejar los resultados de las pruebas, el alcance y las puertas.
- cierre-de-sesion en modalidad Codex para el recibo. La integración y la auditoría corresponden a coordinación.

## Bloqueado
La suite completa pasó 451/452, sin cancelaciones ni omisiones. Único fallo en `herramientas/lib/ctx-aislado.test.mjs:155`. Pasó el control Unix y de escritura sin perfil, pero macOS impidió aplicar Seatbelt dentro del aislamiento del ejecutor (`sandbox-exec: sandbox_apply: Operation not permitted`). El fixture confirmó la limpieza. Ya constaba la misma limitación en RESULTADO de D. No modifiqué perfiles, controles ni cola.

## Cambiado
- `herramientas/codex.mjs` acumula D, lee el índice previo en ambas entregas, comprueba los cambios bajo marcas de Git en el reintento y veta configuración operativa en cada cotejo.
- `herramientas/lib/codex.test.mjs` acumula D y añade 22 casos del CLI sintético con captura de rama, índice, marcas, recibo y árbol.
- `tmp_codex/RESULTADO.md` recoge las puertas y la propuesta documental.

## Encontrado
Base limpia 5c7bd7a76d1a582980ca22c9458ec08814e99861 en codex/t49-integrare. Sin red, cola compartida.

La huella de D fue `8f66ca8df936f977e3cb7609a2cd8b91323fe7d9fdb76d481a46ab464f92204b`. Solo apliqué las dos rutas de herramientas del acumulado D, una vez. No apliqué C. Los únicos commits e integraciones de prueba se hicieron en repositorios desechables.

### Evidencia del CLI

| Caso | D | E |
| --- | --- | --- |
| src/f1.ts con assume-unchanged, skip-worktree o ambas y escritura local o baja | 6 salidas 0 con publicación | 6 rechazos antes de restore/add con tarjeta y ruta |
| Las mismas tres marcas sin cambio | 3 éxitos | 3 éxitos |
| hooks.json y config.toml listados, índice preparado con copia operativa distinta, árbol igual a HEAD o cambio en commit previo | 6 publicaciones | 6 rechazos previos |
| Ambas rutas listadas y preparadas en reintento | 2 rechazos genéricos | 2 rechazos que identifican la configuración y la ruta sin imprimir su contenido |
| Copia operativa sin preparación y con autorización | 2 éxitos | 2 éxitos con contenido de HEAD en main |
| Configuración fuera de alcance y resumen local versionado | Rechazo y éxito respectivamente | Ambos conservados |
| HEAD A, índice B y árbol A, baja repuesta, alta ausente, ajena, nuevo, local y autoría | Rechazos | Se preservan índice y archivos |
| Falla el commit y falla reponer el índice o retirar el creado | 2 rechazos | 2 rechazos con las dos causas, acción, tarjeta y ruta |
| Ruta literal con corchetes, espacios y mismo tamaño, fallo de Git y alta tardía de hooks | Añadidos en E | 3 rechazos, incluido el del índice final tras add |

En los rechazos previos se comprueban las operaciones ausentes, el árbol y su rama, HEAD, main, el recibo, los archivos y ausencias, los bytes del índice y las marcas con lectura sin bloqueos opcionales. La prueba sin índice parte de una base sin configuraciones de Codex y retira las de Stryker. Se mantiene la comprobación de UTF-8 estricto en candidatura, índice final y rebase, U+FFFD literal, espacios, renombres, ambos vetos Stryker, rutas ajenas y cierre Latin-1.

Decisión conservadora. Solo en el reintento, para rutas marcadas uso un índice privado reconstruido desde HEAD sin marcas ni caché de stat. Comparo por lotes de rutas literales delimitadas en la salida con NUL y retiro el índice en finally. El resumen versionado mantiene su excepción. Solo se omite la copia local de configuración con skip en esa comprobación. El índice original contra HEAD, el commit previo, el índice final y el resultado del rebase siguen sujetos al veto. El patrón de stryker.herramientas.json incluye herramientas/lib/*.mjs excepto los tests, por lo que ninguna ruta modificada es objetivo de mutación.

### Propuesta D21 para coordinación

En `docs/conocimiento/paginas/trampas-encargos.md`, conservar título y las 23 fuentes iniciales. Usar las condensaciones de los dos primeros bloques documentales de D (líneas de parche @@ -1,15 y @@ -29,22). Fijar `actualizado: 2026-12-16` y anteponer en este orden `docs/encargos/RECIBOS/20261216_T49-INTEGRARD/REVISION.md`, `herramientas/codex.mjs` y `docs/encargos/RECIBOS/20261216_T49-INTEGRARC/REVISION.md` a la lista original. Para dejar espacio, sustituir solo el último párrafo que empieza por D4-FIRMAB por el siguiente.

D4-FIRMAB perdió una revisión al permutar claves de un mismo objeto. Contrasta constructor y analizador. F4-LIMITE convirtió Buffer en Uint8Array con `structuredClone`. Coteja bytes antes y después. [[encargos-codex]] A22-01 conserva rama y worktree devueltos sin forzar ni borrar aunque coincida el diff (el índice puede perder CRLF). Socket Unix en macOS (#0263) usa el primer directorio con ruta ≤103 bytes o da `listen EINVAL`.

A continuación, insertar esta sección acumulada en lugar de la propuesta final de D.

```md
## Reintentos de integración

Con HEAD A, índice B y árbol A, `git diff HEAD` oculta B. Antes de `restore`/`add` coteja commit, mensaje, autoría, índice frente a HEAD y árbol con altas y bajas. Contrasta bytes con assume-unchanged, skip-worktree o ambas. Admite marcas limpias y copias operativas con skip. Veta preparar `.codex/{config.toml,hooks.json}` aun con permiso. Si falla la recuperación del índice, indica ambos errores, tarjeta, ruta y acción pendiente.
```

Cotejo en memoria del fragmento de D y estas sustituciones sobre la página de la base. Resultan 59 líneas, 6128 bytes UTF-8 con LF final y 26 fuentes, sin perder las iniciales. Límites de 60 líneas y 6144 bytes. Coordinación puede incorporarlo con autoría separada y regenerar el índice. La página y el índice quedan intactos.

### Comprobaciones

- CLI aislado 138/138. El primer ensayo adicional del fallo de Git perdió la tarjeta y la ruta. Tras contextualizar el error pasaron 10/10 en la selección ampliada.
- Saber lint correcto en 29 páginas. Avisos previos de CLAUDE.md (40/40) y DECISIONES.md (30/30).
- Producto con Postgres temporal del verificador local (127.0.0.1:5433) y cola común. Tipos, lint, cobertura y duplicados con salida 0. Vitest pasó 3173 pruebas en 92 archivos, omitió 4 y dio 99,7 % de cobertura de sentencias. jscpd informó de dos clones.
- Diff acumulado de 763 líneas, +126 −20 en el CLI y +445 −15 en tests. Índice real sin cambios.

## Órdenes ejecutadas

Los códigos corresponden a órdenes o tandas equivalentes. Las salidas extensas se resumieron por context-mode. Para las órdenes pesadas se redirigió la salida a salidas/ desde CLI y se analizó con context-mode. TMPDIR apunta a tmp_codex y N8N_PESADO_DIR se heredó sin cambios. El límite de 285 s incluye la espera en la cola. No se instaló ni descargó nada.

- 0 · export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false en cada tanda. pwd, git status --short --branch, git rev-parse HEAD, mkdir -p tmp_codex/salidas, node -v, command -v pnpm, cat para crear el recibo.
- 0 · Lecturas por context-mode con ls, wc, awk, grep, head, sed, find y rg de reglas, skills, documentación, recibo D y entorno. Las búsquedas por encabezado y en docs/decisi* sin coincidencia se corrigieron consultando docs/DECISIONES.md.
- 0 · shasum -a 256 docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff → 8f66ca8df936f977e3cb7609a2cd8b91323fe7d9fdb76d481a46ab464f92204b  docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff
- 0 · git apply --exclude=docs/conocimiento/paginas/trampas-encargos.md --check --numstat docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff → +87 −20 y +342 −15, solo rutas previstas.
- 0 · git apply --exclude=docs/conocimiento/paginas/trampas-encargos.md docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff una vez.
- 1 · `GIT_DIR=/nonexistent node --test --test-name-pattern='reintento previo|configuración listada|recuperación fallida|frontera —' herramientas/lib/codex.test.mjs` (tmp_codex/salidas/rojo.txt)
- 0 · python3 para ampliar el fixture, node --check herramientas/lib/codex.test.mjs y git diff --stat. Rojo en D, 20/34. Seis cambios locales o bajas ocultos y seis configuraciones listadas (preparada, árbol A o commit previo) se publicaron con salida 0. En los dos reintentos preparados D dio rechazo genérico sin identificar la ruta.
- 0 · `GIT_DIR=/nonexistent node --test --test-name-pattern='reintento previo|configuración listada|recuperación fallida|frontera —' herramientas/lib/codex.test.mjs` (tmp_codex/salidas/verde.txt)
- 0 · python3 para implementar E y ampliar bordes, node --check en ambas rutas y git diff --check. Verde focal 34/34. Se preserva la inyección UTF-8 del índice final tras add.
- 1 · `GIT_DIR=/nonexistent node --test --test-name-pattern='reintento literal|alta tardía|UTF-8|nombres Git' herramientas/lib/codex.test.mjs` (tmp_codex/salidas/bordes.txt)
- 0 · `GIT_DIR=/nonexistent node --test --test-name-pattern='reintento literal|alta tardía|UTF-8|codificación|literal|candidatura|índice' herramientas/lib/codex.test.mjs` (tmp_codex/salidas/bordes-verde.txt)
- 0 · `node herramientas/saber.mjs lint` (tmp_codex/salidas/saber.txt)
- 0 · `timeout 285s pnpm verificar --sin-mutantes` (tmp_codex/salidas/producto.txt)
- 0 · `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs` (tmp_codex/salidas/cli.txt)
- 1 · `GIT_DIR=/nonexistent timeout 285s node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs` (tmp_codex/salidas/herramientas.txt)
- 0 · python3 para añadir el contexto al error de Git, reconstruir y medir en memoria la propuesta D21 y redactar RESULTADO.md. Lecturas y resúmenes con awk, sed, grep, rg, tail, head, stat, wc, ps, date, ls, python3, git --version y which timeout. Las consultas de patrones sin coincidencia no modificaron archivos.
- 0 · git diff --check, git diff --stat, git diff --shortstat, git diff --numstat, git diff --name-only, git diff | wc -l, git diff --cached --stat, git diff --cached --exit-code --stat, git diff --cached --quiet, git status --short y git rev-parse HEAD. Sin cambios de rama, commits ni archivos preparados en este worktree.

Siguiente paso: coordinación debe repetir la suite en un entorno compatible con Seatbelt, auditar las dos rutas e incorporar la propuesta D21 si la aprueba.
