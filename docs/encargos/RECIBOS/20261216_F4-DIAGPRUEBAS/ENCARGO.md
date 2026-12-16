# F4-DIAGPRUEBAS · Fallo transitorio al proyectar la causa técnica

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Pedido 220509 para 215751-1 de #0009 sobre 1b5836f8. Lee docs/encargos/RECIBOS/20261216_F4-DIAGNOSTICOD/REVISION.md y RESULTADO.md del mismo recibo y docs/conocimiento/paginas/trampas-encargos.md. En tests/eval/run.test.ts:1659 el doble lanza siempre. Un fallo posterior al escribir también satisface la prueba si se vacía el catch de eval/run.ts:695. El alcance es solo cobertura. Quedan fuera las cifras históricas de 215751-2.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Conserva el caso permanente y añade una prueba parametrizada con prepararEvaluacion(bateriaConcurrente(1)) y conCausa. Un directorio y doble nuevo por variante. Usa ejecutarEvaluacion y ejecutarReplicas(opciones, 3) como en :1625. Haz que toJSON lance el mismo error sintético con code en su primera llamada y devuelva una pareja plana válida en cualquier llamada posterior. Registra las claves. No simules el escritor ni el juez.

2. Exige rechazo de la llamada pública, cause por identidad, code y mensaje completo. falloArchivo en eval/run.ts:469 concatena ruta, dos puntos, espacio y String(cause). Con el reloj fijo del helper comprueba directorio exacto y nombre completo de lote con fecha 2024-06-07T08-09-10.000Z y UUID variable seguido de -r1.json para una réplica y -r1.json.pendiente para tres. Usa aserción anclada con literales escapados. No deduzcas la ruta esperada del propio error. Exige exactamente una llamada con clave causaTecnica y una sola ejecución del doble de pregunta. Compara el listado ordenado del directorio antes y después, sin informe, pendiente ni temporal. Limpia en finally.

3. Mantén intactos fuentes, métricas, juez, prompts y metadatos. Sin proveedor, mediciones, cambios de configuración ni rebajas de umbral.

## Comprobación previa

Sonda local sin red con node y typescript.transpile ES2022 sobre eval/run.ts:469-473 y 668-700. Ejecuté proyectarCausas con detalle propio y toJSON que lanza Error transitorio una vez y luego devuelve null. Si retorna, serialicé el detalle. Para ambos destinos el original lanza con ruta y causa idéntica en la primera lectura. En copia en memoria sin throw falloArchivo(destino, error) serializa tras dos llamadas, rojo para la expectativa de rechazo. Es comprobación de la función aislada. Falta acreditar la prueba pública con Stryker.

## Archivos que puedes tocar

- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD contra el mutante BlockStatement del catch de 695. Repite el tramo antes y después de añadir la prueba y registra qué prueba lo mata por aserción. El original debe pasar. Nunca edites producción para provocar el rojo.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:694-698"
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:674-693"
git diff --check
git diff --cached --check
```

Escribe RESULTADO provisional antes de mutar. Acredita los informes de ambos tramos con huella de fuente, posiciones, operadores, reemplazos y resultados. Repite aislados los agotados de 675, 680 y 682, subdividiendo si hace falta. Verifica cobertura efectiva de los cuatro puntos. Distingue supervivientes, falta de cobertura, errores de compilación y agotados, incluidos Killed por timeout de Vitest. No cuentes agotados como muertos ni extrapoles al archivo entero.

## Aceptación

Focal y verificación verdes, mutante de 695 muerto por la nueva prueba, repetición documentada de los otros tres puntos. No hay fuente modificada. Si queda un agotado o falta evidencia, indícalo expresamente. Incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas en tmp_codex/RESULTADO.md, con tiempos, rc y contraste rojo y verde.

No pares a preguntar.
