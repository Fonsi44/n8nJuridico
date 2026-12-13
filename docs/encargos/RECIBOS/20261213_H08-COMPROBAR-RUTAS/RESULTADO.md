# H08-COMPROBAR-RUTAS

## Skills usadas

- superpowers:test-driven-development para reproducir A11 y observar seis pruebas rojas antes de implementar.
- superpowers:verification-before-completion para repetir las comprobaciones sobre el cambio final.

## Bloqueado

Nada pendiente de las órdenes solicitadas. Sin commit ni cambios en el mapa de carriles.

## Cambiado

- `herramientas/lib/codex.mjs` comprueba directorios desde la raíz del módulo (inyectable en pruebas) y admite la siguiente migración propia.
- `herramientas/lib/codex.test.mjs` añade seis pruebas con carpetas temporales independientes de Git.
- `docs/conocimiento/paginas/encargos-codex.md` documenta directorios, formato y renumeración en 59 líneas y 6013 bytes.
- `tmp_codex/RESULTADO.md` recoge evidencia y decisiones.

## Encontrado

La sonda A11 dio inicialmente [] en E para web/migraciones, web/lib/redaccion y web/pruebas. Ahora cada ruta devuelve «es un directorio: lista archivos». La 006_A_prueba.sql de A sigue rechazada por mayúscula. La sonda ampliada acepta las 12 combinaciones propias de 0 y A–E con 006 en db y 022 en web. No se crearon migraciones reales.

Solo se admite un hijo directo nuevo. El nombre admite grupos de letras minúsculas ASCII o dígitos separados por guiones bajos simples. Exijo una serie SQL previa consecutiva desde 001, como en web/lib/bd/migraciones.ts. Una carpeta ausente, un hueco o una numeración duplicada mantienen el bloqueo. Los archivos ajenos a .sql no cuentan.

D33 exime de carril a las auditorías. La primera suite detectó que el aviso de solo lectura de herramientas/lib/auditoria.mjs:90 producía un falso directorio «docs». Se excluye esa frase literal solo en auditorías. Si cambia la plantilla hay que revisar esa correspondencia. El test del generador y los de directorios pasan juntos.

Projectmem no encontró comprobarEncargo y precheck avisó de 13 cambios en 30 días. El primer pnpm verificar instaló automáticamente dependencias ausentes con el lockfile, con descargas de paquetes. No se invocaron APIs del producto ni de modelos. Se usó el flujo local de herramientas/lib/postgres.mjs con base verif_ temporal en Docker 127.0.0.1:5433 y N8N_LIVE=0. Sin Stryker global ni ejecución de mutantes.

## Órdenes ejecutadas

TMPDIR=$PWD/tmp_codex. Salidas en tmp_codex/salidas/. Las órdenes largas se limitaron a menos de cinco minutos.

| Orden o comprobación | rc y salida resumida |
|---|---|
| pwd, git status --short, lectura con cat, head, sed, grep y rg de reglas, skills, memoria, recibo, código y configuración | 0 en las lecturas efectivas. Búsquedas sin coincidencia 1. ls de node_modules y de la guía local antes de instalar 1, head de la ruta antigua 1. Guía app/getting-started/project-structure.md del principal y después local 0 |
| pjm brief, pjm search comprobarEncargo, pjm precheck herramientas/lib/codex.mjs desde el principal | 0 cada una |
| node -v, pnpm --version, docker ps, which docker-compose | 0 cada una. Node 24.22.2, pnpm 12.8.1, n8njuridico-db-1 en 5433 |
| sed -n '101,112p' docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md ejecutado con sh | 0 antes, 0 después y 0 final. antes.txt, despues.txt y sonda-final.txt |
| python3 para editar tests, código, página y ajustes | 0 en cada edición |
| node --test --test-name-pattern=H08 herramientas/lib/codex.test.mjs | 1 rojo 0/6 por aceptación de carpetas, diagnóstico de barra y rechazo de migraciones válidas. 0 verde 6/6 |
| node --test herramientas/lib/*.test.mjs inicial | 1, 220/223. Aviso D33 y dos importaciones de fast-check mientras pnpm instalaba dependencias |
| GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs inicial | 1, 242/243 por D33 |
| node herramientas/saber.mjs lint | 1 con 60 saltos de línea, el lint cuenta el segmento final vacío. 0 tras compactar y 0 final, ok 19 páginas, avisos CLAUDE.md 40/40 y DECISIONES.md 30/30 |
| node --test --test-name-pattern='H08\|el encargo generado' herramientas/lib/{codex,auditoria}.test.mjs | 0, 7/7 |
| GIT_DIR=/nonexistent node --input-type=module con T68 y las dos rutas nuevas por carril | 0, 12/12 en propias.txt |
| node --test herramientas/lib/*.test.mjs | 0, 243 pasan, 0 fallos, 0 omitidos en normal-final.txt |
| GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs | 0, 243 pasan, 0 fallos, 0 omitidos en singit-final.txt |
| pnpm verificar --sin-mutantes | 0 inicial y 0 final. Typecheck y ESLint pasan, 49/49 ficheros, 1022/1022 tests, líneas 99,95 %, jscpd 1 clon de 7 líneas (0,10 %). verificar-final.txt |
| wc -lc, git diff --stat, git diff --check, git status --short | 0 cada una. Solo los tres archivos versionados permitidos |

Siguiente paso: el coordinador repite la sonda de A11 antes de integrar.
