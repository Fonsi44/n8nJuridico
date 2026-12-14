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

# G-MFA-REINSCRIPCION · Renovar los códigos y sustituir el segundo factor tras una verificación válida

Complejidad: muy alta (dos transacciones enlazadas, uso único, concurrencia y revocación)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Base `main` (`ba19ccb`), tras G-MFA-UI y G-MFA-RECUPERACIONB (`db2f68c`, `web/migraciones/026_e_mfa_recuperacion.sql:1-6`). Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:80-89,93-95`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'G-MFA-UI-RECUPERACION|regenerar códigos|reinscribir' docs/` y `docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACIONB/REVISION.md:8-23` sitúan el problema del alta. `pjm search "segundo factor"`, decisión del propietario de 13/12/2026, exige TOTP, diez códigos de un solo uso guardados como huella y restablecimiento por el titular anotado en actividad. El coordinador pide además regeneración y reinscripción (orden de mesa 232500 del 13/12 y su división posterior en G-MFA-REINSCRIPCION y G-MFA-UI-RECUPERACION).
- `web/app/api/cuenta/mfa/route.ts:5-15` valida origen y `solicitudMfa`, delega todo salvo `preparar`. `web/lib/cuenta/mfa.ts:16-26,109-129,136-163,168-228` también valida dentro. `web/lib/cuenta/sesion.ts:35-61` crea sesión y cambia cookies solo si el resultado lleva `cuenta`. En `web/lib/cuenta/recuperacion.ts:4-37` el generador inserta diez huellas, sin retirar las anteriores. `web/pruebas/cuenta-recuperacion.test.ts:187-228` exige que `recuperar` conserve el factor y los demás códigos. Mantén ese contrato.
- `web/migraciones/024_e_mfa.sql:1-17` ya separa la semilla pendiente de cada reto de la confirmada por cuenta. `web/lib/integraciones/cifrado.ts:10-27` autentica el contexto. `web/lib/cuenta/totp.ts:37-51` comprueba el intervalo actual y el anterior y rechaza el último usado o uno anterior. Reutiliza estas funciones. No hacen falta cambios de esquema.
- La tarjeta y la dependencia figuran en `herramientas/tarjetas.json:56,58`. Contrato confirmado por el coordinador el 14/12. El cierre de las demás sesiones del plan 3, línea 86, corresponde solo a la confirmación de la sustitución. Solo servidor, controles y permisos vigentes. Sin cambiar las reglas de restablecimiento por titular ni el 403 múltiple de G-MFA-MULTI.

## Lo que hay que hacer

