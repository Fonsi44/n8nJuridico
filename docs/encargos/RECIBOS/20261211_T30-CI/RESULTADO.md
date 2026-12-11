# T30-CI · CI ligera con caché de pnpm y Stryker semanal

## Skills usadas

- `superpowers:using-superpowers` para identificar las habilidades del encargo.
- `superpowers:brainstorming` para contrastar la separación en workflows y la elección de un trabajo de CI con el diseño aprobado en el encargo.
- `superpowers:test-driven-development` para reproducir los dos fallos del contrato antes de implementar los grupos y comprobar el verde.
- `superpowers:systematic-debugging` para diagnosticar el límite de la página de ganchos y la denegación de memoria compartida del Postgres nativo.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, las etapas ejecutadas y el alcance del diff.
- `cierre-de-sesion` para verificar el mapa y las páginas con `saber lint`, y recoger resultados y pendientes en este recibo.

## Bloqueado

- La aceptación en GitHub Actions queda para el coordinador. La ejecución por PR y la primera ejecución manual del semanal requieren una rama publicada y la integración del workflow, respectivamente.
- La ejecución local completa de Stryker supera el límite de cinco minutos por orden. La prueba inicial pasó con 620 tests y el último avance registró 1.999 de 3.392 mutantes evaluados. El límite local interrumpió la ejecución a los 280 s, sin puntuación final.

## Cambiado

- `.github/workflows/verificar.yml` ejecuta `ci` para push a `main` y PR, mantiene Postgres 17, limita el trabajo a 20 min y pone pnpm antes de setup-node con caché.
- `.github/workflows/mutaciones.yml` ejecuta Stryker con Postgres 17 los lunes a las 03:23 UTC y mediante `workflow_dispatch`, con límite de 90 min y la misma caché y política de concurrencia.
- `herramientas/verificar.mjs` selecciona las etapas, registra inicio, estado y duración y muestra en directo la salida de las etapas de producto. Pre-push sigue verificando la copia de cada OID con su propio `pnpm verificar`.
- `herramientas/lib/verificar.mjs` define la función pura de selección a partir de la lista de comprobaciones.
- `herramientas/lib/verificar.test.mjs` exige que CI y mutaciones sean disjuntos y que su unión ordenada sea `todo`.
- `herramientas/lib/frontera.test.mjs` prueba la CLI con dobles de comandos y actualiza las copias de las pruebas de pre-commit y pre-push para incluir la lista extraída.
- `docs/README.md` identifica los dos workflows bajo la entrada existente de `.github/`.
- `docs/conocimiento/paginas/ganchos.md` describe la distribución de comprobaciones y la cancelación por rama.
- `docs/conocimiento/paginas/calidad.md` documenta los grupos, Postgres, los límites de tiempo y la caché.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y la evidencia local.

## Encontrado

