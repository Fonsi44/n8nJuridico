# F4-PALANCASS · Balance de una réplica de búsqueda

## Skills usadas

- superpowers:test-driven-development para la sonda, rojo funcional, verde y refactorización de las pruebas.
- superpowers:verification-before-completion para contrastar resultados recientes, códigos, inventario de mutación y alcance.
- cierre-de-sesion en su modalidad Codex, con este recibo para coordinación. encargo-codex e integrar-encargo son de coordinación.

## Bloqueado

- La primera invocación del verificador en context-mode no pudo acceder al socket Docker de Colima. Se continuó en la terminal ordinaria autorizada, sin alterar la cola compartida ni sus permisos.

## Cambiado

- eval/balance-articulo.ts — balanceArticulo puro, validación de la réplica completa y recuentos por caso e identidad con la regla v4.
- tests/eval/balance-articulo.test.ts — 105 casos inventados por lote con ocho plazas y comprobador real. Cubre ganancias, empate, pérdida de completo y de referencia parcial, exclusiones y alteraciones.
- tmp_codex/RESULTADO.md — recibo de desarrollo sintético.

## Encontrado

- Base de INICIO.json y HEAD 5fffefac507ca2e1cf4c51c7cf84640856a83f63. La versión 4 está en ese commit y coincide con la del repo principal, SHA-256 ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45. Se tomó el lanzamiento de coordinación con PROMPT.md y .lanzar.lock como señal de reanudación. lanzar comprueba listo antes de arrancar. La aclaración de #0180 se consultó en Comparación de v4. La consulta literal en projectmem no dio coincidencias.
- La API lanza ErrorOrdenArticulo ante incoherencias. Un resultado válido desfavorable devuelve pasa falso. El orden de los identificadores sigue casos, y las cuatro listas de referencias siguen el orden de cada oro. Un mismo bloque discordante incluso fuera de las plazas invalida. La clave de bloque incluye la norma.
- Se presupone el cotejo externo de copia, vigencia, eventos y oro. La alineación se valida contra los casos entregados. La lista incompletosConNormas es el subconjunto de conTodasLasNormas que aún no está completo. Los cambios de selección de excluidos incluyen permutaciones de orden. Los desenlaces están restringidos por comprobarParArticulo en etapa busqueda. No se fabricó un par imposible para cambiar el desenlace o ganar sin candidatas.
- Sin ensayo, credenciales, red externa, API, gasto ni proveedores reales. Estas pruebas sintéticas no acreditan mejora jurídica ni autorizan medición. La auditoría y cualquier decisión de lanzamiento corresponden a coordinación.

## Órdenes ejecutadas

En cada shell se exportaron COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Guarda de inexistencia de .env.local y web/.env.local, también enlaces, rc 0. No hizo falta instalar. Ambos .modules.yaml acreditan el mismo almacén local v11. Se mantuvo el gestor compartido con sus variables heredadas. Verificador de producto con Postgres Docker temporal verif_* limitado a 127.0.0.1:5433 y limpieza propia. Sin pruebas nuevas que abran Pg.

Consultas y edición agrupadas por paso, sin volcar datos crudos.

