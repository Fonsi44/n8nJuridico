# F4-PALANCASRB · Oro y bolsas

## Skills usadas

- superpowers:test-driven-development para reproducir los defectos sobre R antes del cambio.
- superpowers:verification-before-completion para contrastar salidas, códigos y archivos al cierre.
- cierre-de-sesion reserva a Codex este RESULTADO.md. encargo-codex e integrar-encargo son de coordinación.

## Bloqueado

Ningún bloqueo pendiente. El socket de Docker denegó acceso en context-mode y se pasó a terminal ordinaria con la misma cola. Un primer intento de mutación agotó el límite externo. La segunda ejecución íntegra completó el inventario. La preparación y limpieza de Postgres se dejaron al verificador de producto en 127.0.0.1:5433, sin avisos de limpieza ni acceso manual a las bases.

## Cambiado

- eval/copia-articulo.ts conserva el oro y el cotejo de R, liga la traza al caso antes de leer la copia, limita candidatas y valida los identificadores y el orden base antes de aplicar preferencias.
- tests/eval/copia-articulo.test.ts conserva los casos de R, corrige el orden del ejemplo según los términos y añade controles de entrada, capacidad y bolsas.

- tmp_codex/RESULTADO.md recoge el diagnóstico, las comprobaciones y la conciliación.

## Encontrado

El índice inicial ya contenía exactamente los dos archivos del diff de R, con SHA-256 bb602a4cc4afae0d6d3c9335bfbd844273341d5ce18ceed544984cbecc32f411 tanto en el recibo como en git diff --cached. La comprobación inversa confirmó compatibilidad. Se conservó lo preparado por coordinación, sin reaplicar ni mezclar Q o S. La versión 4 del cribado y las dependencias cotejadas coinciden con 5fffefac. Se tomó el encargo de coordinación como señal de listo para desarrollo sintético.

La sonda de R y la revisión identifican tres falsos diagnósticos. El control u,d con términos y la versión anterior observada en ambos registros conserva la clase ErrorSeleccionNoVigente y el código seleccion_no_vigente. Sin términos, con firma sincronizada o con huella ajena, el resultado es un error técnico sin código. Se comprueba también preambulo. El recorrido lineal se reinicia por norma y conserva huecos, bolsas vacías e inelegibles. El error tipado sigue fuera de validar y se aplaza hasta agotar ambas observaciones y todas las bolsas, incluidas las posteriores a la anomalía.

Se cuentan las búsquedas aunque repitan huella. La proyección de entrada usa todos los turnos, incluso los anteriores a los seis últimos, sin normalización ni recorte. Con términos solo se permite que varíe el orden. El cotejo no reproduce la puntuación del buscador ni autentica la copia o el índice. No se usaron proveedores, ensayos reales ni gasto. Las pruebas sintéticas no acreditan mejora jurídica ni autorizan medición.

### Conciliación

El índice sigue con la huella de R. git diff HEAD --name-only contiene solo los dos archivos autorizados. git status --short muestra AM en ambos por la preparación inicial de R y los cambios sin preparar de RB. Sin otros archivos versionables ni operaciones de integración. SHA-256 de los archivos finales calculados con shasum -a 256

- eval/copia-articulo.ts, 250 líneas, bc474f9856c9a44301d46ae504b010964a6002aa9d73618311104bdfaa647227
- tests/eval/copia-articulo.test.ts, 631 líneas, e6f8a06886f04d2bd0fbef053833fd03dc25aa7af5057f0f86061b43e2fdd7dd

## Órdenes ejecutadas

Desde la primera shell se exportaron COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR dentro de tmp_codex. Comprobación de ausencia de .env.local en raíz y web antes de pruebas. Dependencias presentes, sin instalación. Consultas de solo lectura y filtros con context-mode.

- rc 0. pwd, mkdir -p tmp_codex/salidas, git status --short, comprobación de entorno, ls, wc, command -v, shasum -a 256 del diff, git diff --cached --stat, git diff --cached | shasum -a 256, git apply --reverse --check, git log -1, git rev-parse --short HEAD, git diff --name-only frente a 5fffefac.
- rc 0. Lecturas con head, tail, awk, sed y grep de AGENTS.md, mapa, decisiones D3/D32/D33, páginas, evidencias, skills, recibo R, revisión, D32, sonda, fuentes, pruebas y configuración. pjm brief, pjm search "#0180", pjm search "0180" y pjm precheck eval/copia-articulo.ts desde el principal. Sin coincidencias de memoria para 0180, se siguió la aclaración incorporada en la versión 4. El filtro de nombres N8N_PESADO en context-mode devolvió 1 sin coincidencias. No se alteró el entorno de cola.
- rc 0. python3 y cat para ajustar la prueba y sumar las regresiones. git diff --stat y git status --short. node herramientas/pesado.mjs estado para consultar la cola compartida.
- rc 0. apply_patch sobre eval/copia-articulo.ts tras el rojo. python3 y cat para el recibo.

Cada ejecución siguiente se lanzó por separado, con la cola compartida sin alterar gestor, permisos ni variables. Se indican los tiempos de pared con espera incluida. Las salidas quedan en tmp_codex/salidas/ con el nombre de la fila y extensión .txt.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex"
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
# F
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/copia-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
# V
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
# M
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-articulo.ts
```

| Orden y salida | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| F rojo | 1 | 0 s | Permiso denegado en Docker desde context-mode. Sin ejecutar pruebas. |
| F rojo-terminal | 1 | 154 s | 30 fallos esperados y 217 aciertos. R admitía incoherencias con selección vigente o las atribuía a una selección no vigente. |
| F verde | 0 | 224 s | 247 de 247 en tres archivos. |
| V verificar | 0 | 150 s | Tipos, ESLint, cobertura y duplicados superados. 94 archivos, 3719 pruebas pasadas y 4 omitidas. Las dos coincidencias de duplicados están fuera del encargo. Cobertura de copia-articulo.ts de 158/158 sentencias, 32/32 funciones y 83/83 ramas. |
| M mutar | 124 | 280 s | Último progreso 156/373. Sin informe, descartado íntegramente. |
| M mutar2 | 0 | 239 s | 119 pruebas iniciales, 87 acumuladas y 32 añadidas. Una única fuente completa. Neta 260/264 = 98,48 %, umbral 85 %. |

- rc 0. Lectura filtrada de salidas con grep, tail, tr, sort, uniq, wc y Python desde context-mode. Se contrastaron coverage/coverage-final.json y reports/mutation/mutation.json. La fuente del informe coincide byte a byte con la actual. Se conciliaron los 373 instrumentados con 373 identificadores y 373 claves de inicio y fin por línea y columna, operador y reemplazo, todas de multiplicidad uno. Sin tramos. SHA-256 de la lista ordenada de pares clave y multiplicidad serializada con json.dumps y ensure_ascii=False, 0d5c9e795bd3aa90aae2fd0a00688939549a50961ccca9aac0f177678dfbc8f4.
- 109 errores de compilación excluidos, 260 muertos, 4 supervivientes, 0 agotados y 0 sin cobertura. Los agotados contarían solo en el denominador. Sobreviven los cambios de mensaje del error (47), comprobación de array (61), caché de lectura (75) y exigencia de búsqueda con plan (150).
- rc 0. git diff --numstat HEAD, git diff HEAD --name-only, git ls-files --others --exclude-standard, git status --short, git diff --cached | shasum -a 256 y shasum -a 256 de la fuente y prueba.
- git diff --check, rc 0. git diff --cached --check, rc 0.

Siguiente paso: coordinación debe auditar RB y repetir el contraste D32 antes de decidir la integración.
