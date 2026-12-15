# F0-AGREGADOS · Validar y resumir tres réplicas de recuperación

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Dictamen 065955 y auxiliares en tmp_codex/mesa/coordinador. Las notas de diseño que se citen se encuentran en tmp_codex/mesa/encargos.

Alta en nueva rama desde `main` en `9b287fe` o posterior, con RECUPERACIONC integrada. Continuación de F0-BATERIAS en projectmem. Cierra **#0249 P3**, condiciones P3-6 del dictamen 065955. Rigen `docs/evidencia/2026-12-14-baterias-protocolo.md`, `docs/evidencia/2026-12-15-baterias-recuperacion.md` y la decisión de mesa en `nota-agregados.md`. Usa la interfaz real `calcularRecuperacion(d: Declaracion, r: ReferenciaValidada, t?: Traza | Fallo): ResultadoRecuperacion`.

## Lo que hay que hacer

1. Define en eval el manifiesto congelado de desarrollo, previo a la ejecución y común a las tres réplicas del lote. Un lote corresponde a una única etapa. Incluye lote, configuración, instantánea, ámbito, etapa, límites y **612 ids únicos**: 600 ordinarios, de ellos 480 `responder` o `rectificar`, y 12 canarios adicionales. Fija por caso clase esperada, materia, tipo, etiquetas de frontera y una sola declaración canónica congelada. Las tres declaraciones de ese id derivan de ella y son iguales campo a campo salvo el ordinal de réplica. Coteja la pregunta exacta, el historial ordenado y el resto de la declaración, incluidas fechas, esquema, límites y etapa. Una pregunta o historial diferentes invalidan el cotejo aunque la traza coincida con su propia declaración. Las etiquetas pueden solaparse. Conserva el soporte de cada etiqueta entre los 600 ordinarios aparte del denominador de recuperación.
2. En un único proceso, mantén las tres réplicas y el balance en memoria. No deserialices ni aceptes sobres reconstruidos. Crea un sobre interno inmutable en la misma operación que llama a `calcularRecuperacion`. Deriva la identidad opaca en origen a partir de la declaración congelada usada en ese cálculo, ligada a la entrada canónica registrada por el manifiesto. El emisor carece de un parámetro para asignar la identidad. Vincula el sobre al lote, configuración, ámbito, instantánea, réplica y resultado. Protege también las métricas anidadas. Solo se admiten sobres emitidos por esa operación. Prueba que se rechaza una copia con metadatos genuinos y métricas trasplantadas, así como un sobre genuino de otra réplica. Para cada entrada ejecuta antes `validarReferencia` real con un lector independiente y usa exclusivamente la referencia devuelta para calcular y emitir el sobre. Una referencia no acreditada invalida la réplica con motivo fijo. El agregador recibe manifiesto y sobres. Para la futura conexión, el productor debe emitir una sola fila de partición independiente por identidad completa norma, bloque, redacción y huella, aunque haya visitas o aciertos repetidos. Respeta que C considera una partición repetida como `no_observado`.
3. Valida por separado las réplicas 1, 2 y 3 contra **todos** los ids y sus metadatos esperados. Una fila faltante, duplicada, extra, cruzada o inválida deja esa réplica sin tasa comparable, incluso si es un canario. Rechaza cualquier valor numérico no finito antes de emitir o sumar métricas o actualizar contadores, incluidos los campos anidados. Una traza técnica ausente también invalida. Usa diagnósticos acotados y conserva el resultado de las otras réplicas válidas. Acepta el cero que C computa para búsquedas válidas vacías o cortadas. Devuelve cada denominador y estado sin repetir ejecuciones.
4. En el lote de búsqueda, promedia por caso sobre los mismos 480 respondibles en cada réplica válida. Informa `normas5`, `todas5`, `todos10`, `ndcg10`, `evidenceRecall5` y `completa`, en general y por materia, tipo y cada etiqueta. Usa el mínimo por métrica y estrato de las tres réplicas válidas comparables antes de redondear. Indica sin estimar con estrato vacío o sin las tres réplicas válidas. Presenta aclaraciones, fuera de inventario y canarios aparte. Informa contadores de estado de trozos en búsqueda. El lote de respuesta solo informa contadores por trozos, verificador, redactor y ambos, a partir de su propio recorrido. Cuenta por separado `observado` (incluye cero), `no_observado` y `no_alcanzada` cuando proceda. El lote de respuesta carece de tasas y mínimos.
5. Prueba con 612 ids sintéticos en memoria y tres lotes de filas de réplica. Varía orden, etiquetas solapadas, estratos vacíos, casos con distinto número de pasajes y distintos peores por métrica y estrato. Prueba duplicados, omisiones, extras, cruces, canario ausente, clases y etapas cambiadas, réplica repetida y fallo técnico frente a cero observado. Cambia por separado pregunta, contenido del historial y orden de sus turnos con el mismo id, formando en cada caso una traza localmente coherente. Comprueba el rechazo, el control que solo cambia el ordinal y la imposibilidad de asignar libremente una identidad válida a una entrada alterada. Distingue los estados por campo y descarta trazas de otra etapa. Prueba que una réplica de respuesta no completa una de búsqueda, que la respuesta solo produce contadores y que ida y vuelta por JSON invalida un sobre. Incluye NaN e infinitos en los valores y una referencia estructuralmente plausible pero rechazada por el lector independiente. Afirma que los fallos no entran al balance numérico y control verde con referencia acreditada por el validador real. Pon centinelas inventados en pregunta, historial, regla, cuerpo y campos ajenos para confirmar que no llegan a salida ni diagnósticos. El informe solo presenta recuentos, valores, estados y motivos fijos. Conserva el cálculo en eval y la verificación de origen con el calculador real.

## Comprobación previa

Ejecuté por tsx `calcularRecuperacion` de RECUPERACIONC con el mismo caso sintético en las réplicas 1 y 2, cada una con su propio recorrido completo. Los dos resultados válidos fueron iguales al serializarse y sus únicas claves fueron `id`, `etapa`, `estado`, `clase` y `recuperacion`. Usa ese par como control de que un resultado suelto no acredita su réplica y añade el rechazo del trasplante como prueba.

## Archivos que puedes tocar

- eval/recuperacion-agregados.ts
- tests/eval/recuperacion-agregados.test.ts

## Tests

Focal sintético en memoria. Verificación de producto con Postgres efímero. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Ejecuta cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y guarda salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion-agregados.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion-agregados.ts tmp_codex/focal.json
git diff --check
```

Usa en `tmp_codex/focal.json` el focal de eval que prepare coordinación para esta única prueba. Si se agota la orden íntegra, divide toda la fuente en tramos y coteja inventario del instrumentador e informes por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

El lote mixto sintético acredita origen, tres réplicas completas, denominadores, desgloses y mínimo correcto de cada métrica. Los negativos dejan sin estimar los resultados afectados y preservan los demás. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Solo dos archivos. Sin oráculo, conexión de captura, baterías reales, medición, red ni coste.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
