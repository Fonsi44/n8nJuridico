# T25-IMPLICACION · D31

## Skills usadas

- `superpowers:using-superpowers`: selección de las skills del encargo.
- `superpowers:brainstorming` y `superpowers:writing-plans`: contraste del diseño ya autorizado con los contratos existentes. Secuencia aplicada: rojo, filtro tras la auditoría, cableado del interruptor y verificación.
- `superpowers:test-driven-development`: reproducción local de la contradicción T16, pruebas de configuración, propiedad de índices y regresión del esquema antes de sus cambios.
- `claude-api`: comprobación local del contrato de salida estructurada y del adaptador SDK que ya usa el repositorio.
- `superpowers:verification-before-completion`: revisión del diff y contraste de códigos de salida con los registros de prueba.
- `cierre-de-sesion`: lint del conocimiento y recibo para la coordinación.

### Puntos de aceptación

| Punto | Prueba | Implementación |
|---|---|---|
| 1. Evalúa frases con sus citas literales y retira conclusiones que el modelo marca como falsas | Contradicción de T16 y orden de llamadas en `tests/pipeline/run.test.ts:268`. Contenido exacto enviado y un rechazo por exceder la cita en `tests/pipeline/run.test.ts:290`. | `src/pipeline/implicacion.ts:6`, `:38`; `src/pipeline/run.ts:183`. |
| 1. Una salida inválida retira todas las frases | Casos de JSON roto, tipo incorrecto y listas incompletas, duplicadas o con índices ajenos en `tests/pipeline/run.test.ts:317`. Propiedad fast-check sobre conjuntos de índices inválidos en `tests/pipeline/run.test.ts:332`. | `src/pipeline/implicacion.ts:15`, `:28`, `:47`. |
| 2. Ejecuta la comprobación tras la auditoría, recompone texto y evidencias, y aplica la abstención | Retirada total con umbral 1 en `tests/pipeline/run.test.ts:268`. Igualdad y exceso del umbral acumulado, orden original y ausencia de la frase retirada en el resultado en `tests/pipeline/run.test.ts:290`. Abstención estructural sin llamada adicional en `tests/pipeline/run.test.ts:350`. | `src/pipeline/run.ts:176`, `:195`, `:248`. |
| 3. Activación explícita desde el entorno | Opt-in del pipeline en `tests/pipeline/run.test.ts:268` y omisión con `false` o ausente en `tests/pipeline/run.test.ts:344`. Configuración inválida al montar y tabla `on/off/ausente` en `tests/server/deps.test.ts:58`, `:63`. | `src/pipeline/run.ts:24`, `:181`; `src/server/deps.ts:44`, `:64`; `.env.example:17`. |
| 4. Esfuerzo `low`, JSON estructurado y salida acotada | Petición al proveedor simulado en `tests/pipeline/run.test.ts:277`. | `src/pipeline/implicacion.ts:19`, `:40`. |

## Bloqueado

- La puerta de mutación global superó el tiempo disponible por orden. `pnpm verificar` pasó typecheck, ESLint, cobertura y duplicados. Stryker llegó a 1181 de 2990 mutantes antes del corte de 270 s y estimaba unos 9 min adicionales. La cola aislada funcionó dentro del worktree.

## Cambiado

- `src/pipeline/implicacion.ts` incorpora el prompt, el esquema y la comprobación de que la salida clasifica exactamente los índices enviados.
- `src/pipeline/run.ts` invoca el filtro tras la auditoría y recompone el resultado a partir de las frases conservadas.
- `src/server/deps.ts` interpreta `IMPLICACION` y la pasa al orquestador.
- `.env.example` declara `IMPLICACION=off`.
- `tests/pipeline/run.test.ts` reproduce la contradicción y cubre el filtro, el umbral, el esquema y los índices.
- `tests/server/deps.test.ts` cubre el interruptor de entorno y su validación al montar el servidor.
- `tmp_codex/RESULTADO.md` documenta el encargo y `tmp_codex/salidas/` conserva los registros.

## Encontrado

