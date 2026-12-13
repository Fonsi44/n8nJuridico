# G-AISLAMIENTO · Carril B

## Skills usadas

- superpowers:test-driven-development para escribir las pruebas antes de implementar y observar los dos rojos de módulos y SQL ausentes.
- superpowers:systematic-debugging para identificar las conexiones retenidas y el uso de los valores por defecto de pg cuando faltaba la configuración en mutación.
- superpowers:verification-before-completion para comprobar códigos, cobertura, mutantes por archivo y objetos del clúster antes y después.
- Consulté la guía local Next.js de acceso a datos. Las skills del repo de encargo, integración y cierre corresponden al coordinador.

## Bloqueado

La revisión de seguridad independiente con CONFORME estricto sigue pendiente. Este recibo no cierra la fase G.

## Cambiado

- db/motor/001_esquemas.sql — Cuatro tablas con claves compuestas y RLS forzada, pertenencia por asunto, permisos separados y validación de ambos logins.
- src/expediente/bd/conexion.ts — Valida antes de adquirir, fija los tres valores locales, entrega una consulta parametrizada que caduca y descarta la conexión si falla la reversión.
- src/expediente/bd/migrar.ts — Pool del dueño con roles parametrizados por sesión, migrador del núcleo sobre db/motor y cierre al terminar.
- tests/expediente/bd/entorno.ts — Base y logins por archivo, contraseñas aleatorias generadas en Postgres, barrido y liberación al finalizar.
- tests/expediente/bd/aislamiento.db.test.ts — 22 casos con identificadores reutilizados, permisos cruzados, contexto incompleto, escrituras, reutilización de sesión y fallo de rollback.
- tmp_codex/RESULTADO.md — Este recibo. Sin commit ni cambios de rama.

## Encontrado

- La aplicación debe conectar directamente como motor_expediente o motor_reid, sin SET ROLE. La prueba contrasta current_user, session_user y ambos atributos de privilegio. La URL del dueño se usa para la migración y el aprovisionamiento. La administración temporal reemplaza la ruta por /postgres antes de conectar, incluso con la URL de CI. Nunca se abrió chat ni web como base de destino.
- Elegí identificadores textuales no vacíos para el contexto y reservé el alta de asuntos y miembros al dueño. La política de miembros comprueba la propia fila. La función SECURITY DEFINER devuelve solo una decisión, fija search_path en pg_catalog, comprueba los tres valores aun cuando el dueño eluda RLS y no otorga a reid USAGE ni SELECT en expediente. Las dos tablas de contenido admiten CRUD dentro de la autorización.
- La RLS cubre omisiones de filtros. El SQL debe proceder del producto porque una sentencia arbitraria puede modificar el contexto. El protocolo extendido impide encadenar sentencias. La misma sesión queda sin los tres valores tras COMMIT y ROLLBACK.
- Los nombres temporales usan epoch en milisegundos y 16 dígitos hexadecimales. El barrido exige el patrón completo, más de una hora y ausencia de sesiones activas. Incluye roles sin base.
- En la primera mutación quedaron 3 bases y 4 pares de roles. El informe registró dos mutantes sin release, otro sin configuración de conexión y un error de ejecución sin cierre del migrador. El cierre del entorno recupera clientes prestados y la espera para adquirirlos está acotada. La segunda pasada dejó un par de roles al agotarse el tiempo del mutante de configuración vacía. La reproducción con pg.Pool({}) sin contraseña dio error SASL y retuvo el proceso. Ahora PGHOST en la prueba apunta a un directorio sin socket para que perder la URL falle inmediatamente con ENOENT. Las URL explícitas usan 127.0.0.1:5433. Retiré los restos propios identificados de ambas pasadas antes de repetir. La pasada final quedó limpia por sí sola.
- pjm brief sin alertas activas, pjm search "G-AISLAMIENTO" sin resultados y precheck de conexion.ts sin avisos. No se registraron eventos.
- pnpm install offline no encontró is-date-object. Tras comprobar el mismo lockfile y copiar dependencias locales, pnpm descargó paquetes automáticamente en la primera ejecución. N8N_LIVE=0. Sin llamadas a Anthropic ni a APIs del producto.

## Órdenes ejecutadas

