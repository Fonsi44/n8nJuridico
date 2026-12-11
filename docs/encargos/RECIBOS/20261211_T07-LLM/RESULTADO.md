# T07-LLM · Proveedor Anthropic y presupuesto

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las rutinas del encargo.
- `superpowers:brainstorming` y `superpowers:writing-plans` para comprobar el diseño y la secuencia TDD ya aprobados en la Tarea 7. El encargo fijaba el contrato, el alcance y la ejecución directa.
- `claude-api` para contrastar la petición con las referencias locales y la forma de las respuestas con las declaraciones instaladas del SDK 1.19.0.
- `superpowers:test-driven-development` para ejecutar los tests con los módulos ausentes y después con la implementación.
- `superpowers:systematic-debugging` para diagnosticar el tipo más estrecho del esquema en el SDK y el `NODE_ENV` obligatorio que añade Next.js a `ProcessEnv`.
- `superpowers:verification-before-completion` y `cierre-de-sesion` para revisar los resultados, acotar los cambios y dejar este recibo.

## Bloqueado

- La comprobación de la Tarea 7 bloquea cuando el saldo consumido ya alcanza el límite. Una petición admitida con saldo positivo puede costar más que ese saldo. La cola serializa llamadas que comparten una instancia de `SpendStore` en el mismo proceso. Una garantía absoluta requiere una cota por petición que cubra todas las tarifas aplicables y una reserva coordinada entre procesos, o un límite equivalente comprobado en el proveedor. En particular, el contrato de configuración suministra la tarifa de Haiku hasta 100K de prompt.
- La integración de `llm_spend` quedó saltada por falta de `DATABASE_URL`. La prueba del almacén sí ejercitó, con el driver simulado, los parámetros de inserción y la conversión del agregado PostgreSQL a número.

## Cambiado

- `src/llm/provider.ts` valida proveedor, modelo, tarifas, presupuesto y usos del advisor y permite inyectar el cliente.
- `src/llm/anthropic.ts` construye la petición, comprueba el gasto previo y registra el consumo antes de entregar texto o propagar una negativa.
- `src/llm/budget.ts` calcula el coste y aporta almacenes PostgreSQL y en memoria.
- `src/llm/fake.ts` implementa un proveedor de pruebas con respuesta determinada por un guion.
- `tests/llm/provider.test.ts` comprueba la configuración, las peticiones, los errores, el gasto y las llamadas concurrentes con Anthropic simulado.
- `tests/llm/budget.test.ts` comprueba el cálculo y ambos almacenes sin conectar a la base.
- `tests/integration/spend.db.test.ts` comprueba dos inserciones y su suma con una tabla temporal de PostgreSQL.
- `.env.example` añade solo las dos variables opcionales de caché.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo, las salidas y los temporales de verificación.

## Encontrado

- Se aplicó D9 y D12 a `LLM_MODEL`. Haiku es el ejecutor del chat. La beta se activa solo bajo las tres condiciones solicitadas. Con la beta habilitada se exigen los precios propios y se contabiliza cada iteración `advisor_message` declarada por el SDK. Un resultado de herramienta con error permite devolver el texto disponible.
- PostgreSQL guarda euros con seis decimales. El cargo se redondea hacia arriba a esa precisión para que los importes pequeños no desaparezcan del total. Los tokens de entrada y salida se guardan tal como vienen en `usage`.
- El SDK real se construye con reintentos automáticos desactivados. Si falla el registro posterior, las llamadas que comparten el almacén quedan bloqueadas durante la vida de esa instancia. Una desconexión que deje el cargo del proveedor en estado incierto o un reinicio después de un cargo sin asentar requieren conciliación.
- El tipo público de `jsonSchema` es `object`. Una aserción al tipo de esquema del SDK conserva la referencia al objeto que se entrega al SDK.
- La cola de verificación se ejecutó dentro de `tmp_codex/salidas/` para respetar el alcance de escritura. Mantiene el supervisor y el control de recursos de `pesado.mjs`, con su directorio de turnos aislado de la cola habitual. El módulo temporal de Node solo cambia la ruta de informes de cobertura.
- `pjm search 'Haiku 5.5'` confirmó la decisión posterior con el advisor apagado por defecto. El aviso obsoleto de `pjm brief` sobre `src/llm` correspondía al árbol previo al encargo. `pjm precheck` no encontró avisos para el proveedor.
- Los tests de Anthropic usaron clientes inyectados. La prueba de reintentos construyó el SDK con un valor sintético e interceptó su método HTTP antes de cualquier envío.

