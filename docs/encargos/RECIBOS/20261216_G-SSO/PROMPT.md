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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# G-SSO — Usar la hora de Postgres para las pruebas locales de readmisión

Complejidad: media (pruebas de vigencia y concurrencia)
Carril: E
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Corrección de pruebas de P1-SSOC integrado. Plan 8 docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:96 y docs/encargos/RECIBOS/20261214_P1-SSOC/REVISION.md. Lee docs/conocimiento/paginas/trampas-encargos.md. Sin cambios de producción, controles, proveedores ni datos reales. No cierra P1-SSO.

En web/pruebas/cuenta-sso.test.ts:118–136 firmar usa por defecto la hora de Node. En web/lib/cuenta/sso.ts:99–147 se contrasta el plazo con clock_timestamp() antes y después del borrado. web/lib/cuenta/oidc.ts:111–117 rechaza instantes anteriores a iat. En P3-WEBB fallaron alternativamente las líneas 478 y 481 tras readmisión y en P2-CUOTASB la 440. Las tres son comprobaciones legítimas de otros miembros.

## Comprobación previa

30 consultas de solo lectura al reloj del Postgres local acotaron el adelanto del host a 28–31 ms. Ejecuté en memoria la función real plazo de oidc.ts con emisión sintética a las 12:00 UTC del 16/12/2026 y expiración 300 s después. A −30 y −1 ms rechazó la emisión del host y aceptó la emisión referida al segundo de Postgres. A 0 y +50 ms aceptó ambas. El desfase reproduce el rechazo temporal sin demostrar la causa de cada ejecución anterior.

## Lo que hay que hacer

1. Empieza por una regresión determinista del reloj del emisor en cuenta-sso.test.ts. Con la confianza sintética local y verificarOidc real prueba la frontera anterior, nula antes de emisión y válida al alcanzarla. Prueba que firmar toma como referencia un instante de Postgres suministrado en la prueba, incluido si el host ya cruzó al segundo siguiente. Sin esperar a que coincidan dos relojes ni alterar el reloj global. Usa solo aserciones booleanas que no vuelquen material sensible.
2. En la ayuda local de firma lee `SELECT clock_timestamp() AS ahora` mediante sql de la línea 48 cuando no recibas explícitamente la referencia de Postgres. Usa segundos enteros truncados de esa lectura para iat y exactamente 300 s más para la expiración ordinaria. Conserva los vencimientos absolutos explícitos. Usa el mismo origen temporal para las verificaciones directas de las líneas 371 y 374. Nunca restes segundos de margen ni amplíes tolerancias.
3. En la prueba de expiración durante el bloqueo de la línea 805 reutiliza la lectura de reloj de la conexión que ya posee la prueba. Evita abrir otra transacción dentro de una sección bloqueada o saturar el pool. Conserva el vencimiento de dos segundos, la espera de bloqueo, el cruce efectivo de la expiración y el rechazo final.
4. Mantén las pruebas de retirada y readmisión completas, con las identidades legítimas vecinas y el rechazo de la retirada. Conserva sesiones, aislamiento, revocación, expiraciones, vinculaciones, bloqueo y consumo único. No retires casos, no reintentes comprobaciones y no aumentes plazos. Sin registrar tokens, claves, cookies ni identificadores.

## Archivos que puedes tocar

- `web/pruebas/cuenta-sso.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Con Postgres real y esquema desechable de aislamiento.ts. Mantén la cola común en todas las tandas, también al reintentar.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts` en tres tandas independientes. Conserva el resultado de cada una.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `pnpm -C web typecheck`, `pnpm -C web lint`, `git diff --check`.

## Aceptación

Regresión determinista roja y verde, tres focales y suite verde, sin cambios de producción ni relajación de pruebas. Informa de los estados booleanos a ambos lados de la frontera y de la caducidad durante el bloqueo. No hay fuente de producto para mutar.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