Desde la raíz, TMPDIR="$PWD/tmp_codex", N8N_LIVE=0 y límite de 285 s en las pasadas. Salidas en tmp_codex/salidas/*.txt. Para pruebas y mutación usé el prefijo `node herramientas/verificar.mjs producto` que crea y elimina la base T67. Verificar lo incorpora. Antes y después consulté pg_database y pg_roles desde postgres por docker-compose exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres. Las ternas cuentan bases motor_prueba_, roles motor_expediente_ y roles motor_reid_, en ese orden. Las verif_ son compartidas por varios procesos y quedan fuera de esas ternas.

| Orden o comprobación | rc | Salida resumida |
|---|---:|---|
| pwd, mkdir -p, git status --short, lecturas con cp, head, tail, rg, grep, sed, wc, find y consultas de versiones | 0 | Worktree inicialmente limpio. ls de node_modules y guía local dio 1 antes de disponer de dependencias. La búsqueda de tests/cache/migrate.db.test.ts dio 2, existe migrate.test.ts. |
| pjm brief, pjm search "G-AISLAMIENTO", pjm precheck src/expediente/bd/conexion.ts desde el principal | 0 | Solo lectura |
| pnpm install --offline --frozen-lockfile | 1 | Tarball ausente |
| cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml y cp -Rc ../n8nJuridico/node_modules/. node_modules/ | 0 | Mismo lockfile |
| docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db y recuentos SQL | 0 | Postgres 17, Docker local 5433 |
| Escritura de los archivos permitidos con cat, python3 y apply_patch | 0 | Primero la prueba |
| pnpm test -- tests/expediente/bd/aislamiento.db.test.ts | 1 | rojo.txt, Cannot find module '../../../src/expediente/bd/conexion' |
| pnpm exec vitest run tests/expediente/bd/aislamiento.db.test.ts | 1 | sin-sql.txt, relation "expediente.asuntos" does not exist. 7 pasaron y 14 sin ejecutar |
| pnpm exec vitest run tests/expediente/bd/aislamiento.db.test.ts | 0 | focal.txt, 21/21 |
| pnpm verificar --sin-mutantes | 0 | verificar1.txt, 1172 pasaron y 1 omitida |
| pnpm mutar --mutate src/expediente/bd/conexion.ts,src/expediente/bd/migrar.ts | 0 | mutar1.txt, 94,59 %, 44 s, 0/0/0 → 3/4/4. Limpieza fallida |
| Lectura JSON con node, consultas de sesiones y DROP DATABASE y DROP ROLE explícitos de los sufijos propios inactivos | 0 | 0/0/0 |
| pnpm exec vitest run tests/expediente/bd/aislamiento.db.test.ts y pnpm typecheck | 0 | focal2.txt, 22/22. tsc sin errores |
| pnpm mutar --mutate src/expediente/bd/conexion.ts,src/expediente/bd/migrar.ts | 0 | mutar2.txt, 100 %, 36 s, un timeout, 0/0/0 → 0/1/1. Limpieza fallida |
| DROP ROLE del par propio, recuento y dos reproducciones con node --input-type=module y pg.Pool({}) | 0 | 0/0/0. Errores capturados SASL y ENOENT |
| pnpm mutar --mutate src/expediente/bd/conexion.ts,src/expediente/bd/migrar.ts | 0 | mutar3.txt, 0/0/0 → 0/0/0. 22 pruebas iniciales, 47 mutantes, 36 detectados y 11 CompileError. Sin supervivientes, timeouts ni RuntimeError |
| pnpm test -- tests/expediente/bd/aislamiento.db.test.ts | 0 | test.txt, 0/0/0 → 0/0/0. Con el separador -- se ejecutaron 62 archivos, 1173 pasaron y 1 omitida |
| GIT_DIR=/nonexistent pnpm test -- tests/expediente/bd/aislamiento.db.test.ts | 0 | singit.txt, 0/0/0 → 0/0/0. 62 archivos, 1173 pasaron y 1 omitida |
| pnpm verificar --sin-mutantes | 0 | verificar.txt, 74 s, 0/0/0 → 0/0/0. tsc y eslint correctos. 62 archivos, 1173 pasaron y 1 omitida. Cobertura global de líneas 99,96 %. jscpd 7 líneas duplicadas (0,08 %) |
| node sobre coverage/coverage-final.json y reports/mutation/mutation.json | 0 | Ambos módulos sin sentencias, funciones ni ramas sin cubrir. Confirmados 36 Killed y 11 CompileError |
| CREATE DATABASE y CREATE ROLE de control, GIT_DIR=/nonexistent pnpm exec vitest run tests/expediente/bd/aislamiento.db.test.ts y DROP ROLE del control reciente | 0 | barrido.txt, 22/22. 0/0/0 → 1/2/2 sembrados → 0/1/0 tras barrer la base antigua, su par y un rol antiguo sin base. Sobrevivió solo el control reciente, retirado explícitamente → 0/0/0 |
| pnpm exec vitest run tests/expediente/bd/aislamiento.db.test.ts | 0 | final-focal.txt, 22/22, sin omisiones, 0/0/0 → 0/0/0 |
| git diff --check, git status --short --untracked-files=all y recuento final | 0 | Cinco archivos nuevos permitidos sin preparar, recibo ignorado. Cero bases y roles temporales del motor y cero verif_ al comprobar |

Stryker final, solo los dos archivos solicitados, umbral 85 %.

| Archivo | Puntuación | Detectados | Timeout | Supervivientes | Sin cobertura | Error de compilación |
|---|---:|---:|---:|---:|---:|---:|
| conexion.ts | 100,00 % | 30 | 0 | 0 | 0 | 11 |
| migrar.ts | 100,00 % | 6 | 0 | 0 | 0 | 0 |

El ejecutor informó 14 s para 47 mutantes instrumentados (0,30 s/mutante, o 0,39 s por cada uno de los 36 ejecutables). Con envoltorio T67 y arranque, 17 s de pared (0,36 s por instrumentado). Son promedios de pared con paralelismo. Los 11 que no compilaron quedan fuera del denominador de Stryker.

Siguiente paso: revisión independiente de seguridad y dictamen CONFORME estricto antes de integrar.