- ctx_resume, pwd, git status -sb, mkdir -p tmp_codex/salidas, ls, which, wc, git log, git rev-parse, sha256sum y lecturas acotadas con grep, rg, sed, head, tail, find y awk de reglas, skills, guía Vitest de Next, antecedentes, código, configuración y recibo de inicio, rc 0. Búsqueda opcional en nombres del directorio de encargos con grep sin coincidencias, rc 1. node -v y pnpm -v, rc 0.
- Desde el principal, pjm brief, pjm search "0180", pjm search "palancas", pjm search "F4-PALANCASS", pjm search "pausa" y pjm precheck eval/balance-articulo.ts, bloques de consulta rc 0. Sin escritura de memoria.
- Sonda del encargo por stdin con node -r tsx/cjs antes de implementar, undefined y rc 1. Escritura de la prueba con cat, rc 0.
- Focal F = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/balance-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`
- F en context-mode, rc 1 en menos de 1 s por Docker (rojo.txt). F en terminal, rc 1 en 4 s (rojo-terminal.txt). Rojo funcional antes de crear la fuente, 40 fallos por balanceArticulo is not a function y 128 pruebas acumuladas verdes. La prueba provisional cargaba condicionalmente la API ausente para ejecutar las expectativas.
- sed, mv, cat y python3 para sustituir esa carga por importación estática e implementar, rc 0. Sonda posterior function, rc 0. F en terminal rc 0 en 49 s, 168 de 168 (verde.txt).
- python3 para separar validación y cálculo, rc 0. git diff --check y git diff --cached --check, rc 0. node herramientas/pesado.mjs estado y análisis de salidas con context-mode, rc 0.
- V = `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`
- V rc 1 en 15 s (verificar.txt). Typecheck pasó, ESLint señaló complejidad 14 en el generador de brazos. python3 para simplificarlo y ampliar los casos de frontera, rc 0.
- V rc 0 en 57 s (verificar2.txt). Typecheck, lint, cobertura y duplicados superados. 94 ficheros, 3645 pruebas verdes y 4 omitidas de 3649. Cobertura de la fuente por coverage-final.json, 124/125 sentencias, 74/76 ramas y 21/21 funciones.
- M = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts`
- M rc 0 en 149 s (mutacion.txt). Primera fuente completa, 247 mutantes, 73 errores de compilación, 160 muertos de 174 válidos (91,95 %), 14 supervivientes, 0 agotados. No se mezcla este inventario con el definitivo.
- Análisis por Node de mutation.json y coverage-final.json mediante context-mode, rc 0. python3 para ampliar la prueba de límites con bolsa vacía, fecha de inicio inclusiva, fichas distintas y entradas que pueden ejecutar código, rc 0.
- F rc 1 en 107 s (frontera-rojo.txt). 176 verdes y 2 rojos esperados. Se aceptaban un par invocable y una selección con map sustituido. python3 para rechazar funciones antes de leer los datos, rc 0. Sonda final function, rc 0.
- F rc 0 en 3 s (focal-final.txt). 3 ficheros, 178/178, de ellas 50 nuevas y 128 acumuladas.
- V rc 0 en 58 s (verificar-final.txt). 94 ficheros, 3650 verdes y 4 omitidas de 3654. Typecheck, lint, cobertura y duplicados superados. Node sobre coverage-final.json, rc 0, 125/126 sentencias, 74/76 ramas y 21/21 funciones. Las dos ramas sin cubrir son un cambio de desenlace entre brazos de búsqueda válidos y una ganancia sin todas las normas candidatas en control. El comprobador y el reparto de plazas impiden esos escenarios.
- M rc 0 en 164 s (mutacion-final.txt). Solo eval/balance-articulo.ts, fuente completa idéntica a la de mutation.json y 50 pruebas iniciales verdes. 251 instrumentados y 251 entradas, 75 CompileError, 165 Killed, 11 Survived, 0 Timeout y 0 NoCoverage. Neto 165/(251−75) = 93,75 % con umbral del 85 %. Se cuentan los agotados solo en el denominador. No hicieron falta tramos ni reintentos por agotados.
- Conciliación con Node en context-mode, rc 0. 251 combinaciones distintas de inicio y fin (línea y columna), operador y reemplazo, todas de multiplicidad uno. SHA-256 del inventario de tuplas JSON ordenadas y unidas con salto de línea 82dd837c304c90b84c0f7e0615b00f5c4b8e7d58143937d4577210a891ceb9ec. Supervivientes en las líneas 70, 127, 149, 170 y 175.
- git diff --check, git diff --cached --check, git status --short, git check-ignore tmp_codex/RESULTADO.md, sha256sum y comprobación con Node de espacios finales y salto final en los nuevos, rc 0 cada una. Solo los dos TS nuevos sin seguimiento y el recibo ignorado, sin cambios en el índice. SHA-256 de la fuente ea9c6d504298565468505a7eb4938f0a241590b9e02defa927388a43f5580fb2 y de la prueba 2bd27f5bd565aec52baa163cc404999e800410489b3e857a3d9d9bf13b53d114. Salidas temporales en tmp_codex/salidas/. Escritura del recibo con cat, rc 0. Sin bloqueo pendiente.

Siguiente paso: auditar la fuente y las pruebas sintéticas antes de integrar, sin lanzar mediciones.
