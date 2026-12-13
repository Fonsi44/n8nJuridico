# G-MFA · Segundo factor de la sesión de despacho

Base `4eb5f151e78e334f7306dc7a85c1d1b7b4060e66`. Worktree `n8nJuridico-wt-mfa`, 13/12/2026. Entrega sin commit.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al encargo ya diseñado.
- `superpowers:test-driven-development` para reproducir el contrato de acceso anterior, los vectores, la ausencia de MFA, los callbacks y el ayudante de recorridos antes de implementar cada parte.
- `superpowers:systematic-debugging` para comprobar el entorno de dependencias, aislar los fallos de las regresiones antiguas y resolver el tipo de la sobrecarga, la complejidad y el coste de mutar la preparación compartida de invitaciones.
- `superpowers:verification-before-completion` para cotejar las pruebas, el build sin clave, las puntuaciones por archivo y el alcance del diff.
- Consulté las guías del repositorio. `encargo-codex` e `integrar-encargo` corresponden al coordinador. `cierre-de-sesion` remite a Codex a este recibo.

## Bloqueado

- **No desplegar G-MFA sola.** El navegador queda pendiente de G-MFA-UI. Falta la página `/cuenta/mfa` y `Acceso.tsx` todavía interpreta el contrato anterior. Los códigos de recuperación y el restablecimiento corresponden a G-MFA-RECUPERACION (025).
- El coordinador tiene reservada la pasada real de navegador. Comprobé el descubrimiento y el flujo de `conCuenta` en Vitest contra las rutas reales y Postgres, con un adaptador de `page.request`. No arranqué servidores. Las interacciones de interfaz y los inicios posteriores quedan para G-MFA-RECORRIDOS. Tras el añadido del coordinador no queda ninguna alta positiva directa sin completar MFA en los ocho archivos. Las tres llamadas explícitas de `cuenta.spec.ts` son dos rechazos y un alta que comprueba 202 y completa el reto.
- El coordinador debe añadir `WEB_MFA_KEY=` sin valor a `web/.env.example`, fuera de los archivos autorizados. Para el servidor se requiere una clave propia y estable de 32 bytes en Base64, distinta de `WEB_TOKEN_KEY`. No se configuraron cuentas ni claves reales.

## Cambiado

- `web/migraciones/024_e_mfa.sql` crea factores y retos, limpia por retirada y borrado e invalida las sesiones anteriores.
- `web/lib/cuenta/totp.ts` implementa TOTP de seis cifras, comparación en tiempo constante y Base32 canónica sin relleno.
- `web/lib/cuenta/mfa.ts` gestiona cookies, retos, límites compartidos, cifrado, validación y respuestas del segundo factor.
- `web/lib/cuenta/acceso.ts` devuelve 202 con `{mfa:true}` para alta e inicio correctos y conserva la comprobación bajo bloqueo.
- `web/lib/cuenta/auth.ts` redirige al reto de Google o Microsoft tras resolver la identidad.
- `web/lib/cuenta/sesion.ts` deja privado el emisor y confirma el factor y la apertura en una transacción. El cierre cancela el reto y borra ambas cookies.
- `web/app/api/cuenta/mfa/route.ts` ofrece POST con origen, cuerpo estricto y respuestas privadas.
- `web/pruebas/cuenta-totp.test.ts` comprueba RFC 6238, 4226 y 4648, bordes y repetición.
- `web/pruebas/cuenta-mfa.test.ts` comprueba migración, flujo completo, sesiones, rechazo, concurrencia, cifrado, rollback al confirmar, callbacks y ayudante de recorridos.
- `web/pruebas/cuenta-acceso.test.ts` conserva #0017 con acceso completo y retirada durante la comprobación de contraseña.
- `web/pruebas/cuenta-invitaciones.test.ts` conserva #0018 con navegadores separados y cuentas inscritas por el flujo real.
- `web/pruebas/google-oauth.test.ts` prueba el callback, el alcance mínimo y los fallos de identificación sin red.
- `web/pruebas/microsoft-oauth.test.ts` prueba el callback, el perfil mínimo y la denegación sin verificar el dominio.
- `web/recorridos/utiles.ts` conserva las credenciales sintéticas de `conCuenta(page)` y permite usar el contexto de la otra cuenta para recuperar su identidad confirmada.
- `web/playwright.config.ts` inyecta una clave efímera independiente solo al servidor web de pruebas.
- `web/recorridos/asignaciones.spec.ts` usa el ayudante en el registro con alias.
- `web/recorridos/clientes.spec.ts` obtiene el miembro confirmado en su contexto de petición.
- `web/recorridos/correos.spec.ts` obtiene el miembro confirmado en su contexto de petición.
- `web/recorridos/cuenta.spec.ts` adapta las altas auxiliares y comprueba el 202 y la identidad después de confirmar.
- `web/recorridos/documentos.spec.ts` completa el alta del segundo miembro.
- `web/recorridos/expedientes.spec.ts` completa las dos altas auxiliares.
- `web/recorridos/exportacion.spec.ts` completa el alta de la otra cuenta.
- `web/recorridos/redaccion.spec.ts` completa el alta de la otra cuenta.
- `tmp_codex/RESULTADO.md` recoge el alcance, la evidencia y los pendientes.

