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

# G-SALIDAC — Identificar el destino de las referencias del expediente con TypeScript

Complejidad: alta (frontera de seguridad de la salida y resolución de módulos)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0195, guardián de G-SALIDA en 3838227. Lee Plan 3, restricciones de la puerta y fase G, y el recibo `docs/encargos/RECIBOS/20261216_G-SALIDAB/`. D32 de B detectó un P2 de separadores y un P3 de homónimos. Aplica en tu worktree su parche tras comprobar el SHA256 `3f1d6afc3eff9b81f23c67fe3721f43db9a4f9c99679d809b10b74590be3e721` y ejecutar `git apply --check docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff`. Usa `git apply docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff`. Mantén las pruebas de B. #0044 queda fuera.

## Lo que hay que hacer

1. Empieza por dos rojos de `revisar` con consumidor virtual `src/expediente/consulta.ts`. Construye el texto del import mediante JSON.stringify del especificador para conservar una barra inversa en el valor leído por el AST. Con `../llm\provider` resuelto a `src/llm/provider.ts` exige exactamente la ruta del consumidor. En un árbol virtual con provider.ts y provider.tsx distintos, importar formatear desde `../llm/provider.tsx` debe dar lista vacía. Comprueba en cada caso la ruta resuelta como precondición.
2. En `tests/salida/arquitectura.test.ts:32–35` de B sustituye el cotejo por sufijo por identidad del destino. Usa `ts.resolveModuleName(modulo, consumidorAbsoluto, opciones, host).resolvedModule?.resolvedFileName` con opciones del tsconfig raíz (línea 6, bundler). Compara rutas absolutas normalizadas con las de `src/llm/provider.ts` y `src/llm/anthropic.ts`. Evita filtros previos que descarten separadores válidos. Un nombre sin resolución no acredita coincidencia. Pasa el host de resolución desde revisar por analizar, por defecto ts.sys. En los casos sintéticos usa un ts.ModuleResolutionHost en memoria con directorios y archivos coherentes, sin mezclar cachés entre árboles.
3. Repite con ambos destinos, importaciones a distinta profundidad, reexportación y referencia literal. Comprueba un mismo especificador con y sin homónimo cuando TypeScript cambie el destino. Conserva los casos de tipos, mixtos y sufijos de B, el ámbito exclusivo del expediente para esta regla, el detector de SDK, direcciones y constructor y la necesidad de cada excepción transitoria. Mantén la comprobación del árbol real. No cargues módulos de proveedor ni uses tráfico o credenciales.

## Comprobación previa

Sonda Node sobre el blob b2e292d de B transpilado en memoria. TypeScript del proyecto resolvió el primer caso a provider.ts y revisar devolvió []. Al ofrecer también provider.tsx en el host, resolvió el segundo a provider.tsx y revisar señaló src/expediente/consulta.ts. Coincide con los dos hallazgos de D32. El parche pasó git apply --check. El análisis estático no utiliza Postgres.

## Archivos que puedes tocar

- `tests/salida/arquitectura.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts`
- `pnpm test tests/salida`
- `git diff --check`

## Aceptación

Registra ambos rojos sobre B, los verdes, los destinos efectivos y el resultado del árbol real sin ampliar excepciones. Señala cualquier consumidor real adicional sin modificarlo. Solo cambia la prueba de arquitectura, sin fuentes de producción para mutación.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
