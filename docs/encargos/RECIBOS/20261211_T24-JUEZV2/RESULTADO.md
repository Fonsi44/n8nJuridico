# T24-JUEZV2 · Juez v2

Base del worktree `679d08fc427a2c11dc2a04d50104089f42e380f4`. Los cambios quedan para auditoría del coordinador.

## Skills usadas

- **Superpowers · using-superpowers**, para cargar las instrucciones aplicables.
- **Superpowers · brainstorming, writing-plans y systematic-debugging**, para delimitar el diseño con el encargo ya aprobado y seguir las reproducciones T16. El plan de trabajo fue puerta y P0, ejecutor y CLI, revisión y comprobaciones. La autorización del encargo acota los archivos y resuelve las decisiones rutinarias.
- **Superpowers · test-driven-development**, para observar el rojo antes del parche, incluida la propiedad de cobertura con fast-check, y repetir el ciclo con los hallazgos de revisión.
- **claude-api**, para revisar el alcance de las llamadas y los límites del proveedor del repo. La validación fue local.
- **Superpowers · requesting-code-review y receiving-code-review**, para la revisión independiente de solo lectura y la reproducción de sus hallazgos sobre jurisdicción y tarifas.
- **Superpowers · verification-before-completion y cierre-de-sesion**, para comprobar tests, cobertura, lint, alcance del diff y dejar el recibo para coordinación.

## Bloqueado

- `pnpm verificar` salió 1 al intentar abrir un archivo de cola en `~/.cache/n8njuridico/pesado` con `EPERM`. El chequeo de tipos, el lint, la suite, la cobertura y los duplicados pasaron por separado en el worktree. Los intentos de mutación alcanzaron sus límites de tiempo antes de emitir una puntuación.
- El prerregistro todavía carece de sección sellada para `v1.2`. El CLI devolvió 2 en esa comprobación local. El sello de la batería y la anotación del instrumento corresponden al coordinador.
- La comprobación de gasto usó un saldo y cargos simulados. Las pruebas del encargo se ejecutaron con fixtures, sin solicitudes a Anthropic ni al BOE ni acceso a un PostgreSQL real.

## Cambiado

- `eval/judge.ts` aplica cobertura, ausencia de errores técnicos y controles de jurisdicción por cláusula.
- `eval/run.ts` carga la batería sellada, prepara el lote, estima el coste, aplica la puerta y publica informes atómicos.
- `eval/fixtures.ts` genera la huella de los fixtures y proporciona una instantánea compartida por los controles y las réplicas.
- `eval/cli.ts` admite los argumentos de batería y réplicas y conecta el presupuesto al saldo y los cargos de PostgreSQL.
- `tests/eval/judge.test.ts` prueba condiciones de puerta, abstenciones y faltantes, incluida la propiedad de cobertura.
- `tests/eval/judge-rubrica.test.ts` prueba aplicación extranjera, descarte, comparación e incisos.
- `tests/eval/run.test.ts` prueba el sello, los canarios, tres réplicas, el gasto previo y la unicidad de informes.
- `tests/eval/fixtures.test.ts` prueba cambio de huella por bytes y conservación de la instantánea.
- `tmp_codex/RESULTADO.md` documenta la entrega. `tmp_codex/salidas/` conserva los logs de verificación.

## Encontrado

