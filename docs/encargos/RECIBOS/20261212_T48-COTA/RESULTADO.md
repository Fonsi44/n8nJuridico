# T48-COTA · Reapertura

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills y respetar los límites del encargo.
- `superpowers:systematic-debugging` para seguir la causa del error hasta el informe y reproducir los reintentos del BOE tras un corte de búsqueda.
- `superpowers:brainstorming` para contrastar el alcance de la etapa parcial y la reserva de gasto con el diseño ya fijado en la reapertura.
- `superpowers:test-driven-development` para reproducir los fallos con dobles antes de modificar el evaluador y el pipeline.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la cobertura y las mutaciones focales.
- `cierre-de-sesion` para revisar el alcance del diff, ejecutar el lint documental y entregar este recibo al coordinador.

## Bloqueado

Ningún bloqueo para la entrega. El cableado del contador se verificó con el SDK simulado y los tests de integración usaron el Postgres Docker del proyecto.

## Cambiado

- `eval/run.ts` aplica el límite de 95.000 tokens, emite causas de corte, estima el lote, detiene réplicas inválidas y genera los informes parciales de búsqueda.
- `eval/cli.ts` inyecta `messages.countTokens` con las credenciales, modelo, sistema, mensajes y configuración de salida del proveedor, y expone la etapa y la estimación en la salida de consola.
- `src/pipeline/run.ts` añade `{ sitio: 'gasto', clase: 'presupuesto_agotado', estadoHttp: null }` a la abstención del presupuesto, dentro de `abstainOnError`.
- `tests/eval/run.test.ts` cubre los límites de bytes y tokens, las causas en JSON, la parada del lote y los informes de búsqueda, incluidos los fallos del contador.
- `tests/eval/cli.test.ts` comprueba el cableado de búsqueda y el contenido de la llamada al contador con un SDK simulado.
- `tests/pipeline/run.test.ts` comprueba que la abstención de presupuesto conserva su causa.
- `tmp_codex/RESULTADO.md` recoge el resultado y referencia los logs y configuraciones de `tmp_codex/salidas/`.

## Encontrado

- La estimación serializada decide si se consulta el contador. Hasta 95.000 bytes se omite la consulta. Para entradas mayores se admite un recuento de 95.000 tokens y se rechaza desde 95.001. Un error o un recuento no válido se informa como `contador_tokens`.
- Los sitios del evaluador reutilizan el campo de diagnóstico de T43. La adaptación de tipo queda localizada en `falloModeloEval`.
- La etapa parcial recorre el banco sellado sin el juez ni sus controles de adjudicación. El planificador puede usar el proveedor. Cada corte posterior conserva `kind`, `candidatas` e `intentos`. Cada informe `*-busqueda-rN.json` marca `etapaParcial: true`, cuenta las peticiones grandes rechazadas y guarda el recuento por caso cuando está disponible.
- La validez parcial excluye `etapa_busqueda` del 2 % e incluye los fallos del contador. Una etapa válida devuelve código 0 con las etiquetas de aprobación en falso. Los cortes de la etapa y del contador son terminales para ese caso, incluso si hubo un fallo transitorio del BOE durante la búsqueda. La prueba reproduce esa precedencia en ambos modos. Los cortes duros del BOE siguen deteniendo el lote.
- El corte de entrada del evaluador precede a la llamada facturada. La estimación previa usa 95.000 tokens por llamada posterior al planificador y el proveedor conserva la reserva por llamada. En búsqueda se presupuesta solo planificación.
- La cota de **v1.1 en vivo, 105 casos**, se obtuvo localmente con el estimador del evaluador y un conector inerte. Tarifas usadas en €/Mtoks de entrada, lectura de caché, escritura de caché y salida, respectivamente, 0,10 / 0,01 / 0,125 / 0,50. Implicación desactivada en ambos brazos.

| Configuración | Cota por réplica | Cota máxima por caso |
| --- | ---: | ---: |
| Con verificador | **3,618534 €** | 0,034650 € |
| Sin verificador | **2,319159 €** | 0,022275 € |

## Órdenes ejecutadas

Las ejecuciones usaron `TMPDIR="$PWD/tmp_codex"` y `N8N_LIVE=0`. Las pruebas con base de datos usaron el Postgres Docker del proyecto en `127.0.0.1:5433` y los esquemas propios de los tests. El archivo `reapertura-salidas.mjs` redirige los artefactos de cobertura y compilación a `tmp_codex/salidas/`.

