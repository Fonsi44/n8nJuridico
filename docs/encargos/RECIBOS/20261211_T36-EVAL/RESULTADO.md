# T36-EVAL

## Skills usadas

- `superpowers:using-superpowers` al identificar las guías aplicables. `brainstorming` y `writing-plans` al ordenar el diseño ya fijado y sus pruebas en [plan.md](salidas/plan.md).
- `superpowers:systematic-debugging` al reconstruir el consumo por llamada, el tránsito de errores del BOE y las reproducciones E, CL y V de A01.
- `superpowers:test-driven-development` al comprobar primero los fallos de coste, etiqueta y reintentos, y después la deriva parcial.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la suite sin Git, la cobertura y las mutaciones.
- `cierre-de-sesion` para el lint documental y el recibo de Codex. La integración corresponde al coordinador.

## Bloqueado

- La medición real y el sellado de v1.2 corresponden al coordinador. La prueba de publicación usa una batería sintética sellada.
- El arnés de contradicciones queda para el encargo posterior indicado en el punto 4.
- La puntuación completa de `eval/run.ts` queda sin acreditar. Se completaron cuatro tramos y se midió un **86,96 % parcial** con 260 detectados de 299 mutantes válidos. Los informes completados abarcan 451 de los 729 mutantes del inventario. Los tramos restantes agotaron el límite de tiempo. [Medición parcial](salidas/puntuacion-parcial.txt)

- `pnpm verificar` llegó a la fase de mutaciones con 758 pruebas pasando en Postgres. El arranque de Stryker pasó y la tanda terminó con código 124 por el límite de tiempo. [Salida](salidas/verificar-aislado.txt)

## Cambiado