- El run 48826318939 consumió 35 s antes de iniciar la verificación, con 8 s en el paso de dependencias. El grupo `todo` se canceló a los 2.335 s (38 min 55 s), sin un desglose por etapas.
- Conservé un solo trabajo para push y PR. En el ensayo local, gitleaks, osv-scanner, actionlint y lychee sumaron 4,44 s. Un segundo runner solo podría solapar ese tramo y repetiría checkout y preparación de binarios. La base no permite estimar el ahorro en GitHub con sus propios tiempos. En el plan privado, el coste se acumula por trabajo.
- La concurrencia agrupa los PR por rama de origen, con el propietario del fork en la etiqueta de la rama. Cada push a `main` usa el ID de la ejecución en su grupo. Así una ejecución nueva tampoco reemplaza un push a `main` que aún esté en cola.
- La instalación local con almacén de pnpm vacío tardó 10 s según pnpm. Con el mismo almacén y un directorio de instalación nuevo tardó 2,6 s (2,75 s de reloj). Esta comparación mide la reutilización del almacén local. Falta medir el paso de dependencias y el coste de restaurar la caché en GitHub.
- Postgres 17 nativo no pudo crear memoria compartida en el sandbox. Usé un contenedor temporal con datos en memoria, publicado solo en loopback, y una URL dedicada. Las pruebas se ejecutaron con `N8N_LIVE=0`.
- Los únicos grupos añadidos son `ci` y `mutaciones`. Las verificaciones ligeras usan el primero completo, de acuerdo con la decisión de conservar un trabajo.
- D26 controla entradas de primer nivel. `.github/` ya estaba admitido. Actualicé su descripción para que el mapa enlace ambos workflows. La CLI local toma los workflows de `git ls-files`; pasé expresamente ambos YAML a actionlint para cubrir el archivo semanal nuevo antes de prepararlo.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm brief`, `pjm search 'T30-CI'` y `pjm precheck <archivo>` por cada archivo de código y documentación, desde el repo principal | 0 | Sin coincidencias para T30-CI. Algunos prechecks avisaron de historial de cambios. |
| `node --test herramientas/lib/verificar.test.mjs --test-name-pattern='CI'`, antes de implementar | 1 | `ERR_MODULE_NOT_FOUND` para la nueva función de selección. |
| `node --test --test-name-pattern='T30' herramientas/lib/frontera.test.mjs`, antes de implementar | 1 | La CLI rechazó `ci` con el uso anterior. |
| `node --test herramientas/lib/verificar.test.mjs herramientas/lib/frontera.test.mjs` | 0 | 8 pruebas pasaron, incluidas las regresiones de ambos ganchos. |
| `node --test herramientas/lib/*.test.mjs` | 0 | `tests 104`, `pass 104`, `fail 0`. |
| `actionlint` y `actionlint .github/workflows/verificar.yml .github/workflows/mutaciones.yml` | 0 | Ambos YAML válidos, sin salida. |
| `node herramientas/saber.mjs lint`, inicial | 1 | La página de ganchos excedía el cálculo de 60 líneas. |
| `node herramientas/saber.mjs lint`, final | 0 | `ok: 13 páginas`. Avisos existentes de CLAUDE.md (40/40) y DECISIONES.md (30/30). |
| `pnpm install --frozen-lockfile --store-dir <almacén local>` | 0 | `Done in 10s using pnpm v12.8.1`. |
| `pnpm --dir <directorio nuevo> install --frozen-lockfile --store-dir <mismo almacén>` | 0 | `Done in 2.6s using pnpm v12.8.1`; `real 2.75`. |
| `gh run view 48826318939 --json conclusion,jobs,url` | 0 | Preparación 35 s, dependencias 8 s, verificación cancelada tras 2.335 s. |
| `docker info`, `docker image inspect postgres:17`, `docker ps` | 0 | Motor Docker 29.5.2 y la imagen de Postgres 17 estaban disponibles. |
| `initdb`, `pg_ctl … start` y `createdb` para Postgres nativo en el worktree | 1 | `shmget` denegado, sin instancia inicializada y sin conexión. |
| `docker run … postgres:17` y `docker exec n8njuridico-t30-ci pg_isready …` | 0 | Instancia de prueba aislada en 127.0.0.1:35437, lista para conexiones. |
| `node herramientas/verificar.mjs ci` | 0 | `verificar ci: ok`. La ejecución inicial y la final completaron las 11 etapas, con 637 pruebas de Vitest, 99,82 % de cobertura de líneas y 0 clones. |
| `timeout -k 5 280 node herramientas/verificar.mjs mutaciones` | 124 | `verificar: inicio mutar`. Stryker pasó la prueba inicial y registró `1999/3392 tested (146 survived, 4 timed out)` antes del corte local. |
| `docker stop n8njuridico-t30-ci` | 0 | Contenedor de prueba detenido y eliminado con `--rm`. |
| `git diff --check` y `git status --short` | 0 | Sin errores de espacios. El diff y los archivos nuevos se limitan a las rutas autorizadas. |

Siguiente paso: el coordinador abre el PR en borrador de `codex/ci`, mide el paso de dependencias con caché y lanza el semanal manualmente tras integrar.