| Punto | Prueba | Código |
|---|---|---|
| P1-1 · ≥ 100 ordinarios, ≥ 95 % de citas, ≥ 80 % de cobertura y 0 vigencias falsas | `tests/eval/judge.test.ts:91`, `:108`, `:223` | `eval/judge.ts:209` |
| P1-1 · falta de veredicto, abstenciones indebidas y errores técnicos | `tests/eval/judge.test.ts:203`, `:229`, `:237`, `:255` y `tests/eval/run.test.ts:218` | `eval/judge.ts:150`, `:209` y `eval/run.ts:245` |
| D20/D30 · las tres réplicas pasan individualmente o falla el lote | `tests/eval/run.test.ts:303` comprueba coberturas 100 %, 100 % y 79 %, y un lote que sí aprueba | `eval/run.ts:264` y `eval/cli.ts:27` |
| P2-1 · invocación aplicable, descarte y comparación | `tests/eval/judge-rubrica.test.ts:259`, `:270`, `:284`, `:293` | `eval/judge.ts:102`, `:127` |
| P2-4 y P2-6 · publicación sin sobrescritura, huellas y versión de instrumento | `tests/eval/run.test.ts:147` y `tests/eval/fixtures.test.ts:56` | `eval/run.ts:162`, `:264` y `eval/fixtures.ts:21` |
| P2-5 · batería por argumento y canarios por campo | `tests/eval/run.test.ts:250`, `:269`, `:282`, `:295` y la invocación local del CLI | `eval/run.ts:51`, `:118` y `eval/cli.ts:10` |
| D3 · estimar todas las réplicas y rechazar un saldo insuficiente antes de llamar | `tests/eval/run.test.ts:328` comprueba cota, histórico, tarifa distinta, selección del más reciente y ausencia de llamadas | `eval/run.ts:182`, `:203`, `:222` y `eval/cli.ts:20` |