- Apliqué el umbral sobre el borrador original. El numerador acumula las retiradas de ambas comprobaciones y la igualdad con el umbral permite responder cuando queda al menos una frase.
- Los índices son consecutivos sobre las frases aprobadas por la auditoría estructural. Una salida con decisiones desordenadas conserva el orden del borrador. Una salida con cobertura incompleta o duplicada provoca abstención. La llamada usa las citas extraídas por el mismo enlazador que usa el auditor y un máximo de 2000 tokens de salida.
- El contrato de auditoría tipa únicamente motivos de retirada estructurales. Las retiradas por implicación se contabilizan en `failedRatio` y se excluyen del resultado serializado. Los veredictos estructurales siguen disponibles. El cableado de la medición en `eval/` corresponde a la coordinación.
- El generador JSON de Zod añadía `minimum` y `maximum` al tipo entero. El rojo de esquema los reprodujo y se eliminaron del esquema enviado al proveedor, conservando el tipo entero y la validación local.
- La primera mutación focal mostró que el umbral normal podía ocultar la aprobación parcial de una salida con índices inválidos. Reforcé los casos y la propiedad con umbral 1. El caso explícito con dos frases y dos decisiones para el mismo índice eliminó los mutantes que aceptaban una cobertura parcial.
- ProjectMem confirmó D31 y marcó rotación de cambios en `run.ts` y `deps.ts`. Las pruebas ejercitaron el flujo con un proveedor simulado y datos guardados. La tasa de acierto y el coste de Haiku quedan para la medición de D31.

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/`. Las pruebas se ejecutaron con `N8N_LIVE=0`, `TMPDIR` en este worktree y la cola FIFO en `tmp_codex/salidas/cola`.

| Orden | Código | Resultado |
|---|---:|---|
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. |
| `pjm brief`, `pjm search 'implicación'` y `pjm precheck` de los tres archivos de producción desde el repositorio principal | 0 cada uno | D31 confirmado. El primer bucle de precheck devolvió 127 por un nombre especial de variable en zsh. La repetición con el nombre corregido devolvió 0 en los tres prechecks. |
| `pnpm test tests/pipeline/run.test.ts tests/server/deps.test.ts` antes de implementar | 1 | Rojo esperado: 13 fallos. La contradicción e inválidos seguían sirviéndose, el texto conservaba la línea que debía retirarse y faltaba el interruptor. `rojo.txt`. |
| Misma orden con la comprobación del esquema, antes de retirar los límites del entero | 1 | 86 pasaron y falló solo la presencia de `minimum`/`maximum`. `rojo-esquema.txt`. |
| `pnpm test tests/pipeline/run.test.ts tests/server/deps.test.ts` | 0, 0, 124 en espera, 0 final | 87 pasaron en el primer verde y 89 pasaron al cierre. `test-focal-reintento.txt`. |
| `pnpm test tests/pipeline tests/server` | 0, 124 en espera, 0, 124 en espera, 0 final | 174 pasaron inicialmente y 176 pasaron en 8 archivos al cierre. `test-area-reintento.txt`. |
| `pnpm test` | 0, 124 en espera, 0, 0 final | 601 pasaron inicialmente y 603 pasaron en 33 archivos al cierre, con 4 pruebas omitidas. `test-completo-final.txt`. |
| `pnpm exec tsc --noEmit --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` y ESLint sobre los cinco archivos TypeScript tocados | 0 cada uno | Comprobaciones focales. El typecheck y lint generales se repitieron desde `pnpm verificar`. |
| `node herramientas/saber.mjs lint` | 0 | 12 páginas. Avisos por los topes de `CLAUDE.md` y `docs/DECISIONES.md`. |
| `git diff --check` | 0 | Revisión de espacios del diff. |
| `pnpm verificar` en copia temporal con enlace a `node_modules` | 1 | pnpm exigió un directorio real para el hoist. `verificar.txt`. |
| `pnpm install --offline --frozen-lockfile --store-dir <store del worktree>` en la copia temporal | 0 | Instalación real en la copia, usando el almacén local. `install-verificar.txt`. |
| `timeout 270s pnpm verificar` en la copia temporal | 124 | Cobertura de líneas global 99,9 %, 100 % de sentencias, ramas y funciones en los tres archivos de producción tocados, 0 clones. El límite interrumpió la mutación global. `verificar-final.txt`. |
| `pnpm verificar --mutate` acotado a la implementación y el cableado de T25, en la copia temporal | 0 en las dos primeras tandas | 88,14 % inicial y 91,53 % tras el primer refuerzo. `verificar-focal-inicial.txt`, `verificar-focal.txt`. |
| Misma verificación acotada tras incorporar el caso explícito y repetición en turno exclusivo | 1, 0 final | El primer intento agotó los 5 s del test de canarios `tests/eval/run.test.ts:229`. El reintento pasó typecheck, lint, cobertura y duplicados. Stryker dio 94,92 % para el alcance focal y 100 % para los 14 mutantes evaluados de `implicacion.ts`. En el alcance focal quedaron 3 supervivientes y 42 errores de chequeo excluidos del cálculo. `verificar-focal-final.txt`, `verificar-focal-reintento.txt`. |
| `cmp` de los seis archivos de la entrega frente a la copia | 0 | Correspondencia con lo verificado. La guarda de la herramienta rechazó el borrado recursivo de la copia temporal, que quedó en `tmp_codex/salidas/verificar/`. |

Siguiente paso: auditar el parche, ejecutar la verificación pendiente y medir la implicación antes de adoptar el valor por defecto.
