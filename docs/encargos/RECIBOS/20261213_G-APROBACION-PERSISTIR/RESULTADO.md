# G-APROBACION-PERSISTIR · Carril B · 13/12/2026

Trabajo sobre `d43498e`, sin commit ni operación de integración. Solo datos sintéticos.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo de ejecución.
- `superpowers:test-driven-development` para probar primero el módulo ausente, el límite de conexiones, el esquema y los casos de incoherencia.
- `superpowers:systematic-debugging` para identificar el alcance real de Vitest, la espera en cola, las diferencias de codificación y la comprobación incompleta del conjunto.
- `superpowers:verification-before-completion` para contrastar códigos, cobertura, resultados de mutación, catálogo de Postgres y alcance del cambio.
- Consulté la aplicabilidad de las skills locales. `encargo-codex` e `integrar-encargo` reservan esas acciones al coordinador. `cierre-de-sesion` remite a Codex a este recibo.

## Bloqueado

Sin bloqueo para entregar el cambio. Las 75 pruebas focales pasaron con Postgres real, incluidas 26 de aprobaciones y 23 de aislamiento. La suite general marcó una prueba omitida fuera del alcance. En la ejecución detallada, `tests/expediente/adaptadores/llavero.test.ts` omitió el ciclo real en macOS porque `security create-keychain` devolvió 50.

## Cambiado

- `db/motor/002_aprobaciones.sql` crea estado, huellas e historial, validación de ids, claves, índice único parcial, políticas RLS forzadas y permisos de tabla, columna y función.
- `src/expediente/bd/aprobaciones.ts` implementa lectura coherente, sustitución de foto, aprobación por el dominio y cotejo de vigencia por asunto.
- `tests/expediente/bd/aprobaciones.db.test.ts` cubre persistencia, revisores distintos, huellas, historial, permisos, ids, aislamiento, rollback y carreras en Postgres.
- `tests/expediente/bd/aislamiento.db.test.ts` comprueba todas las tablas ordinarias, las cuatro obligatorias y la configuración predeterminada de los pools.
- `tests/expediente/bd/entorno.ts` permite dos conexiones por rol de aplicación, conserva una por defecto y deja intactos el pool del dueño y la limpieza.
- `tmp_codex/RESULTADO.md` recoge pruebas, incidencias, decisiones y límites.

## Encontrado

### Vigencia y aislamiento

- **`vigente` solo es fiable si antes se llamó a `actualizar`** tras cada cambio, como indica `src/expediente/dominio/aprobacion.ts:16`. La conexión con la puerta corresponde a **G-SALIDA-RED o G-WEB-MIGRACION**. La consulta es asíncrona. Una fila leída no autoriza el envío.
- La aprobación conserva únicamente ids, fechas del servidor y huellas. El texto se comprueba en memoria con `Aprobaciones.aprobar`. No se guarda ni se envía al SQL. El repositorio no registra contenido, parámetros, huellas ni excepciones. Los errores de lectura rechazan la promesa. Asunto invisible e inexistente producen `Asunto no disponible`.
- El bloqueo transaccional se toma incluso sin estado previo. Las pruebas observaron el segundo backend esperando en `pg_locks` antes de confirmar el primer escritor. La sentencia posterior encontró la revisión nueva y devolvió `Revisión obsoleta`. Otras pruebas enfrentaron dos altas, dos cambios y una aprobación con una actualización. Un error 22P05 provocado en la inserción de pasajes revirtió la sustitución completa.
- Los ids deben proceder del motor. El límite de 256 caracteres no demuestra su procedencia. No hay un adaptador de cliente en este cambio. Se conservan espacios válidos y se rechazan sustitutos UTF-16 aislados que podrían convertirse en otro id al pasar a UTF-8. El conjunto usa ids únicos en orden binario UTF-8, igual que `COLLATE "C"`, y SHA-256 de su array JSON. El cotejo también detecta que se hayan alterado directamente los documentos sin recalcular el conjunto.
- `pjm search "aprobación"` localizó la integración de G-SALIDA y G-APROBACION. `pjm precheck` no dio avisos. En el checkout solo existía 001. La reasignación de 002, si coincide con otro carril, corresponde al coordinador.

### Incidencia de aislamiento y limpieza

