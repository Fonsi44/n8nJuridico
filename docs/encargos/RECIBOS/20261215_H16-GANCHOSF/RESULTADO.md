# H16-GANCHOSF · #0154

## Skills usadas

- superpowers:test-driven-development para separar las regresiones sobre D de las correcciones y volver a probar cada caso.
- superpowers:verification-before-completion para cotejar la salida de cada puerta con los criterios del encargo.
- cierre-de-sesion en su modalidad Codex, con documentación, lint y este recibo. Las skills de lanzamiento e integración corresponden al coordinador.

## Bloqueado

La puerta de mutación de los dos archivos completos queda sin aprobar. La orden con todas las suites agotó 280 s tras 28 de 1894 mutantes. Con las dos suites focales y el corte en 85 %, ambos archivos completos dieron 64,84 %. Las funciones de D18 y las dos entradas dieron 94,52 % en la medición suplementaria. La diferencia se concentra en normas.mjs fuera de esas entradas. No se rebajó el umbral ni se modificaron reglas ajenas para elevarlo.

## Cambiado

- `herramientas/lib/ganchos.mjs` incorpora D, separa la here-string de los heredocs, lee opciones con ambos signos y resuelve las opciones Git con valor por operación.
- `herramientas/lib/normas.mjs` entrega el original a D18 en las dos sesiones. Conserva `sinHeredocs` para las demás reglas.
- `herramientas/lib/ganchos.test.mjs` conserva la política de D y comprueba límites de palabras, posición del programa, prefijos inequívocos y ambiguos.
- `herramientas/lib/normas.test.mjs` comprueba las dos entradas con el mismo corpus inerte. Exige el motivo D18 cuando corresponde.
- `docs/conocimiento/paginas/ganchos.md` resume el contrato y compacta la página para respetar sus topes.

## Encontrado

- Base de F `da37e58a5ae744a56ef033a6b2550ef6649c980c`, descendiente de `0419255`. El SHA256 de `docs/encargos/RECIBOS/20261215_H16-GANCHOSD/codex.diff` es `71aee1631ae341a3193248d03e32b7dd3188aeb1fd642d07dd791f10149f5cd4`. Coincide. Se aplicó sin adaptación en F sobre los cuatro archivos del diff. El cambio adicional en normas.mjs pertenece a F. Sin tocar D ni integrar otras ramas.
- Consulté D18, D19, la revisión de D del principal y la precisión `evt_c08c8eec3137408fa9a6` recuperada con la búsqueda 0154. Siguen fuera de D18 clean, checkout y stash drop. El límite sigue en 16 programas. Los casos se pasaron como datos a Node.
- En D, ambas entradas perdían órdenes tras una here-string y tras un heredoc con marcador repetido. También omitían el programa tras +x, sancionaban un mensaje abreviado y confundían su valor -- con el fin de opciones. Los cinco grupos fallaron en ambas sesiones. El léxico dejó visible UNA PALABRA como argumento con D. Se exportaron los dos analizadores puros para comprobar posiciones con marcadores.
- Los prefijos mínimos se fijan por operación. En commit, --fi puede ser file o fixup. En merge, --fi designa file. --strategy es exacta y --strategy- ya distingue strategy-option. --pathspec-f aún coincide con file-nul y from-file. Con = el valor ya está unido. Sin = se consume solo la palabra siguiente.
- No se modificó el contrato de `sinHeredocs`. D18 analiza los cuerpos en cada nivel a partir del programa literal. El resto de reglas mantiene sus entradas. Postgres queda fuera de las pruebas estáticas. Solo la verificación de producto usa su mecanismo de base temporal local.

## Órdenes ejecutadas

Directorio de temporales `TMPDIR="$PWD/tmp_codex"`. Salidas en `tmp_codex/salidas/`. Las comprobaciones largas llevan timeout inferior a 300 s. Códigos entre paréntesis.

