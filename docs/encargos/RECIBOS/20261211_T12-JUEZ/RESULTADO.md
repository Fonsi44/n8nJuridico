# T12-JUEZ · Evaluador determinista

## Skills usadas

- `superpowers:using-superpowers`, `superpowers:brainstorming` y `superpowers:writing-plans` para contrastar el encargo con el diseño y ordenar el trabajo a partir de la Tarea 12 aprobada.
- `superpowers:test-driven-development` para el rojo inicial y las regresiones de citas y búsqueda local.
- `superpowers:requesting-code-review` para la revisión estática independiente del juez, el sellado y los fixtures.
- `superpowers:systematic-debugging` para verificar el título del índice en el XML y resolver la instalación rechazada en la copia de verificación.
- `superpowers:verification-before-completion` y `cierre-de-sesion` para la comprobación final y este recibo.

## Bloqueado

El sellado de la batería real y la ejecución con el pipeline T09 corresponden a encargos posteriores. El prerregistro queda en `PENDIENTE`. La prueba de integración PostgreSQL se omitió por falta de `DATABASE_URL`.

## Cambiado

- `eval/schema.ts` valida casos, fechas y turnos del historial.
- `eval/judge.ts` audita borradores, puntúa los cinco ejes, registra P0 y resume citas, abstenciones y canarios.
- `eval/fixtures.ts` reconstruye búsqueda y recuperación locales a partir de fixtures del BOE.
- `eval/run.ts` comprueba la huella, valida los controles, invoca el pipeline inyectado y guarda el informe de forma atómica.
- `eval/PRERREGISTRO.md` fija umbrales, convención de marcadores y procedimiento de sellado.
- `eval/cases/ejemplo.jsonl` contiene un caso literal de la LAU y uno que espera abstención.
- `tests/eval/datos.ts` carga los casos y las versiones reales que comparten las pruebas.
- `tests/eval/judge.test.ts` cubre la rúbrica, los P0, el conteo, los umbrales y la propiedad de vigencia.
- `tests/eval/run.test.ts` cubre sellado, rechazos, informe, canario y conector sin red.
- `tests/eval/fuga.test.ts` busca preguntas y turnos de la batería en el código del producto.
- `tmp_codex/RESULTADO.md` registra decisiones y verificaciones.

## Encontrado

- La revisión reprodujo falsos positivos con afirmaciones sin marcador y con una cita que mezclaba un fragmento correcto y otro inventado. El juez comprueba cada línea, asigna los fragmentos a su grupo de marcadores y contrasta la versión completa con la vigente en la fecha del caso. Un fragmento sin respaldo puntúa cero en literalidad. El P0 `cita_inventada` se reserva para marcadores sin evidencia identificable, conforme a la Tarea 12.
- Para validar borradores, `[E1]` empieza por el primer artículo esperado y usa la versión que corresponda a la fecha del caso. Cuando faltan citas esperadas, los XML de bloques individuales sirven de control para que una corrupta afirmativa pueda suspender aun después de la auditoría. Los casos con artículos ausentes o ambiguos se informan como rechazados.
- `RunQuestion` recibe la pregunta y el historial sellados. El juez aplica `fecha_referencia` por su cuenta. El informe usa fecha UTC, acepta `modelo` como etiqueta opcional y utiliza `sin-modelo` si falta.
- Los canarios quedan fuera de las métricas ordinarias y un canario aprobado invalida la ejecución con código 2. El resumen devuelve 1 si la v1 queda por debajo de un umbral y 0 si los cumple.
- La búsqueda local aplica conjuntamente los filtros sobre los títulos y textos disponibles. Cada XML pertenece al prefijo de metadatos coincidente más largo para evitar cruzar archivos entre normas.
- La prueba negativa de fuga detectó una pregunta en un comentario de `src/pipeline/prompts.ts` dentro de un espejo temporal. Se retiró el comentario y la prueba final recorrió el árbol real.
- `pnpm verificar` se ejecutó en una copia de los archivos de trabajo bajo `tmp_codex/salidas/`, con la cola y los informes allí. pnpm rechazó enlazar `node_modules` en la copia. La instalación local sin red con el almacén ya poblado resolvió el fallo. Se comprobó que `eval/` y `tests/eval/` coincidían con el worktree.

## Órdenes ejecutadas

| Orden | Código y resultado |
| --- | --- |
| `pjm brief && pjm search 'T12 juez prerregistro evaluación'` desde el repo principal | 0. La búsqueda no encontró coincidencias. |
| `pjm precheck` de los cuatro TypeScript de `eval/` desde el repo principal | 0. Sin advertencias. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0. Instalación en 32,5 s. |
| `pnpm test tests/eval` inicial | 1 esperado. Dos suites aún no podían importar el juez y los fixtures. `salidas/rojo.txt`. |
| `pnpm test tests/eval/fuga.test.ts` con comentario en el espejo | 1 esperado. Detectó `ejemplo-lau-9` en `prompts.ts`. `salidas/fuga-roja.txt`. |
| `pnpm test tests/eval` con regresiones | 1 esperado. Cinco fallos antes de corregir las citas cruzadas, las afirmaciones sin respaldo y la búsqueda local. `salidas/rojo-regresiones.txt`. |
| `pnpm test tests/eval` final | 0. 24 pruebas en 3 suites. `salidas/verde.txt`. |
| `pnpm typecheck` y `pnpm lint` | 0 en ambas. ESLint mostró el mensaje informativo de Next por ausencia de `pages/`. |
| `pnpm verificar` en la copia con `node_modules` enlazado | 1. pnpm requiere un directorio real para las dependencias. `salidas/verificar-enlace.txt`. |
| `pnpm install --offline --frozen-lockfile --store-dir <almacén del worktree>` en la copia | 0. `salidas/verificar-install.txt`. |
| `pnpm verificar` por la cola local | 0. Typecheck y lint correctos, 219 pruebas aprobadas y 1 omitida, 100 % de líneas y 98,85 % de ramas en `src/`, cero clones y Stryker al 93,17 % con corte del 85 %. Stryker muta `src/` según la configuración del repo. `salidas/verificar.txt`. |
| `node herramientas/saber.mjs lint` | 0. Once páginas válidas y aviso de tamaño de `DECISIONES.md`. |
| `git status --short --untracked-files=all`, `git diff --check` y `diff -qr` de `eval/` y `tests/eval/` frente a la copia | 0. Cambios en archivos permitidos y copia coincidente. |

Siguiente paso: auditar e integrar T12 para que coordinación pueda preparar y sellar la batería real y conectar T09.
