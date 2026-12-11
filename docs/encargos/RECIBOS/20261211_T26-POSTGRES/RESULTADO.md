# T26-POSTGRES · D27

## Skills usadas

- Superpowers `using-superpowers`, `brainstorming` y `writing-plans` para encajar el cambio en la entrada existente. El encargo ya fijaba el diseño y los archivos permitidos.
- Superpowers `test-driven-development` para reproducir los cuatro casos del arranque y el salto silencioso de Vitest antes del cambio.
- Superpowers `systematic-debugging` para localizar el fallo de las copias de prueba de los ganchos, el tope de documentación y el EPERM de la cola.
- Superpowers `verification-before-completion` y skill local `cierre-de-sesion` para verificar los resultados y dejar este recibo.

## Bloqueado

- `pnpm verificar` con la cola predeterminada devolvió 1. El sandbox denegó con EPERM la escritura bajo `~/.cache/n8njuridico/pesado`. Con la cola dentro del worktree se completaron typecheck, ESLint, cobertura y duplicados. En el primer intento, Stryker se detuvo en la prueba inicial por un timeout de 5000 ms en «la batería v1.1 usa su sello y ejecuta los cinco canarios» (`tests/eval/run.test.ts`). El reintento superó la prueba inicial y llegó a la fase de mutaciones, que alcanzó el límite de tiempo del encargo.
- El workflow de GitHub Actions se verificó con `actionlint`. Su ejecución en GitHub queda pendiente de la integración del coordinador.

## Cambiado

- `herramientas/verificar.mjs` ejecuta la cadena de producto con el entorno de verificación y propaga el estado de salida.
- `herramientas/lib/postgres.mjs` arranca el servicio local mediante Compose y espera hasta 60 s al healthcheck, con un tope de 90 s para el proceso completo. En GitHub Actions toma la URL del job.
- `herramientas/lib/postgres.test.mjs` comprueba Docker sin acceso, servicio sano, timeout y uso del servicio de GitHub Actions.
- `package.json` conecta el script `verificar` con la preparación de Postgres y conserva la cola de trabajo existente.
- `vitest.config.ts` falla al cargar la configuración si falta la URL con `N8N_VERIFICAR=1`.
- `.github/workflows/verificar.yml` declara Postgres 17, healthcheck, puerto 5433 y variables de verificación.
- `docs/conocimiento/paginas/ganchos.md` indica el requisito de Docker para hacer push.
- `docs/conocimiento/paginas/calidad.md` describe la espera, la URL, las migraciones de los tests y el modo diario.
- `tmp_codex/RESULTADO.md` recoge la evidencia. Los logs están en `tmp_codex/salidas/`.

## Encontrado