1. Empieza por el rechazo actual de las dos acciones nuevas en la ruta real y en la validación interna. Registra cada rojo y verde. Mantén `POST /api/cuenta/mfa`, `preparar`, `confirmar` y `recuperar`. En `web/lib/cuenta/mfa.ts` amplía la unión estricta `confirmacion`, que también alimenta `solicitudMfa`, con `{accion:'regenerar',codigo}` (TOTP, `/^[0-9]{6}$/`) y `{accion:'reinscribir',codigo}` (unión de `formatoCodigoRecuperacion` y el patrón TOTP, sin conversiones). No aceptes cuenta, correo, semilla ni modo del cliente. `POST` ya pasa los datos validados a `confirmarSegundoFactor`. Conserva su bifurcación. Si la ruta ya delega ambas acciones, déjala intacta y pruébala a través del POST. Ambas acciones requieren el reto de primer factor vigente, miembro y factor confirmado, bajo `bloquear`. Conserva los 400, 401, 403, 429 y 503, la ventana compartida de cinco fallos en cinco minutos y `registrarFallo` (`mfa.ts:28-30,62-68,82-94,109-129,156-164`). Una fila de solo contador no tiene factor.
2. `regenerar` exige un TOTP válido del factor actual, con la misma comprobación y avance de `ultimo` que `verificarFactor`. En `web/lib/cuenta/recuperacion.ts` exporta `regenerarCodigosRecuperacion(cliente:PoolClient,cuentaId:string):Promise<string[]>`. En el mismo cliente de la transacción y con el bloqueo ya adquirido, elimina solo las filas de `codigos_recuperacion_mfa` de esa cuenta (usadas y disponibles) y devuelve `generarCodigosRecuperacion(cliente,cuentaId)`. Úsala aquí y al confirmar una sustitución. Completa con `completarReto(c,estado,codigos)`. La respuesta 200 lleva `{id,correo,codigosRecuperacion}`, la cuenta interna solo `{id,correo}`. Regenerar conserva el factor y las demás sesiones. No habilites lectura del lote viejo ni regeneración por sesión, sin prueba del factor.
3. `reinscribir` inicia una sustitución solo con factor confirmado y sin semilla pendiente en este reto. Para veinte hexadecimales consume el código una vez con `usarCodigoRecuperacion(c,estado.id,codigo)`. Para seis cifras verifica el TOTP del factor actual con `verificarTotp` y actualiza `ultimo` exactamente como en regeneración, sin emitir otra sesión. No pruebes la otra vía si falla la elegida. Ante un fallo de prueba, incluido TOTP repetido, `registrarFallo` y nunca emitas semilla. Si acierta, en la misma transacción invalida los otros retos de la cuenta y guarda una semilla nueva en `retos_mfa.semilla_cifrada` del reto actual (`web/migraciones/024_e_mfa.sql:11-17`), cifrada como en `mfa.ts:144-152` pero ligada al contexto específico `"mfa:reinscripcion:" + id + ":" + reto`. No cambies el vencimiento. Devuelve `{respuesta:json({modo:'reinscribir',semilla})}` sin `cuenta` ni sesión nueva. Al iniciar la sustitución queda consumido el código de recuperación o avanzado el intervalo TOTP según el formato estricto, aunque se abandone o caduque. Conserva el factor previo y las demás sesiones hasta confirmar el nuevo.
4. Si coinciden factor confirmado y alta pendiente, exige que la semilla se autentique con el contexto de reinscripción. `preparar` sobre el mismo reto devuelve ese paso sin consumir otro código. Permite solo `confirmar` con el TOTP de la semilla pendiente, sin comparar su primer intervalo con el del factor viejo. Rechaza `regenerar`, `reinscribir` y `recuperar` sobre ese reto sin consumir otro código. No uses una semilla ordinaria de alta como prueba de sustitución. Al confirmar, cifra la nueva semilla como factor, guarda su intervalo, revoca las sesiones anteriores, sustituye todo el lote y completa con los diez códigos, eliminando los retos de la cuenta. Usa la transacción existente también para la sesión. Si falla la emisión final, se revierte ese paso, nunca se recupera el código consumido en el paso anterior. Ante abandono o expiración antes de confirmar conserva el factor original y las demás sesiones. Sin migración, cambio de cookies ni segundo endpoint.

## Comprobación previa

- En `main` (`ba19ccb`) ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {solicitudMfa}=require("./web/lib/cuenta/mfa.ts"); for(const [accion,codigo] of [["confirmar","0".repeat(6)],["recuperar","a".repeat(20)],["regenerar","0".repeat(6)],["reinscribir","a".repeat(20)],["reinscribir","0".repeat(6)]]) console.log(accion,codigo.length,solicitudMfa.safeParse({accion,codigo}).success)'`. Resultado `confirmar 6 true`, `recuperar 20 true`, `regenerar 6 false`, `reinscribir 20 false` y `reinscribir 6 false`. Prueba local del esquema público sin leer claves ni conectar a Postgres. El rojo de las acciones en la ruta y de sus efectos se exige en el worktree.

## Archivos que puedes tocar