| Orden o comprobación | rc | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search T48-COTA`, `pjm precheck eval/run.ts` desde el repo principal | 0 / 0 / 0 | Sin coincidencia específica. Aviso de frecuencia de cambios en `eval/run.ts`. |
| `GIT_DIR=/nonexistent pnpm exec vitest run tests/eval/run.test.ts tests/pipeline/run.test.ts -t '95.000\|contador_tokens\|primera réplica inválida\|búsqueda completa\|etapas desconocidas\|presupuesto agotado conserva'` antes del cambio | 1 | Siete fallos esperados por la cota anterior, la falta del contador y sus causas, el lote que continuaba, la etapa ausente y la falta de causa de presupuesto. Log `reapertura-rojo.txt`. |
| `GIT_DIR=/nonexistent pnpm exec vitest run tests/eval/run.test.ts -t 'búsqueda completa'` antes de resolver el reintento | 1 | Seis reintentos indebidos al registrar simultáneamente un fallo transitorio del BOE y un corte de búsqueda. Log `reapertura-rojo-reintento.txt`. |
| `GIT_DIR=/nonexistent pnpm exec vitest run tests/eval/run.test.ts -t 'fallo del contador en evaluación completa'` antes de resolver la atribución | 1 | Un fallo de contador en evaluación completa se reintentaba dos veces por la marca transitoria del BOE. Log `reapertura-rojo-contador.txt`. |
| `GIT_DIR=/nonexistent pnpm exec vitest run --maxWorkers=4 tests/eval tests/pipeline` | 0 | 18 archivos y 424 pruebas aprobadas. Log `reapertura-area-final.txt`. |
| `pnpm typecheck` | 0 | `tsc --noEmit` sin diagnósticos. Log `reapertura-typecheck-final.txt`. |
| `pnpm lint` | 0 | ESLint sin errores ni avisos. Log `reapertura-lint-final.txt`. |
| `pnpm verificar --sin-mutantes` | 0 | 42 archivos, 855 pruebas, ramas 97,94 %, líneas 99,93 %, cero clones. Log `reapertura-verificar-final.txt`. |
| Repetición intermedia de `pnpm verificar --sin-mutantes` | 124 | Agotó su turno de espera mientras corría Stryker. La repetición posterior salió a 0. Log `reapertura-verificar-cola.txt`. |
| Primer Stryker focal con el directorio de tests configurado | 1 | No descubrió pruebas. Log `reapertura-stryker.txt`. |
| Segundo Stryker focal con dos archivos de pruebas explícitos y la cola | 124 | Un proceso de tests; expiró antes del informe. Log `reapertura-stryker-final.txt`. |
| `GIT_DIR=/nonexistent pnpm exec stryker run tmp_codex/salidas/reapertura-stryker-medir.json --concurrency 12` | 124 | Seis procesos de tests en `threads`; expiró antes del informe. Log `reapertura-stryker-medicion.txt`. |
| `GIT_DIR=/nonexistent pnpm exec stryker run tmp_codex/salidas/reapertura-stryker-vm.json --concurrency 12` | 124 | Expiró antes del informe. Log `reapertura-stryker-vm.txt`. |
| `GIT_DIR=/nonexistent pnpm exec stryker run tmp_codex/salidas/reapertura-stryker-instrumento.json --concurrency 1` | 0 | Instrumentó solo `eval/run.ts` y enumeró 925 mutantes. Es el control de cobertura de las tandas. |
| `GIT_DIR=/nonexistent pnpm exec stryker run tmp_codex/salidas/reapertura-mutantes-config-N.json --concurrency 8`, siete tandas | 0 en las siete tandas | 64, 114, 145, 131, 173, 156 y 142 mutantes. Los siete informes JSON son disjuntos y suman los 925 mutantes instrumentados. El umbral del archivo se aplica al cómputo conjunto. Logs `reapertura-mutantes-N.txt`. |
| `python3 tmp_codex/salidas/reapertura-puntuacion.py` | 0 | **87,27 %** en `eval/run.ts` (521/597). Stryker detectó 517 por tests y 4 por timeout, dejó 72 supervivientes y 4 sin cobertura y clasificó 328 como errores de compilación. Log `reapertura-puntuacion.txt`. |
| `GIT_DIR=/nonexistent pnpm exec tsx tmp_codex/salidas/reapertura-estimar.mts` | 0 | 105 casos sellados, cero consultas BOE y cero respuestas. Log `reapertura-estimacion-final.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos previos por los topes de `CLAUDE.md` y `docs/DECISIONES.md`. |
| `git diff --check` | 0 | Sin errores de espacios en el diff. |

Siguiente paso: auditar el diff y usar la etapa de búsqueda para medir los cortes antes de decidir sobre una réplica de pago.
