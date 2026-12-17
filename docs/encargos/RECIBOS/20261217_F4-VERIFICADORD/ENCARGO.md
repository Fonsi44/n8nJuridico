# F4-VERIFICADORD · Margen provisional para el razonamiento del verificador y cota de una réplica

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0009, decisión de 17/12 02:28:58. Sustituye íntegramente el borrador de brevedad. Solo después de integrar F4-PERCENTILES y F4-SITIOS y confirmar en la base los cuatro sitios con sus paradas, percentiles y longitudes sin texto. Lee docs/evidencia/2026-12-16-medicion-diagnostica.md (tercera terna), eval/PRERREGISTRO.md (v1.1), docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md, plataforma-claude.md y trampas-encargos.md del mismo directorio y REVISION.md de docs/encargos/RECIBOS/20261216_F4-VERIFICADORC y 20261216_F4-VERIFPRUEBAS.

Fuentes de Anthropic cotejadas por coordinación el 17/12, sin necesidad de red.
- https://platform.claude.com/docs/en/build-with-claude/effort — «Thinking is on by default and counts toward `max_tokens`, so leave room for it.»
- https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide — una petición con tope pequeño «can stop with `stop_reason: "max_tokens"` after a `thinking` block and before any text.»

e4846168 tuvo un json_ilegible con parada max_tokens y 1000 tokens de salida. Se desconoce cuánto ocupó el razonamiento o si hubo texto. Sigue contando incluso con effort low. Sin extrapolar a los tres fallos previos.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Criterio previo acordado a las 02:32:46. Para la próxima réplica usar provisionalmente el mayor presupuesto de salida ya presente en MAX_TOKENS de eval/run.ts, 4000 del redactor, que deja otros 3000 sobre el corte observado. Es una hipótesis de holgura. No acoples los topes en tiempo de ejecución. El definitivo se decidirá después según máximo observado más margen, sin dar un máximo truncado por suficiente. Sin ajuste automático, ensayo ni gasto.
2. En src/pipeline/verificador.ts exporta MAX_TOKENS_VERIFICADOR = 4000 y úsalo en verificarEvidencia. En eval/run.ts importa esa constante para [VERIFIER_SYSTEM] en MAX_TOKENS. Una sola fuente tanto para la petición como para el límite exacto de limitarModeloEval y cotaCasoMicroEur. Sin tolerancia a 1000 ni a otros valores. Mantén planificador 2000, redactor 4000 e implicación 2000.
3. No cambies prompt, esquema, validación, mensajes, effort, thinking, proveedor, control de gasto, tarifas, redondeo, selección, juez, reintentos, concurrencia, huellas, publicación ni observación. Sin cambios en la lectura histórica ni en los resultados sellados. Respeta las comprobaciones exactas de F4-VERIFPRUEBAS y las de metadatos. No leas configuración privada, saldo real, custodia ni informes reales.
4. Verifica offline con eurCost de src/llm/budget.ts y la fórmula de eval/run.ts:599-634. Datos comunicados por coordinación 02:32:46 para e4846168, modelo claude-haiku-5-5, por millón en euros entrada 0.1, lectura 0.010000000000000002, escritura 0.125 y salida 0.5. V1.1 tiene 105 casos incluidos canarios. Cota previa de tres réplicas 10.92888 €. Mismo instrumento, una réplica, solo cambia una llamada del verificador por caso. Con 95000 de entrada al precio mayor y techo en microeuros por llamada, pasa de 12375 a 13875. Total previsto 10928880 / 3 + 105 × 1500 = 3800460 microeuros, cabe con saldo simulado de 4000000. Deja cálculo reproducible y frontera en RESULTADO. Si discrepa, documenta bloqueo. No es autorización de gasto ni acredita saldo actual.

## Comprobación previa

En 2df3033c ejecuté node --import tsx con verificarEvidencia({async complete(p){console.log(p.maxTokens); if(p.maxTokens!==4000)process.exitCode=1; return '{}'}}, 'x', []). Imprimió 1000 y rc 1. Comprobé con eurCost y Math.ceil los importes anteriores y la comparación con Math.floor del saldo simulado en microeuros para 4, 3.80046 y 3.800459 euros, respectivamente true, true, false. Repite el rojo en la base integrada.

## Archivos que puedes tocar

- src/pipeline/verificador.ts
- tests/pipeline/verificador.test.ts
- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. En tests/pipeline/verificador.test.ts exige literalmente 4000 en el contrato de la única llamada. En tests/eval/run.test.ts adapta solo los maxTokens del verificador, incluidas las nuevas sondas de PERCENTILES y SITIOS. Prueba aceptación exacta con 4000 y rechazo previo al proveedor de 1000, 3999 y 4001 con cota_salida y límite 4000. No alteres valores de uso sintético ni demoras. Fija las cotas independientes con los precios de cada prueba. Para seis planes en vivo con implicación, salida a 1 y entrada diminuta, 0.022009 por caso y 0.044018 por dos réplicas. Sin verificador ni implicación sigue 0.016007. Con salida a 5 y redactor Haiku de la prueba de Sonnet, 0.305494 por caso y 0.610988 por dos, misma diferencia 0.13875. Comprueba búsqueda sola sin incremento. Con un caso sintético y tarifas de e4846168 exige delta exacto 13875 microeuros entre activar y desactivar verificador. Prueba saldo exacto y un microeuro menos antes de iniciar el pipeline. Conserva pruebas de revalidación, aislamiento y bloqueo. Nada de evaluación real.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:1-245"
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts
git diff --check
git diff --cached --check
```


Antes de mutar escribe RESULTADO provisional y actualiza cada tramo. Repite el rango sobre eval/run.ts sin huecos hasta última línea real, ajustando límites tras el diff. Subdivide si hace falta. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los agotados de Vitest contabilizados como Killed, manteniéndolos en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura de tramos y límites de interpretación. No hagas commit. No pares a preguntar.
