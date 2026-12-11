# T13-VERIFICADOR

## Skills usadas

- `superpowers:using-superpowers`, `superpowers:brainstorming` y `superpowers:writing-plans`. Revisé el diseño del encargo y organicé el trabajo en pruebas, implementación y comprobación dentro de los archivos autorizados.
- `superpowers:test-driven-development`. Ejecuté primero las pruebas nuevas en rojo y después comprobé el verde con el proveedor falso.
- `superpowers:systematic-debugging`. Aislé el fallo de permisos de la cola y resolví los fallos de tipado y complejidad de las pruebas.
- `superpowers:requesting-code-review`. Un subagente hizo una revisión independiente del diff sin editarlo y dio un dictamen favorable con dos observaciones recogidas abajo.
- `superpowers:verification-before-completion` y `cierre-de-sesion`. Verifiqué el diff y los códigos de salida y cerré con este recibo.

## Bloqueado

- `pnpm verificar` salió a 1 en ambos intentos por `EPERM` al crear el ticket en `/Users/fonsi/.cache/n8njuridico/pesado/`, antes de admitir el trabajo. La consulta de estado de la cola funcionó, pero el sandbox de este encargo carece de escritura en esa ruta. Cobertura y mutaciones quedan pendientes. Puntuación Stryker de `src/pipeline/verificador.ts` **sin medir**.
- El coordinador tiene pendiente cablear `leerVerificador(env)` en `eval/cli.ts` y medir `off` y `on` sobre la misma batería sellada. La evaluación quedó fuera de este encargo.

## Cambiado

- `src/pipeline/verificador.ts` incorpora el prompt fijo, el esquema estricto, el parseo seguro y la selección renumerada de evidencia.
- `src/pipeline/run.ts` activa el paso opcional tras vigencia y devuelve `sin_evidencia` si el veredicto es negativo.
- `src/server/deps.ts` exporta `leerVerificador(env)`, valida la opción al montar el servidor y la pasa al pipeline.
- `.env.example` añade `VERIFICADOR=off`.
- `tests/pipeline/verificador.test.ts` cubre el esquema, las opciones de salida y la llamada estructurada.
- `tests/pipeline/run.test.ts` cubre la abstención, el filtrado, la redacción y la propiedad con fast-check. Conserva la prueba original de las dos llamadas por defecto.
- `tests/server/deps.test.ts` prueba activación, valor por defecto y rechazo de valores inválidos al cargar la configuración.
- `tmp_codex/RESULTADO.md` reúne la entrega y los resultados de verificación.
- `tmp_codex/salidas/` conserva los registros de instalación, pruebas y comprobaciones.

## Encontrado

- El verificador recibe la pregunta autónoma del plan, igual que el redactor. Conserva el orden original de la evidencia seleccionada, descarta referencias inexistentes y renumera sin modificar la entrada. Un veredicto afirmativo sin referencias válidas o una salida inválida conserva toda la evidencia para redacción y auditoría.
- `drafting` se emite al entrar en redacción. Un veredicto negativo devuelve la abstención específica antes de ese evento.
- Una consulta exitosa con el verificador activo hace tres llamadas en el recorrido nominal. Si el primer plan es inválido, el reintento existente del planificador puede elevar a cuatro. Lo mantuve para conservar el comportamiento del planificador al comparar ambos modos.
- Si el proveedor lanza `LlmRefusalError` durante la verificación, el tratamiento general existente lo convierte en una abstención `auditoria` cuyo mensaje atribuye el rechazo a la redacción. El respaldo con toda la evidencia se aplica cuando el proveedor devuelve una salida inválida.
- El lint documental advierte que `docs/DECISIONES.md` tiene 27 de las 30 filas permitidas. Las comprobaciones usaron proveedores falsos y datos locales.

## Órdenes ejecutadas

Para los comandos que generan temporales se usó `TMPDIR="$PWD/tmp_codex"`. Los registros enlazados están en `tmp_codex/salidas/`.

| Orden | Código | Resultado |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'verificador'`, `pjm precheck` sobre los tres archivos de producción desde el repo principal | 0 cada una | Sin alertas en el precheck ni coincidencias en la búsqueda. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | 643 paquetes con pnpm 12.8.1. [Detalle](salidas/install.txt) |
| `N8N_LIVE=0 pnpm test tests/pipeline tests/server` en rojo | 1 | Faltaban el nuevo módulo y la lectura de configuración. El pipeline llegaba al redactor en lugar de verificar la evidencia. [Detalle](salidas/tdd-rojo.txt) |
| `N8N_LIVE=0 pnpm test tests/pipeline tests/server` en verde inicial y final | 0 en ambos | 111 pruebas en 8 archivos. [Detalle final](salidas/test-final.txt) |
| `pnpm verificar` en la cola común | 1 en ambos | El sandbox denegó la creación del ticket. [Detalle](salidas/verificar-final.txt) |
| `node herramientas/pesado.mjs estado` | 0 | La cola común pudo leerse. [Detalle](salidas/cola-estado.txt) |
| `pnpm exec tsc --noEmit --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` | 2 inicial, 0 final | Corregido el entorno de prueba para incluir `NODE_ENV`. [Detalle inicial](salidas/typecheck-inicial.txt) |
| `pnpm lint` | 1 inicial, 0 final | Corregida una prueba que superaba la complejidad de 10. [Detalle inicial](salidas/lint-inicial.txt) |
| `pnpm duplicados` | 0 | Cero clones detectados. [Detalle](salidas/duplicados.txt) |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas válidas. [Detalle](salidas/saber-lint.txt) |
| `git diff --check`, `git status --short --untracked-files=all`, `git diff --stat` | 0 cada una | Diff sin errores de espacios y archivos del producto dentro del alcance. |

Siguiente paso: ejecutar `pnpm verificar` con escritura en la cola común, registrar la puntuación de Stryker y cablear la opción en la CLI de evaluación para comparar `off` y `on`.