- `eval/run.ts` aplica la cota por caso, valida las anclas selladas en la fuente inyectada y registra deriva, consultas, técnicas, reintentos y el veredicto del lote.
- `eval/cli.ts` activa IMPLICACION, configura el BOE con caché Postgres y descuenta las reservas activas al comprobar el gasto disponible.
- `eval/fixtures.ts` retira el cálculo de tamaño basado en fixtures. Los lectores de fixtures siguen disponibles para las pruebas.
- `eval/judge.ts` incorpora abstenciones por motivo y la tolerancia técnica de la modalidad en vivo al resumen.
- `src/server/deps.ts` exporta y reutiliza el constructor compartido del BOE con caché y el ritmo del cliente.
- `tests/eval/run.test.ts` reproduce la estimación histórica y la etiqueta errónea y comprueba los controles en vivo con dobles locales.
- `tests/eval/judge.test.ts` comprueba la etiqueta de desarrollo en las pruebas de la rúbrica.
- `tests/eval/cli.test.ts` monta la CLI con dobles de Git, Postgres, pipeline y proveedor.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` conservan el recibo y la evidencia de ejecución.

## Encontrado

- La fuente en vivo puede entregar evidencia de tamaño desconocido al planificar. Fijé una cota de 64 KiB estimados por petición posterior al plan, comprobada antes de facturar. El cálculo incluye la serialización JSON, un margen de proveedor, la tarifa máxima de entrada y redondeo hacia arriba por llamada. Superar el tamaño se registra como técnica. Cada intento admite dos planes. Los dos reintentos de fuente solo pueden repetir esa etapa.
- El control de saldo descuenta cargos y reservas abiertas antes de consultar el BOE y repite la comprobación antes de la primera llamada pagada. La comprobación no adquiere una reserva única para todo el lote. Otro consumidor del mismo presupuesto puede reducir el saldo después de comprobarlo y activar la guarda por llamada del proveedor.
- El cliente compartido incluye por defecto un reintento HTTP 5xx. El transporte de evaluación pasa ese fallo al ejecutor para que los dos reintentos, con esperas de 1 y 2 segundos, sean por caso. Un 403 o 429 corta el lote conservando el informe parcial y bloquea nuevas peticiones.
- Los controles de casos sin citas esperadas reutilizan los identificadores y el orden del sellado y consultan los textos por el conector en vivo. Las citas selladas de casos con referencias se cotejan una a una. En los canarios se conserva la fecha futura sintética como condición del juez, mientras se coteja la cita real. La deriva queda fuera de los aciertos y en el denominador de cobertura.
- La duración es orientativa. Estima dos consultas por norma en los controles y 30 segundos por caso y réplica para consultas y modelo. El JSON conserva las marcas de tiempo UTC de los intentos HTTP reales, incluidos los fallidos.
- En la primera preparación de dependencias, pnpm intentó descargar paquetes del registro. Las dos ejecuciones se interrumpieron y se copiaron dependencias del checkout local con el mismo lockfile. Las pruebas posteriores usaron pnpm en modo offline. No se llamó a Anthropic ni al BOE.

| Punto | Prueba | Código |
| --- | --- | --- |
| 1. Cota de coste | `tests/eval/run.test.ts:341`, `:662`, `:776` | `eval/run.ts:379`, `:396` |
| 2. IMPLICACION | `tests/eval/cli.test.ts:36` y `tests/eval/run.test.ts:341`, `:654` | `eval/cli.ts:33`, `eval/run.ts:457` |
| 3. Etiqueta D30 | `tests/eval/run.test.ts:315`, `:571` | `eval/run.ts:491`, `eval/judge.ts:209` |
| 4. Arnés | Fuera de alcance | Sin cambio |
| 5. BOE en vivo, corte y deriva | `tests/eval/cli.test.ts:36`, `tests/eval/run.test.ts:524`, `:550`, `:683`, `:757` | `src/server/deps.ts:63`, `eval/run.ts:46`, `:283`, `:484` |
| 6. Técnicas y reintentos | `tests/eval/run.test.ts:498`, `:571`, `:595`, `:651`, `:729` | `eval/run.ts:247`, `:423`, `eval/judge.ts:209` |
| 7. Motivos de abstención | `tests/eval/run.test.ts:498` | `eval/judge.ts:230` |
| 8. Mutaciones | [Inventario](salidas/stryker-inventario.txt) y [resultado parcial](salidas/puntuacion-parcial.txt) | `eval/run.ts` |

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief` y `pjm search 'D30 evaluación'` desde el repo principal | 0 / 0 | Contexto de D3/T36. Búsqueda sin coincidencias. [Salida](salidas/pjm-eval.txt) |
| `vitest run tests/eval/run.test.ts` antes de implementar | 1 | 3 fallos esperados. Se admitió el lote por el histórico de 0,10 €, faltó la etiqueta de desarrollo y hubo cuatro intentos en lugar de seis. [Rojo](salidas/rojo-vitest.txt) |
| `vitest run tests/eval/run.test.ts -t 'aunque la rúbrica'` | 1 | La cita esperada ausente pasó sin registrar deriva. [Rojo](salidas/rojo-deriva.txt) |
| `vitest run tests/eval` después del cotejo explícito | 0 | 190 aprobados y 1 omitido por falta de `DATABASE_URL` en la prueba directa. [Verde](salidas/verde-deriva.txt) |
| `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval` | 0 | 199/199 tests con Postgres local. [Salida](salidas/eval-entrega.txt) |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval` | 0 | 199/199 tests con Postgres local. [Salida](salidas/eval-sin-git-entrega.txt) |
| `vitest run tests/eval/cli.test.ts` tras comprobar la salida por réplica de la CLI | 0 | 1/1 test. [Salida](salidas/cli-ultima.txt) |
| `pjm precheck` de `eval/run.ts`, `eval/cli.ts`, `eval/judge.ts` y `src/server/deps.ts` | 0 | Aviso por cambios frecuentes en `deps.ts`. [Salida](salidas/pjm-precheck.txt) |
| `pnpm typecheck` | 0 | `tsc --noEmit`. [Salida](salidas/tipos-check.txt) |
| `pnpm lint` | 0 | `eslint --max-warnings 0`. [Salida](salidas/lint-check.txt) |
| `node herramientas/saber.mjs lint` | 0 | 17 páginas. Avisos de topes en CLAUDE y DECISIONES. [Salida](salidas/documental.txt) |
| `git diff --check` | 0 | Sin salida. |
| Dos arranques de `pnpm test` con comprobación automática de dependencias | 130 / 130 | Interrumpidos al detectar actividad de instalación automática. [Primera salida](salidas/rojo.txt) · [Segunda salida](salidas/rojo-offline.txt) |
| `initdb` para un Postgres por socket en el worktree | 1 | Sandbox denegó `shmget`. Las verificaciones con DB usaron el Postgres local ya levantado para el proyecto. [Salida](salidas/postgres.txt) |
| Stryker con `--jsonReporter.fileName` en CLI | 1 | La opción anidada necesita JSON de configuración. [Salida](salidas/stryker-1.txt) |
| `pnpm verificar` | 1 | La última ejecución completa de los pasos previos pasó typecheck, lint, 750 tests con Postgres, cobertura y duplicados. Stryker encontró un temporal de otra tanda que desapareció durante su recorrido. [Salida](salidas/verificar-ultima.txt) |
| `node herramientas/pesado.mjs ejecutar --exclusivo --max-min 4 -- pnpm verificar` | 124 | 39 archivos y 758 tests aprobados. Cobertura global de ramas 98,18 %. 0 duplicados. Arranque de Stryker válido con 3.983 mutantes de producto inventariados. La tanda agotó su tiempo sin puntuación global. [Salida](salidas/verificar-aislado.txt) |
| Stryker de archivo completo, primeras dos tandas | 1 / 124 | Primera con errores de tipos previos. La segunda pasó el arranque y llegó al límite de tiempo sin informe final. [Salida](salidas/stryker-2.txt) · [Salida](salidas/stryker-3.txt) |
| Stryker `dryRunOnly` de `eval/run.ts` | 0 | Inventario íntegro de 729 mutantes. 51 pruebas del arranque preparadas. [Salida](salidas/stryker-inventario.txt) |
| Stryker líneas 116–157 | 0 | 100,00 %. 30/30 válidos. [Salida](salidas/sub-b.txt) |
| Stryker líneas 283–378 | 1 | 70,11 %. 61/87 válidos. Se añadieron pruebas de canarios y corte en validación. La nueva tanda llegó a 101/131 mutantes inventariados, con 4 supervivientes, antes del límite `124`. [Tanda completa](salidas/mutantes-final-2.txt) · [Reintento](salidas/aislado-2.txt) |
| Stryker líneas 379–466 | 0 | 96,74 %. 89/92 válidos. [Salida](salidas/aislado-3.txt) |
| Stryker líneas 467–553 | 0 | 88,89 %. 80/90 válidos. [Salida](salidas/mutantes-final-4.txt) |
| Stryker líneas 1–115 y 158–282, dividido en cuatro tramos | 124 | La cola dejó pendientes tandas con CPU libre del 4,01 %, por debajo del umbral del 15 %. Las admitidas tarde agotaron el plazo de la orden. [Cola](salidas/cola-estado-tardio.txt) · [1–115](salidas/sub-a-reintento.txt) · [158–188](salidas/sub-c-reintento.txt) · [189–232](salidas/sub-d.txt) · [233–282](salidas/sub-e.txt) |
| `node tmp_codex/salidas/agregar-mutantes.mjs` con los cuatro informes completos | 2 | 260/299 válidos detectados. El agregador valida que los informes corresponden a la fuente actual y devuelve 2 por inventario parcial. [Salida](salidas/puntuacion-parcial.txt) |

Siguiente paso: Completar los tramos pendientes de Stryker y repetir la verificación global en un turno con capacidad antes de integrar y medir en vivo.
