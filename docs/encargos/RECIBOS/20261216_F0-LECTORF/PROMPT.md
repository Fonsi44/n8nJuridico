# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
