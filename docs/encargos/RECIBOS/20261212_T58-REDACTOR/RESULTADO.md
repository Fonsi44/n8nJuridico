# T58-REDACTOR · Reapertura de cobertura de mutación

## Skills usadas

- `superpowers:test-driven-development` para medir los mutantes supervivientes con los tests de entrada y comprobar después que las nuevas aserciones detectan las regresiones.
- `superpowers:verification-before-completion` para verificar el test focal, los tests del área con Postgres, la independencia de Git, la puerta de verificación del producto y el umbral focal de Stryker.

## Bloqueado

- La ejecución real del redactor Sonnet queda a cargo del coordinador, según el encargo. Las comprobaciones de esta reapertura usaron clientes falsos y archivos de prueba.

## Cambiado

- `tests/server/deps.test.ts` comprueba la medianoche de Madrid, la caducidad de la ficha del BOE a las 24 horas y de la búsqueda a los siete días, la URL de Postgres del chat y el conector BOE entregado al orquestador.
- `tmp_codex/RESULTADO.md` documenta las comprobaciones, sus salidas y la medición focal.

## Encontrado

- El índice ya contenía el cableado de T58 y pruebas del texto completo de configuración. La medición de referencia con ese estado y `TZ=UTC` obtuvo 85,19 %. El 83,33 % procede de la medición anterior del coordinador.
- La ficha y la búsqueda se comprobaron a un milisegundo del vencimiento y en el instante exacto. Los tests ejecutan el conector y la caché reales con reloj controlado, repositorio en memoria y respuestas del BOE guardadas.
- Las pruebas añadidas mataron siete mutantes de la referencia. Los cinco de los TTL, el que omitía la URL de Postgres y el que quitaba el conector BOE. Los tres mutantes de fecha se detectaron con `TZ=UTC`.
- El único superviviente cambia `i.path.join('.')` por `i.path.join('')` en la línea 32. Ambos producen el mismo mensaje para los campos planos del esquema actual.
- Las pruebas de gasto con Postgres del proyecto usan una tabla temporal o esquemas aislados. El precheck de projectmem avisó de cinco cambios en treinta días en el archivo de pruebas y la búsqueda de T58 devolvió cero coincidencias.
- Variables de T58 para el coordinador. `LLM_REDACTOR_MODEL` selecciona el redactor. Si se selecciona Sonnet como modelo distinto, son obligatorias `ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK` y `ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK`. Son opcionales `ANTHROPIC_REDACTOR_PRICE_CACHE_READ_EUR_PER_MTOK` y `ANTHROPIC_REDACTOR_PRICE_CACHE_WRITE_EUR_PER_MTOK`, con valores por defecto de 0,05 y 1,25 veces la tarifa de entrada, respectivamente.

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/`. Se usó `TMPDIR=$PWD/tmp_codex`. Postgres del proyecto en `127.0.0.1:5433`.

| Orden | Código | Salida resumida |
|---|---:|---|
| Lectura de `AGENTS.md`, `docs/README.md`, el encargo, `calidad.md` y `mutantes.md` | 0 | Alcance y reglas de verificación consultados |
| `pjm brief`, `pjm search 'T58 redactor Sonnet deps mutantes'` y `pjm precheck tests/server/deps.test.ts` desde el repo principal | 0 cada una | `reapertura-pjm-*.txt` |
| `nc -z -w 2 127.0.0.1 5433` | 0 | Puerto del Postgres del proyecto accesible |
| `TZ=UTC pnpm exec stryker run tmp_codex/stryker-servidor-utc.json --concurrency 2 --reporters clear-text,progress` antes de editar el test | 0 | `reapertura-rojo.txt`, 85,19 %, 46 muertos y 8 supervivientes |
| `TZ=UTC pnpm exec vitest run tests/server/deps.test.ts` | 0 | `reapertura-deps.txt`, 27/27 |
| `pnpm typecheck` | 0 | `reapertura-typecheck.txt`, `tsc --noEmit` |
| `pnpm lint` | 0 | `reapertura-lint.txt`, `eslint --max-warnings 0` |
| `pnpm test tests/llm tests/pipeline tests/server tests/eval tests/integration/spend.db.test.ts` con `DATABASE_URL` del proyecto | 0 | `reapertura-area.txt`, 25 archivos, 610/610 |
| La misma orden con `GIT_DIR=/nonexistent` | 0 | `reapertura-sin-git.txt`, 25 archivos, 610/610 |
| `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes --coverage.reportsDirectory=tmp_codex/salidas/cobertura-reapertura` con `DATABASE_URL` del proyecto | 0 | `reapertura-verificar.txt`, 47 archivos, 975/975, 99,67 % de sentencias, 98,22 % de ramas y cero clones |
| `mv -n coverage tmp_codex/salidas/cobertura-reapertura` | 0 | La envoltura de verificación generó la cobertura en `coverage/`. El informe quedó en el directorio temporal autorizado |
| `TZ=UTC pnpm exec stryker run tmp_codex/stryker-reapertura.json --concurrency 2` | 0 | `reapertura-stryker.txt` y `reapertura-mutaciones.json`. Umbral del 85 % superado en 1 min 27 s |
| `git diff --check` | 0 | Sin errores de espacios |

| Archivo | Puntuación total | Puntuación cubierta | Muertos | Agotaron el tiempo | Supervivientes | Sin cobertura | Errores de compilación |
|---|---:|---:|---:|---:|---:|---:|---:|
| `src/server/deps.ts` | **98,15 %** | 98,15 % | 53 | 0 | 1 | 0 | 31 |

Stryker contabilizó 54 mutantes evaluables. Los 31 errores de compilación corresponden a mutaciones descartadas por el comprobador de TypeScript.

Siguiente paso: el coordinador puede auditar las pruebas de la reapertura e integrar T58.
