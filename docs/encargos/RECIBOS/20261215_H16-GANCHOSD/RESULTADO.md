# H16-GANCHOSD · #0154

## Skills usadas

- superpowers:test-driven-development para reproducir los dos hallazgos antes del cambio y comprobar los límites.
- superpowers:verification-before-completion para contrastar salidas, códigos, lint y mutación.
- cierre-de-sesion para revisar el estado y dejar este recibo. El coordinador registra en projectmem e integra.

## Bloqueado

- La batería con `GIT_DIR=/nonexistent` falla en `herramientas/lib/codex.test.mjs:815`. Su auxiliar de la línea 821 hereda GIT_DIR al inicializar un repositorio temporal y Git intenta escribir en /nonexistent. Ese archivo queda fuera del permiso. El mismo fallo detiene la prueba inicial de la orden de mutación solicitada. La medición por fuente se hizo con las dos suites del encargo.

## Cambiado

- `herramientas/lib/ganchos.mjs` separa los argumentos por nivel, identifica Bash tras los envoltorios, acota la inspección y distingue opciones Git de valores y operandos.
- `herramientas/lib/ganchos.test.mjs` cubre los dos hallazgos, datos literales, opciones y niveles 16 y 17 con un hijo Node terminable.
- `herramientas/lib/normas.test.mjs` comprueba la misma decisión D18 en Claude y Codex y las consultas inocuas.
- `docs/conocimiento/paginas/ganchos.md` precisa el alcance de D18 y condensa el texto para respetar el tope de tamaño.

## Encontrado

- D18 y evt_c08c8eec3137408fa9a6 limitan esta reparación a Bash literal y la abreviatura exacta `--no-verif`. Se mantienen los controles D19. Sin ampliación a clean, checkout o stash.
- Análisis estático sin ejecutar las entradas. El argumento de Bash se vuelve a analizar hasta 16 veces. Solo se deniega por profundidad si queda un programa más. Las opciones con valor se identifican por suborden Git. No se resuelven construcciones dinámicas.
- Ambas sesiones ya llaman al evaluador tras quitar cuerpos de heredoc. Si no queda terminador, se conserva la línea siguiente. La prueba de Claude redirige el heredoc porque la salida sin acotar activa otra norma de context-mode.
- Faltaban dependencias instaladas. Tras comprobar ambos lockfiles idénticos con cmp, se copiaron los node_modules del principal al worktree. El registro npm y la cola predeterminada devolvieron EPERM. Se usaron `pnpm_config_verify_deps_before_run=false`, `N8N_LIVE=0` y `N8N_PESADO_DIR=$TMPDIR/pesado`. Solo verificar necesitó el Postgres temporal gestionado por el proyecto.

## Órdenes ejecutadas

Salidas completas de pruebas en `tmp_codex/salidas/`. TMPDIR apunta a tmp_codex. Límite de 285 s por comprobación larga.

- 0 · Lectura de AGENTS.md, docs/README.md, ganchos.md, ganchos-codex.md, D18, skills, guía de tests de Next, fuentes y configuración. `git show -s --oneline` de 1f553cb y 3a73ca5. En el principal, `pjm search 'Guarda D18 evadible'`, búsqueda por identificador sin resultado, `pjm search 0154`, `pjm search no-verif` y `pjm precheck` de los cuatro archivos.
- 1 · `node -p "require.resolve('fast-check')"` antes de instalar. 1 · `pnpm install --offline --frozen-lockfile --ignore-scripts`. 1 · Reintento sin --offline con --store-dir en TMPDIR. 0 · cmp y cp -R de dependencias locales de raíz y web. Se repuso la raíz tras el intento automático de pnpm. 0 · Resolución de fast-check.
- `GIT_DIR=/nonexistent node --test herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs` dio 1 en rojo (52 verdes y cinco fallos, ambos hallazgos devolvían null), 1 por la regla independiente de salida de Claude y 0 tras acotar la salida (57). Segundo rojo 1 por acceso a constructor heredado en la tabla de opciones, corregido con prototipo nulo. Verdes sucesivos 0 con 58, 60 y 60 pruebas.
- 124 · Diagnóstico acotado de advisor.test.mjs con node --test (12 s) y node directo (5 s). La batería completa le dio tiempo suficiente.
- 1 y 0 · `node herramientas/saber.mjs lint` primero por tamaño de ganchos.md y después 28 páginas válidas. Avisos de topes de CLAUDE.md y DECISIONES.md.
- 1 y 0 · `pnpm verificar --sin-mutantes` primero por permisos de cola y después 88 ficheros, 2168 pruebas aprobadas y 3 omitidas.
- 1 y 1 · `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/ganchos.mjs` primero por reinstalación automática y después por codex.test.mjs en la prueba inicial.
- 1 · Primer intento de API local de Stryker con método incorrecto. 1 · Con runMutationTest y umbral del 85 %, 79,81 % antes de reforzar la cobertura de opciones.
- 0 · Stryker local con las dos suites y GIT_DIR inválido. Única fuente `herramientas/lib/ganchos.mjs`, **86,75 %** de 634 mutantes (520 eliminados, 30 agotaron tiempo, 84 sobrevivieron). Informe en `tmp_codex/salidas/mutacion-herramientas.json`.

```sh
env pnpm_config_verify_deps_before_run=false N8N_LIVE=0 N8N_PESADO_DIR="$TMPDIR/pesado" GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --input-type=module -e 'import {Stryker} from "@stryker-mutator/core"; process.execArgv=[]; const runner = new Stryker({configFile:"stryker.herramientas.json",mutate:["herramientas/lib/ganchos.mjs"],commandRunner:{command:"node --test herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs"},concurrency:Number(process.env.N8N_PESADO_PROCESOS),thresholds:{break:85}}); await runner.runMutationTest()'
```

- 1 en las tres tandas · `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` con 363, 364 y 366 aprobadas respectivamente. Solo falla codex.test.mjs:815.
- 0 · `node --test herramientas/lib/*.test.mjs` de control, 367 de 367.
- 0 · `git diff --check`, `git status --short` y repetición de `node herramientas/saber.mjs lint`. Solo los cuatro archivos autorizados en el estado de Git. Sin commit.

Siguiente paso: aislar GIT_DIR en el auxiliar de codex.test.mjs en otro encargo y repetir la batería completa y la orden de mutación original.
