# P1-CUENTA-VERIFICACION · Carril E

## Skills usadas

- superpowers:using-superpowers para seleccionar el flujo. Revisé el ámbito de encargo-codex, reservada al coordinador.
- superpowers:systematic-debugging para seguir alta, enlace, sesiones, claves foráneas, ruta PATCH y actividad.
- superpowers:test-driven-development para reproducir #0017, #0018 y la carrera de inicio de sesión antes de cambiar la lógica.
- superpowers:verification-before-completion para contrastar cada puerta con su salida y revisar el alcance.

## Bloqueado

**Aceptación parcial por Playwright.** El recorrido HTTP completo de invitación, asignación, retirada y reincorporación pasó con dos sesiones independientes sobre el build y el esquema aleatorio. Los otros dos casos de interfaz fallaron al arrancar Chrome, antes de ejecutar sus pasos. El navegador del proyecto terminó con SIGABRT y el intento de cierre dio EPERM. La comprobación aislada con Chromium headless disponible terminó con `MachPortRendezvousServer ... Permission denied (1100)`. El entorno no permite elevar permisos. No se quitaron pruebas de interfaz, accesibilidad ni capturas. No se puede certificar la interacción visual.

## Cambiado

- `web/migraciones/022_e_cuentas_verificadas.sql` añade el estado de verificación, su clasificación histórica y las invitaciones.
- `web/lib/cuenta/acceso.ts` serializa el alta por correo y vuelve a comprobar la fila bajo bloqueo antes de abrir sesión con contraseña.
- `web/lib/cuenta/identidad.ts` distingue las cuentas verificadas, retira la provisional y crea otra con despacho propio.
- `web/lib/cuenta/despacho.ts` emite, sustituye, cancela y consume invitaciones sin alta directa.
- `web/app/api/cuenta/invitaciones/route.ts` acepta por POST con origen, sesión y cuerpo estricto.
- `web/pruebas/cuenta-acceso.test.ts` cubre alta, inicio, retirada, aislamiento de datos, fallos y concurrencia con la derivación de la clave.
- `web/pruebas/identidades.test.ts` cubre enlace verificado, cuentas mixtas, Microsoft organizativo, concurrencia, migración y retirada.
- `web/pruebas/cuenta-despacho.test.ts` comprueba permisos, validación, lectura, renombre, invitación y baja.
- `web/pruebas/cuenta-invitaciones.test.ts` prueba la emisión y la aceptación HTTP, los registros, el destinatario, la expiración y el consumo concurrente.
- `web/recorridos/asignaciones.spec.ts` obtiene y acepta el código con el contexto del invitado, también al reincorporarse. El primer escenario solo hacía peticiones y usa dos contextos HTTP de Playwright. Se añadieron controles de asignación y retirada después de las comprobaciones originales.
- `tmp_codex/RESULTADO.md` recoge el recibo.

## Encontrado

- En rojo, #0017 devolvió el mismo ID antes y después del acceso verificado. El inicio intercalado durante la comprobación de contraseña devolvió 200 cuando se esperaba 401. #0018 mostró dos integrantes cuando se esperaba uno. La ruta de invitaciones faltaba y el flujo anterior daba 409 para destinatarios sin alta.
- La 022 reconoce como verificadas las cuentas históricas que nacieron sin clave y tienen identidad. Las mixtas quedan sin verificar. La retirada se hace al resolver el correo verificado, sin borrado masivo de cuentas en la migración. El marcador `retirada:<uuid>` carece de arroba, la clave queda nula y la autoría histórica permanece bajo el ID antiguo. Las sesiones y membresías arrastran solicitudes, avisos, selecciones y asignaciones por sus claves foráneas.
- La retirada borra las conexiones locales, incluidas las antiguas sin sujeto. Los triggers de la 022 reutilizan la cola cifrada de Google y la notificación de 011 y 012, que por sí solas solo actuaban al borrar físicamente la cuenta. Se probó la notificación local tras confirmar la transacción. No se invocaron proveedores ni se verificó la revocación remota.
- La creación por contraseña conserva 201, sesión y despacho. El canje necesita la sesión del correo destinatario y la posesión del código. No marca la cuenta como verificada. La entrega privada del código corresponde al titular. No hay envío de correo.
- PATCH /api/despacho solo proyecta `message`. Por eso la respuesta 200 lleva ahí el código aleatorio de 32 bytes en base64url una sola vez. POST /api/cuenta/invitaciones recibe `{"codigo":"…"}`. En la base se guarda SHA-256, caduca a las 24 horas, reenviar reemplaza la invitación y retirar cancela la pendiente. El consumo y el alta forman una transacción.
- Fuera de alcance, `web/componentes/cuenta/Equipo.tsx` descarta la respuesta exitosa y anuncia «Miembro añadido al equipo». Falta mostrar el código y ofrecer el canje en la interfaz. También usan el flujo anterior los recorridos clientes, correos, documentos, expedientes y redaccion. No se editaron ni se certifican.
- No se tocó la ruta de despacho, clave.ts ni sesion.ts. Sin commit ni cambios de rama.

## Órdenes ejecutadas

Todas las órdenes desde este worktree salvo la consulta pjm. TMPDIR=$PWD/tmp_codex. Los nombres entre paréntesis indican el fichero en tmp_codex/salidas/ con extensión .txt. Se limitó cada orden pesada mediante `timeout -k 6s 285s` y typecheck/lint con `timeout 270s`.

### Preparación y diagnóstico