## Órdenes ejecutadas

| Orden | Código y resultado |
| --- | --- |
| `git status --short --branch` y lecturas acotadas de `AGENTS.md`, `docs/README.md`, la Tarea 7, D3/D9/D12, `plataforma-claude.md`, migración, configuración, skills y SDK | 0 al localizar los documentos y las declaraciones. La búsqueda inicial del título «Tarea 7» salió a 1 porque el encabezado dice «Task 7». |
| `pjm brief` y `pjm search 'T07 LLM Anthropic'` desde el repo principal | 0. La búsqueda inicial salió sin coincidencias. |
| `pjm search 'Haiku 5.5'` y `pjm precheck src/llm/provider.ts` desde el repo principal | 0. Decisión recuperada y precheck sin avisos. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0. pnpm 12.8.1. [Salida](salidas/install.txt). |
| `pnpm test tests/llm` en rojo | 1. Dos suites fallaron al importar el módulo de presupuesto aún ausente. [Salida](salidas/llm-rojo.txt). |
| `pnpm test tests/llm` en verde | 0. Primera tanda con 44 pruebas. Tandas posteriores con 49 y 52. [Salida final](salidas/llm-verde.txt). |
| `pnpm test tests/integration/spend.db.test.ts` | 0. Una prueba saltada por falta de `DATABASE_URL`. [Salida](salidas/spend-db.txt). |
| `pnpm typecheck` | 2 en el primer intento. 0 tras ajustar los tipos de esquema y entorno. [Salida final](salidas/typecheck.txt). |
| `pnpm lint` | 0. ESLint mostró su aviso de directorio `pages` ausente. [Salida](salidas/lint.txt). |
| `node herramientas/saber.mjs lint` | 0. Once páginas válidas. Aviso de umbral del 80 % en `DECISIONES.md` (26 de 30 filas). [Salida](salidas/saber-lint.txt). |
| `pnpm exec stryker run --help` | 0. Confirmó las opciones para alojar los temporales en `tmp_codex`. |
| `pnpm verificar --tempDirName tmp_codex/salidas/stryker --cleanTempDir always` | 0 en ambas ejecuciones. La final registró 247 pruebas aprobadas y 2 saltadas, 0 clones y 100 % de líneas y 98,55 % de ramas cubiertas en `src/llm/`. Stryker obtuvo 93,78 % global y 96,12 % en `src/llm/` (124 mutantes eliminados y 5 supervivientes). La primera ejecución registró 92,66 % global y 90,70 % en `src/llm/`. [Salida final](salidas/verificar.txt) · [Primera salida](salidas/verificar-inicial.txt). |
| `git diff --check` y `git status --short --untracked-files=all` | 0. La comparación con la lista de alcance y la revisión de espacios y cabeceras comprobaron los ocho archivos versionables permitidos. |

La verificación se ejecutó con esta orden desde el worktree.

```sh
TMPDIR="$PWD/tmp_codex" N8N_PESADO_DIR="$PWD/tmp_codex/salidas/cola" \
  NODE_OPTIONS="--import=$PWD/tmp_codex/salidas/verificar-reportes.mjs" \
  env -u ANTHROPIC_API_KEY -u DATABASE_URL -u N8N_LIVE timeout 285 \
  pnpm verificar --tempDirName tmp_codex/salidas/stryker --cleanTempDir always \
  > tmp_codex/salidas/verificar.txt 2>&1
```

Siguiente paso: ejecutar la integración de PostgreSQL en coordinación y acordar la garantía del límite antes de activar la API con dinero real.
