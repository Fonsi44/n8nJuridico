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

# H13-STRYKER-WEB-PUERTAB — Exigir puntuación por cada fuente web que entra en la puerta

Complejidad: media (lógica de verificación y caché compartida con comprobación del núcleo)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0163 (`pjm search 'puntuación null'`). La tarjeta H13-STRYKER-WEB-PUERTA, Plan 8, líneas 48-51, se implementó en `6b635c2` con corte del 85 % por archivo. El propietario autorizó corregir los controles el 15/12 sin rebajarlos. Lee D27 en `docs/DECISIONES.md` y la exigencia de mutantes puntuables de `docs/conocimiento/paginas/trampas-encargos.md:47`.

`herramientas/lib/mutacion-web.mjs:13-29` devuelve `null` cuando el informe de la ruta carece de mutantes puntuables. `comprobarPuntuaciones` lo acepta y `puntuarWeb` lo reutiliza de la caché. `herramientas/codex.mjs:559-574` utiliza la función compartida también para el núcleo. El encargo corrige la puerta web.

## Lo que hay que hacer

1. Añade a `comprobarPuntuaciones(rutas, puntuaciones, { exigirPuntuables = false } = {})` la comprobación que, cuando se exige puntuación y el valor es `null`, acumula el fallo `TARJETA ruta: sin mutantes puntuables`. Conserva el diagnóstico de entrada ausente o inválida, la agregación de fallos y el corte en 85 %. Conserva la firma y el significado de `extraerPuntuaciones` y `puntuacionValida` para el núcleo.
2. En `puntuarWeb` exige puntuación numérica al decidir qué rutas puede reutilizar de la caché. Incluye una entrada previa `null` entre las rutas a mutar y comprueba el informe nuevo en modo `{ exigirPuntuables: true }`. Limita la pasada a las rutas pendientes como ahora. Si el informe de la nueva pasada vuelve a carecer de mutantes puntuables, falla el lote.
3. Actualiza los casos antiguos que esperan admitir `null` en la web. Conserva los controles de literales en rutas dinámicas, exclusiones, cambios de huella, 84,9 % y 85 %. En la prueba de «solo muta lo que falta», usa un informe puntuable para ambas rutas y comprueba las dos pasadas y la reutilización.

## Comprobación previa

Sonda Node de solo lectura ejecutada sobre `puntuarWeb` con una sola fuente y una mezcla de `Ignored`, `CompileError` y `RuntimeError`. El comando salió 1 porque `assert.throws` esperaba un rechazo y obtuvo `Missing expected exception`. Los estados salen de `extraerPuntuaciones`; el 85 % es el corte vigente. Postgres queda fuera porque se comprueba un informe JSON y su caché, sin acceder a datos de aplicación.

## Archivos que puedes tocar

- `herramientas/lib/mutacion-web.mjs`
- `herramientas/lib/mutacion-web.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

Con Node y la puerta real, prueba el informe con `mutants: []`, el que solo tenga los tres estados sin puntuación y uno mixto con exactamente 85 %. Verifica que la ruta aparece en el error de cada rechazo y que otra ruta válida en el mismo lote no lo oculta. Precarga `null` y una puntuación numérica en la misma huella y comprueba que solo vuelve a mutarse la ruta sin puntuación. Cubre recuperación a puntuación válida y repetición que vuelve a producir `null`. Añade el control de que `comprobarPuntuaciones` sin opciones admite `null` para el llamador del núcleo.

- `GIT_DIR=/nonexistent node --test herramientas/lib/mutacion-web.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/mutacion-web.mjs`

## Aceptación

Cada fuente web exigida debe aportar puntuación y llegar al 85 %. Un archivo con cero mutantes puntuables provoca rechazo, incluso si figuraba así en una caché anterior. Registra el rojo, el verde y los resultados de mutación por fuente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