En el primer rojo configuré equivocadamente la URL de mantenimiento `postgres` pensando que solo se ejecutarían cuatro archivos y que `crearEntorno` sustituiría el nombre de la base. El script de pnpm pasa el separador `--` a Vitest. En este checkout la orden literal ejecutó 67 archivos y otros tests aplicaron las migraciones 001–006 del núcleo en `postgres.public` del Docker local. Esto incumplió la regla de usar solo temporales para las pruebas. **No se usó la base del proyecto `chat`**.

Comprobé las horas, los identificadores de transacción de las migraciones, el catálogo, las estadísticas de la extensión creada en la ejecución y las filas. Las once tablas de aplicación estaban vacías. La de migraciones contenía las seis entradas de la tanda. En una transacción con guardas de identidad, ausencia de otras conexiones y comprobación de filas retiré esas tablas, la función y configuración de búsqueda y la extensión de prueba con `RESTRICT`. Verifiqué cero relaciones en `postgres.public` y solo la extensión `plpgsql`. No había una captura previa completa del catálogo de mantenimiento.

A partir del segundo intento usé `herramientas/verificar.mjs producto` para proporcionar una base `verif_*` propia además de las `motor_prueba_*` por archivo. Un intento expiró en la cola compartida, sin comenzar Vitest. Eliminé exclusivamente su `verif_27842_179719135832714c9fbb9e6d29f91` vacía y sin conexiones. Para las siguientes tandas utilicé la opción documentada `N8N_PESADO_DIR="$TMPDIR/pesado"`. Después de Stryker y de la última suite, `pg_database` y `pg_roles` dieron 0 bases `motor_prueba_*` y 0 roles `motor_expediente_*` o `motor_reid_*`. No quedó ninguna `verif_*` de esta tarea. Observé una de otro proceso, `verif_27379_*`, que dejé intacta. Recuentos en `tras-mutacion.txt` y `fin-catalogo.txt`.

El worktree empezó sin dependencias instaladas. Comparé el lockfile con el principal y copié sus dependencias al worktree. Al primer `pnpm test`, pnpm cambió al almacén local y descargó automáticamente paquetes del registro npm. Las tandas siguientes se ejecutaron con `pnpm_config_offline=true`. No se usaron APIs de modelos ni se habilitaron pruebas en vivo.

## Órdenes ejecutadas

Directorio de trabajo `n8nJuridico-wt-aprobacion-persistir`. Usé `TMPDIR="$PWD/tmp_codex"`, salidas en `tmp_codex/salidas/*.txt` y límite de 285 s con 5 s de gracia para las comprobaciones. Postgres 17 de Docker en `127.0.0.1:5433`. En las órdenes de aceptación el envoltorio `producto` provisiona la temporal y `env` coloca `GIT_DIR` en el proceso de pruebas, después de que el envoltorio quite las variables de Git.

### Aceptación final

| Orden | rc | Salida resumida |
|---|---:|---|
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test -- tests/expediente/bd/aprobaciones.db.test.ts tests/expediente/bd/aislamiento.db.test.ts tests/expediente/dominio/aprobacion.test.ts tests/salida/arquitectura.test.ts` | 0 | `git-sin-repo.txt` · 67 archivos, 1235 pruebas pasadas y 1 omitida |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/expediente/bd/aprobaciones.db.test.ts tests/expediente/bd/aislamiento.db.test.ts tests/expediente/dominio/aprobacion.test.ts tests/salida/arquitectura.test.ts --reporter=verbose` | 0 | `foco-final.txt` · 4 archivos y 75/75, sin omisiones |
| `pnpm verificar --sin-mutantes` | 0 | `verificar-final.txt` · tipos, lint, 67 archivos, 1235 pasadas y 1 omitida, duplicación 0,08 % de líneas fuera del cambio |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/expediente/bd/aprobaciones.ts` | 0 | `mutar-final.txt` · 1 fuente, 26 pruebas iniciales, 94,20 % frente al 85 % exigido. De 103 mutantes, 65 detectados, 4 supervivientes de la expresión regular de espacios y 34 descartados por compilación. Sin tiempos agotados ni mutantes sin cobertura |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test --reporter=verbose` | 0 | `detalle-suite.txt` · 1235 pasadas y una omitida, la del llavero |

