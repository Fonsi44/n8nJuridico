# F4-PALANCASS · Medir el saldo y las pérdidas por identidad en los pares de búsqueda

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

F4-PALANCAS, plan 5 fase 4. Solo desarrollo sintético tras fin de la pausa y comprobación a listo por coordinación. Exige versión 4 sellada de docs/evidencia/2026-12-14-cribado-articulo.md antes de trabajar. Sus apartados Universo, Paso cero, Comparación y Gasto fijan orden, cifras, denominadores y parada. Lee también docs/evidencia/2026-12-16-medicion-diagnostica.md, docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Antecedentes #0180, eval/articulo.ts, eval/par-articulo.ts y eval/plan-congelado.ts. No ejecutes ensayos, no modifiques el juez, verificador, planificación ni búsqueda. Sin CLI de gasto, conexiones a servicios, bases reales, copias reales ni proveedores reales. Solo dobles inventados.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Crea eval/balance-articulo.ts con NUEVO-PORQUE: y su prueba tests/eval/balance-articulo.test.ts. Valida las entradas en el límite de confianza. Ante datos incoherentes, invalida sin conclusión ni sustitución de casos. No registres texto, preguntas, términos, planes ni salidas crudas.

1. Exporta balanceArticulo({ casos, pares }) puro. casos es la secuencia completa de EvalCase de eval/schema.ts. pares son { id, oro, control, articulo } en el mismo orden, con oro VersionPrevia[] verificado y deduplicado y los dos brazos TrazaArticulo de eval/par-articulo.ts. Opera después del cotejo externo con copia y eventos. No importa módulos nuevos de otros encargos. Valida 105 casos distintos, 105 pares únicos alineados, sin huecos ni extras y el reparto exacto de v4. Aparta primero los cinco canarios incluso si también son negativos, después los 25 SIN_RESPUESTA o DEROGADO. Exige oro no vacío en cada uno de los 75 restantes y vacío en los apartados. Exige en ambos brazos etapa busqueda, ocho plazas y fecha del caso en todas las bolsas y selecciones, también en oro. Llama a comprobarParArticulo para cada par, incluso excluidos. Ante incoherencia invalida sin devolver balance favorable ni parcial.
2. Compara identidad por los ocho campos tipados de src/pipeline/contrato.ts:21-32 con tupla fija, asociada al caso. Rechaza duplicado de oro dentro del caso, no entre casos. Una versión discordante de un mismo bloque no cuenta como ausencia ordinaria. Para cada brazo devuelve completos, parciales (alguno sin todos), sinAcierto, conAlguna, conTodasLasNormas y de esos incompletos, todos como listas de id sin repetir. Candidatas visitadas se obtienen de candidatas, no de seleccion. Clasifica cada identidad exigida en recuperadas, perdidas, conservadas o ausentes mediante dos conjuntos. Publica { id, version } sin pasajes. Separa cambios de selección y desenlace por id de canarios y negativos sin incluirlos en ganancias.
3. Devuelve además ganancias y perdidasCasos por id, saldo de completos, gananciasConNormas (incompleto con todas las normas candidatas en control a completo), y pasa booleano. Exige simultáneamente saldo > 0, gananciasConNormas no vacío y cero referencias acertadas que desaparecen, aunque fueran de un parcial y aunque haya aumento neto. Sin dictamen jurídico. Una selección no vigente se trata antes de esta función por el cotejo externo. No mezcles un par inválido con un resultado válido desfavorable.

## Comprobación previa

En 7ade87ec ejecuté con node -r tsx/cjs por entrada estándar esta sonda de disponibilidad. Imprimió undefined y rc 1. Después exige function y rc 0. Solo comprueba la ausencia de API. Reproduce además el rojo funcional del apartado Tests antes de implementar.

```js
const {existsSync}=require('node:fs')
const ruta='./eval/balance-articulo.ts'
const api=existsSync(ruta)?require(ruta):{}
console.log(typeof api.balanceArticulo)
if(typeof api.balanceArticulo!=='function')process.exitCode=1
```

## Archivos que puedes tocar

- eval/balance-articulo.ts
- tests/eval/balance-articulo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Crea 105 casos sintéticos con pares íntegros, sin simular comprobarParArticulo. Contrasta ganancia limpia con la misma ganancia más pérdida de una referencia de un parcial que sigue parcial, empate, pérdida de completo y referencia compartida entre casos. Prueba que toda ganancia legítima de completo ya tenía sus normas candidatas, sin fabricar pares imposibles para saltarse esa invariante. Prueba controles de orden, duplicado, reparto, canario negativo, candidato ausente, exclusiones, fecha y versión alteradas, consulta y selección manipuladas en el último excluido. Verifica las cuatro listas y conservación de totales.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/balance-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.