- (0) `git status --short --branch`, `git rev-parse HEAD`, `git merge-base --is-ancestor 0419255 HEAD`, `git show -s --oneline 1f553cb` y `git show -s --oneline d6056d7`.
- (0) Lecturas y cotejos con grep, sed, head, tail, wc y git diff de AGENTS.md, docs/README.md, ganchos.md, ganchos-codex.md, DECISIONES.md, skills, guía de Next, fuentes, revisión, configuración y recibos. En el principal, `pjm brief`, `pjm search "evt_c08c8eec3137408fa9a6"` (sin coincidencia directa), `pjm search "0154"`, `pjm precheck herramientas/lib/ganchos.mjs` y `pjm precheck herramientas/lib/normas.mjs`.
- (0) `shasum -a 256 "$d"`, `git apply --stat "$d"`, `git apply --check "$d"`, `git apply "$d"` con d igual al diff de D. (129, ayuda) `git commit -h`, `git merge -h`, `git push -h` y `git reset -h` para consultar nombres. Ninguna operación Git sobre ramas.
- (1) `node -p "require.resolve('fast-check')"` al faltar node_modules. (1) `pnpm install --frozen-lockfile --offline` por caché incompleta. (1) `pnpm install --frozen-lockfile` por EPERM del registro. (0) `cmp pnpm-lock.yaml "$main/pnpm-lock.yaml"` y `cp -cR "$main/node_modules/." node_modules/` dos veces, la segunda tras el intento de reinstalación de pnpm. (0) Resolución de fast-check tras la copia. main es el checkout principal, solo lectura.
- (0) Ediciones locales con Python y redirecciones de texto. `GIT_DIR=/nonexistent node --test herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs` dio (0) 60/60 sobre D, (1) 60 verdes y 11 rojos de regresión, (1) 12 rojos al añadir la prueba léxica antes de exportar, (1) 12 rojos al exponer el léxico sin corregir, (0) 72/72 en F. Otro ciclo para --strategy- dio (1) 71/72 y (0) 72/72. Con `--test-isolation=none` (0) 72/72.
- `node herramientas/saber.mjs lint` (1, 1, 1) por el tope de página, después (0) 28 páginas, avisos de CLAUDE.md y DECISIONES.md.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` (1) 352 pasaron y dos archivos no cargaron fast-check durante la reinstalación. Restauradas las dependencias, (0, 0) 386/386 antes y después de corregir --strategy-.
- `pnpm verificar --sin-mutantes` (1) reinstalación sin acceso al registro, (1) EPERM al crear el ticket de la cola por defecto. (0, 0) Con `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false PNPM_CONFIG_OFFLINE=true N8N_PESADO_DIR="$TMPDIR/cola"` tras copiar las dependencias locales del mismo lockfile. Tipos y lint correctos, 88 archivos, 2200 pruebas pasaron y 3 se omitieron. Cobertura de sentencias 99,70 %. jscpd informó de dos clones (0,11 % de líneas) sin fallo.
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/ganchos.mjs,herramientas/lib/normas.mjs` (1) reinstalación sin acceso al registro, (1) EPERM de la cola, (124) con las mismas variables locales y timeout de 280 s. La suite inicial pasó en 76 s. Último avance 28/1894, estimación restante superior a tres horas. El script del repo fija el corte en 70, no llegó a puntuar. Para la comprobación suplementaria se exigió 85 sin modificar la configuración versionada.
- Stryker local, ambos archivos enteros y dos suites, orden reproducible debajo. (1) El primer arranque coincidió con el rojo de --strategy-. (1) Con esa corrección, 63,94 % agregado (87,30 % ganchos.mjs y 50,46 % normas.mjs). (0) Copia de ese informe a `tmp_codex/salidas/mutacion-previa.json`. Se reforzaron las comprobaciones de las reglas posteriores a un heredoc a partir de los supervivientes de ambas entradas. (0) Repetición focal con GIT_DIR inválido, 73/73. (0) `node herramientas/saber.mjs lint` final, 28 páginas. (0) `git diff --check` y `git status --short`, solo los cinco archivos versionados permitidos.

```sh
export TMPDIR="$PWD/tmp_codex"
GIT_DIR=/nonexistent N8N_PESADO_DIR="$TMPDIR/cola" timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e 'import("@stryker-mutator/core").then(({Stryker}) => new Stryker({configFile:"stryker.herramientas.json",mutate:["herramientas/lib/ganchos.mjs","herramientas/lib/normas.mjs"],thresholds:{break:85},concurrency:Number(process.env.N8N_PESADO_PROCESOS),tempDirName:"tmp_codex/salidas/stryker-focal",commandRunner:{command:"node --test --test-isolation=none herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs"}}).runMutationTest())'
```

- (0) `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` final con el caso de compatibilidad, 387/387.
- (137) La repetición de dos archivos enteros y dos suites alcanzó 1048/1894 con dos procesos antes del límite y la señal de terminación forzada. (124) Otro intento con un proceso, directorio stryker-final e informe mutacion-final.json, alcanzó 367/1894. (0) `N8N_PESADO_DIR="$TMPDIR/cola" node herramientas/pesado.mjs estado`.
- (0) Medición adicional de las funciones completas del evaluador y las dos entradas en F. 94,52 % de 511 mutantes, con 451 eliminados, 32 por tiempo y 28 supervivientes. 94,76 % en ganchos.mjs y 93,06 % en normas.mjs dentro de esos rangos. Solo como diagnóstico del cambio. La puerta de los dos archivos enteros queda aparte.

```sh
GIT_DIR=/nonexistent N8N_PESADO_DIR="$TMPDIR/cola" timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e 'import("@stryker-mutator/core").then(({Stryker}) => new Stryker({configFile:"stryker.herramientas.json",mutate:["herramientas/lib/ganchos.mjs:16-175","herramientas/lib/normas.mjs:36-53","herramientas/lib/normas.mjs:83-90"],thresholds:{break:85},concurrency:Number(process.env.N8N_PESADO_PROCESOS),tempDirName:"tmp_codex/salidas/stryker-funciones",jsonReporter:{fileName:"tmp_codex/salidas/mutacion-funciones.json"},commandRunner:{command:"node --test --test-isolation=none herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs"}}).runMutationTest())'
```

- (1) Última repetición de los dos archivos completos con las dos suites, como en la primera orden de Stryker local con tempDirName stryker-corpus. Resultado final 64,84 % (1192 eliminados, 36 por tiempo y 666 supervivientes). ganchos.mjs 87,30 %, normas.mjs 51,87 %. Informe en `tmp_codex/salidas/mutacion-herramientas.json`. (0) Comprobación final de SHA256, estado y espacios en blanco.

Siguiente paso: coordinación debe revisar el diferencial de F y resolver la puerta de mutación completa antes de integrar, junto con el cotejo con H16-GANCHOSE y H11-GANCHO-ADVISOR.
