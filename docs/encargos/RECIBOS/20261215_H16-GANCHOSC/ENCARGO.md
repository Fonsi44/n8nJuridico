# H16-GANCHOSC — Bloquear PreToolUse si la comprobación no puede terminar

Complejidad: alta (protocolo de ganchos, plazo de respuesta y aislamiento del evaluador)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0153 (`pjm search 'ganchos fallan abiertos'` y precisión `evt_c08c8eec3137408fa9a6`). El punto de entrada sin captura viene de `e1ae8bf`; `1f553cb` documenta la familia H16-GANCHOS y `c301904` añade el caso Codex. Sigue el precedente H16-GANCHOSB para tarjetas de herramientas sin documento de plan. Lee D18, D22 y D32 en `docs/DECISIONES.md` y las páginas `ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md` en `docs/conocimiento/paginas/`.

`herramientas/gancho.mjs:34-38,324-327` lee, parsea y ejecuta la acción. `.claude/settings.json:39-40` y `.codex/hooks.json:20-21` fijan 10 s para PreToolUse. El diagnóstico de projectmem documenta que Claude Code interpreta el código 2 como bloqueo y el código 1 como error no bloqueante. La acción `herramienta` usa además el JSON PreToolUse de `denegar`.

## Lo que hay que hacer

1. Protege las entradas PreToolUse `herramienta`, `bash` y `codex`. Rechaza stdin vacío o solo con espacios y cualquier valor JSON que no sea un objeto (incluidos null, arrays y tipos primitivos). Si el análisis de entrada o una excepción no prevista impide completar la evaluación, devuelve código 2 con diagnóstico fijo en stderr: «PreToolUse: no se pudo completar la comprobación». Emite una sola decisión de bloqueo y evita copiar entrada, transcripciones, rutas privadas o trazas al diagnóstico. Conserva las decisiones y recordatorios ordinarios, incluidos los estados contemplados expresamente por las políticas vigentes.
2. Aplica al proceso evaluador de PreToolUse un plazo interno de 8 s, contado desde antes de consumir la entrada. Los 8 s dejan 2 s de margen frente a los 10 s configurados. Ejecuta las operaciones síncronas del evaluador en un proceso hijo, porque un temporizador en su propio bucle no acredita el plazo si este se bloquea. El supervisor solo publica la salida ordinaria cuando el hijo termina correctamente. Si se agota el plazo, no publica esa salida: termina y recoge el evaluador y sus procesos auxiliares, y emite el bloqueo de la instrucción anterior. Evita dobles respuestas en la carrera entre la salida y el temporizador. No añadas opciones públicas ni variables de entorno que desactiven la protección. Mantén fuera de ese supervisor las acciones SessionStart, Stop y PostToolUse.
3. Usa el mecanismo de denegación PreToolUse ya documentado para las denegaciones normales, sin cambiar su representación. Conserva la política de D18 y D32. La reparación cubre fallos que el proceso supervisor sigue en condiciones de comunicar, incluido un evaluador que queda colgado.

## Comprobación previa

Sonda Node de solo lectura sobre `node herramientas/gancho.mjs herramienta`, con un cuerpo incompleto formado solo por una llave. Salió 1, con `SyntaxError` y sin decisión en stdout. La prueba de aserción esperaba 2 y salió 1. Es una entrada anómala deliberada, como precisa el evento de projectmem, y no acredita que el cliente la envíe. Para acreditar el otro caso, las pruebas del encargo cubrirán la espera de entrada y un bloqueo del evaluador con entrada completa. Postgres queda fuera porque se comprueba entrada, proceso y respuesta del gancho.

## Archivos que puedes tocar

- `herramientas/gancho.mjs`
- `herramientas/lib/gancho-pretool.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

Con Node puro y procesos reales, cubre las acciones `herramienta`, `bash` y `codex` con entrada vacía, JSON incompleto, null, array y valores primitivos. Comprueba código 2, diagnóstico fijo y ausencia de salida parcial. Comprueba con entradas válidas una denegación ordinaria con su JSON PreToolUse intacto y un caso permitido, sin ejecutar las órdenes que el gancho analiza.

Para acreditar el límite en espera de entrada, mantén stdin abierto durante el plazo y comprueba el rechazo antes de 10 s. En otra prueba, envía un evento Edit completo que llegue al precheck. Antepón a PATH un ejecutable de prueba `pjm` dentro del temporal del test que solo anote su PID y quede esperando después de instalar un manejador de SIGTERM, para que el timeout de `spawnSync` no lo recoja antes del supervisor. Coteja que sí empezó el precheck, el supervisor devuelve el bloqueo antes de 10 s y el auxiliar y el evaluador dejan de existir. Aplica un timeout propio de 12 s al arnés y mata los procesos de prueba en `finally` si falla la comprobación. El límite de 12 s solo recupera el arnés tras un fallo de la aserción de 10 s. Usa pruebas separadas para evitar que una espera enmascare la otra.

- `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`

## Aceptación

Las comprobaciones de PreToolUse que fallan de forma no prevista o exceden el plazo interno producen un bloqueo antes del plazo externo mientras el supervisor puede responder. Las decisiones ordinarias de ganchos conservan su política. Anota el tiempo observado, el rojo y el verde. `herramientas/gancho.mjs` está fuera del patrón de `stryker.herramientas.json`. Indica este alcance en el resultado.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