## Encontrado

- En esta base el primer intento de #0017 recibió 201, una identidad y una sesión activa. Ambos callbacks devolvían `true`. La prueba del ayudante encontró 0 bytes de clave MFA. Los rojos están en `tmp_codex/salidas/rojo-*.txt`.
- El inicio correcto reemplaza la sesión previa del mismo navegador. El alta del factor revoca también las demás sesiones de esa cuenta. Una verificación posterior respeta las sesiones de otros navegadores. La cookie de reto solo se publica después del commit y su huella es independiente de la de sesión.
- Fijé el 429 en el quinto error. Una nueva autenticación válida puede obtener otro reto durante el bloqueo, pero preparar y confirmar siguen denegados. La ventana se cuenta desde el primer error según Postgres. Se conserva hasta su vencimiento incluso si hay un acierto. Los datos mal formados dan 400 sin probar un código.
- Usé semilla aleatoria de 20 bytes, SHA-1, paso de 30 segundos, intervalo actual y anterior, con máximo consumido por cuenta. El cifrado autentica el propósito, la cuenta y, durante el alta, la huella del reto. Las pruebas verifican los sobres y el rechazo al intercambiarlos sin volcar datos sensibles.
- Los ensayos de migración se hicieron en esquemas aleatorios de prueba. Se verificaron la revocación histórica, las dos FK y el marcador de retirada. Un fallo diferido de Postgres al hacer COMMIT deja intactos el reto y el intervalo y no publica sesión.
- `pjm search "MFA"` distingue P1-SSO de esta tarjeta del carril E. El precheck de sesión no indicó avisos. La última migración local era 023. Si concurre otra 024, corresponde al coordinador renumerar antes de integrar.
- Al iniciar faltaban las dependencias del worktree. El intento offline no encontró un tarball. Comprobé manifiesto y lockfile idénticos con el principal y copié sus dependencias al directorio ignorado del worktree. El primer pnpm de pruebas terminó de prepararlas. No se editaron manifiestos, lockfiles, interfaz ni archivos de configuración de secretos.

### Verificación de aceptación

- Vitest con y sin `GIT_DIR=/nonexistent` dio 275 pruebas aprobadas en 43 archivos en cada pasada. Typecheck y lint terminaron con rc 0. El build sin `WEB_MFA_KEY` compiló la ruta dinámica `/api/cuenta/mfa`. Playwright descubrió 146 pruebas en 30 archivos.
- Las primeras tandas de Stryker dieron 95,39 % y 95,19 %. Repetí ambas después de reforzar las comprobaciones y mover el acceso de invitaciones al contexto de las pruebas. Las tandas finales alcanzaron 98,03 % y 98,08 %. Cada fuente supera el 85 % exigido.

