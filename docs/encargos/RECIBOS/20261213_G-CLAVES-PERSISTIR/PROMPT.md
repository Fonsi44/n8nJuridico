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

# G-CLAVES-PERSISTIR · Persistir sobres y aplicar el registro de borrados antes de servir una restauración

Complejidad: muy alta (separación de copias, autorización y borrado verificable ante fallos parciales)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- G-APROBACION-PERSISTIR, dependencia integrada en `dc4a978`, aporta `crearEntorno({ conexiones: 2 })` (`tests/expediente/bd/entorno.ts:49-70`) y el test general de RLS (`tests/expediente/bd/aislamiento.db.test.ts:78-85`). Usa ese ayudante para concurrencia sin modificar esos archivos.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:47-59,67-68,89` y spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:214-222,260-270`. D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'borrado|ventana' docs/encargos/RECIBOS/20261213_G-CLAVES/ENCARGO.md` (líneas 25-27) exige independencia del registro. `pjm search "borrado"` confirma la integración del cifrado.
- `src/expediente/claves/almacen.ts:7-51` y `borrado.ts:4-28` son síncronos. `src/expediente/claves/sobre.ts:14-17,44-52` autentica la tupla de contexto. `src/expediente/adaptadores/claves-memoria.ts:14-48` solo conserva estado local.
- El despacho configura los plazos por categoría. Decisión del propietario (13/12/2026): copias de datos 35 días y copias de claves 30 días (`copiasClaves < copiasDatos`). La política y sus pruebas son de G-CLAVES-RETENCION. El registro independiente de borrados no se purga aquí y no puede vivir menos que `copiasDatos`. No programes purgas reales.
- PENDIENTE DEL COORDINADOR: confirmar los destinos independientes de copias y del registro externo en despliegue. Aquí se prueba el mecanismo en bases temporales.

## Lo que hay que hacer

1. Empieza por el test de integración con `crearEntorno` de `tests/expediente/bd/entorno.ts`. Prepara dos bases temporales independientes (almacén y registro) con `migrar` y roles propios como en `tests/expediente/bd/aislamiento.db.test.ts:35-53`. Provisiona las mismas asignaciones sintéticas. La aplicación usa `conContexto` (`src/expediente/bd/conexion.ts:15-47`) y los pools sin privilegios. Cierra ambos entornos aunque falle el segundo.
2. Crea `db/motor/003_claves.sql` (003 o el siguiente libre tras integrar la dependencia). Si otro carril toma el número, el coordinador renumera (`docs/encargos/RECIBOS/20261213_D1-ASUNTOS/ENCARGO.md:25`). Define `expediente.claves_envueltas` con una fila atómica por (despacho_id, expediente_id), id_maestra opaco y dos bytea obligatorios para contenido y equivalencias. Define `expediente.registro_borrados` con esa PK y fecha de servidor, sin material criptográfico. Aplica la migración común en ambos entornos, escribe cada tabla exclusivamente en la base que le corresponde. FK compuesta a asuntos sin cascada, ENABLE y FORCE RLS, USING y WITH CHECK con `expediente.autorizado`. Sigue `db/motor/001_esquemas.sql:57-99`. Solo SELECT e INSERT sobre marcas y además DELETE sobre sobres para el rol expediente. Sin acceso PUBLIC o reid. Nunca guardar datos, claves en claro ni la maestra.
3. En `src/expediente/adaptadores/claves-postgres.ts` exporta `clavesPostgres(almacen:Pool, registro:Pool, contexto:Contexto, maestra:Maestra)` con `crear():Promise<void>`, `obtener(tipo:TipoClave):Promise<Buffer>`, `marcar():Promise<void>`, `borrar():Promise<void>` y `aplicarBorrado():Promise<boolean>`. Deriva la referencia únicamente del contexto copiado al entrar. No conviertas los puertos síncronos en promesas ficticias. Reutiliza `envolver` y `desenvolver` y la generación independiente de 32 bytes con limpieza en finally de `almacen.ts:29-39`. El llamante limpia el buffer devuelto. Alta sin reemplazo, rechazo de tipo desconocido y errores sin secretos ni datos del asunto.
4. Exige destinos distintos mediante la terna SQL `(current_database(), inet_server_addr(), inet_server_port())` obtenida de cada conexión. Rechaza identidades incompletas o iguales, incluidos dos pools a la misma base. Explica en RESULTADO que esto no acredita independencia física. En cada operación verifica la visibilidad de asuntos en ambos destinos. Ausencia o denegación indistinguibles, `Asunto no disponible` para 404. Una consulta sin acceso al registro nunca equivale a ausencia de marca. Serializa por pareja mediante bloqueo asesor transaccional en registro (`src/expediente/bd/aprobaciones.ts:54`), siempre antes de acceder al almacén, y usa SQL parametrizado. Antes de crear u obtener comprueba el registro vivo. Con marca, purga, verifica ausencia y deniega. Cualquier fallo impide entregar claves.
5. `marcar()` confirma primero la marca duradera en el registro con `INSERT … ON CONFLICT DO NOTHING` en transacción propia. Marcar sin sobre es idempotente para un asunto autorizado, incluidas las repeticiones. `aplicarBorrado()` lee la marca del registro independiente bajo el bloqueo del paso 4. Sin marca devuelve false sin tocar el sobre. Con marca hace `DELETE` de la fila de `expediente.claves_envueltas` de esa pareja en el almacén, comprueba con un nuevo SELECT que no queda y devuelve true, incluso si ya faltaba. Si falla la purga, conserva la marca y devuelve error. `borrar()` exige marca previa, llama a `aplicarBorrado()` y, si devuelve false, responde «Asunto no disponible». No crea la marca por sí mismo. La secuencia de borrado es `await marcar()` y después `await borrar()` en otra transacción. La restauración llama obligatoriamente a `aplicarBorrado()` antes de servir cada expediente de la copia. Nunca restaures las marcas desde la copia de sobres. No confundir la ausencia de marca con una lectura fallida o sin autorización.

## Comprobación previa

- En `49c2250` tras integrar `dc4a978`, `ls db/motor` mostró `001_esquemas.sql` y `002_aprobaciones.sql`. `rg -n 'claves_envueltas|registro_borrados|retencion' db/motor` dio rc 1. `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {RegistroMemoria}=require("./src/expediente/adaptadores/claves-memoria.ts"),r=new RegistroMemoria();r.registrar({despacho:"A",expediente:"1"}); console.log(r.listar().length,new RegistroMemoria().listar().length)'` imprimió `1 0`. Falta persistencia entre instancias. Ninguna conexión a base real para esta comprobación.