Cobertura global de la última verificación, 99,69 % de sentencias, 98,21 % de ramas, 99,61 % de funciones y 99,96 % de líneas. En `coverage/coverage-final.json`, el archivo nuevo del repositorio cubrió 58/58 sentencias, 18/18 ramas y 18/18 funciones.

### Tandas y diagnóstico

| Orden o grupo de consultas | rc | Evidencia |
|---|---:|---|
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, lecturas con `head`, `tail`, `sed`, `rg`, `wc` | 0 | Reglas, skills, mapa, trampas, plan, spec, D7, D33, D35, dominio, migrador, RLS, puerta, arquitectura, guías locales de Next y herramientas |
| `rg -il 'aprobación' docs/` | 0 | `docs.txt` |
| En el principal, `pjm brief`, `pjm search "aprobación"`, `pjm precheck src/expediente/bd/aprobaciones.ts` | 0 cada una | `brief.txt`, `pjm.txt`, `precheck.txt` |
| `node -v`, `pnpm -v`, `pnpm store path`, `pnpm config get`, `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` | 0 | Node 24.22.2, pnpm 12.8.1 y lockfile idéntico |
| `ls` y `find` de dependencias antes de instalar, búsquedas sin coincidencia y glob de almacén ausente | 1 o 2 | Faltaba `node_modules`. Las guías se localizaron bajo `dist/docs/app/guides` |
| `timeout 120 cp -cR ../n8nJuridico/node_modules .` | 0 | Copia local de dependencias |
| `docker compose ps --format …` y `docker ps --format …` | 0 en ambas tuberías con `head` | El subcomando integrado dio `unknown flag` antes de `head`. Se usó `docker-compose` |
| Ediciones con `apply_patch`, `cat` y `python3` | 0 | Cambios acotados, sin preparar el índice |
| Orden con `GIT_DIR=/nonexistent pnpm test --` de arriba, primera vez sin envoltorio | 1 | `rojo-ausente.txt` · 66 archivos pasaron y falló la importación de `bd/aprobaciones`. Incidencia en mantenimiento detallada arriba |
| `ps -axo …`, intento de señal al ticket propio con `kill -TERM 27991` | 1 cada una | El sandbox denegó ambas operaciones. La tanda en espera terminó por el límite |
| `docker-compose … exec -T db psql -XAtq -U chat -d postgres` con consultas de catálogo, transacciones, filas, actividad, limpieza condicional y recuentos | 0 | Solo mantenimiento en el servicio Docker local. La limpieza se ejecutó con `ON_ERROR_STOP` y sin cascada |
| `pg_waldump` limitado al identificador de la extensión, dos búsquedas y contraste con el primer registro de transacción disponible | 0 en las tres tuberías | Los dos primeros intentos dieron error antes de `head`, sin fecha directa de esa transacción. Se cotejaron las estadísticas de `pg_extension` y las fechas de sus índices |
| `node herramientas/pesado.mjs estado` | 0 | Diagnóstico de cola |
| Orden focal de cuatro archivos sin `--reporter` | 124 | `rojo-sql.txt` · espera en cola compartida, sin Vitest |
| Misma focal con cola en `tmp_codex` | 1 | `rojo-esquema.txt` · ocho fallos esperados, incluidas tablas ausentes 42P01 y espera agotada por el límite de una conexión |
| Misma focal con `-t "^(?!.*otra instancia)"` | 0 | `verde-esquema.txt` · 56 pasadas y una excluida explícitamente mientras faltaba el repositorio |
| Misma focal completa, antes y después del repositorio | 1, 0 | `rojo-repo.txt` módulo ausente y `verde-repo.txt` 73/73 |
| `pnpm verificar --sin-mutantes` inicial | 0 | 1233 pasadas, una omitida |
| Misma focal al comprobar Unicode y conjunto, antes y después de corregir | 1, 0 | `rojo-cotejo.txt` dos fallos reproducidos y `verde-cotejo.txt` 74/74 |
| Misma mutación focal inicial | 0 | 92,75 %. Añadí un caso de orden de ids que distingue el orden de Postgres del de las cadenas JS |
| `node -e` sobre informes de cobertura y mutación, `rg` sobre salidas, `git diff --check` y `git status --short` | 0 | Solo los cinco archivos de producto y pruebas previstos. Recibo en el directorio ignorado |

Siguiente paso: el coordinador audita el cambio y la incidencia de aislamiento, confirma la numeración de la migración y decide la integración.
