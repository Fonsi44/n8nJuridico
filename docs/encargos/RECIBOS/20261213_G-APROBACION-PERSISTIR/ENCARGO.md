# G-APROBACION-PERSISTIR · Guardar revisiones humanas e invalidaciones por asunto

Complejidad: muy alta (vigencia de aprobaciones entre procesos, concurrencia y aislamiento por asunto)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:47-56,69-72,91-92`, spec `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:145-154,214-227`, D7, D33 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -il 'aprobación' docs/` y `pjm search "aprobación"` sitúan G-APROBACION y G-SALIDA en el dominio.
- `src/expediente/dominio/aprobacion.ts:16-55` invalida por cambio de conjunto o del pasaje afectado y exige revisión humana. `src/expediente/dominio/huellas.ts:15-33` fija cinco huellas y su orden. `src/salida/contenido-aprobado.ts:11-21` y `tests/salida/arquitectura.test.ts:40-54` reservan la construcción al dominio. Una fila leída nunca equivale a una autorización de envío.

## Lo que hay que hacer

1. Escribe primero `tests/expediente/bd/aprobaciones.db.test.ts` contra el repositorio ausente. Usa `crearEntorno`, `migrar` y cierre como en `tests/expediente/bd/aislamiento.db.test.ts:35-53`. El dueño solo provisiona. Usa el pool de expediente para las operaciones.
   Generaliza `tests/expediente/bd/aislamiento.db.test.ts:73-79`. Selecciona todas las tablas `relkind='r'` de expediente y reid sin filtrar por los indicadores de RLS. Exige en cada fila `relrowsecurity` y `relforcerowsecurity` verdaderos y como subconjunto obligatorio `expediente.asuntos`, `expediente.documentos`, `expediente.miembros_asunto` y `reid.equivalencias`. Verifica además las tres nuevas del paso 2 en su test.
   En `tests/expediente/bd/entorno.ts:49-70` da a `crearEntorno({ conexiones = 1 }: { conexiones?: number } = {})` el valor por defecto actual. Propágalo a `crearRol` como máximo del pool de aplicación. Mantén el del dueño y la limpieza. Prueba el valor por defecto y usa `crearEntorno({conexiones:2})` para acreditar dos conexiones simultáneas con distintos `pg_backend_pid()`.
2. Crea `db/motor/002_aprobaciones.sql` (002 o el siguiente libre en `db/motor/`, solo está 001 en la comprobación). Si otro carril toma el número, el coordinador renumera (precedente `docs/encargos/RECIBOS/20261213_D1-ASUNTOS/ENCARGO.md:25`). En `expediente` crea `estado_aprobacion` con PK (despacho_id, expediente_id), FK a asuntos, revision UUID, documentos (ids opacos únicos ordenados en text[]) y conjunto (SHA-256 de JSON de ids de documento únicos ordenados). Crea `huellas_pasaje` con la misma pareja, pasaje_id opaco y las cinco huellas, PK por pareja y pasaje. Crea `aprobaciones` con pareja, pasaje_id, aprobacion_id UUID nuevo por aprobación, las cinco huellas revisadas, conjunto, usuario_id de contexto, aprobada_en e invalidada_en nullable (timestamptz del servidor). PK por pareja y aprobacion_id, índice único parcial por pareja y pasaje para la vigente. FK compuesta al estado sin borrar historial al retirar un pasaje. Huellas hex minúsculas de longitud 64 (`huellas.ts:15-16`). Sin texto ni diccionario.
3. En las tres tablas aplica ENABLE y FORCE RLS con USING y WITH CHECK mediante `expediente.autorizado` de `db/motor/001_esquemas.sql:57-80`. Permisos mínimos por `app.rol_expediente` y `format('%I',…)`, sin permisos para PUBLIC ni reid. Historial sin DELETE y con UPDATE solo de invalidada_en. SQL parametrizado con `conContexto` (`src/expediente/bd/conexion.ts:15-47`). Asunto ajeno e inexistente dan el mismo error `Asunto no disponible` para traducir a 404.
4. En `src/expediente/bd/aprobaciones.ts` exporta `repositorioAprobaciones(pool: Pool, contexto: Contexto)`. Cada operación toma una copia inmutable del contexto y de las entradas antes de esperar. Serializa escrituras por pareja dentro de la transacción, incluida el alta inicial (bloqueo asesor de transacción por clave compuesta y relectura tras adquirirlo). No exijas UPDATE sobre asuntos. Ofrece:
   - `leer(): Promise<{revision:string|null, vigentes:ReadonlyMap<string,string>}>`, instante coherente con pasaje → aprobacion_id. Sin alta devuelve null y mapa vacío solo si el asunto es accesible.
   - `actualizar(esperada:string|null, documentos:readonly string[], pasajes:ReadonlyMap<string,Huellas>): Promise<{revision:string, invalidadas:string[]}>`. Solo acepta la revisión actual, null solo al iniciar. Valida ids opacos no vacíos y `copiarHuellas`. Persiste la foto completa con UUID nuevo. Invalida todo ante cambio de conjunto documental y solo los pasajes retirados o con huellas distintas en otro caso. Devuelve ids de pasaje afectados ordenados. Reordenar documentos conserva aprobaciones. Mantén historial incluso si vuelve el mismo contenido.
   - `aprobar(revision:string, id:string, texto:string, revisada:string): Promise<string>`. Exige revisión actual y pasaje existente. Recupera documentos y huellasAlmacenadas de la misma revisión. Crea la instancia efímera `new Aprobaciones(documentos, new Map([[id, huellasAlmacenadas]]))`, llama a `aprobar(id, texto, revisada)` y descarta el resultado. No importes `contenido-aprobado` (`tests/salida/arquitectura.test.ts:30,48`). Invalida la anterior de ese pasaje e inserta la nueva en la misma transacción. Devuelve su UUID. No guardes el texto ni reconstruyas objetos de salida desde SQL.
   - `vigente(id:string, aprobacionId:string, actuales:Huellas): Promise<boolean>`. Consulta de nuevo con contexto, coteja id de aprobación activa, pasaje, conjunto y las cinco huellas con el estado actual. Sin coincidencia devuelve false. Un error de lectura nunca habilita el envío. El método es asíncrono, no lo conectes al predicado síncrono de `src/salida/puerta.ts:7-10`.