## Archivos que puedes tocar

`db/motor/003_claves.sql`, `src/expediente/adaptadores/claves-postgres.ts`, `tests/expediente/adaptadores/claves-postgres.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba ambos sobres desde otra instancia, creación concurrente sin reemplazo, separación por despacho y asunto, no miembro, reid, bases idénticas, pérdida de acceso al registro y fallo de purga tras confirmar marca. Sin marca verifica `aplicarBorrado() === false` tras esperar su promesa, rechazo de `borrar()` y conservación del sobre. Marca dos veces un asunto autorizado sin sobre y exige una sola marca. En la prueba de integración restaura únicamente la fila envuelta previa al borrado con el dueño de la base de prueba. Antes de servir la copia, llama a `aplicarBorrado()` y comprueba true, ausencia física de la fila y conservación de la marca independiente incluso al repetir. Verifica que obtener y recrear fallan, que no queda fila y que otro expediente sigue legible. Reintento de borrado y carrera crear/borrar. Datos aleatorios en memoria, sin volcados.
- `GIT_DIR=/nonexistent pnpm test -- tests/expediente/adaptadores/claves-postgres.db.test.ts tests/expediente/claves tests/expediente/bd/aislamiento.db.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/expediente/adaptadores/claves-postgres.ts`.

## Aceptación

- Órdenes a 0 y ≥ 85 % por fuente (regla 8g). Acredita ejecución con BD y limpieza de bases y roles tras tests y mutación. Distingue restauración sintética de una verificación de copias de producción. Solo archivos permitidos. Sin APIs ni Llavero real.

## Dudas para el coordinador

¿Se aprueba el contrato asíncrono separado y la provisión de asignaciones en el registro independiente? La persistencia de configuración corporativa y la programación de copias requieren un responsable de despliegue.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
