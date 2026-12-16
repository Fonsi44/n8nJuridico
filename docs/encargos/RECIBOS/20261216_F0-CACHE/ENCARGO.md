# F0-CACHE · Conciliar la creación de caché antes de liquidar el gasto

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

D34, garantía de gasto P2 #0279 en 738a4dc4, pedido 204129 y aclaración 20:43:33. Lee docs/DECISIONES.md, docs/conocimiento/paginas/trampas-encargos.md, docs/encargos/RECIBOS/20261216_F0-CUERPON/REVISION.md y RESULTADO.md y docs/evidencia/auditorias-claude/20261216-ccac262-sonnet.md:21. N ya está integrado. Coordinación facilita los dos oráculos de I y las sondas sintéticas de la comprobación previa.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Contrasta los tipos instalados bajo node_modules/@anthropic-ai/sdk/src/resources/ en messages/messages.ts:2955-2974,6650-6659 y beta/messages/messages.ts:370-379,2999-3009,8415-8474. Usage y BetaUsage admiten cache_creation_input_tokens null. BetaAdvisorMessageIterationUsage tipa número. Todos permiten cache_creation null. Un desglose presente exige dos números. La igualdad y el rechazo prudente son reglas locales de gasto. La admisión de ausentes en dobles y JSON incompleto es compatibilidad local.

2. En src/llm/anthropic.ts:10-16,214-224 incorpora cache_creation opcional al tipo local. Implementa una función síncrona que devuelva el total acreditado de creación. Lee una vez cada contador, sin coerción, con tokenCount y orden previo de entrada, salida, lectura de caché y total de creación. Sin desglose (null o ausente) conserva el total válido y el cero histórico para null o ausente. Con desglose exige objeto de datos no array y ambos campos propios ephemeral_5m_input_tokens y ephemeral_1h_input_tokens, enteros seguros no negativos, suma segura igual al total. Un total ausente o null solo es compatible con cero. Rechaza exceso, defecto, datos parciales o inválidos y toda creación positiva de 1 h incluso si cuadra. buildRequest (:50) pide ephemeral sin ttl, por defecto 5 min. src/llm/provider.ts:66,78,109,136 ofrece una sola tarifa de creación sin acreditar precio de 1 h. No extrapoles tarifas. No añadas componentes al total, a la entrada para el umbral ni al cargo. Mantén cache_read_input_tokens separado.

3. Solo consumos liquidados. Aplica la regla a cada principal normal o beta y a cada advisor_message, también sin éxito visible. Sin comparar sumas entre filas y cabecera. El SDK excluye compaction del usage superior. Respeta las tres filas sin cargo propio de tests/llm/anthropic-cuerpo.test.ts:955 sin acceder a nuevos campos en ellas. Sin cambios de contrato, precios, SDK, almacén, reserva, transporte, reintentos, then o contador de entrada.

4. Conserva las fronteras de N en :299-326. Valida el principal antes de iterations. Ante incoherencia bloquea gasto, retén la reserva entera sin settle ni release ni reenvío. Segundo intento con el mismo almacén bloqueado antes de reservar. Sin exponer datos del error. Distingue lectura de desglose de fallo auténtico del almacén. Mantén el getter de iterations que lanza con base válida. Ningún acceso repetido para diagnosticar.

## Comprobación previa

Repetido #0279 sin red con node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs en el principal. SDK real, fetch sintético y createMemorySpendStore. Dos complete consecutivos con maxTokens 250, maxUses 1, presupuesto 2,0048 €, entrada 10 y salida 1 por principal y asesor, precios de entrada, salida, lectura y creación 1, 5, 1, 1. Un asesor con éxito, 1400 de creación a 5 min y cero a 1 h. Con total 0, null o ausente se envía dos veces y se liquidan [15,15] µ€ por llamada. Con total 1400 hay un envío y liquidación [15,1415], la segunda reserva se deniega por saldo. Hoy también se aplica esa tarifa a 1400 de 1 h.

Con cache-0279.cjs en el mismo directorio, maxTokens 1 y almacén simulado, repetí la contradicción en principal simple y beta. Dos envíos y solo 15 µ€ para ese principal frente a 1415 del control coherente. No hay evidencia de incidencia en tráfico real.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/llm/anthropic-cuerpo.test.ts. Reproduce el saldo anterior con SDK y fetch simulado, verifica conteos y saldo retenido. En contradicciones exige una reserva y envío, cero liquidaciones y liberaciones, primer fallo de gasto y después RegistroGastoBloqueado. Contrasta denegación por presupuesto del positivo. Cubre ambas rutas principales y asesor, dos filas con segunda inválida, total menor y mayor, desglose vacío, array, campo ausente, null interno, negativo, fracción, cadena, desbordamiento de suma, 1 h positiva sola y mixta. Getters de una lectura y que lanzan, principal inválido antes de iterations. Caso Sonnet I en ambos sentidos, lectura de caché null con creación inválida y creación null con lectura inválida. Positivos con null y ausencia históricos, ceros explícitos, desglose 5 min correcto, lectura simultánea, umbral exacto y superado por uno, redondeo por fila.

Conserva las pruebas acumuladas, incluyendo las dos expectativas de G en `provider.test.ts`. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Crea la copia temporal de configuración de pruebas con la orden de docs/encargos/RECIBOS/20261216_F0-CUERPON/RESULTADO.md:70, sin modificar la configuración del repositorio. Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta los cortes de N después de blockSpend y tokenCount a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Contradicciones bloqueadas y controles intactos. Focal y verificación verdes, mutación neta ≥ 85 % por fuente. Registra huellas, órdenes, rc, tiempos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.