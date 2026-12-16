# F0-LECTORF · Fijar el prototipo público de hechos y probar nativos con datos propios

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Sobre 5a4957fe. Plan 5:48-62, seguimiento de #0240 y auditoría 160125 P3-3 y P3-5. El P3-5 confunde la copia interna con la salida. docs/encargos/RECIBOS/20261216_F0-LECTORE/REVISION.md:16 también yerra sobre __proto__, que se rechaza. Coordinación rectifica el recibo.

Desde la primera orden y en cada shell ejecuta `export pnpm_config_offline=true npm_config_offline=true COREPACK_ENABLE_NETWORK=0`. #0061. Usa exclusivamente el almacén local acreditado del repositorio principal. Prohibido copiar cachés de otros worktrees. Si hace falta instalar, solo `pnpm install --offline --frozen-lockfile` con ese almacén. Comprueba que pnpm store path coincide con storeDir de node_modules/.modules.yaml del principal. Si no coincide no instales. Sin procedencia acreditada o caché suficiente, registra el bloqueo. Sin red, datos reales ni credenciales.

## Lo que hay que hacer

1. En eval/referencias.ts:46 junto a z.preprocess documenta que copiarHechos usa un registro intermedio de prototipo nulo con datos propios enumerables y rechaza __proto__. Tras z.record, validarLote y validarReferencia entregan hechos en un registro ordinario independiente. Cambia solo el comentario. Sin tocar la lógica, tipos ni contratos.
2. En tests/eval/referencias.test.ts:325-341 conserva los casos vacíos. Repite con URLSearchParams de la línea 321, las tres fábricas nativas de las líneas 325–327 y las mismas 0, 1 y 2 capas sobre null. Tras quitar el prototipo añade la propiedad propia enumerable de datos profesion con valor C. Construye objetos frescos por lado. Para el lado válido usa exactamente { profesion: 'C' }, también cuando el otro sea nativo. En cotejarMapas separa los datos de contraste de la expectativa de admisión, hoy validos ausente fuerza {} y permitiría que una simple discrepancia enmascarase el defecto.
3. Por ambas APIs y en referencia, regla y ambos, exige el error seguro de referencia salvo regla sola, que da regla. Cero lecturas de la copia jurídica. Controles ordinarios locales y de otro contexto vm con idénticos datos y capas. En cada retorno válido con hechos comprueba Object.getPrototypeOf(hechos) por identidad con Object.prototype, propiedad propia con su valor, ausencia de heredadas de la entrada y objeto distinto del original. Conserva los controles de constructor, hasOwnProperty y __proto__. Usa Object.hasOwn.

## Comprobación previa

En 5a4957fe ejecuté por node --require tsx/cjs las dos funciones reales con el montaje sintético de tests/eval/referencias.test.ts:8-55 transpilado, vi.fn sustituido por identidad y espía de leer. Para cada fábrica de las líneas 325-327 añadí profesion C. Tres capas posibles por tres lados por dos APIs. Cada nativo dio 18 rechazos con la causa prevista y cero lecturas. Los controles local y vm dieron 36 éxitos en total. La hipótesis de prototipo nulo falló, rc 1 con 0 de 36. La comprobación de Object.prototype pasó, rc 0 con 36 de 36, copias independientes y profesion C. Es una laguna de pruebas. Reproduce el rojo de la hipótesis en la prueba focal y fija el contrato observado sin modificar la producción para forzar el supuesto.

## Archivos que puedes tocar

- eval/referencias.ts
- tests/eval/referencias.test.ts
- tmp_codex/RESULTADO.md

## Tests

Mantén siempre la cola compartida, también al reintentar. Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para examinarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export pnpm_config_offline=true npm_config_offline=true COREPACK_ENABLE_NETWORK=0 GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y seis tramos completos desde el inicio. Ajusta 1–82, 83–162, 163–191, 192–244, 245–300 y 301–395 (final de E) a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Regresión cubierta sin cambios funcionales. Oráculo, focal y verificación verdes. Mutación neta ≥ 85 % por fuente. Documenta órdenes, rc, tiempos, recuentos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