- Se eligió `pnpm eval --bateria v1.2 --replicas 3` porque una orden evalúa las tres réplicas con el mismo sello, los mismos fixtures y la configuración registrada. Los valores por defecto son `v1.1` y una réplica. El CLI conserva el resumen directo cuando hay una sola. El lote sale con 0 si todas aprueban, con 1 si alguna incumple un umbral y con 2 ante una ejecución inválida.
- El denominador de cobertura contiene todos los casos ordinarios respondibles. Los faltantes aparecen por ID en `sinVeredicto` y cuentan como errores técnicos. Las abstenciones jurídicas en casos respondibles cuentan en `abstencionesIndebidas`. Las técnicas se cuentan aparte, incluidos los canarios.
- La detección de jurisdicción es una regla lingüística determinista para menciones reconocidas y su contexto de aplicación. Se replicó la falsa alarma de T16 y se añadieron casos negados, comparativos y positivos con incisos. La revisión también confirmó que una tarifa de caché o entrada distinta puede alterar la comparabilidad aun con el mismo precio máximo.
- El informe fija el sello de los bytes de la batería y la huella de nombres y bytes de fixtures. Conserva la revisión de Git y un SHA-256 del diff rastreado de código y dependencias, además de la configuración. Los informes se publican completos mediante enlace exclusivo en el directorio de salida.
- El coste histórico usa los cargos de la réplica y exige la misma huella de configuración y un informe válido. El presupuesto usa el saldo acumulado y las tarifas efectivas. La cota sin histórico reserva dos intentos de planificación, verificación si está habilitada y redacción, con sus límites de salida y una estimación conservadora de entrada. Puede pedir autorización aun cuando el coste efectivo acabara siendo menor. El saldo es una lectura previa y las llamadas siguen sujetas al control del proveedor. Gasto externo concurrente puede reducir el saldo durante el lote.
- Los fixtures de control se leen una vez por lote. Bajo contención de CPU, las tres pruebas de integración que evalúan una batería o varios lotes tienen un margen de 20 segundos por prueba.

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/`. Las comprobaciones de Vitest se hicieron con `N8N_LIVE` excluido. Para las órdenes con cola local se usó `N8N_PESADO_DIR` con `tmp_codex/salidas/cola` o `tmp_codex/salidas/cola-final` como directorio.

| Orden | Código | Resultado |
|---|---:|---|
| `rg -ni 'n8njuridico\|t24-juezv2\|juez-v2' /Users/fonsi/.codex/memories/MEMORY.md` | 1 | Sin entradas aplicables |
| Lecturas con `cat`, `sed` y `rg` de AGENTS, mapa, método, D3/D20/D30, recibo T16 y las reproducciones del auditor | 0 | Antecedentes y alcance contrastados |
| `pjm brief`, `pjm search 'D30 juez v2'` y `pjm precheck eval/run.ts` desde el repo principal | 0 | Consulta de solo lectura, búsqueda sin coincidencias y precheck sin avisos |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1 |
| `pnpm exec vitest run tests/eval/judge.test.ts tests/eval/judge-rubrica.test.ts tests/eval/run.test.ts` antes del parche | 1 | 21 fallos esperados y 104 pruebas verdes. `rojo.txt` |
| `pnpm exec vitest run tests/eval/run.test.ts -t 'registra una excepción'` antes de capturar el fallo y después antes de contarlo | 1, 1 | Primero rechazaba la promesa y después omitía el recuento técnico. `rojo-excepcion.txt`, `rojo-recuento.txt` |
| Vitest focal tras la revisión con `-t 'incisos\|último informe comparable'` y luego `-t 'descartada\|simultáneos\|último informe comparable'` | 1, 1 | Cinco y tres rojos esperados. `rojo-revision.txt`, `rojo-revision-2.txt` |
| Vitest focal tras el primer parche y antes de ajustar la caché de fixtures | 1 | 125 verdes y un timeout de la prueba de tres réplicas. `verde-inicial.txt` |
| `pnpm exec vitest run tests/eval/judge-rubrica.test.ts -t 'descartada\|incisos'`, antes de ampliar las negaciones | 1 | Tres fallos reproducidos. `rojo-negacion.txt` |
| `pnpm exec vitest run tests/eval/judge.test.ts tests/eval/judge-rubrica.test.ts tests/eval/run.test.ts` tras corregirlo y cerrar la revisión | 0 | 136 verdes. `verde-focal.txt` |
| `pnpm test tests/eval` con la cola predeterminada | 1 | `EPERM` en la cache del usuario. `test-eval-cola.txt` |
| `pnpm test tests/eval` con cola local, comprobación final | 0 | 172 verdes en 8 archivos. `test-eval-final.txt` |
| `pnpm test` con cola local, comprobación final | 0 | 614 verdes y 4 omitidas, 33 archivos ejecutados. `test-total-final.txt` |
| `pnpm verificar` con la cola predeterminada | 1 | `EPERM` en la cache del usuario. `verificar-cola.txt` |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` | 2, 0 | Error inicial de índice opcional en una prueba, corregido. `typecheck.txt`, `typecheck-final.txt` |
| `pnpm lint` | 1, 0 | Dos límites de complejidad iniciales, corregidos. `lint.txt`, `lint-final.txt` |
| `pnpm test:cobertura --coverage.reportsDirectory=tmp_codex/salidas/cobertura` con cola local | 1, 0, 1, 1, 0 | `eval/run.ts` pasó de 87,96 % a 91,81 % de ramas. Se reprodujeron dos timeouts de 5 s bajo contención y se comprobó la corrección. La última salida dio 98,02 % de ramas globales y pasó todos los cortes por archivo. `cobertura.txt`, `cobertura-timeout.txt`, `cobertura-timeout-gasto.txt`, `cobertura-final.txt` |
| `pnpm duplicados` | 0 | 0 clones en los ámbitos configurados. `duplicados.txt` |
| `timeout --kill-after=5s 235s pnpm mutar --mutate 'eval/judge.ts,eval/run.ts,eval/fixtures.ts' --tempDirName tmp_codex/salidas/stryker --cleanTempDir always` | 124 | Prueba inicial verde y 405 de 1115 mutantes registrados antes del corte. `mutar-eval.txt` |
| `pnpm mutar --mutate 'eval/judge.ts:209-241'` con cola local y límites de 110 s y 170 s respectivamente, en temporales del worktree | 124, 124 | El primer intento registró 90 de 111 mutantes. El segundo se cortó después de instrumentar. `mutar-puerta.txt`, `mutar-puerta-final.txt` |
| `pnpm exec tsx eval/cli.ts --bateria v1.2 --replicas 3` con configuración ficticia | 2 | «El prerregistro debe contener una única sección v1.2». `cli-v12-sin-sello.txt` |
| `node herramientas/saber.mjs lint` | 0 | 12 páginas y avisos de topes para CLAUDE.md y DECISIONES.md. `saber-lint.txt` |
| `git diff --check` y `git status --short --branch` | 0 | Diff sin errores de espacios y limitado a los ocho archivos versionados de la lista permitida |

Siguiente paso: auditar el diff, repetir `pnpm verificar` con la cola autorizada y registrar el juez v2 antes de sellar y medir la v1.2.
