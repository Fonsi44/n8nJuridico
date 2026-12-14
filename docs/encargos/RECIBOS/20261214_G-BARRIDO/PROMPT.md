# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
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

# G-BARRIDO · Serializar el barrido del motor al arrancar pruebas en paralelo (#0056)

Complejidad: alta (concurrencia real en Postgres, recursos compartidos por procesos y limpieza en caso de fallo)
Carril: B
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion
Plan: reparación de G-AISLAMIENTO, Plan 3 en docs/superpowers/plans/2026-12-12-motor-expedientes.md:47-56. Spec del motor en docs/superpowers/specs/2026-12-12-motor-expedientes-design.md §7.

## Antecedentes

- El propietario pide reparar #0056 antes de las demás tarjetas. Busqué con `rg -i 'could not find tuple for role|roles caducados|#0056|tests/expediente/bd/entorno' docs/` y `pjm search '0056'`. G-AISLAMIENTO y G-APROBACION-PERSISTIR introdujeron el aislamiento por archivo y los pools. Véanse sus recibos en docs/encargos/RECIBOS/20261213_G-AISLAMIENTO/ y docs/encargos/RECIBOS/20261213_G-APROBACION-PERSISTIR/. Lee docs/conocimiento/paginas/trampas-encargos.md.
- En `tests/expediente/bd/entorno.ts:5-12,22-47,57-67,77-107` cada llamada ya mantiene su propio pg.Client de administración conectado a la misma base de mantenimiento. Dos barridos pueden descubrir y borrar el mismo par de roles del clúster pese a IF EXISTS. El resto de los entornos debe poder coexistir y arrancar en paralelo.

## Lo que hay que hacer

1. TDD con Postgres real. Primero añade la regresión de «Tests», ejecútala contra el ayudante original y guarda el rojo observado. No dependas de que se produzca por azar un error concreto del catálogo.
2. En la misma sesión `admin` toma `SELECT pg_advisory_lock(185273099, 56)` antes de la primera consulta de barrido. Protege la enumeración, el filtro de antigüedad y actividad y TODOS los borrados. Libera con `SELECT pg_advisory_unlock(185273099, 56)` en un finally tras adquirirlo, también si barrer lanza. El par fijo de enteros identifica este barrido en /postgres en todos los procesos. No envuelvas DROP DATABASE en una transacción. No mantengas el candado durante CREATE DATABASE, la creación de roles, la vida o el cierre del entorno.
3. Conserva la firma y retorno de crearEntorno, guardas de URL, nombres, umbral estricto de una hora, protección de sesiones activas, cierres y propagación de errores. Nada de reintentos, ignorar errores, desactivar paralelismo, tocar migraciones, controles ni herramientas/. Sin datos reales, red externa, instalaciones en línea ni APIs. Si faltan dependencias usa solo `pnpm install --offline --frozen-lockfile` en tu worktree.

## Comprobación previa

- Base `4704391`. Ejecuté `rg -n 'pg_advisory_lock|pg_advisory_unlock' tests/expediente/bd/entorno.ts` con rc 1, sin exclusión del barrido. En el registro previo del coordinador `/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-integrar-portal-alcance-horas-2.dsb9F4/integrar.log:179-209` comprobé dos fallos con «could not find tuple for role 35185883», en claves-postgres y aprobaciones, vía entorno.ts:27,45,89. Es evidencia histórica, no una reproducción nueva. El rojo se debe obtener con la prueba nueva.
- `pg` 8.23.1 y Vitest 5.1.2 en package.json. En entorno.ts:14-46 los nombres llevan 13 dígitos de milisegundos y 16 hexadecimales, antigüedad mayor de 3600000 ms. El par del candado es una elección local exclusiva de este protocolo. Solo se modifican pruebas del carril B. No hay fuentes puntuables en stryker.config.json (src y eval). La verificación del producto crea verif_* local mediante herramientas/lib/postgres.mjs.

## Archivos que puedes tocar

- `tests/expediente/bd/entorno.ts`
- `tests/expediente/bd/entorno.db.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- En `entorno.db.test.ts` usa el patrón skipIf sin DATABASE_URL del motor, timeout propio de 30000 ms y una sesión de control en /postgres con las mismas guardas de destino que mantenimiento(). Puedes reutilizar mantenimiento() exportándola solo desde este ayudante. Nunca arranques la suite con DATABASE_URL apuntando a /postgres o chat. No leas ni imprimas .env.local, URL o claves.
- Retén el mismo candado en la sesión de control antes de sembrar dos roles NOLOGIN, motor_expediente_ y motor_reid_, con un sufijo común único de hace dos horas y randomBytes(8) en hexadecimal. Confirma su existencia. Lanza dos crearEntorno() sin esperar al primero, con manejo inmediato de ambos resultados. Comprueba con espera acotada en pg_locks que las dos sesiones propias esperan ese candado mientras los roles siguen presentes. Distingue tus dos sesiones de otros archivos, por ejemplo con PGAPPNAME único del worker y pg_stat_activity. Evita esperas fijas como prueba y recuentos globales. Suelta el candado de control incluso si falla la comprobación.
- Comprueba que ambas llamadas se completan sin error, que se eliminaron los dos roles sembrados y que las bases nuevas son distintas y utilizables simultáneamente. Verifica que las sesiones ya soltaron el candado antes de cerrar. En finally recoge ambos resultados (también si solo uno tuvo éxito), cierra TODOS los entornos obtenidos, retira solo tus restos sintéticos y cierra la sesión de control. Evita quedar bloqueado si una aserción falla, restaura cualquier variable temporal. Comprueba que no quedan tus bases ni tus roles. No añadas un borrado general.
- Rojo y verde con `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm test tests/expediente/bd/entorno.db.test.ts`.
- En verde ejecuta además `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm test tests/expediente/bd/entorno.db.test.ts tests/expediente/bd/aislamiento.db.test.ts tests/expediente/bd/aprobaciones.db.test.ts tests/expediente/bd/cola.db.test.ts tests/expediente/adaptadores/claves-postgres.db.test.ts`, `pnpm verificar --sin-mutantes` y `git diff --check`.

## Aceptación

- Las órdenes finales salen a 0 y la regresión se ejecuta en Postgres sin saltos. El rojo muestra la falta de serialización. Los dos arranques terminan, el barrido libera al salir y no quedan recursos propios. Sin cambios fuera de la lista. Documenta el rojo, verde, pruebas ejecutadas, limpieza y límites en tmp_codex/RESULTADO.md.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo en tmp_codex/RESULTADO.md.
