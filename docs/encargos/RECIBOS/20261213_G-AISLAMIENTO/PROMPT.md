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
  directorio; cada archivo de prueba crea su base temporal `motor_prueba_<epoch>_<hex>` (desde la URL de `DATABASE_URL`,
  que en la verificación es una base temporal propia, T67) y la borra al terminar.
- **Roles** (spec §7: «cada uno con su rol»): `motor_expediente` y `motor_reid` en producción, sin superusuario ni
  `bypassrls`, con LOGIN; en pruebas `motor_expediente_<epoch>_<hex>` y `motor_reid_<epoch>_<hex>`, con contraseña
  aleatoria (nunca literal ni en registros). El pool de la aplicación **se conecta como ese rol** (no `SET ROLE`: un
  superusuario puede volver con `RESET ROLE`); las migraciones van por otra conexión, la del dueño (`chat`). El nombre del
  rol le llega a la migración por `set_config` y se usa con `format('%I', …)` en un bloque `DO`, sin concatenar texto.
- **Límite del contexto, escrito así en el plan:** la RLS protege de un filtro olvidado, no de SQL arbitrario (cualquier
  sesión puede llamar a `set_config`). Por eso `conContexto` no entrega el cliente crudo: solo una función de consulta
  parametrizada dentro de la transacción.
- La fase G cierra solo con una revisión de seguridad CONFORME estricto (propietario, 13/12/2026): una fuga es un P1.

## Lo que hay que hacer

1. `db/motor/001_esquemas.sql`: esquemas `expediente` y `reid`; tablas mínimas para probar el aislamiento
   (`expediente.asuntos`, `expediente.miembros_asunto`, `expediente.documentos`, `reid.equivalencias`) con `despacho_id`
   y `expediente_id` en clave compuesta; `ENABLE` y `FORCE ROW LEVEL SECURITY` con políticas que leen
   `current_setting('app.despacho_id', true)`, `app.usuario_id` y `app.asunto_id` y exigen que el usuario sea miembro del
   asunto (la política de `miembros_asunto` no puede consultarse a sí misma: resuélvelo sin recursión). Permisos:
   `expediente` solo para el rol de expediente y `reid` solo para el de reid. Idempotente.
2. `src/expediente/bd/conexion.ts`: una transacción con contexto (`conContexto(pool, { despachoId, usuarioId, asuntoId },
   fn)`) sobre un pool conectado como el rol de aplicación, que fija los tres valores con `set_config(…, true)` y entrega
   a `fn` solo una función de consulta parametrizada (no el cliente); sin contexto completo, no ejecuta nada.
3. `src/expediente/bd/migrar.ts`: aplica `db/motor/` a una base dada con el rol de aplicación indicado.
4. `tests/expediente/bd/entorno.ts`: crea y borra la base y los roles temporales de cada archivo de prueba; al empezar,
   barre los huérfanos de más de una hora (por el `<epoch>` del nombre), porque los roles son del clúster y el borrado de
   la base `verif_*` (T67) no los quita.
5. Tests primero, en rojo.

## Comprobación previa

- Módulos y base nuevos, sin rojo previo sobre código existente.

## Archivos que puedes tocar

`db/motor/001_esquemas.sql`, `src/expediente/bd/conexion.ts`, `src/expediente/bd/migrar.ts`,
`tests/expediente/bd/entorno.ts`, `tests/expediente/bd/aislamiento.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `aislamiento.db.test.ts` (con el rol de aplicación, nunca como superusuario): dos despachos y dos asuntos por
  despacho; el pool es el rol de aplicación (`current_user`, `rolsuper` y `rolbypassrls` falsos en `pg_roles`); con el
  contexto de A no se ve, ni inserta, ni actualiza, ni borra nada de B (en `expediente` y en `reid`);
  dentro del mismo despacho, un usuario que no es miembro del asunto no ve sus documentos; sin contexto o con contexto
  incompleto, cero filas y las escrituras fallan; el contexto no sobrevive a la transacción; `conContexto` no expone el
  cliente; el rol de `expediente` no lee `reid` y el de `reid` no lee `expediente`; la política de `miembros_asunto`
  funciona sin recursión.
- Limpieza: recuento de bases `motor_prueba_%` y roles `motor_expediente_%`/`motor_reid_%` antes y después de las pruebas
  **y de la pasada de mutación**: el mismo. Pega también los segundos por mutante.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/expediente/bd/aislamiento.db.test.ts`, `pnpm verificar --sin-mutantes`
  (base temporal propia) y `pnpm mutar --mutate src/expediente/bd/conexion.ts,src/expediente/bd/migrar.ts` con cada
  archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna conexión a la base del proyecto (`chat`) ni a `web`; nada queda creado al terminar. La CI usa Postgres 17 con
  el usuario `chat` (`.github/workflows/verificar.yml:18-24`), que puede crear bases y roles. Solo cambian los archivos
  permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