| Fuente | Puntuación final | Detectados por pruebas | Tiempo agotado | Sobreviven | Sin cobertura | Error de compilación del mutante |
|---|---:|---:|---:|---:|---:|---:|
| `lib/cuenta/totp.ts` | 100 % | 43 | 2 | 0 | 0 | 17 |
| `lib/cuenta/mfa.ts` | 97 % | 94 | 3 | 2 | 1 | 64 |
| `app/api/cuenta/mfa/route.ts` | 100 % | 7 | 0 | 0 | 0 | 8 |
| `lib/cuenta/acceso.ts` | 100 % | 39 | 2 | 0 | 0 | 18 |
| `lib/cuenta/auth.ts` | 100 % | 28 | 0 | 0 | 0 | 14 |
| `lib/cuenta/sesion.ts` | 94,29 % | 32 | 1 | 2 | 0 | 9 |

Stryker cuenta los ocho tiempos agotados como detecciones. Incluso contando solo los eliminados por las pruebas en el numerador, el mínimo es 32/35 (91,43 %). En MFA sobrevivieron cambios de dos literales internos y quedó sin cobertura el literal alternativo cuando falta la clave de integraciones. En sesión sobrevivieron dos mutaciones que ejecutan el borrado aunque la huella sea nula. Los informes originales y sus resúmenes están en `salidas/mutar-{1,2}{,-final}.json.txt` y `salidas/mutar-{1,2}{,-final}-resumen.txt`. No desactivé mutantes.

## Órdenes ejecutadas

Las ejecuciones usaron `TMPDIR="$PWD/tmp_codex"` y los registros están en `tmp_codex/salidas/`. Las comprobaciones con pnpm se limitaron a 280 s por orden y la instalación offline a 270 s. Los números corresponden al registro de órdenes de esta tanda. Los rc de las primeras pruebas corresponden al estado previo a cada cambio.

- `pwd`, `git status --short`, `git rev-parse --short HEAD` y `git rev-parse HEAD` dieron rc 0. La inspección inicial de los directorios de dependencias dio rc 1 donde aún faltaban. `cmp` del lockfile y del manifiesto con el principal y `cp -RP ../n8nJuridico/web/node_modules web/` dieron rc 0.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `pjm search "MFA"` y `pjm precheck web/lib/cuenta/sesion.ts` en el principal dieron rc 0 cada una. La consulta de las guías, `rg -ni 'MFA|TOTP|passkey' docs/superpowers` y la comprobación de P1-SSO dieron rc 0.
- Las ediciones locales con `cat` y `python3`, las lecturas con `head`, `tail`, `sed`, `grep` y `rg`, `node herramientas/pesado.mjs estado` y la conservación y lectura de los informes de mutación se detallan por invocación en `salidas/ordenes.txt`. Un sondeo de Prettier en la raíz del principal dio rc 1. Se usó el binario de web.
- `git diff --check` dio rc 0. `git status --short --untracked-files=all` dio rc 0 y mostró 23 fuentes y pruebas dentro de la lista permitida. El build mantuvo ese conjunto. Los archivos nuevos aún no están en el índice.
- El primer typecheck señaló TS2394 por el tipo literal de `randomUUID()`. Tipé las credenciales de forma explícita. El primer lint midió complejidad 11 en la confirmación. Separé la comprobación del factor de la validación del cuerpo.
- Los rojos de TOTP y la ruta incluían módulos aún ausentes. El rojo de acceso sí fue una ejecución funcional contra Postgres. La tanda de regresiones detectó la desaparición del emisor público y las expectativas de las pruebas anteriores. Las pasadas verdes posteriores incluyen todos estos casos.