`web/lib/cuenta/mfa.ts`, `web/lib/cuenta/recuperacion.ts`, `web/app/api/cuenta/mfa/route.ts`, `web/pruebas/cuenta-mfa.test.ts`, `web/pruebas/cuenta-recuperacion.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Coordinación ya ha instalado las dependencias con `pnpm install --frozen-lockfile --offline`. No reinstales, no descargues nada y no uses red externa.
- `cuenta-mfa.test.ts` para el POST y `mfa.ts`, y `cuenta-recuperacion.test.ts` para `recuperacion.ts` y el flujo completo. Reutiliza el aislamiento de `web/pruebas/cuenta-recuperacion.test.ts:1-48,85-109,305-328` con Postgres temporal según regla 8f, sin simular la BD. Exige JSON estricto también en `confirmarReto`, `private, no-store`, rechazos de origen (403), cuerpo inválido (400), sesión sin reto, reto ausente, caducado o sin miembro (401), y 503 genérico sin secretos al fallar la base. Mantén vigentes todas las regresiones de alta, acceso, `recuperar` y restablecimiento. No modifiques sus formas de respuesta.
- Prueba las dos vías de reinscripción, regeneración con TOTP, conservación del factor al regenerar, factor nulo incluso con código plantado (`cuenta-mfa.test.ts:575-610`), código ajeno, intentos simultáneos con el mismo código y un solo éxito, intervalo repetido, cuatro fallos y quinto a 429 entre acciones, límite tras renovar reto y expiración de ventana. Verifica huellas de los diez códigos distintos, rechazo de cualquier código del lote anterior tras regenerar o sustituir, uso único de uno nuevo y ausencia de cambios en otra cuenta.
- Prueba preparación repetida del reto autorizado, ausencia de sesión nueva hasta validar la nueva semilla, cancelación, caducidad, contraseña sola insuficiente, revocación por el titular mientras se espera y separación de contextos cifrados. Usa la hora de la BD y datos de prueba deterministas. Para el rechazo del TOTP anterior fija dos semillas sintéticas distintas y un intervalo controlado. Comprueba como precondición booleana que el TOTP del factor viejo difiere de los dos valores admitidos por la semilla nueva (intervalo actual y anterior, `web/lib/cuenta/totp.ts:37-51`). No dependas de que dos valores aleatorios sean distintos. Prueba que se rechaza el viejo y que se acepta el nuevo incluso cuando su intervalo coincide con el último consumido de la semilla anterior. Ese intervalo ya no se puede repetir con la nueva. Prueba por ambas vías la persistencia del consumo o avance al abandonar y el rechazo de la confirmación una vez caducado el reto. Comprueba la conservación de las demás sesiones hasta confirmar, su eliminación solo al sustituir y su conservación al regenerar. Tanto al regenerar como al confirmar la reinscripción, impide por separado la inserción de códigos y la apertura de sesión, exige 503 y comprueba la reversión de la transacción completa frente al estado previo de ese paso, incluidos lote, factor, intervalo, sesiones, reto y cookies. No imprimas claves, cookies, códigos ni semillas ni siquiera en fallos de aserción.
- En las pruebas de concurrencia, transacciones y esperas usa un timeout propio de Vitest `{ timeout: 35_000 }`, con margen para el arranque en seco de Stryker (precedente de la cifra en `tests/indice/embeber.test.ts:119`). El timeout de un `expect.poll` no sustituye al del caso. Usa espera condicionada al bloqueo real como en `web/pruebas/cuenta-recuperacion.test.ts:488-505` y limpieza en `finally` de recursos, operaciones pendientes e instrumentación aun al fallar, sin esperas fijas.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts pruebas/cuenta-invitaciones.test.ts`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` y `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/mfa.ts,lib/cuenta/recuperacion.ts,app/api/cuenta/mfa/route.ts'`.

## Aceptación

- Órdenes a cero, Postgres ejecutado y limpiado, ≥ 85 % de mutación por archivo fuente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`), sin cambios de controles, claves reales, datos personales ni llamadas a terceros. RESULTADO recoge los cuerpos y respuestas sin valores sensibles, el efecto de abandonar y el orden de revocación y apertura. Solo los archivos permitidos. La interfaz queda para G-MFA-UI-RECUPERACION.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
