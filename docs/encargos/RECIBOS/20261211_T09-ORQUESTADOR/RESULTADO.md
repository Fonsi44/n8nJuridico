# T09-ORQUESTADOR · Resultado

La implementación está en el worktree `codex/orquestador`, sobre `de021cd2b686d262270e94a055f96990815abbe9`. Pasaron las 62 pruebas del pipeline y 309 pruebas del repositorio. La aceptación de `pnpm verificar` quedó pendiente por el acceso a la cola común.

## Skills usadas

- `superpowers:using-superpowers`, `superpowers:brainstorming` y `superpowers:executing-plans` para aplicar el diseño y los pasos ya aprobados del encargo.
- `superpowers:using-git-worktrees` para comprobar el aislamiento del worktree asignado y verificar el alcance.
- `superpowers:test-driven-development` para reproducir primero la falta de los módulos y después el fallo cuando el planificador cambiaba un número de artículo explícito.
- `superpowers:systematic-debugging` para aislar el fallo del ticket de la cola y rastrear la diferencia entre el artículo preguntado y el reformulado.
- `superpowers:verification-before-completion` para repetir las comprobaciones con el código final y dejar constancia de sus límites.
- `cierre-de-sesion` para revisar la documentación y dejar este recibo al coordinador.

## Bloqueado

- `pnpm verificar` salió con código 1 en ambos intentos. El sandbox devolvió `EPERM` al crear el ticket en `/Users/fonsi/.cache/n8njuridico/pesado/`, antes de admitir el trabajo. La consulta de estado de la cola sí funcionó. [Salida final](salidas/verificar-final.txt) · [Estado de la cola](salidas/cola-estado.txt)
- Cobertura v8 y Stryker quedaron sin ejecutar por la denegación. Puntuación de Stryker de `run.ts` y `select.ts` sin medir. Se mantuvo la cola común y se ejecutaron aparte las comprobaciones que ofrece el repositorio sin cola.
- La suite ordinaria omitió dos pruebas que requieren `DATABASE_URL`. Los tests del pipeline usaron un LLM falso y fixtures del BOE.

## Cambiado

- `src/pipeline/run.ts` implementa el plan con reintento, las búsquedas acotadas, la recuperación y comprobación de vigencia, la auditoría y las abstenciones, con los tipos públicos del contrato.
- `src/pipeline/select.ts` selecciona por número explícito o puntúa la redacción aplicable por términos distintos, con desempate por orden de la norma.
- `tests/pipeline/run.test.ts` prueba el flujo, las llamadas y los errores con fixtures locales, incluida la propiedad de que el orquestador siempre devuelve un resultado con texto arbitrario del LLM.
- `tests/pipeline/select.test.ts` prueba artículos numerados y con sufijo, límites, exclusiones, puntuación y desempates temporales.
- `tmp_codex/RESULTADO.md` reúne las comprobaciones y la limitación de la cola.
- `tmp_codex/salidas/*` guarda las salidas y el auxiliar que dirige los informes al directorio permitido.

## Encontrado

- El número explícito de la consulta tiene prioridad si el planificador lo cambia. En una repregunta sin número explícito, se toma el de la reformulación cuando existe.
- El tope de evidencia se aplica al total de versiones ofrecidas al redactor. Las evidencias devueltas y los avisos de actualización se obtienen de las citas de las líneas aprobadas. La actualización conserva el valor de `fechaActualizacion` de la ficha oficial.
- Una búsqueda que devuelve cero resultados cuenta como consulta disponible. Los fallos de disponibilidad se toleran entre búsquedas y dan `fuente_no_disponible` cuando todas fallan. Un fallo posterior al consultar los detalles entra en la salida genérica del encargo.
- La rutina pura de vigencia por bloque es privada en T2. La selección reproduce sus desempates por publicación, identificador y texto para puntuar la misma redacción y utiliza `resolveVigencia` con los metadatos completos al preparar la evidencia. La primera detección de duplicados señaló el comparador y la comprobación final dio cero clones.
- Los tres avisos se copiaron como texto visible, incluida la frase sobre última actualización del primero. `contrato.ts` conserva su contenido y la comprobación de alcance solo muestra los cuatro archivos de código y pruebas autorizados.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'orquestador runQuestion T09'` y `pjm precheck src/pipeline/run.ts`, desde el repo principal | 0 cada una | Sin coincidencias para T09 ni advertencias en el precheck. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. [Salida](salidas/install.txt) |
| `pnpm test tests/pipeline`, rojo inicial | 1 | Los dos módulos nuevos eran inexistentes. Las 33 pruebas previas pasaron. [Salida](salidas/pipeline-rojo.txt) |
| `pnpm test tests/pipeline`, primer verde | 0 | 59 pruebas aprobadas. [Salida](salidas/pipeline-verde.txt) |
| `pnpm test tests/pipeline`, rojo de regresión | 1 | El número cambiado por el planificador causó una abstención en vez de seleccionar el a9 pedido. [Salida](salidas/pipeline-regresion-rojo.txt) |
| `pnpm test tests/pipeline`, final | 0 | 62 pruebas aprobadas en cuatro archivos. [Salida](salidas/pipeline-final.txt) |
| `pnpm test`, sin credenciales ni pruebas en vivo | 0 | 309 pruebas aprobadas y 2 de PostgreSQL omitidas. [Salida](salidas/tests-final.txt) |
| `pnpm typecheck` | 0 en ambas ejecuciones | TypeScript pasó. [Salida final](salidas/typecheck-final.txt) |
| `pnpm lint` | 0 en ambas ejecuciones | ESLint pasó, con mensaje informativo de Next sobre el directorio `pages`. [Salida final](salidas/lint-final.txt) |
| `pnpm duplicados` | 0 en ambas ejecuciones | Un clon en la primera ejecución y ninguno en la final. [Salida final](salidas/duplicados-final.txt) |
| `node herramientas/saber.mjs lint` | 0 en ambas ejecuciones | 11 páginas, con aviso de 26 de 30 filas en `DECISIONES.md`. [Salida final](salidas/saber-final.txt) |
| `node herramientas/pesado.mjs estado` | 0 | La cola común pudo leerse y tenía un trabajo activo. [Salida](salidas/cola-estado.txt) |
| `pnpm verificar --tempDirName tmp_codex/salidas/stryker --cleanTempDir always` | 1 en ambas ejecuciones | `EPERM` al crear el ticket de la cola común. `TMPDIR` apuntó a `tmp_codex`. [Primer intento](salidas/verificar.txt) · [Segundo intento](salidas/verificar-final.txt) |
| `git status --short`, inspección de `HEAD` y revisión de `contrato.ts`, espacios y patrones prohibidos | 0 para la comprobación final | Alcance de cuatro archivos autorizados, cabeceras presentes, contrato intacto y sin patrones prohibidos. `git diff --no-index --check` devuelve 1 al comparar cada archivo nuevo con `/dev/null`, sin diagnósticos. [Salida](salidas/alcance.txt) |

Siguiente paso: ejecutar `pnpm verificar` desde el entorno del coordinador con acceso de escritura a la cola común y registrar la cobertura y las puntuaciones de Stryker.