| Nº | Orden | rc | Salida |
|---:|---|---:|---|
| 3 | `pnpm -C web install --offline --frozen-lockfile` | 1 | `deps.txt` |
| 11 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-acceso -t '#0017'` | 1 | `rojo-acceso.txt` |
| 16 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-totp` | 1 | `rojo-totp.txt` |
| 18 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-totp` | 0 | `verde-totp.txt` |
| 23 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa` | 1 | `rojo-mfa.txt` |
| 26 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa` | 1 | `rojo-flujo.txt` |
| 33 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa cuenta-totp` | 0 | `verde-mfa.txt` |
| 35 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-invitaciones cuenta-acceso` | 1 | `rojo-regresiones.txt` |
| 37 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-invitaciones cuenta-acceso` | 0 | `verde-regresiones.txt` |
| 40 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa -t conCuenta` | 1 | `rojo-concuenta.txt` |
| 43 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa -t conCuenta` | 0 | `verde-concuenta.txt` |
| 44 | `pnpm -C web typecheck` | 2 | `typecheck-1.txt` |
| 48 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa cuenta-totp cuenta-acceso cuenta-invitaciones google-oauth microsoft-oauth` | 0 | `focal-1.txt` |
| 51 | `pnpm -C web typecheck` | 0 | `typecheck-2.txt` |
| 52 | `pnpm -C web lint` | 1 | `lint-1.txt` |
| 56 | `pnpm -C web exec prettier --print-width 100 --write lib/cuenta/{mfa,totp,sesion}.ts app/api/cuenta/mfa/route.ts pruebas/{cuenta-mfa,cuenta-totp,cuenta-acceso,cuenta-invitaciones,google-oauth,microsoft-oauth}.test.ts recorridos/utiles.ts` | 0 | `formato-1.txt` |
| 57 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/totp.ts,lib/cuenta/mfa.ts,app/api/cuenta/mfa/route.ts'` | 0 | `mutar-1.txt` |
| 64 | `pnpm -C web exec playwright test --list` | 0 | `playwright-list.txt` |
| 68 | `pnpm -C web exec prettier --print-width 100 --write pruebas/cuenta-mfa.test.ts` | 0 | `formato-2.txt` |
| 70 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test cuenta-mfa cuenta-totp cuenta-acceso cuenta-invitaciones google-oauth microsoft-oauth` | 0 | `focal-2.txt` |
| 78 | `pnpm -C web exec prettier --print-width 100 --write pruebas/cuenta-mfa.test.ts pruebas/cuenta-invitaciones.test.ts` | 0 | `formato-3.txt` |
| 79 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/acceso.ts,lib/cuenta/auth.ts,lib/cuenta/sesion.ts'` | 0 | `mutar-2.txt` |
| 87 | `pnpm -C web exec prettier --print-width 100 --write pruebas/cuenta-mfa.test.ts pruebas/cuenta-acceso.test.ts` | 0 | `formato-4.txt` |
| 88 | `env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | `suite-sin-git.txt` |
| 89 | `pnpm -C web typecheck` | 0 | `typecheck.txt` |
| 90 | `pnpm -C web lint` | 0 | `lint.txt` |
| 92 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/totp.ts,lib/cuenta/mfa.ts,app/api/cuenta/mfa/route.ts'` | 0 | `mutar-1-final.txt` |
| 96 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | `suite.txt` |
| 100 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/acceso.ts,lib/cuenta/auth.ts,lib/cuenta/sesion.ts'` | 0 | `mutar-2-final.txt` |
| 101 | `env -u WEB_MFA_KEY node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | `build-sin-clave.txt` |
| 104 | `pnpm -C web exec playwright test --list` | 0 | `playwright-final.txt` |

Siguiente paso: el coordinador añade `WEB_MFA_KEY=` sin valor al ejemplo, audita 024, coordina G-MFA-RECUPERACION y después G-MFA-UI y verifica los recorridos de navegador antes de integrar y desplegar el conjunto.
