# G-AISLAMIENTO · Base del motor con esquemas `expediente` y `reid`, RLS forzada y pruebas de fuga

Complejidad: muy alta (aislamiento de datos de clientes; base nueva, roles y RLS; cada fuga es un P1)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Tarjeta G-AISLAMIENTO del Plan 3 (`docs/superpowers/plans/2026-12-12-motor-expedientes.md`, «Fase G») y spec del motor
  §7 (`docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:214-222`): esquema `expediente` (contenido
  seudonimizado) y esquema `reid` (equivalencias), cada uno con su rol; todas las tablas con `despacho_id` y
  `expediente_id` en clave compuesta y **RLS forzada** con contexto **transaccional** (`SET LOCAL app.despacho_id`,
  `app.usuario_id` y `app.asunto_id`); permisos **por asunto** (miembros asignados), no solo por despacho.
- Diseño del coordinador (escrito en el plan del motor, bajo G-AISLAMIENTO): base propia `motor` con migraciones en
  `db/motor/` (carril B) y el migrador del núcleo (`src/cache/migrate.ts`, `migrate(pool, dir)`) apuntado a ese
  directorio; cada archivo de prueba crea su base temporal `motor_prueba_<hex>` (desde la URL de `DATABASE_URL`, que en la
  verificación es una base temporal propia, T67) y la borra al terminar; un rol de aplicación sin superusuario ni
  `bypassrls` (`motor_app` en producción; `motor_app_<hex>` temporal en pruebas, creado y borrado con su base), porque un
  superusuario se salta la RLS aunque sea FORCE. El usuario `chat` de la base es superusuario: las pruebas deben
  ejecutar las consultas **con el rol de aplicación** para que la RLS se pruebe de verdad.
- La fase G cierra solo con una revisión de seguridad CONFORME estricto (propietario, 13/12/2026): una fuga es un P1.

## Lo que hay que hacer

1. `db/motor/001_esquemas.sql`: esquemas `expediente` y `reid`; tablas mínimas para probar el aislamiento
   (`expediente.asuntos`, `expediente.miembros_asunto`, `expediente.documentos`, `reid.equivalencias`) con `despacho_id`
   y `expediente_id` en clave compuesta; `ENABLE` y `FORCE ROW LEVEL SECURITY` con políticas que leen
   `current_setting('app.despacho_id', true)`, `app.usuario_id` y `app.asunto_id` y exigen que el usuario sea miembro del
   asunto. Los permisos se conceden a un rol cuyo nombre recibe la migración (producción `motor_app`), sin
   superusuario ni `bypassrls`. Idempotente.
2. `src/expediente/bd/conexion.ts`: una transacción con contexto (`conContexto(pool, { despachoId, usuarioId, asuntoId },
   fn)`) que hace `SET LOCAL` de los tres valores (con `set_config(…, true)`, nunca concatenando texto) y `SET LOCAL ROLE`
   al rol de aplicación; sin contexto completo, no ejecuta nada.
3. `src/expediente/bd/migrar.ts`: aplica `db/motor/` a una base dada con el rol de aplicación indicado.
4. `tests/expediente/bd/entorno.ts`: crea y borra la base y el rol temporales de cada archivo de prueba.
5. Tests primero, en rojo.

## Comprobación previa

- Módulos y base nuevos, sin rojo previo sobre código existente.

## Archivos que puedes tocar

`db/motor/001_esquemas.sql`, `src/expediente/bd/conexion.ts`, `src/expediente/bd/migrar.ts`,
`tests/expediente/bd/entorno.ts`, `tests/expediente/bd/aislamiento.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `aislamiento.db.test.ts` (con el rol de aplicación, nunca como superusuario): dos despachos y dos asuntos por
  despacho; con el contexto de A no se ve, ni inserta, ni actualiza, ni borra nada de B (en `expediente` y en `reid`);
  dentro del mismo despacho, un usuario que no es miembro del asunto no ve sus documentos; sin contexto o con contexto
  incompleto, cero filas y las escrituras fallan; el contexto no sobrevive a la transacción (`SET LOCAL`); intentar
  `RESET ROLE` o fijar otro contexto a mitad no amplía el acceso; el rol de aplicación no es superusuario ni tiene
  `bypassrls` (comprobado en `pg_roles`).
- Limpieza: tras las pruebas no quedan bases `motor_prueba_%` ni roles `motor_app_%` (comprobado al final).
- Órdenes, a 0 y pegadas: `pnpm test -- tests/expediente/bd/aislamiento.db.test.ts`, `pnpm verificar --sin-mutantes`
  (base temporal propia) y `pnpm mutar --mutate src/expediente/bd/conexion.ts,src/expediente/bd/migrar.ts` con cada
  archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna conexión a la base del proyecto (`chat`) ni a `web`; nada queda creado al terminar. Solo cambian los archivos
  permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
