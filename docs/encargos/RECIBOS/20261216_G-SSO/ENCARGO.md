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
