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

# G-MFA-RECUPERACIONB · Recuperar el segundo factor y registrar su restablecimiento por el titular

Complejidad: muy alta (consumo único, límite compartido con TOTP, permisos y actividad transaccional)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Reparación (G-MFA-RECUPERACION volvió bloqueada)

- Empieza reaplicando el trabajo ya hecho: `git apply docs/encargos/RECIBOS/20261213_G-MFA-RECUPERACION/codex.diff` desde la raíz del worktree (sin `--index`, como H08B)
  (ocho archivos). Revísalo contra este encargo antes de seguir; lo que esté bien, no lo rehagas.
- Motivo del bloqueo: `web/pruebas/cuenta-invitaciones.test.ts` compara el alta completa y ahora llega también
  `codigosRecuperacion` (su línea 129). Ese archivo entra en la lista: adapta su ayudante para que compare solo
  `{id, correo}` y descarte los códigos, sin aflojar ninguna otra aserción.
- Termina la mutación de `recuperacion.ts`, `mfa.ts` y la ruta de restablecer, y escribe `tmp_codex/RESULTADO.md`
  completo, con la tabla por archivo y los eliminados sin contar los tiempos agotados.

## Forma de trabajo (la primera sesión terminó sin RESULTADO)

- Escribe `tmp_codex/RESULTADO.md` al empezar, con sus apartados vacíos, y actualízalo después de cada orden.
- Nada en segundo plano. La mutación, un archivo por orden: `recuperacion.ts`, `mfa.ts` y la ruta de restablecer.
- No des el trabajo por terminado hasta que RESULTADO tenga la tabla de mutación por archivo.

## Antecedentes

- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:80-88,92`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245`, `docs/empresa/plan-de-empresa.md:462`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'G-MFA|recuperación' docs/superpowers/plans/2026-12-12-motor-expedientes.md` y `pjm search "MFA"` confirman el plan y la integración del núcleo. Interfaz y recorridos completos corresponden a G-MFA-UI-RECUPERACION y G-MFA-RECORRIDOS.
- G-MFA está integrada en `9f5a9dc`. `web/migraciones/024_e_mfa.sql:1-29` crea las dos tablas y limpia factores y retos al retirar la cuenta. `web/lib/cuenta/mfa.ts:54-78,101-145` crea una fila de contador sin semilla y distingue factor confirmado por `semilla_cifrada`. `web/app/api/cuenta/mfa/route.ts:5-15` valida `solicitudMfa`, delega preparar y envía el resto a `confirmarSegundoFactor(entrada:unknown)` en `web/lib/cuenta/sesion.ts:46-61`. Este ya llama a `confirmarReto`, abre la sesión en su transacción y publica la cookie tras el commit. No modifiques esas dos rutas de ejecución externas a `mfa.ts`.
- Coordinación: no lanzar hasta integrar P1-INVITACION-RECORRIDOS. Comparte `web/recorridos/utiles.ts`. En sus líneas 45-47 `completarAlta` devuelve el JSON entero y `web/recorridos/cuenta.spec.ts:121-122` exige solo `correo` e `id`. El cambio del paso 6 es necesario para mantener ese contrato.
- Decisión 7 del propietario del 13/12/2026. Diez códigos de recuperación de un uso al activar TOTP, mostrados una sola vez y almacenados solo como huella, y restablecimiento por el titular para un miembro de su despacho con anotación en actividad. El titular no recibe códigos ajenos. Otra membresía da 403 neutro (coordinación, 13/12, Plan 3:82-83). El procedimiento para varias membresías se reserva a G-MFA-MULTI.

## Lo que hay que hacer

1. Empieza por `web/pruebas/cuenta-recuperacion.test.ts` en esquemas aleatorios de `web/pruebas/aislamiento.ts`. Crea `web/migraciones/025_e_mfa_recuperacion.sql` tras `024_e_mfa.sql`. El número 025 es fijo por coordinación. La FK de la tabla del paso 2 debe propagar la retirada del factor a sus códigos. Comprueba el borrado en cascada y también la retirada lógica por el marcador de `web/lib/cuenta/identidad.ts:23-31`, que en la 024 elimina el factor. No edites la 024.
2. En `web/lib/cuenta/recuperacion.ts` y en la migración del paso 1. Añade `codigos_recuperacion_mfa` con `cuenta_id uuid NOT NULL REFERENCES factores_mfa(cuenta_id) ON DELETE CASCADE`, huella SHA-256 única y `usado_en timestamptz` nulable. `generarCodigosRecuperacion(cliente:PoolClient,cuentaId:string):Promise<string[]>` genera diez códigos independientes con `randomBytes(10).toString('hex')`, 80 bits por código y 20 caracteres hex minúsculos (mínimo comunicado por coordinación el 13/12/2026). Calcula la huella en `recuperacion.ts` con `createHash('sha256').update(codigo).digest('hex')` de `node:crypto` tanto al generar como al consumir. No importes nada de `mfa.ts` en `recuperacion.ts`. Almacena únicamente la huella y muestra los códigos en la respuesta de alta una sola vez. No los incluyas en ninguna lectura posterior.
3. `usarCodigoRecuperacion(cliente:PoolClient,cuentaId:string,codigo:string):Promise<boolean>` solo admite `/^[0-9a-f]{20}$/`. En el mismo contexto de primer factor, con reto vigente y factor inscrito (`estado.factor` no nulo, una mera fila de contador no basta), consume mediante `UPDATE codigos_recuperacion_mfa AS r SET usado_en=clock_timestamp() FROM factores_mfa AS f WHERE f.cuenta_id=r.cuenta_id AND f.semilla_cifrada IS NOT NULL AND r.cuenta_id=$1 AND r.huella=$2 AND r.usado_en IS NULL RETURNING r.cuenta_id`. Si solo existe el contador, rechaza como un fallo mediante `registrarFallo`, sin consumo ni apertura de sesión. Solo `{accion:'recuperar',codigo}`, sin identificador de cuenta. Comparte con TOTP el límite de cinco fallos en cinco minutos (instrucción de coordinación del 13/12/2026). Confirma consumo, cierre de retos y sesión de forma atómica. No genera otros códigos ni sustituye el factor.
4. `POST /api/cuenta/mfa/restablecer` admite solo `{miembroId}` UUID con mismo origen y sesión completa. En `recuperacion.ts` reimplementa la consulta privada de titularidad de `despacho.ts:29-38`. Usa `SELECT d.id FROM despachos d JOIN miembros m ON m.despacho_id=d.id WHERE m.cuenta_id=$1 AND m.rol='titular' LIMIT 2 FOR UPDATE OF d, m` con el actor autenticado. Exige una sola fila. `propio` no se exporta y no debes editar `despacho.ts`. `restablecerSegundoFactor(cliente:PoolClient,actorId:string,miembroId:string):Promise<{estado:200|403|404,message:string}>` devuelve estado y mensaje para que la ruta distinga los 403. Aplica en este orden las comprobaciones de la ruta y el servicio.
   1. Sin sesión completa, 401.
   2. Origen ajeno, 403. Tras comprobar el origen valida el cuerpo estricto (400 si es inválido).
   3. Si la consulta de titularidad del actor no da exactamente una fila, 403.
   4. Si el destinatario no existe o no tiene membresía en el despacho del actor, el mismo 404 con `{message:"Revise la lista de miembros del despacho."}` (`web/lib/cuenta/despacho.ts:106`). Busca aquí la membresía sin filtrar por rol, para que el titular llegue al paso siguiente. Bloquea la cuenta destinataria, relee y bloquea sus membresías en una sentencia posterior, y lee el correo en servidor. Así ves las altas concurrentes que terminaron mientras esperabas (`web/lib/cuenta/despacho.ts:138-153`).
   5. Si es el propio titular, 403 con `{message:"No puede restablecer su propio segundo factor."}`. Anótalo en RESULTADO.
   6. Si el miembro tiene otra membresía en cualquier otro despacho, incluida titularidad, 403 con `{message:"No se puede restablecer desde aquí. Contacte con soporte."}` sin nombrar el otro despacho. Anota en RESULTADO la limitación hasta G-MFA-MULTI.

   Ningún rechazo cambia datos ni añade actividad. Mantén los bloqueos hasta confirmar. Solo entonces borra factor, retos, códigos y sesiones del miembro. Una fila de contador sin semilla también se retira con 200 y actividad. Repetir el restablecimiento sin nuevo estado que retirar devuelve 200 sin duplicar la anotación. En la misma transacción inserta en `actividad_despacho` el despacho, actor y detalle «Segundo factor restablecido para <correo>», sustituyendo <correo> por el correo del miembro leído en servidor como en `despacho.ts:101-110` (`web/migraciones/002_expedientes.sql:1-8`). Nada más en el detalle, ni ids ni códigos. El correo se limita a esa actividad privada, nunca a registros generales. Sin acceso del titular a los códigos. Éxito 200 con `{message:"Segundo factor restablecido."}`. Al siguiente acceso el miembro debe inscribirse otra vez.
5. En `web/lib/cuenta/mfa.ts:11-18,148-202` amplía tanto `solicitudMfa` como la validación interna de `confirmarReto(c:PoolClient,reto:string|null,entrada:unknown)` con la variante estricta de recuperación del paso 3. Esa segunda validación debe seguir rechazando `preparar`. Usa `bloquear` y `registrarFallo` para que los rechazos computables se confirmen. El éxito de recuperación borra los retos sin tocar `ultimo` ni la semilla. Invoca la generación en la transacción de primera confirmación del alta, no al preparar ni en confirmaciones posteriores. Devuelve `200 {id,correo,codigosRecuperacion:string[]}` solo al confirmar la inscripción por primera vez y `200 {id,correo}` en verificación y recuperación. En `{cuenta,respuesta}` de `confirmarReto`, `cuenta` sigue siendo exclusivamente `{id,correo}`. Los códigos van solo en el JSON de `respuesta` en alta. Usa el mismo bloqueo de cuenta y reto, contador, hora de base y apertura de sesión del núcleo. Mantén 400 para cuerpo inválido, 403 para origen ajeno, 401 genérico para reto o código rechazado, 429 para límite y 503 ante error interno. Respuestas `private, no-store`. No devuelvas cookies de sesión antes del commit ni expongas códigos en trazas, captura, errores o almacenamiento de navegador.

6. Ajusta únicamente las expectativas de la primera alta en `web/pruebas/cuenta-mfa.test.ts:139-142,400-416` y `web/pruebas/cuenta-acceso.test.ts:71-73,126-137,162-183`. Separa los códigos de la identidad antes de compararla con `cuentaActual()` y la reentrada. Mantén igualdad estricta y añade la nueva tabla a la limpieza. En `web/recorridos/utiles.ts:31-50` limita el retorno de `completarAlta` a `{id:cuenta.id,correo:cuenta.correo}` tras comprobar los campos. La identidad sintética no debe propagar códigos a los demás recorridos (`web/recorridos/cuenta.spec.ts:121-122`). Conserva cualquier ayudante integrado entretanto.

## Comprobación previa

- En `main` (`e939f43`) ejecuté `rg -n 'codigos_recuperacion_mfa|usarCodigoRecuperacion|restablecerSegundoFactor' web/{lib/cuenta,app/api/cuenta,migraciones}` y obtuve rc 1. `ls web/migraciones/ | tail -4` termina en `024_e_mfa.sql`. La unión de `web/lib/cuenta/mfa.ts:11-18` solo admite preparar y confirmar. Los tests exactos del paso 6 esperan solo identidad incluso en el alta.

## Archivos que puedes tocar

`web/migraciones/025_e_mfa_recuperacion.sql`, `web/lib/cuenta/recuperacion.ts`, `web/lib/cuenta/mfa.ts`, `web/app/api/cuenta/mfa/restablecer/route.ts`, `web/pruebas/cuenta-recuperacion.test.ts`, `web/pruebas/cuenta-mfa.test.ts`, `web/pruebas/cuenta-acceso.test.ts`, `web/recorridos/utiles.ts`, `web/pruebas/cuenta-invitaciones.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba dedicada en `web/pruebas/cuenta-mfa.test.ts`. Tras el primer factor, antes de confirmar, comprueba en BD que existe una fila de `factores_mfa` con `semilla_cifrada IS NULL` y `ultimo IS NULL`. Llama a `preparar` y exige 200, `modo:"alta"` y semilla Base32 válida, sin sesión ni códigos de recuperación. Tras confirmar y volver a entrar, `preparar` devuelve solo `{modo:"verificar"}`. Distingue esta regresión ya cubierta por el diseño de G-MFA del rojo nuevo de recuperación.
- En `web/pruebas/cuenta-mfa.test.ts` añade además una prueba dedicada con un miembro de una sola membresía, reto válido y fila de contador a cero con `semilla_cifrada NULL`. Inserta directamente la huella de un código sintético válido y sin usar. Comprueba con `usarCodigoRecuperacion` que la unión del paso 3 devuelve false y conserva `usado_en IS NULL`. Por la ruta `recuperar` exige 401, un fallo, código aún sin usar y cero sesiones. Como titular restablece a ese mismo miembro, espera 200, retirada del contador, código y reto, y la actividad exacta. Repite con 200 y comprueba que la actividad no se duplica. Prueba el orden de las denegaciones, incluida petición sin sesión de otro origen, actor sin titularidad con destinatario inexistente y los dos mensajes distintos de 403.
- `cuenta-recuperacion.test.ts` cubre migración, ambas rutas, conexión de `mfa.ts` y módulo de recuperación en Postgres real. Diez códigos distintos devueltos una vez, solo huellas en BD, consumo concurrente único, fallo y rollback de apertura, límite combinado con TOTP, renovación y expiración. Cubre titular, miembro ajeno o inexistente, usuario sin rol, autorrestablecimiento denegado, revocación total, alta posterior, otra membresía incluida titularidad rechazada con 403 neutro sin alterar datos, alta concurrente en otro despacho, actividad exacta y rollback si falla la anotación. Verifica limpieza de `factores_mfa`, `retos_mfa` y `codigos_recuperacion_mfa` al retirar la cuenta.
- `web/lib/cuenta/acceso.ts:26-32` y `web/lib/cuenta/identidad.ts:64-70` crean una titularidad propia. Un invitado ordinario conserva esa otra membresía y obtiene 403. Para el 200 crea en el esquema de prueba una cuenta que solo sea miembro del despacho del actor. No suprimas una titularidad de producto. `cuenta-acceso.test.ts` compara identidades y limpieza, `cuenta.spec.ts:121-122` controla el retorno de `completarAlta`. Ejecuta `pnpm -C web exec playwright test cuenta.spec.ts --list` solo para descubrimiento. El coordinador comprueba en navegador el caso de `completarAlta`, sin arrancar servidores desde el encargo.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `env -u WEB_MFA_KEY node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `pnpm -C web mutar --mutate 'lib/cuenta/recuperacion.ts,app/api/cuenta/mfa/restablecer/route.ts'` y `pnpm -C web mutar --mutate 'lib/cuenta/mfa.ts'`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), una sola apertura por reto y una sola entrega de los códigos. RESULTADO explica el rechazo del autorrestablecimiento, la distinción entre 403 neutro y 404 y su límite hasta G-MFA-MULTI. Sin proveedores, cuentas reales, cambios de controles, interfaz ni archivos fuera de la lista.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