5. Ante revisión obsoleta aborta con `Revisión obsoleta`, sin escrituras parciales. Sin contenido, huellas completas, errores SQL ni datos de cliente en registros generales.

## Comprobación previa

- En `6e29c79`, `rg -n 'aprobaciones|invalidaciones' db/motor` salió a 1. Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {Aprobaciones}=require("./src/expediente/dominio/aprobacion.ts"),{sha256,compuesta}=require("./src/expediente/dominio/huellas.ts"),s=sha256("sintético"),h={pasaje:s,diccionario:s,politica:s,detectores:s,ocr:s},nueva=()=>new Aprobaciones(["d"],new Map([["p",h]])),a=nueva();a.aprobar("p","sintético",compuesta(h)); console.log(a.vigente(a.emitir("p")));nueva().emitir("p")'`. Observé `true` y `Error: Sin aprobación vigente` en la segunda instancia. La prueba acredita el límite de la memoria local.

## Archivos que puedes tocar

`db/motor/002_aprobaciones.sql`, `src/expediente/bd/aprobaciones.ts`, `tests/expediente/bd/aprobaciones.db.test.ts`, `tests/expediente/bd/aislamiento.db.test.ts`, `tests/expediente/bd/entorno.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Postgres real. Reaplica migrador, lee desde otra instancia, cambia cada huella por separado, retira y repón un pasaje y un documento, reaprueba texto idéntico y rechaza el UUID antiguo. Prueba revisión y texto erróneos, historial sin texto, actualización y aprobación concurrentes, dos actualizaciones con igual revisión (solo una prospera), rollback y denegación sin contexto, con reid, con otro despacho o asunto y al retirar membresía. Comprueba RLS con consultas sin filtro y cierre de bases y roles incluso tras mutación.
- `GIT_DIR=/nonexistent pnpm test -- tests/expediente/bd/aprobaciones.db.test.ts tests/expediente/bd/aislamiento.db.test.ts tests/expediente/dominio/aprobacion.test.ts tests/salida/arquitectura.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/expediente/bd/aprobaciones.ts`.

## Aceptación

- Órdenes a 0, pruebas de BD ejecutadas y fuente ≥ 85 % (regla 8g). Pega resultados y limpieza en RESULTADO. Solo archivos permitidos. Ninguna llamada a APIs ni modificación de la puerta, del dominio o de los controles.

- RESULTADO dirá que `vigente` solo es fiable si antes se llamó a `actualizar` (`src/expediente/dominio/aprobacion.ts:16`) y que la conexión con la puerta corresponde a G-SALIDA-RED o G-WEB-MIGRACION.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
