# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
