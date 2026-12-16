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

# T49-INTEGRARC — Preservar el estado local al rechazar una integración

Complejidad: alta (frontera de commit, índice y nombres de Git)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Continúa la reparación de #0165. El flujo original T49-INTEGRAR procede de `055053c`. Aplica en el worktree propio el `codex.diff` de `docs/encargos/RECIBOS/20261215_T49-INTEGRARB/`, SHA256 `1361c797ec932880f66ec286a401223a4d3ab6f1095a4bc8eeaf3e58a8a9f899`. El diff pasó `git apply --check` sobre `1362799`, que contiene `be33d3c`. Lee el recibo de B, `docs/conocimiento/paginas/encargos-codex.md` y las fuentes de revisión en `tmp_codex/salidas/`.

- `resto-t49b-revision.md` · SHA256 `11cf75a57ad13d7bc7df3035e6240ade71039564894edfd765a5187533742f28`.
- `coord-casos.mjs` · SHA256 `326e16f2fbeeeb284d65f996d7d7f1f7007c2e8fada1c26e31738d4524d3fca1`.
- `coord-casos.log` · SHA256 `6baf7fea26a230d4fae18cc0c5f920a426089973fbd0f84685b0af456b8d1758`.

Los casos adicionales al final de `coord-casos.mjs` acreditaron la pérdida del resumen local en un reintento y el diagnóstico incompleto de Stryker. La configuración ya preparada y el origen de renombre fuera de lista quedaron correctamente rechazados. El hallazgo de nombres con bytes inválidos procede de la revisión. Para verificarlo usa una salida de Git sustituida por datos sintéticos.

## Lo que hay que hacer

1. **Rechazo antes de commit.** Resuelve todas las condiciones del reintento, incluido índice pendiente y coincidencia del mensaje, antes de restaurar copias operativas. La restauración de la configuración de Codex y de `.projectmem/summary.md` forma parte de la transición aceptada. Si algún cambio operativo tiene que suceder antes de un paso que aún puede rechazar, conserva el estado local que hayas alterado y recupéralo cuando el commit no llegue a existir. Incluye bytes de cada copia que se toca, existencia original e índice completo con preparación parcial y marcas de Git. Conserva el flujo exitoso de B. El rechazo no debe publicar, cerrar el lote ni ocultar la causa original.
2. **Identidad de nombres.** Lee como bytes la salida de Git con NUL y valida UTF-8 estrictamente antes de comparar con la lista de `ENCARGO.md`. Rechaza de forma inequívoca una entrada inválida antes de atribuirla a ninguna ruta. Una entrada literal válida con U+FFFD conserva su identidad y sus espacios. Un nombre con bytes inválidos no puede convertirse en esa entrada válida. Mantén la misma regla en las tres fases de B, candidatura, índice preparado y diff posterior al rebase. Conserva retiradas, altas y ambos extremos del renombre. Usa un doble sintético de salida de Git para los nombres inválidos, sin depender de que el sistema de archivos permita crearlos.
3. **Diagnóstico completo.** Coteja y comunica todos los nombres prohibidos de la misma comprobación. Conserva el veto reservado de Stryker aunque figure en la lista permitida y registra también las rutas fuera de alcance ordinarias. Cada mensaje identifica la tarjeta y distingue el motivo del rechazo. Usa una representación inequívoca para rutas con espacios.
4. **Regresiones y frontera.** Lleva las comprobaciones de coordinación al fixture de Git temporal de B. Cubre ambos rechazos de reintento, cambios permitidos pendientes y mensaje incompatible, y un fallo de commit previo a crear el commit. Comprueba en esos casos las copias operativas y el índice antes y después, junto con `HEAD`, `main`, recibo y worktree. Conserva los casos que ya rechazaban configuración preparada y origen de renombre fuera de lista, los reintentos válidos y la verificación tras rebase. En el caso del veto, exige el nombre de la configuración reservada y el de la otra ruta en la misma respuesta. En el de bytes inválidos, acredita rechazo con una entrada autorizada que contiene U+FFFD y un control válido que sí coincide.
5. **Compatibilidad con main.** Mantén intacta la reparación de `be33d3c` para la conservación binaria de `codex.diff` y el cierre de un devuelto. Conserva su prueba de regresión de Latin-1. La lectura de nombres del alcance de `integrar` sirve a una comprobación distinta. No toques la lógica de petición de auditoría.

## Comprobación previa

Verifica que la base contiene `be33d3c` y registra commit, SHA256 y resultado de `git apply --check` de B. Si hacen falta ajustes al aplicar el diff, conserva ambas reparaciones y explica el solape. No edites la rama, el worktree ni el recibo de B. No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md` con los rojos y verdes del CLI, la evidencia del índice y las copias, y las puertas ejecutadas.

## Archivos que puedes tocar

- `herramientas/codex.mjs`
- `herramientas/lib/codex.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs`, primero con los casos afectados y después con el archivo completo.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`.
- `node herramientas/saber.mjs lint`.
- `pnpm verificar --sin-mutantes` por la cola vigente y con el límite de cinco minutos por ejecución. El ejecutable permanece fuera del patrón de mutación de herramientas.

## Aceptación

C corrige los tres hallazgos de B. Un rechazo previo a crear el commit preserva el estado local bajo control de la integración, el cotejo distingue las identidades de rutas y el diagnóstico incluye todas las rutas prohibidas de la comprobación. Se mantienen los positivos de B y la prueba de cierre con bytes de `be33d3c`.