- El checkout principal ya tenía `n8njuridico-db-1` sano en el puerto 5433. El proyecto Compose se fija a `n8njuridico` para reutilizarlo desde los worktrees y las copias temporales que verifica el pre-push. Se usa `.env.example` como fichero de Compose y como origen de la URL local.
- Las pruebas reales de integración llaman a `migrate`, que serializa el registro y las migraciones mediante un bloqueo transaccional. En esta base coinciden tablas compartidas con claves de prueba únicas y tablas temporales. Las cuatro suites focales pasaron con Postgres 17 real. V8 registró en `src/llm/budget.ts` 9/9 líneas y 7/7 funciones, sin ramas contabilizadas. La CI deja que las pruebas migren sus propias tablas.
- La cadena de producto fuerza `N8N_LIVE=0`. Durante este encargo no se llamó a Anthropic ni al BOE.
- Los tests de frontera de pre-commit y pre-push construyen copias mínimas sin el nuevo módulo. La carga de Postgres se limita a la entrada de producto. Tras ese cambio volvieron a pasar los tres tests de frontera.
- El lint de documentación exige menos de 60 líneas incluso aunque el error diga «máximo 60». Se ajustó la página de ganchos a 59 líneas.
- Projectmem en modo lectura devolvió avisos de alta rotación para `verificar.mjs`, `package.json` y `vitest.config.ts`, y sin coincidencias para «D27 Postgres».

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'D27 Postgres'` y `pjm precheck` de los cuatro archivos consultados en el repo principal | 0 | Consulta de solo lectura |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | pnpm 12.8.1 |
| `node --test herramientas/lib/postgres.test.mjs` antes del código | 1 | Cuatro fallos porque la entrada de producto aún no preparaba Postgres |
| `env -u DATABASE_URL N8N_VERIFICAR=1 N8N_LIVE=0 pnpm exec vitest run tests/integration/spend.db.test.ts` antes del cambio | 0 | Un test omitido, el fallo esperado de la comprobación |
| Misma orden después del cambio | 1 | `Falta DATABASE_URL para ejecutar la verificación con Postgres` |
| `env -u DATABASE_URL -u N8N_VERIFICAR N8N_LIVE=0 pnpm exec vitest run tests/integration/spend.db.test.ts` | 0 | Un test omitido en modo diario |
| `node --test herramientas/lib/postgres.test.mjs` después del cambio | 0 | Cuatro pruebas aprobadas |
| `node --test herramientas/lib/*.test.mjs` | 1 → 0 | Tres fallos iniciales por la importación estática. 93 aprobados al final |
| `actionlint` | 0 | Sin diagnósticos |
| `node herramientas/saber.mjs lint` | 1 → 0 | Primero excedía el tope de la página de ganchos. Final con 12 páginas y los dos avisos de límite ya existentes |
| `node herramientas/verificar.mjs producto pnpm exec vitest run tests/integration/{spend,repo,conversations}.db.test.ts tests/cache/cached-connector.test.ts` | 0 | 4 conjuntos, 28 pruebas aprobadas y ninguna omitida |
| `docker inspect` del servicio y `docker-compose config --hash db` con el proyecto fijo | 0 | Postgres 17 sano y misma huella de configuración del servicio existente |
| `pnpm verificar` | 1 | EPERM al crear el temporal de la cola predeterminada |
| `N8N_PESADO_DIR="$PWD/tmp_codex/salidas/cola" node herramientas/pesado.mjs estado` | 0 | Ticket en cola. Un muestreo durante la espera dio 0,22 % de CPU libre |
| `N8N_PESADO_DIR="$PWD/tmp_codex/salidas/cola" pnpm verificar --tempDirName tmp_codex/salidas/stryker` | 1 | Cobertura: 36 conjuntos y 589 pruebas, 0 omitidas. Líneas 99,89 %, ramas 98,95 % y cero duplicados. Stryker devolvió 1 por un timeout en la prueba inicial |
| Reintento de la misma verificación con cola y temporales locales | 124 | Segunda cobertura completa con 589 pruebas. La prueba inicial de Stryker pasó con 572 pruebas. El límite de 280 s interrumpió la sesión. Último progreso: 1342/2902 mutantes |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/llm/budget.ts --testFiles tests/llm/budget.test.ts,tests/llm/provider.test.ts,tests/integration/spend.db.test.ts --tempDirName tmp_codex/salidas/stryker-budget` con cola local | 0 | Stryker ejecutó 53 pruebas. Registró 10 mutantes detectados, 8 errores de mutante y 0 supervivientes. El test de Postgres detectó 4 mutantes |
| `git diff --check`, `git status --short` y comparación JSON de `package.json` contra HEAD | 0 | Ocho rutas de Git autorizadas y solo se modificó el script `verificar` |
| Traslado de `coverage/` y `tsconfig.tsbuildinfo` generados por la verificación | 0 | Evidencia conservada en `tmp_codex/salidas/` |

Siguiente paso: ejecutar `pnpm verificar` en la sesión del coordinador con Docker y margen de CPU, y comprobar el job de CI tras integrar.