- `mkdir -p tmp_codex/salidas`, `git status --short`, lectura local con `cat`, `rg`, `head`, `tail`, `sed` de reglas, skills, revisión D7, incidencias, guías Next, migraciones y código (0). Sin cambios iniciales. La consulta de memoria sobre aislamiento de Postgres se contrastó con el código de web, que usa un esquema aleatorio.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm search "cuenta verificada"` (0, sin resultados).
- `node -v` (0, v24.22.2), `pnpm -v` (0, 12.8.1). Diagnóstico auxiliar sin dependencias instaladas (ls devolvió 1), sin gtimeout (which devolvió 1, existe timeout), ps restringido (1) y pg_isready en el socket por defecto sin respuesta. Las pruebas sí conectaron con el esquema desechable del proyecto.
- `pnpm -C web install --offline --frozen-lockfile` (1, faltaba typescript-eslint 8.75.0 en el almacén, deps). `cmp web/pnpm-lock.yaml ../n8nJuridico/web/pnpm-lock.yaml` (0), `cp -R ../n8nJuridico/web/node_modules web/` (0). pnpm completó la instalación local al ejecutar la primera tanda con el lockfile existente.
- `node herramientas/pesado.mjs estado` (0, consultas de cola). Ediciones con cat, python3 y sed (0) y `web/node_modules/.bin/prettier --write --print-width 100` sobre pruebas e identidad (0).

### TDD y puertas

En las tandas siguientes, `cola` abrevia `node herramientas/pesado.mjs ejecutar -- pnpm -C web`.

- `cola test pruebas/cuenta-acceso.test.ts pruebas/cuenta-despacho.test.ts` (1, rojo, 3 fallos y 4 aciertos). Se independizó la preparación de la baja de la inserción directa anterior.
- `cola test pruebas/cuenta-acceso.test.ts pruebas/cuenta-despacho.test.ts pruebas/identidades.test.ts` (1, rojo2, 6 fallos y 11 aciertos). Reprodujo ambos P1, la carrera y el caso de identidad mixta. Dos comprobaciones aún carecían de la columna.
- `cola test pruebas/cuenta-invitaciones.test.ts` (1, rojo3, falta la ruta, sin tests ejecutados).
- `cola test pruebas/cuenta-acceso.test.ts pruebas/identidades.test.ts pruebas/cuenta-invitaciones.test.ts` (1, parcial, 14 aciertos y 4 fallos de invitaciones).
- `cola test pruebas/cuenta-acceso.test.ts pruebas/identidades.test.ts pruebas/cuenta-despacho.test.ts pruebas/cuenta-invitaciones.test.ts` (0, verde, 21/21).
- `cola mutar --mutate lib/cuenta/acceso.ts,lib/cuenta/identidad.ts,lib/cuenta/despacho.ts,app/api/cuenta/invitaciones/route.ts` (0, mutacion, primera tanda 93,98 % global, anterior al ajuste de la notificación).
- `cola test pruebas/identidades.test.ts` (1, rojo_aviso, 11/12, se recibió solo la llamada inicial del oyente, 1 frente a 2).
- `cola test pruebas/cuenta-acceso.test.ts pruebas/identidades.test.ts pruebas/cuenta-despacho.test.ts pruebas/cuenta-invitaciones.test.ts` (0, verde2, 26/26 tras el ajuste).
- `NEXT_TELEMETRY_DISABLED=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web build` (0, build, 22/22 páginas, ruta dinámica /api/cuenta/invitaciones).
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` (0, suite, Test Files 39 passed (39), Tests 225 passed (225)).
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` (0, sin_git, Test Files 39 passed (39), Tests 225 passed (225)).
- `pnpm -C web typecheck` (0 en las tres tandas, typecheck, typecheck2 y typecheck3, tsc --noEmit sin diagnósticos).
- `pnpm -C web lint` (0 en las tres tandas, lint, lint2 y lint3, eslint . --max-warnings 0).
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e recorridos/asignaciones.spec.ts` (1, playwright, 3 abortos al abrir Chrome). El servidor aislado lo gestiona la configuración del recorrido.
- `cd web && timeout 20s node --input-type=module -e '…chromium.launch()…'` (1, chromium, no está instalado el shell 1259). La misma comprobación con executablePath del shell local 1255 (1, shell, denegación de Mach).
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e recorridos/asignaciones.spec.ts` (1, playwright2, 1 passed y 2 failed por browserType.launch, SIGABRT). El primer caso comprueba acceso 404 antes de asignar, 200 tras asignar y 404 al reincorporarse.
- `node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/cuenta/acceso.ts,lib/cuenta/identidad.ts,lib/cuenta/despacho.ts,app/api/cuenta/invitaciones/route.ts` (0, mutacion_final, 97,59 % global, 162 muertos, 4 supervivientes, 0 expirados, 89 errores de compilación de mutantes). Todos superan el 85 %.

| Archivo | Mutación | Supervivientes |
| --- | ---: | ---: |
| acceso.ts | 100,00 % | 0 |
| identidad.ts | 100,00 % | 0 |
| despacho.ts | 94,12 % | 4 |
| app/api/cuenta/invitaciones/route.ts | 100,00 % | 0 |

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e recorridos/asignaciones.spec.ts --grep 'una incorporación posterior'` (0, e2e_http, 1 passed, solo el escenario HTTP).
- `git diff --check` y `git status --short --untracked-files=all` (0, diez archivos web permitidos, sin cambios ajenos).

Siguiente paso: Repetir asignaciones.spec.ts completo en el Mac con permiso para iniciar Chrome y coordinar la adaptación de la interfaz y los recorridos fuera del carril antes de publicar.
